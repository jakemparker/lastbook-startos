import { downloadProgress } from './downloadProgress'
import { storeJson } from './fileModels/store.json'
import { i18n } from './i18n'
import { sdk } from './sdk'
import { appPath, dataPath, libraryPath, NO_MAP, uiPort } from './utils'

// What upstream's packaging/docker/entrypoint.sh does before it starts the
// server, minus the model-server forwarder, and with the access key always
// taken from StartOS so the addresses StartOS shows keep working.
const startServer = `
set -e
if [ -e "$LASTBOOK_DATA/library-data/tools" ]; then
  echo "refusing to start: $LASTBOOK_DATA/library-data/tools exists (code in the library folder)" >&2
  exit 1
fi
mkdir -p "$LASTBOOK_DATA/derived" "$XDG_CONFIG_HOME"
(umask 077; printf '%s' "$LASTBOOK_LAN_KEY" > "$LASTBOOK_DATA/derived/lan-key")
cd ${appPath}
exec python3 server.py --lan --port ${uiPort}
`

export const main = sdk.setupMain(async ({ effects }) => {
  console.info(i18n('Starting Lastbook'))

  const store = await storeJson.read().const(effects)
  if (!store?.pack) {
    throw new Error(
      i18n('Choose a library first: run the Choose Library action.'),
    )
  }
  if (!store.accessKey) {
    throw new Error(
      i18n('No access key yet. Restart Lastbook, then try again.'),
    )
  }

  const subcontainer = sdk.SubContainer.of(
    effects,
    { imageId: 'lastbook' },
    sdk.Mounts.of().mountVolume({
      volume: sdk.volumes.main,
      subpath: null,
      mountpoint: dataPath,
      readonly: false,
    }),
    'lastbook-sub',
  )

  const env = {
    LASTBOOK_DATA: libraryPath,
    XDG_CONFIG_HOME: `${dataPath}/config`,
    HOME: dataPath,
    PYTHONUNBUFFERED: '1',
    PYTHONDONTWRITEBYTECODE: '1',
  }

  const setupArgs = ['--pack', store.pack]
  if (store.map && store.map !== NO_MAP) setupArgs.push('--map', store.map)

  return (
    sdk.Daemons.of(effects)
      // Shown under the health checks: a bar with how much of the chosen library
      // has downloaded, then a tick once it is in place.
      .addHealthCheck('download', {
        ready: {
          display: i18n('Library Download'),
          fn: downloadProgress,
          gracePeriod: 0,
          trigger: sdk.trigger.cooldownTrigger(5_000),
        },
        requires: [],
      })
      .addOneshot('library', {
        subcontainer,
        exec: {
          // Upstream's headless setup: downloads the chosen pack through
          // Lastbook's own downloader (allow-listed hosts, pinned certificates,
          // SHA-256 checks), unpacks it beside the old folder and switches it in
          // with one rename. Returns at once when a library is installed, and
          // carries on from where an interrupted download stopped.
          command: [
            'python3',
            `${appPath}/packaging/docker/headless_setup.py`,
            'install',
            ...setupArgs,
          ],
          env,
        },
        requires: [],
      })
      .addDaemon('primary', {
        subcontainer,
        exec: {
          command: ['sh', '-c', startServer],
          env: {
            ...env,
            LASTBOOK_LAN_KEY: store.accessKey,
            // Our patch: accept the .local, .onion and domain names StartOS's
            // proxy forwards. Every such request still needs the access key.
            LASTBOOK_BEHIND_PROXY: '1',
          },
        },
        ready: {
          display: i18n('Web Interface'),
          fn: () =>
            sdk.healthCheck.checkWebUrl(
              effects,
              `http://localhost:${uiPort}/api/health`,
              {
                successMessage: i18n('The library is open'),
                errorMessage: i18n('The library is not open yet'),
              },
            ),
        },
        requires: ['library'],
      })
  )
})
