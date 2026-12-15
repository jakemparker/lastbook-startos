import { sdk } from '../sdk'
import { accessLink } from './accessLink'
import { chooseLibrary } from './chooseLibrary'

export const actions = sdk.Actions.of()
  .addAction(chooseLibrary)
  .addAction(accessLink)
