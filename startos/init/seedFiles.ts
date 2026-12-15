import { utils } from '@start9labs/start-sdk'
import { storeJson } from '../fileModels/store.json'
import { sdk } from '../sdk'
import { accessKeyOpts } from '../utils'

export const seedFiles = sdk.setupOnInit(async (effects) => {
  // Fills in defaults without overwriting saved choices.
  await storeJson.merge(effects, {})
  const key = await storeJson.read((s) => s.accessKey).once()
  if (!key) {
    await storeJson.merge(effects, {
      accessKey: utils.getDefaultString(accessKeyOpts),
    })
  }
})
