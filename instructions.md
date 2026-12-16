# Lastbook

## Documentation

- [Lastbook README](https://github.com/Immortal-Protocols/lastbook/blob/main/README.md) — what the library holds, Chat, the offline map and privacy

## What you get on StartOS

The whole library lives on your server: guides, manuals and PDFs, videos, offline encyclopedias and an offline map.
Every phone, tablet and computer in your home opens it in the browser. Once the library has downloaded, it needs no
internet.

## Getting set up

1. Run **Choose Library** when StartOS asks you to. Pick how much to download:
   - **Small**, about 8 GB: essential first aid, water, food, shelter and repair.
   - **Medium**, about 68 GB: Small plus the core how-to videos, all documents, Wikibooks and California's detailed map.
   - **All**, about 388 GB: everything, Wikipedia included, with detailed maps for every US state.

   With Small or Medium, also pick your state for its detailed map.

   While it installs, you need about twice the library's size free on your server, because the download and the
   unpacked library sit side by side. For All, have about 800 GB free. The download is deleted once the library is
   in place.
2. Start Lastbook. It stays on *Starting* while the library downloads, which takes hours for All. The **Library
   Download** health check shows a progress bar with how much has downloaded, the speed and the time left. If the
   server restarts or the internet drops, the next start picks up where it stopped.
3. When both health checks turn green, open the **Web UI**.

## Using Lastbook

### On your other devices

The Web UI addresses for Lastbook already carry an access key. Open one once on each phone, tablet or computer, and
that device is remembered for a year. Bookmark it or add it to the home screen.

Use the address ending in `.local` at home: it keeps working when the internet is down.

### Actions

- **Access Link** shows the access key. If you type a Lastbook address by hand, add `?key=` and the key to the end,
  for example `https://your-address.local/?key=YOUR-KEY`. Anyone with the key who can reach your server can open the
  library, so keep it private.

### Downloads and your home IP

Lastbook downloads the library from `downloads.lastbook.org` itself. If you publish Lastbook through a tunnel to keep
your home IP private, send its outbound traffic through that tunnel too; otherwise Lastbook's download server sees
your home IP. If you use a tunnel for another reason, you have nothing to change.

## Limitations

- **The library can't be changed after it is installed.** To switch to another size or state, uninstall Lastbook and
  install it again.
- **Chat finds and links the right pages but doesn't write answers.** Written answers need an AI model, which this
  package doesn't set up.
- **Backups don't include the library.** After a restore, Lastbook downloads it again on its first start.
