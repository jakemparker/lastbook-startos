import { VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.1.27:1',
  releaseNotes: {
    en_US:
      'Adds a Library Download health check: while the library downloads, it shows a progress bar with how much has arrived, the speed and the time left. Updating during a download is safe; it carries on where it stopped.',
  },
  migrations: {},
})
