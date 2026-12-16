import * as fs from 'node:fs/promises'
import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { NO_MAP, PackId, catalogSubpath, packs, stateMaps } from '../utils'

const { InputSpec, Value } = sdk

export const libraryInstalled = async () =>
  fs
    .access(sdk.volumes.main.subpath(catalogSubpath))
    .then(() => true)
    .catch(() => false)

const packValues = Object.fromEntries(
  Object.entries(packs).map(([id, p]) => [
    id,
    i18n('${title}: about ${gb} GB', { title: p.title, gb: String(p.gb) }),
  ]),
) as Record<PackId, string>

export const inputSpec = InputSpec.of({
  pack: Value.select({
    name: i18n('Library'),
    description: i18n(
      'How much of the library to download. Small: essential first aid, water, food, shelter and repair. Medium: Small plus the core how-to videos, all documents, Wikibooks and a detailed map of California. All: every video, document and encyclopedia, Wikipedia included, with detailed maps for the whole US. While it installs, the server needs about twice the size free, because the download and the unpacked library sit side by side; the download is removed once the library is in place.',
    ),
    default: 'all',
    values: packValues,
  }),
  map: Value.select({
    name: i18n('State Map'),
    description: i18n(
      'A detailed offline map of one state: local streets, buildings, terrain, water, help and resource points, and address search. Adds about 1 to 4 GB. All already has detailed maps for the whole US, so this is ignored with All; Medium includes California.',
    ),
    default: NO_MAP,
    values: {
      [NO_MAP]: i18n('None (base map only)'),
      ...stateMaps,
    } as Record<string, string>,
  }),
})

export const chooseLibrary = sdk.Action.withInput(
  // id
  'choose-library',

  // metadata
  async ({ effects }) => ({
    name: i18n('Choose Library'),
    description: i18n(
      'Choose which Lastbook library to download, and a state map. Lastbook downloads it on its first start, which can take hours for the complete library.',
    ),
    warning: null,
    allowedStatuses: 'only-stopped',
    group: null,
    visibility: (await libraryInstalled())
      ? {
          disabled: i18n(
            'A library is installed. To change it, uninstall Lastbook and install it again.',
          ),
        }
      : 'enabled',
  }),

  // form input specification
  inputSpec,

  // pre-fill the form
  async ({ effects }) => {
    const store = await storeJson.read().once()
    return {
      pack: store?.pack ?? 'all',
      map: store?.map ?? NO_MAP,
    }
  },

  // the execution function
  async ({ effects, input }) => {
    if (await libraryInstalled()) {
      throw new Error(
        i18n(
          'A library is installed. To change it, uninstall Lastbook and install it again.',
        ),
      )
    }

    // All carries detailed maps for the whole US already.
    const map = input.pack === 'all' ? NO_MAP : input.map
    const before = await storeJson.read().once()
    const changed =
      before?.pack && (before.pack !== input.pack || before.map !== map)
    if (changed) {
      // A download for the earlier choice may have started. Setup keeps one
      // job and refuses to start another, so drop it and its partial files.
      await fs.rm(sdk.volumes.main.subpath('/config/Lastbook/setup'), {
        recursive: true,
        force: true,
      })
      await fs.rm(sdk.volumes.main.subpath('/LastbookData.setup'), {
        recursive: true,
        force: true,
      })
    }

    await storeJson.merge(effects, { pack: input.pack, map })

    const p = packs[input.pack]
    return {
      version: '1',
      title: i18n('Library Chosen'),
      message: i18n(
        'Start Lastbook to download the ${title} library (about ${gb} GB). It shows as Starting until the download is in place; the Library Download health check shows its progress. If it stops, the next start carries on where it left off.',
        { title: p.title, gb: String(p.gb) },
      ),
      result: null,
    }
  },
)
