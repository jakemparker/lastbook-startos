import { VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.1.27:0',
  releaseNotes: {
    en_US:
      'First StartOS package of Lastbook 1.1.27 (the library server version, from upstream commit fd72652). Choose Small, Medium or the complete library and a state map; Lastbook downloads it on first start and serves it to every device on your network.',
  },
  migrations: {},
})
