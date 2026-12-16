import { posix } from 'path'

export const uiPort = 8890
// The `main` volume, mounted where upstream's image expects its data.
export const dataPath = '/data'
export const libraryPath = posix.join(dataPath, 'LastbookData')
export const configPath = posix.join(dataPath, 'config')
export const appPath = '/opt/lastbook'

// Paths for this package's own code, which runs with the volume at this subpath.
export const catalogSubpath = '/LastbookData/library-data/catalog.json'
export const packJsonSubpath = '/LastbookData/pack.json'
// Setup's progress, saved by our patch to headless_setup.py (XDG_CONFIG_HOME/Lastbook/setup).
export const progressSubpath = '/config/Lastbook/setup/progress.json'

export const accessKeyOpts = {
  charset: 'a-z,A-Z,0-9',
  len: 24,
} as const

export type PackId = 'small' | 'medium' | 'all'

// From Lastbook's published manifest (downloads.lastbook.org/manifest-v1.json),
// December 2026. Sizes are what the pack takes once installed; while it
// installs, the download and the unpacked library sit side by side.
export const packs: Record<PackId, { title: string; gb: number }> = {
  small: { title: 'Small', gb: 8 },
  medium: { title: 'Medium', gb: 68 },
  all: { title: 'All (the complete library)', gb: 388 },
}

export const NO_MAP = 'none'

// The detailed state maps Lastbook publishes (manifest `maps`).
export const stateMaps: Record<string, string> = {
  AL: 'Alabama',
  AK: 'Alaska',
  AZ: 'Arizona',
  AR: 'Arkansas',
  CA: 'California',
  CO: 'Colorado',
  CT: 'Connecticut',
  DE: 'Delaware',
  DC: 'District of Columbia',
  FL: 'Florida',
  GA: 'Georgia',
  HI: 'Hawaii',
  ID: 'Idaho',
  IL: 'Illinois',
  IN: 'Indiana',
  IA: 'Iowa',
  KS: 'Kansas',
  KY: 'Kentucky',
  LA: 'Louisiana',
  ME: 'Maine',
  MD: 'Maryland',
  MA: 'Massachusetts',
  MI: 'Michigan',
  MN: 'Minnesota',
  MS: 'Mississippi',
  MO: 'Missouri',
  MT: 'Montana',
  NE: 'Nebraska',
  NV: 'Nevada',
  NH: 'New Hampshire',
  NJ: 'New Jersey',
  NM: 'New Mexico',
  NY: 'New York',
  NC: 'North Carolina',
  ND: 'North Dakota',
  OH: 'Ohio',
  OK: 'Oklahoma',
  OR: 'Oregon',
  PA: 'Pennsylvania',
  PR: 'Puerto Rico',
  RI: 'Rhode Island',
  SC: 'South Carolina',
  SD: 'South Dakota',
  TN: 'Tennessee',
  TX: 'Texas',
  UT: 'Utah',
  VT: 'Vermont',
  VA: 'Virginia',
  WA: 'Washington',
  WV: 'West Virginia',
  WI: 'Wisconsin',
  WY: 'Wyoming',
}
