# Agent notes for lastbook-startos

This repo is a StartOS 0.4.x package of Lastbook's library server (`server.py`, upstream
https://github.com/Immortal-Protocols/lastbook). Follow Start9's packaging guide,
https://docs.start9.com/packaging/, for structure and conventions.

## Layout

- `Dockerfile` — fetches upstream at a pinned commit, applies `patches/`, and builds the same image as upstream's
  `packaging/docker/Dockerfile`. The build context holds only `patches/` (`.dockerignore`).
- `patches/` — two changes to upstream: `server.py` accepts StartOS's proxied host names when
  `LASTBOOK_BEHIND_PROXY=1` (the access key is still required for every request from outside the container), and
  `headless_setup.py` saves setup's progress to `config/Lastbook/setup/progress.json` every few seconds.
- `startos/downloadProgress.ts` — the Library Download health check: a text progress bar from that file.
- `startos/manifest/` — package id, image build, volumes (`main`, `startos`), descriptions.
- `startos/main.ts` — the `library` oneshot (upstream's `headless_setup.py install`) and the server daemon.
- `startos/actions/` — **Choose Library** (pack and state map, before first start) and **Access Link**.
- `startos/interfaces.ts` — the Web UI, with the access key in its query string.
- `startos/init/` — seeds the store (and the access key) and raises the Choose Library task.
- `startos/fileModels/store.json.ts` — the package's own settings on the `startos` volume.
- `startos/backups.ts` — backs up `startos` only; the library downloads again after a restore.
- `.github/workflows/` — `build.yml` (every PR and push to `main`) builds both x86_64 and aarch64 packages.
  `tagAndRelease.yml` runs on a push to `main`, and on `workflow_dispatch`, and publishes a version that is not yet
  on the North Cape Registry. `release.yml` builds both architectures, creates the GitHub Release, and publishes to
  the registry in `RELEASE_REGISTRY`. All of them sign with the `DEV_KEY` secret, the North Cape developer key.
  `upstream-check.yml` runs daily. When Lastbook publishes a new release, it opens a pull request. If the patches
  apply and Build passes, it merges that pull request and starts Tag and Release with `workflow_dispatch`, because a
  merge made with `GITHUB_TOKEN` does not start `push` workflows. If the patches fail or Build fails, the pull
  request stays open.
- The repository is public so the North Cape Registry can download the GitHub Release `.s9pk` files.

## Rules

- Never commit to `main`; work on a branch and open a PR.
- Every user-facing string goes through `i18n()`; the keys live in `startos/i18n/dictionaries/default.ts`.
- Use `z.looseObject` with `.catch()` on every key in file models; prefer `merge()` over `write()`.
- Updating Lastbook: see [UPDATING.md](UPDATING.md).
- Before a PR: `npm run check` must pass, and the GitHub Actions build must produce both `.s9pk` files.
