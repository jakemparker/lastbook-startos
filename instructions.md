# Lastbook

## Documentation

- [Lastbook on GitHub](https://github.com/Immortal-Protocols/lastbook): what the library holds, Chat, the offline map.
- [lastbook.org](https://lastbook.org)

## What you get on StartOS

An offline survival library on your server: short practical guides, manuals and PDFs, videos, offline encyclopedias
and an offline map. Every phone, tablet and computer on your network opens it in the browser. Once the library has
downloaded, nothing needs the internet.

## First steps

1. **Choose the library.** StartOS asks you to run **Choose Library** before the first start.
   - **Small** (about 8 GB): essential first aid, water, food, shelter and repair.
   - **Medium** (about 68 GB): adds the core how-to videos, all documents, Wikibooks and California's detailed map.
   - **All** (about 388 GB): everything, Wikipedia included, with detailed maps for the whole US.
   - Pick your **state map** too (Small and Medium only; All has every state).
   - **Disk space:** while it installs, Lastbook needs about twice the library's size free, because the download and
     the unpacked library sit side by side. The download is deleted once the library is in place. For All, have about
     800 GB free.
2. **Start Lastbook.** It shows as *Starting* while it downloads. The **Logs** tab shows progress every minute. The
   complete library takes hours. If the server restarts or the internet drops, the next start carries on where it
   stopped.
3. **Open it.** When the health check turns green, open the **Web UI**.

## Opening it on your other devices

The Web UI addresses StartOS shows already include an access key. Open one once on each phone, tablet or computer:
Lastbook remembers that device for a year. Bookmark it or add it to the home screen.

- The **.local** address works on your home network, even with the internet down. The device must trust your
  server's root certificate; Start9's docs explain how for each kind of device.
- The **.onion** address works from anywhere through Tor.
- Lost the address? Run **Access Link** to see the key, and add `?key=` and the key to the end of any Lastbook address.

## Good to know

- **Chat** finds and links the right pages. Written answers from an AI model are not set up in this package.
- **Changing the library** after it is installed means uninstalling Lastbook and installing it again.
- **Backups** keep your library choice and access key, not the library. After a restore, Lastbook downloads the
  library again on first start.
