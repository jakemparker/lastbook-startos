<p align="center"><img src="icon.png" alt="Lastbook Logo" width="21%" /></p>

# Lastbook on StartOS

> Everything not listed in this document should behave the same as upstream Lastbook's library server version
> (`server.py`, see upstream's `docs/LIBRARY-SERVER.md` and `packaging/docker/README.md`).

[Lastbook](https://github.com/Immortal-Protocols/lastbook) is a community-built offline survival library: guides,
manuals, videos, encyclopedias and an offline map. This package runs its library server on StartOS, downloads the
chosen library onto the server once, and serves it to every device on the network through the browser.

---

## Table of Contents

- [Image and Container Runtime](#image-and-container-runtime)
- [Volume and Data Layout](#volume-and-data-layout)
- [File Models](#file-models)
- [Dependencies](#dependencies)
- [Network Access and Interfaces](#network-access-and-interfaces)
- [Installation and First-Run Flow](#installation-and-first-run-flow)
- [Actions](#actions)
- [Tasks](#tasks)
- [Health Checks](#health-checks)
- [Backups and Restore](#backups-and-restore)
- [Limitations and Differences](#limitations-and-differences)
- [Quick Reference for AI Consumers](#quick-reference-for-ai-consumers)

## Image and Container Runtime

Upstream publishes no container image, so the package builds one the same way upstream's own
`packaging/docker/Dockerfile` does, from a pinned commit, with one patch.

| | |
|---|---|
| Image | Built by `Dockerfile`: `python:3.12-slim-bookworm` (pinned by digest), upstream at `LASTBOOK_COMMIT`, `patches/` applied |
| Architectures | x86_64, aarch64 |
| Patch | `server.py` `host_ok()`: with `LASTBOOK_BEHIND_PROXY=1`, any host name is accepted, so StartOS's `.local`, `.onion` and domain addresses work. The access key check (`lan_ok()`) is unchanged. |
| Entrypoint | Not upstream's `entrypoint.sh`: `startos/main.ts` runs its steps (setup, the library-tools refusal, the access key) as a oneshot and a daemon. |
| Subcontainers | `lastbook-sub` (the `library` oneshot and the server) |

## Volume and Data Layout

| Volume | Mount point | Contents |
|---|---|---|
| `main` | `/data` | `LastbookData/` (the library), `LastbookData.setup/` (setup's work folder while it downloads), `config/` (Lastbook's settings and setup's job record) |
| `startos` | not mounted | `store.json`: chosen pack and state map, and the access key |

## File Models

- `store.json` on the `startos` volume. Seeded on every init without overwriting saved values; the access key is
  generated on the first init. Written by **Choose Library**.
- `LastbookData/derived/lan-key` is overwritten with the stored key at every start, so the addresses StartOS shows
  always work.

## Dependencies

None.

## Network Access and Interfaces

| Interface id | Type | Port | Protocol | Purpose |
|---|---|---|---|---|
| `ui` | ui | 8890 | HTTP | The Lastbook web app and its APIs |

The interface's query string holds the access key (`?key=…`), and the interface is masked. Opening it sets an
HttpOnly cookie for a year. Outbound, the library download goes over the server's normal connection to
`downloads.lastbook.org` only, through Lastbook's own downloader (HTTPS, allow-listed hosts, pinned root
certificates, SHA-256 checks).

## Installation and First-Run Flow

1. On install, StartOS raises the critical **Choose Library** task. Lastbook cannot start until it is done.
2. On start, the `library` oneshot runs upstream's `headless_setup.py install --pack <pack> [--map <ST>]`. It returns
   at once when a library is installed and resumes an interrupted download. The service shows as Starting until
   it finishes; progress is logged once a minute.
3. The server starts with `--lan` and the health check goes green.

## Actions

- **Choose Library** — pack (Small, Medium, All) and state map (ignored with All, which has every state). Only while
  stopped, and only before a library is installed. Changing an earlier choice drops a started download.
- **Access Link** — shows the access key (masked, copyable). Any state.

## Tasks

| Task | Severity | Raised when | Cleared by |
|---|---|---|---|
| Choose Library | critical | Any init while no pack is chosen | Running the action |

## Health Checks

- **Web Interface** — `GET http://localhost:8890/api/health` (loopback needs no key).

## Backups and Restore

Backups hold the `startos` volume only. The library is published data, hundreds of GB, and is downloaded again
after a restore. Lastbook's own settings (`config/`) are not kept, because they include setup's record of the old
download.

## Limitations and Differences

1. The library cannot be switched after install (uninstall and reinstall). Upstream's `headless_setup.py stage`
   flow for newer library releases is not wired up.
2. Chat finds passages but does not write answers: no model server is set up (`MODEL_UPSTREAM` is unused), and the
   pinned local AI is not in the image, as in upstream's container.
3. Keyword search only (no onnxruntime), as in upstream's Linux package and container.
4. The port cannot be changed.

---

## Quick Reference for AI Consumers

```yaml
package_id: lastbook
image: built from Dockerfile (upstream commit LASTBOOK_COMMIT + patches/)
architectures: [x86_64, aarch64]
subcontainers: [lastbook-sub]
volumes:
  main: /data
  startos: not mounted (store.json)
file_models:
  - startos/store.json
startos_managed_env_vars:
  - LASTBOOK_DATA
  - XDG_CONFIG_HOME
  - LASTBOOK_LAN_KEY
  - LASTBOOK_BEHIND_PROXY
dependencies: none
interfaces:
  - id: ui
    type: ui
    port: 8890
    protocol: http
    query: key=<access key>
actions: [choose-library, access-link]
tasks:
  - choose-library: critical (until a pack is chosen)
health_checks:
  - web-interface: GET /api/health
```
