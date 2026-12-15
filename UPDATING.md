# Updating this package

## A new Lastbook version

1. Read the upstream changes since the pinned commit (`LASTBOOK_COMMIT` in the `Dockerfile`), especially anything in
   `packaging/docker/` (Dockerfile, entrypoint, `headless_setup.py`), `server.py`'s `host_ok` / `lan_ok`, and
   `packaging/linux/requirements_linux.txt`.
2. Set `LASTBOOK_COMMIT` to the new full commit hash.
3. Check the patch still applies: in a clone at that commit, `git apply --check /path/to/patches/*.patch`. If not,
   remake it there and save `git diff` over the file in `patches/`.
4. Mirror any change to upstream's Dockerfile (packages, copied paths, environment) in ours, and any change to its
   entrypoint in `startServer` in `startos/main.ts`.
5. In `startos/versions/current.ts`, set `version` to `'<upstream version>:0'` and write the release notes.
   If the outgoing version has a migration, first copy it to `startos/versions/v<version>.ts` and add it to `other`
   in `startos/versions/index.ts`.
6. If pack sizes or state maps changed in https://downloads.lastbook.org/manifest-v1.json, update `startos/utils.ts`.
7. `npm ci && npm run check`, push a branch, and let the GitHub Actions build make both `.s9pk` files.
8. Sideload and check: it starts, the health check goes green, a phone opens the .local address with the key.

## A package-only change

Keep the upstream version and bump the revision after the colon (`1.1.27:0` → `1.1.27:1`).

## Building and sideloading

Every pull request and push to `main` builds both architectures in GitHub Actions; download the `.s9pk` files from
the run's artifacts. To build locally you need Docker, Node 22 and `start-cli`: `npm ci && make` produces
`lastbook_x86_64.s9pk` and `lastbook_aarch64.s9pk`.

Install with StartOS → **Sideload**, using the file for your server (`aarch64` for ARM, `x86_64` for Intel/AMD), or
`make install` to build and install over the LAN.
