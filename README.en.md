_[日本語版はこちら / Japanese version](README.md) (the reference for the latest project notes)_

# Chummer Web

An unofficial Shadowrun 5th Edition character creator for the browser. Not affiliated with Catalyst Game Labs or The Topps Company.

**[Open Chummer Web in English](https://chummer-web.millionskenken.org/?lang=en)** · [Illustrated player guide](https://kenken-trpg.github.io/chummer-web/en/) · [File and compatibility guide](docs/player-files.en.md)

No install or account is required to play on the hosted site. Docker is for running your own copy.

## Your first runner

1. Select **+ New character** from the roster and enter a name. Coming from Chummer5a? Use **Load (JSON/.chum5/.xlsx)** with your `.chum5` or `.chum5lz` instead. Keep the original and read the import report.
2. In **Priority**, choose sourcebooks with your GM and pick Priority, Sum to Ten, Karma or Life modules (experimental). Set a metatype, allocate attributes and skills, then add qualities, equipment and contacts.
3. Use **Check** to find remaining issues. Preview **Sheet** or print a PDF. When you are ready to track rewards and advancement, choose **Finish chargen (career)** and review the carryover.
4. **Save JSON** before leaving. Your roster lives in this browser’s IndexedDB. Clearing site data can erase it. The server processes calculations and conversions without keeping a roster. To move everyone, choose **Character list → Back up all characters**.

![English editor showing the sample ork Kite, the creation tabs and the budget summary](frontend/public/manual/en/img/overview.webp)

| I want to… | Where to start |
| --- | --- |
| Follow a build with screenshots | [Quick start](https://kenken-trpg.github.io/chummer-web/en/#start) |
| Import a desktop save | [Chummer5a migration](docs/player-files.en.md#chummer5a) |
| Make a mage, technomancer or A.I. | [Special builds](https://kenken-trpg.github.io/chummer-web/en/#special) |
| Send a sheet to my GM | [Read-only snapshots and privacy](docs/player-files.en.md#sharing) |
| Play on Foundry | [Export FVTT and Chummer/Data Import](docs/player-files.en.md#foundry-vtt) |
| Recover a character or fix an import | [Troubleshooting](https://kenken-trpg.github.io/chummer-web/en/#faq) |
| Run my own server | [Docker setup](#running-it-docker) |

## A note on language

[English](https://chummer-web.millionskenken.org/?lang=en) · [Japanese](https://chummer-web.millionskenken.org/?lang=ja) · [Automatic](https://chummer-web.millionskenken.org/)

The first `lang` value (`en` or `ja`) takes priority over your saved choice, followed by your browser’s first language. Japanese (`ja` or `ja-*`) selects Japanese. All other or unknown languages default to English. Previously, everyone without a saved choice started in Japanese.

Opening a link leaves your saved preference unchanged. Switching languages updates both the URL and your preference. New read-only share links include the current display language.

The interface ships in Japanese and English, switchable in the top bar. Japanese is the reference locale. Both languages have an illustrated guide under **How to use**.

In English you get the app's own copy (tabs, buttons, panels, the character sheet including its print layout, and the creation-check messages) plus catalog entries under their original English names, since the Chummer data files are English and the Japanese translation is an overlay on top. The rules engine reports a key and its parameters rather than a sentence, so its wording lives in the frontend dictionary and follows the language switch.

**The Cocofolia and Udonarium exports follow the UI language too**, but default to Japanese: both are Japanese VTTs and the exported piece is pasted into a Japanese table's room. The dice commands themselves are BCDice syntax and read the same either way.

[`docs/i18n.md`](docs/i18n.md) explains the two string layers and how to add a locale.

## Credits and licensing

Game data and the base translations come from [chummer5a/chummer5a](https://github.com/chummer5a/chummer5a) (GPL-3.0) — its `Chummer/data` and `Chummer/lang` trees. This project is GPL-3.0 as well. The Japanese terminology overlay in `backend/data/ja_overrides/` is mostly hand-translated against the SR5 glossary, with some proper nouns from chumJA (Chummer's SR4-era Japanese translation) and terms cross-checked against [shadowrun5eja](https://github.com/MiyabiRouga/shadowrun5eja) (a Japanese localisation for Foundry VTT's SR5e system). See [`NOTICE.txt`](NOTICE.txt) for the full attribution.

## Running it (Docker)

Docker (Docker Desktop or equivalent) is the only requirement.

```bash
git clone https://github.com/kenken-trpg/chummer-web.git
cd chummer-web
cp .env.example .env      # optional — to change ports or limits
make up                   # → http://localhost:8080
```

`make up` builds the image from this checkout and starts it. The first build takes a few minutes; after that the layer cache makes it seconds. Without `make`, `docker compose up -d` is the same thing.

Building every time is what keeps the image and `compose.yaml` in step. With "reuse whatever image is on the host" an image predating the container hardening stayed in use and the container stopped coming up at all (`caddy: EPERM`) — the capability drop and the matching Dockerfile change ship together.

| Command       | What it does                             |
| ------------- | ---------------------------------------- |
| `make up`     | Start it (`http://localhost:8080`)       |
| `make down`   | Stop it                                  |
| `make logs`   | Follow the logs                          |
| `make update` | `git pull`, rebuild, restart             |
| `make doctor` | Pre-flight check (Docker, free ports, …) |

The Chummer game data is fetched at image build time and bundled, pinned to a specific upstream commit — so running the container needs no network access.

### On Windows

Docker Desktop (WSL2 backend) runs it as-is. From PowerShell:

```powershell
git clone https://github.com/kenken-trpg/chummer-web.git
cd chummer-web
Copy-Item .env.example .env   # optional
docker compose up -d          # → http://localhost:8080
```

There is no `make` on Windows, so run the targets above directly
(`docker compose down` / `logs -f` / `up -d --build`). Nothing stands in for `make doctor`.

**Once, before cloning**, turn off the newline rewriting:

```powershell
git config --global core.autocrlf input
```

This repository ships a `.gitattributes`, so a current Git needs neither — but it cannot fix a
checkout already cloned with CRLF. Re-materialise that one with
`git rm --cached -r . && git reset --hard`. Left as CRLF, the shebang of a shell script the image
build runs is broken and the build fails.

The no-Docker development setup (next section) assumes `bash`, so on Windows **WSL** is the
straightforward place to work. Git Bash gets you the shell but not the targets: Git for Windows
ships no `make`, so read the one-liner off the `Makefile` and run it directly. The venv's Windows
layout (`Scripts/` rather than `bin/`) is something `make` and `playwright.config.ts` work out for
themselves.

## Putting it on the web (localhost + Cloudflare Tunnel)

How to publish an instance running on your own PC or server without opening any ports.
`cloudflared` connects out over 443 only, so there is nothing to configure on the router.

### 1. Run it on localhost

Start it as in "Running it (Docker)" above and check that http://localhost:8080 opens.
`compose.yaml` publishes the port on `127.0.0.1` only, so nothing on the LAN reaches it directly — only the tunnel does.

Before going public, put back the limits that are loosened for local use. In `.env`:

```bash
RATE_LIMIT=120/minute
IMPORT_RATE_LIMIT=20/minute
# the URL import is the only outbound route, so it has its own limits (per caller / in total)
SHEET_URL_RATE_LIMIT=5/minute
SHEET_URL_TOTAL_RATE_LIMIT=60/minute
# behind Cloudflare, set TRUST_CLOUDFLARE_IP=1 (reads cf-connecting-ip)
# behind your own proxy, set TRUSTED_PROXY_HOPS to 1 or 2
```

Run `make up` again to apply them.

### 2. Install cloudflared

```bash
brew install cloudflared            # macOS
# Linux / Windows: https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/
cloudflared --version
```

### 3a. Quick try: a temporary URL (no account needed)

```bash
cloudflared tunnel --url http://localhost:8080
```

The printed `https://<random>.trycloudflare.com` is the public URL. Ctrl-C stops it, and the
URL changes every run — good for sharing it for one session.

### 3b. Permanent: your own domain (needs a Cloudflare account and a domain)

This assumes the domain's DNS is on Cloudflare. Replace `chummer.example.com` with your hostname.

```bash
cloudflared tunnel login                                   # authenticate in the browser → ~/.cloudflared/cert.pem
cloudflared tunnel create chummer                          # prints the tunnel ID, writes ~/.cloudflared/<ID>.json
cloudflared tunnel route dns chummer chummer.example.com   # creates the DNS CNAME
```

Create `~/.cloudflared/config.yml` (replace `<ID>` and `<user>`):

```yaml
tunnel: <ID>
credentials-file: /Users/<user>/.cloudflared/<ID>.json # /home/<user>/... on Linux
ingress:
  - hostname: chummer.example.com
    service: http://localhost:8080
  - service: http_status:404
```

```bash
cloudflared tunnel run chummer      # runs in the foreground → https://chummer.example.com
```

Once it works, have it start with the OS:

```bash
sudo cloudflared service install    # registers a service from config.yml (macOS: launchd / Linux: systemd)
```

The Linux systemd service reads `/etc/cloudflared/config.yml`, so copy `config.yml` and `<ID>.json` there
and fix the `credentials-file` path. The app itself is `restart: unless-stopped`, so it comes back with Docker.

### 4. Check and clean up

- `https://chummer.example.com/api/health` answering `{"ok":true}` means it is reachable.
- For a small group, put **Zero Trust → Access** (Cloudflare dashboard) in front of the hostname with a login (e.g. email one-time PIN). That removes anonymous access entirely.
- To stop: Ctrl-C `cloudflared` (or `sudo cloudflared service uninstall` if you installed the service), and `make down` for the app.
  To remove the tunnel for good, `cloudflared tunnel delete chummer` and delete the DNS CNAME.

Characters are stored in the browser, so publishing it does not leave any characters on the server.
See [`docs/deploy.md`](docs/deploy.md) for the environment variables and other deploy targets.

## Running it without Docker (for development)

Python 3.11+ and Node 22.12+ (CI and Docker run 24.x). On Windows, Docker is the easier path.

```bash
make setup       # backend venv + npm install
make data        # fetch the Chummer game data into backend/vendor/ (gitignored)
make dev         # API on :8000 and the Next dev server on :3000; Ctrl-C stops both
```

Then open http://localhost:3000. Without `make`, each target is a one-line command in the `Makefile`.

## Importing `.chum5`

Chummer5a saves (`.chum5` and `.chum5lz`) can be imported. This is best-effort: anything the catalog cannot resolve is skipped and listed for you after the import. If a `.chum5lz` will not decompress, re-save it uncompressed as `.chum5` from Chummer.

## Exporting to a VTT

For Foundry VTT with shadowrun5e, use **Export → Export FVTT** and then **Chummer/Data Import** in the Actors directory. See the [import instructions and known omissions](docs/player-files.en.md#foundry-vtt).

### Cocofolia and Udonarium

A character can go out as a piece for Cocofolia or Udonarium. Both target BCDice's
`ShadowRun5` dice syntax.

- **Cocofolia**: copied to the clipboard — paste it into the room. Every test comes
  out as a finished number.
- **Udonarium**: a `.zip`, which goes in either way (dropped on the table, or through
  「ZIP読込」; a bare xml only works by dropping). A portrait rides along and becomes
  the piece's picture. The chat palette is a hybrid: attributes, weapons, magic and
  the Matrix are variables — `//敏捷力=5` defines one and `{敏捷力}` reads it — so the
  table can retune a pool without re-exporting, while the skill list and the odd tests
  are plain numbers.
- **The retinue**: every bound spirit, registered sprite, vehicle and drone as a piece
  of its own, one `.zip` per kind. A vehicle or drone piece carries all three of SR5's
  ways of driving one (by hand, remote or jumped in, and autonomous) as separate
  blocks, with an attack for each mounted gun in each of them. The piloting skill is a
  single variable starting at the best one the runner has, since which skill a drone
  wants is not in the data; the others are defined too, so switching is one line.

## Importing and exporting the character-sheet template

The app reads the “[SR5] character sheet template” by Nenousa (音の兔), published
on the unofficial Japanese Shadowrun 5th wiki. **That template is the only one
supported** — general Excel workbooks and other character sheets will not load.

- **From a file**: in the sheet, `File > Download > .xlsx`, then open the saved
  file here.
- **From a URL**: paste a `https://docs.google.com/spreadsheets/d/…` address into
  the toolbar's URL import (Google Sheets URLs only). Only sheets shared with
  **“anyone with the link”** can be read, since they are fetched without an
  account. A sheet that stays private has to go through the file route above.
- **Exporting**: the `.xlsx` export. The template itself is not bundled, so what
  comes out is a workbook that matches it in sheet names and input-cell
  positions. Before exporting you get a list of what a re-import would change.

The gear sheet is free-form text, so rows that could not be resolved are brought
to you after the import with the candidates that were considered.

A character whose growth log (`成長ログ`) has rows is imported in **career mode**,
with its reward history shown in the sidebar. This does not change the creation
math: the career baseline is whatever the ratings were at import time, so
anything already paid for on the sheet is not charged again at creation prices.
An empty log imports the character as still being created.

The template is updated from time to time, so a development script comes with the
repo to check whether the importer still keeps up (`make template-watch`). It
compares `backend/scripts/template_baseline.json` — which records only what the
importer relies on: cell positions, the choices in the validation lists, where
the headings sit — against the sheet as currently published, and lists the
differences alongside the name of the code that would have to change. Once a
change has been taken in, `--update` moves the baseline.

> The URL route is the only part that needs outbound HTTPS from the server to
> `docs.google.com`. If egress is restricted, this one feature stops working and
> nothing else is affected.

## Tests and checks

```bash
make check       # the same as CI: ruff / pytest / mypy / tsc / eslint / prettier / build
```

## Layout and developer docs

```
backend/    FastAPI + the rules engine (compute() in app/engine/compute is the core). Stateless
frontend/   Next.js 16 App Router + React 19. Characters live in IndexedDB
deploy/     Caddyfile + supervisord.conf (the in-container process layout)
docs/       Character creation walkthrough, architecture, data pipeline, deployment, how to add a rule
```

- [`CONTRIBUTING.md`](CONTRIBUTING.md) — setup, conventions, how to open a PR
- [`SECURITY.md`](SECURITY.md) — reporting a vulnerability (GitHub private vulnerability reporting)
- [Video walkthrough](https://www.youtube.com/watch?v=apdx_Ii-y9k) (YouTube, about two minutes, in Japanese) — character creation from start to export.
  How it is recorded: [`scripts/README.md`](scripts/README.md#youtube-walkthrough)
- [`docs/chargen.md`](docs/chargen.md) — walking one runner through creation: which screen does what (written in Japanese)
- [`docs/architecture.md`](docs/architecture.md) — data flow, `<bonus>` nodes and `effects`, the API surface
- [`docs/deploy.md`](docs/deploy.md) — Docker, Cloud Run / Fly / Cloudflare Containers, or self-hosting behind a Cloudflare Tunnel
- [`docs/adding-rules.md`](docs/adding-rules.md) — recipes for a new modifier, item field, tab or validation
- [`docs/data-pipeline.md`](docs/data-pipeline.md) — fetch → vendor → translation overlay
- [`docs/i18n.md`](docs/i18n.md) — the two UI-string layers and how to add a locale (written in Japanese)
- [`docs/share-link.md`](docs/share-link.md) — the read-only share link (`/share?lang=en#c=…`): format and validation
- [`docs/exports.md`](docs/exports.md) — the export guide: what each format carries, how to import it, known limits
- [`docs/life-modules.md`](docs/life-modules.md) — the life-module method: how it works and how much of it is covered
- Where each creation path stands (checked against Chummer, and what is left):
  [`docs/ai-chargen.md`](docs/ai-chargen.md) (A.I.),
  [`docs/shapeshifter-chargen.md`](docs/shapeshifter-chargen.md) (shapeshifters),
  [`docs/centaur-chargen.md`](docs/centaur-chargen.md) (centaurs)
- [`docs/role-and-roll.md`](docs/role-and-roll.md) — Role&Roll issues as books you tick, and whose translation wins
- [`docs/cyberdeck-construction.md`](docs/cyberdeck-construction.md) — deck programs, modules and electronic modifications
- [`docs/quality-levels.md`](docs/quality-levels.md) — rated qualities, and what Chummer5a does with them
- [`docs/translation-glossary.md`](docs/translation-glossary.md) — the Japanese glossary (generated), with the
  [`banned-terms`](docs/translation-banned-terms.md), [`mismatches`](docs/translation-glossary-mismatches.md)
  and [`import`](docs/translation-import-report.md) reports
- [`docs/TODO.md`](docs/TODO.md) — development candidates and what is on hold
- [`docs/plans/`](docs/plans/) — working notes from refactors that have already landed (history, not current state)

Most of `docs/` is written in Japanese; `docs/architecture.md`, `docs/deploy.md`,
`docs/adding-rules.md` and `docs/data-pipeline.md` are in English. Code, comments and commit messages are
in English.

Contributions are welcome. For a rules change, cite the SR5 page number (or the supplement), and where the book is ambiguous, match Chummer5a's behaviour.
