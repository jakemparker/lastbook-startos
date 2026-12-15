export const DEFAULT_LANG = 'en_US'

const dict = {
  'Access Link': 0,
  'Show the access key that phones, tablets and computers need the first time they open Lastbook.': 1,
  'No access key yet. Restart Lastbook, then try again.': 2,
  'Lastbook Access Link': 3,
  'The Web UI addresses StartOS shows for Lastbook already include this key: open one once on each device and it is remembered there for a year. Typing an address by hand? Add ?key= and this key to the end, for example https://your-address/?key=KEY. Keep it private: anyone with it, on a network that reaches your server, can open the library.': 4,
  '${title}: about ${gb} GB': 5,
  Library: 6,
  'How much of the library to download. Small: essential first aid, water, food, shelter and repair. Medium: Small plus the core how-to videos, all documents, Wikibooks and a detailed map of California. All: every video, document and encyclopedia, Wikipedia included, with detailed maps for the whole US. While it installs, the server needs about twice the size free, because the download and the unpacked library sit side by side; the download is removed once the library is in place.': 7,
  'State Map': 8,
  'A detailed offline map of one state: local streets, buildings, terrain, water, help and resource points, and address search. Adds about 1 to 4 GB. All already has detailed maps for the whole US, so this is ignored with All; Medium includes California.': 9,
  'None (base map only)': 10,
  'Choose Library': 11,
  'Choose which Lastbook library to download, and a state map. Lastbook downloads it on its first start, which can take hours for the complete library.': 12,
  'A library is installed. To change it, uninstall Lastbook and install it again.': 13,
  'Library Chosen': 14,
  'Start Lastbook to download the ${title} library (about ${gb} GB). It shows as Starting until the download is in place; the Logs tab shows its progress every minute. If it stops, the next start carries on where it left off.': 15,
  'Choose which library Lastbook downloads, and your state’s map': 16,
  'Web UI': 17,
  'The Lastbook library: guides, manuals, videos, encyclopedias, the offline map and Chat': 18,
  'Starting Lastbook': 19,
  'Choose a library first: run the Choose Library action.': 20,
  'Web Interface': 21,
  'The library is open': 22,
  'The library is not open yet': 23,
} as const

/**
 * Plumbing. DO NOT EDIT.
 */
export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict
