import { storeJson } from './fileModels/store.json'
import { i18n } from './i18n'
import { sdk } from './sdk'
import { uiPort } from './utils'

export const setInterfaces = sdk.setupInterfaces(async ({ effects }) => {
  // The access key rides along in every address StartOS shows, so opening one
  // signs the device in (Lastbook then keeps a cookie and drops the key from
  // the address bar).
  const key = await storeJson.read((s) => s.accessKey).const(effects)

  const uiMulti = sdk.MultiHost.of(effects, 'ui-multi')
  const uiMultiOrigin = await uiMulti.bindPort(uiPort, {
    protocol: 'http',
  })
  const ui = sdk.createInterface(effects, {
    name: i18n('Web UI'),
    id: 'ui',
    description: i18n(
      'The Lastbook library: guides, manuals, videos, encyclopedias, the offline map and Chat',
    ),
    type: 'ui',
    // The address holds the access key.
    masked: true,
    schemeOverride: null,
    username: null,
    path: '',
    query: key ? { key } : {},
  })

  return [await uiMultiOrigin.export([ui])]
})
