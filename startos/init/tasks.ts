import { chooseLibrary } from '../actions/chooseLibrary'
import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'

export const tasks = sdk.setupOnInit(async (effects) => {
  // Lastbook can't start without a library, and the choice decides how much
  // disk it takes, so StartOS asks for it before the first start.
  const pack = await storeJson.read((s) => s.pack).once()
  if (!pack) {
    await sdk.action.createOwnTask(effects, chooseLibrary, 'critical', {
      reason: i18n(
        'Choose which library Lastbook downloads, and your state’s map',
      ),
    })
  }
})
