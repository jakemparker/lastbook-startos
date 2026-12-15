import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'
import { NO_MAP } from '../utils'

const shape = z.looseObject({
  // The library to download on first start: small, medium or all. Null until
  // the Choose Library action has run, which StartOS requires before starting.
  pack: z.enum(['small', 'medium', 'all']).nullable().catch(null),
  // A state's detailed map (two-letter code), or 'none' for the base map only.
  map: z.string().min(1).catch(NO_MAP),
  // The access key other devices need once; it is part of the address StartOS
  // shows. Generated on install.
  accessKey: z.string().min(16).nullable().catch(null),
})

export const storeJson = FileHelper.json(
  {
    base: sdk.volumes.startos,
    subpath: '/store.json',
  },
  shape,
)
