# Updating this package

## A new Lastbook version

The **Upstream Check** workflow looks for a new Lastbook release every day, and it can be run by hand from the Actions tab (**Run workflow**). When it finds one, it pushes a branch `upstream-v<version>` that moves `LASTBOOK_COMMIT` and sets the version to `<version>:0`, checks our patches against the release, starts the build on that branch, and opens a pull request.

If both patches apply and that **Build** succeeds, it merges the pull request and starts **Tag and Release** on `main`. A merge made with the workflow token does not start `push` workflows, so Tag and Release is started with `workflow_dispatch`. Tag and Release publishes the new version to the North Cape Registry named in the `RELEASE_REGISTRY` variable.

If the patches do not apply, or Build fails, the pull request stays open. Fix it using the steps below, then merge it. A merge you make yourself is a normal push to `main`, so Tag and Release runs from that push.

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
9. Merge. Tag and Release publishes it (below).

The automatic update writes short release notes that link to the upstream release. Edit them on the pull request before merging if you want different notes. If the patches do not apply, the automatic merge does not happen.

## A package-only change

Keep the upstream version and bump the revision after the colon (`1.1.27:0` → `1.1.27:1`).

## Releasing

This repository is public so the North Cape Registry can download the `.s9pk` files from the GitHub Release.

After a change is merged to `main`, **Tag and Release** checks whether that package version is already on the registry in `REFERENCE_REGISTRY`. If it is not, it tags `main` as `v<version>_<revision>` (for example `v1.1.27_1`) and calls **Release**.

**Release** builds both architectures, publishes a GitHub Release with the two `.s9pk` files, the release notes from `startos/versions/current.ts` and their SHA-256 hashes, and publishes those files to the North Cape Registry in `RELEASE_REGISTRY`.

A tag pushed by hand still starts Release on its own:

```bash
git tag v1.1.27_1 origin/main && git push origin v1.1.27_1
```

Every build, release or not, is signed with the `DEV_KEY` repository secret, the North Cape Registry developer key, so every version carries the same signature.

## Building and sideloading

Every pull request and push to `main` builds both architectures in GitHub Actions; download the `.s9pk` files from
the run's artifacts. To build locally you need Docker, Node 22 and `start-cli`: `npm ci && make` produces
`lastbook_x86_64.s9pk` and `lastbook_aarch64.s9pk`.

Install with StartOS → **Sideload**, using the file for your server (`aarch64` for ARM, `x86_64` for Intel/AMD), or
`make install` to build and install over the LAN.
