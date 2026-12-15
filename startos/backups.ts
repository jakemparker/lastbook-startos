import { sdk } from './sdk'

// Only the package's own settings (the library choice and the access key).
// The library is hundreds of gigabytes of published files that Lastbook
// downloads again, and checks, after a restore; Lastbook's own settings
// folder holds the record of that download, so it starts fresh too.
export const { createBackup, restoreInit } = sdk.setupBackups(async () =>
  sdk.Backups.ofVolumes('startos'),
)
