# ScaredyCat backend

Serves movies and their jump scares to the [ScaredyCat app](https://github.com/nehoraigold/scaredy-cat), which warns people before each jump scare.

**Status:** the server runs and can be shared with the owner's iPhone over Tailscale, but there's no command to import movies yet. See the [open issues](https://github.com/nehoraigold/scaredy-cat-backend/issues).

## Setup

You need [nvm](https://github.com/nvm-sh/nvm). From the repo root:

```bash
nvm install    # the Node version in .nvmrc
npm ci
npm run check  # formatting, lint, types and tests: the same checks as CI
```

## Run the server

| Command         | Who can reach it                           |
| --------------- | ------------------------------------------ |
| `npm start`     | Only this computer                         |
| `npm run share` | Also the devices in your Tailscale network |

Press Ctrl+C to stop the server and the sharing. The database is created the first time, with no movies in it.

### Set up sharing

You need to do this once:

1. **Install [Tailscale](https://tailscale.com/download)** on the Mac and the iPhone, and sign in to the same account on both.
2. **Check the Mac's name** on Tailscale's [Machines page](https://login.tailscale.com/admin/machines), and rename it if it's private. The next step puts it in a permanent public log.
3. **Turn on HTTPS:** on the [DNS page](https://login.tailscale.com/admin/dns), turn on MagicDNS and HTTPS Certificates.
4. **Run `npm run share`** and open the address it prints on the iPhone. The first time can take a moment, while Tailscale gets a certificate.

For the app, `BACKEND_URL` is that address without `movies`, such as `https://<mac-name>.<tailnet-name>.ts.net/v1/`. Never commit the real address.

The Mac must be awake. A MacBook on battery soon goes to sleep, so keep it plugged in with the lid open.

### Settings

Set these as environment variables:

| Setting         | Default                                                       |
| --------------- | ------------------------------------------------------------- |
| `PORT`          | `8787`                                                        |
| `DATABASE_PATH` | `~/Library/Application Support/ScaredyCat/scaredy-cat.sqlite` |
| `BACKUP_FOLDER` | `ScaredyCat Backups` in iCloud Drive                          |

### Restore a backup

When the server starts and the database has changed since the last backup, it adds a new one. It keeps the last 10.

1. Stop the server.
2. In Finder, open `ScaredyCat Backups` in iCloud Drive. The names start with the date and time, in UTC.
3. Copy the backup you want over the database file, and keep the database's name.

## Docs

- [`CLAUDE.md`](CLAUDE.md): how to work in this repo
- [`docs/API.md`](docs/API.md): the API format
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): code rules and agreed direction
