import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'

export const accessLink = sdk.Action.withoutInput(
  // id
  'access-link',

  // metadata
  async ({ effects }) => ({
    name: i18n('Access Link'),
    description: i18n(
      'Show the access key that phones, tablets and computers need the first time they open Lastbook.',
    ),
    warning: null,
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
  }),

  // the execution function
  async ({ effects }) => {
    const key = await storeJson.read((s) => s.accessKey).once()
    if (!key) {
      throw new Error(
        i18n('No access key yet. Restart Lastbook, then try again.'),
      )
    }
    return {
      version: '1',
      title: i18n('Lastbook Access Link'),
      message: i18n(
        'The Web UI addresses StartOS shows for Lastbook already include this key: open one once on each device and it is remembered there for a year. Typing an address by hand? Add ?key= and this key to the end, for example https://your-address/?key=KEY. Keep it private: anyone with it, on a network that reaches your server, can open the library.',
      ),
      result: {
        type: 'single',
        value: key,
        masked: true,
        copyable: true,
        qr: false,
        launchable: false,
      },
    }
  },
)
