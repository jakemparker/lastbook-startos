<p align="center">
  <img src="icon.png" alt="Lastbook Logo" width="21%">
</p>

# Lastbook on StartOS

> Everything not listed in this document should behave the same as upstream
> Lastbook. If a feature, setting, or behavior is not mentioned here,
> the upstream documentation is accurate and fully applicable — see the
> Documentation section of `instructions.md` for links.

[Lastbook](https://github.com/Immortal-Protocols/lastbook) is a community-built offline survival library: guides,
manuals, videos, encyclopedias and an offline map. This package runs its library server version (`server.py`, the
same engine as upstream's container), downloads the chosen library onto the server once, and serves it to every device
on the network through the browser.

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

---

## Image and Container Runtime

Upstream publishes no container image, so the package builds one from a custom Dockerfile that follows upstream's own
container build, with two patches. Everything runs in a single subcontainer.

| What to Document | Value |
|---|---|
| Image source | Custom Dockerfile: upstream source at a pinned commit, `patches/` applied, on the official Python slim image pinned by digest |
| Architectures | x86_64, aarch64 |
| Entrypoint | Custom. Upstream's `entrypoint.sh` is not used: the package runs its steps as the `library` oneshot (setup) and the `primary` daemon (refuses a library holding a `library-data/tools` folder, writes the access key, then `python3 server.py --lan --port 8890`) |
| Patches | `server.py` `host_ok()` also accepts any host name when `LASTBOOK_BEHIND_PROXY=1`, so the `.local`, `.onion` and domain names StartOS's proxy forwards work. Upstream accepts only `localhost` or a bare IP and answers anything else with 403. The access key check is unchanged. `headless_setup.py` also saves setup's progress to `config/Lastbook/setup/progress.json` every few seconds, for the Library Download health check. |

Subcontainers:

- `lastbook-sub` — the `library` oneshot and the server. Attach with `start-cli package attach lastbook -n lastbook-sub`
  to run upstream's tools, for example `python3 /opt/lastbook/packaging/docker/headless_setup.py status`.

## Volume and Data Layout

The library and Lastbook's own settings share one volume; the package's settings sit on a second volume that Lastbook
never sees. There is no database server: the library's search indexes are SQLite files inside it.

| What to Document | Value |
|---|---|
| `main` volume | Mounted at `/data`. `LastbookData/` (the library), `LastbookData.setup/` (setup's work folder, present only while a download runs), `config/Lastbook/` (Lastbook's settings and setup's job record, `setup/job.json`) |
| `startos` volume | Not mounted. `store.json` |
| Database | Embedded SQLite in the library (search, map, places) |

The library takes the pack's installed size (about 8, 68 or 388 GB). While it installs, the zip and the unpacked
library are on disk together, so peak use is about twice that; setup deletes the zip once the library is switched in.

## File Models

The package owns one file, `store.json`, and re-asserts one file of Lastbook's at every start. It writes none of
Lastbook's settings.

- **`store.json`** (`startos` volume): `pack`, `map` and `accessKey`. Defaults are merged in on every init without
  overwriting saved values; `accessKey` is generated on the first init and never rotated. **Choose Library** writes
  `pack` and `map`. A hand edit survives, and invalid values fall back to defaults (`pack` to unset, which raises the
  Choose Library task again).
- **`LastbookData/derived/lan-key`**: overwritten with `accessKey` at every start, so a hand edit or upstream's
  "delete it to change the key" does not survive. Change the key by editing `accessKey` in `store.json` instead.
- **Environment:** the pack and map reach setup as command-line arguments, and the access key reaches the server as
  `LASTBOOK_LAN_KEY`; `LASTBOOK_DATA`, `XDG_CONFIG_HOME` and `HOME` point Lastbook at the `main` volume.

## Dependencies

Lastbook needs no other StartOS service.

None.

## Network Access and Interfaces

Lastbook serves one web interface; every device opens the same app. The library download is the only connection it
makes itself.

| Interface id | Type | Port | Protocol | Purpose |
|---|---|---|---|---|
| `ui` | ui | 8890 | HTTP | The Lastbook web app and its APIs |

- The interface carries the access key as its query string (`?key=…`) and is masked. Opening it sets an HttpOnly
  cookie for a year and redirects to `/`. A request without the key or cookie gets a 403 page asking for the access
  link; that is the symptom of an address opened without `?key=`.
- Requests arrive from StartOS's proxy, never loopback, so every device needs the key, including the server itself.
- Outbound: setup downloads from `downloads.lastbook.org` only, through Lastbook's own downloader (HTTPS, allow-listed
  hosts, pinned root certificates, SHA-256 checks), over the server's normal gateway.

## Installation and First-Run Flow

Upstream's desktop app shows a setup screen; here the choice is a StartOS action and the download runs headless before
the server starts.

1. Install raises the critical **Choose Library** task, so Lastbook cannot start until a pack is chosen.
2. On start, the `library` oneshot runs upstream's `headless_setup.py install --pack <pack> [--map <ST>]`. It logs
   progress once a minute, resumes an interrupted download, retries a failed one, and returns at once when a library
   is installed. The service shows as Starting for the whole download (hours for All); the Library Download health
   check shows its progress.
3. The server starts with the access key already in place; no setup wizard or account exists.

## Actions

Two actions are user-facing; there are no hidden actions.

- **Choose Library**
  - *When:* before the first start (it clears the Choose Library task), or to change the choice before a library has
    finished installing.
  - *Changes:* `pack` and `map` in `store.json`. With All, `map` is stored as none, since All has every state. If an
    earlier choice differs, it deletes setup's job record (`config/Lastbook/setup/`) and work folder
    (`LastbookData.setup/`), discarding a partial download.
  - *Cost:* instant; the download happens on the next start.
  - *Repeat safety:* safe; repeating the same choice keeps a partial download. Unavailable once a library is
    installed.
  - *Next:* start Lastbook and watch the Logs.
  - *Outputs:* none.
- **Access Link**
  - *When:* a device needs the key and its address lost `?key=`, or someone asks for the key.
  - *Changes:* nothing.
  - *Cost:* instant, any state.
  - *Repeat safety:* safe.
  - *Outputs:* the access key (masked, copyable).

## Tasks

The package raises one task, and only until a library is chosen.

| Task | Severity | Raised when | Cleared by |
|---|---|---|---|
| Choose Library | critical | Any init while `store.json` has no `pack` (install, or a hand edit that removed it) | Running **Choose Library**. It returns only if `pack` is removed again. |

## Health Checks

Two checks. The download one runs from the start; the server one only begins once the `library` oneshot has finished,
so a long download is not a failure.

- **Library Download** — reads `config/Lastbook/setup/progress.json` every 5 seconds and shows a text bar: the step
  (Downloading, Checking, Unpacking, Putting in place), the item (the pack's library, then any state map), percent,
  size done and total, speed and time left. Green once `library-data/catalog.json` exists.
  - *Getting ready to download the library*: the oneshot has not saved progress yet (it fetches the manifest first).
  - *Getting ready to carry on with the download*: the saved progress is over 2 minutes old, so setup is not running;
    it carries on at the next start.
  - Failing with *The download stopped: …*: setup failed; the reason is the same as the Logs' `setup failed:` line.
  - Failing with *The download finished but the library is not in place*: setup ended without switching the library
    in; the Logs show why.

- **Web Interface** — HTTP `GET http://localhost:8890/api/health` (loopback, no key needed), no extra grace period.
  - Still *Starting* with the `library` step running: the download is in progress; the Logs show percent and rate.
  - `library` step failed: the Logs end with `setup failed:` and a reason, usually no space left or the download host
    unreachable. Free space or restore the connection, then start again; it resumes.
  - `refusing to start: … library-data/tools exists`: the library folder holds code that a published pack never
    has. Remove that folder.
  - `setup has an unfinished job for …`: the saved download is for another choice. Run **Choose Library** again
    (it clears the old job), or delete `config/Lastbook/setup/job.json`.
  - Web Interface failing after it was healthy: the server crashed; the Logs show the traceback.

## Backups and Restore

Backups copy the `startos` volume wholesale (`ofVolumes`) and nothing else.

- `main` is excluded on purpose: the library is published data of up to hundreds of GB that setup downloads and
  verifies again, and `config/` holds setup's record of the old download, which would wrongly mark the new one done.
- A restored instance keeps its pack, map and access key, so saved addresses keep working; on its first start it
  downloads the library again. Settings saved inside Lastbook on the server, such as update notices, are not restored.

## Limitations and Differences

These differ from upstream, or are unavailable.

1. The library cannot be switched after it is installed; uninstall and reinstall. Upstream's `headless_setup.py stage`
   flow for moving to a newer library release is not wired to an action.
2. Chat finds and links passages but does not write answers: no model server is connected (`MODEL_UPSTREAM` is
   unused), and the pinned local AI is not in the image, as in upstream's container.
3. Search is keyword only (no onnxruntime), as in upstream's Linux package and container.
4. The port cannot be changed.

---

## Quick Reference for AI Consumers

```yaml
package_id: lastbook
image: lastbook # custom Dockerfile build, no registry
architectures: [x86_64, aarch64]
subcontainers: [lastbook-sub]
volumes:
  main: /data
  startos: not mounted
file_models:
  - startos/store.json
startos_managed_env_vars:
  - LASTBOOK_DATA
  - XDG_CONFIG_HOME
  - HOME
  - LASTBOOK_LAN_KEY
  - LASTBOOK_BEHIND_PROXY
dependencies: none
interfaces:
  ui: { type: ui, port: 8890 }
actions:
  - choose-library
  - access-link
tasks:
  - { action: choose-library, severity: critical }
health_checks:
  - download
  - primary
```
