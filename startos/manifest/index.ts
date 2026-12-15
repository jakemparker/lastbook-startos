import { setupManifest } from '@start9labs/start-sdk'
import { long, short } from './i18n'

export const manifest = setupManifest({
  id: 'lastbook',
  title: 'Lastbook',
  license: 'MIT',
  packageRepo: 'https://github.com/jakemparker/lastbook-startos',
  upstreamRepo: 'https://github.com/Immortal-Protocols/lastbook',
  marketingUrl: 'https://lastbook.org',
  donationUrl: null,
  description: { short, long },
  // main: the library (LastbookData/), setup's work folder beside it, and
  //   Lastbook's own settings (config/), mounted at /data.
  // startos: the package's own store.json; never mounted into Lastbook.
  volumes: ['main', 'startos'],
  images: {
    lastbook: {
      // Built from upstream at a fixed commit, plus patches/ (see Dockerfile
      // and UPDATING.md).
      source: {
        dockerBuild: {
          dockerfile: './Dockerfile',
          workdir: '.',
        },
      },
      arch: ['x86_64', 'aarch64'],
    },
  },
})
