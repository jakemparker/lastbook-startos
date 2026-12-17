# Updating this package

## A new Lastbook version

The **Upstream Check** workflow looks for a new Lastbook release every day. When it finds one, it pushes a branch
`upstream-v<version>` that does steps 2 and 5 below (with placeholder release notes), checks our patches against the
release, starts the build on that branch and opens a pull request that lists what changed in the files below. If
Actions may not open pull requests in this repository, it opens an issue with a link to open it instead. Pick up from
that pull request: the rest of the steps are still yours. Run it by hand from the Actions tab (**Run workflow**).

1. Read the upstream changes since the pinned commit (`LASTBOOK_COMMIT` in the `Dockerfile`), especially anything in
   `packaging/docker/` (Dockerfile, entrypoint, `headless_setup.py`), `server.py`'s `host_ok` / `lan_ok`, and
   `packaging/linux/requirements_linux.txt`.
2. Set `LASTBOOK_COMMIT` to the new full commit hash.
3. Check the patches still apply: in a clone at that commit, `git apply --check /path/to/patches/*.patch`. If not,
   remake it there and save `git diff` over its file in `patches/`.
4. Mirror any change to upstream's Dockerfile (packages, copied paths, environment) in ours, and any change to its
   entrypoint in `startServer` in `startos/main.ts`.
5. In `startos/versions/current.ts`, set `version` to `'<upstream version>:0'` and write the release notes.
   If the outgoing version has a migration, first copy it to `startos/versions/v<version>.ts` and add it to `other`
   in `startos/versions/index.ts`.
6. If pack sizes or state maps changed in https://downloads.lastbook.org/manifest-v1.json, update `startos/utils.ts`.
7. `npm ci && npm run check`, push a branch, and let the GitHub Actions build make both `.s9pk` files.
8. Sideload and check: it starts, the health check goes green, a phone opens the .local address with the key.
9. Merge, then release (below).

## A package-only change

Keep the upstream version and bump the revision after the colon (`1.1.27:0` → `1.1.27:1`).

## Releasing

After the change is merged, tag `main` with the version, `v` in front and `:` turned into `_`:

```bash
git tag v1.1.27_0 origin/main && git push origin v1.1.27_0
```

The **Release** workflow builds both architectures and publishes a GitHub Release with the two `.s9pk` files, the
release notes from `startos/versions/current.ts` and their SHA-256 hashes.

Every build, release or not, is signed with the `DEV_KEY` repository secret, so every version carries the same
signature. Its only copy outside GitHub is `~/.startos/developer.key.pem` on Jake's Mac; keep a backup. Keep
using it, so every version can be checked against one signer.

## Building and sideloading

Every pull request and push to `main` builds both architectures in GitHub Actions; download the `.s9pk` files from
the run's artifacts. To build locally you need Docker, Node 22 and `start-cli`: `npm ci && make` produces
`lastbook_x86_64.s9pk` and `lastbook_aarch64.s9pk`.

Install with StartOS → **Sideload**, using the file for your server (`aarch64` for ARM, `x86_64` for Intel/AMD), or
`make install` to build and install over the LAN.
