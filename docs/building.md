# Building from source

The license doesn't allow redistributing builds. These notes are for checking how a release was made, and for development with permission.

## Layout

```
app/          Windows app (Electron)
  main.js     window, connection to the server, Standalone server, payee pages
  ui/         the interface
  edge/       edgeview.exe, a small helper that hosts Microsoft Edge WebView2 for payee pages
  installer/  NSIS script for Bill-Desk-Setup-<version>.exe
server/       Bill Desk server (Node.js, no dependencies)
  server.js   HTTPS API, sessions, users and roles
  rules.js    what may change, and by whom
  plaid.js    sorting bank activity
  plaid-relay.js  reaches Plaid for bank data
  verify.js   checks GitHub's signed build record of a release file (also used by the app)
  update-fetch.js, update-install.js  updates started from the app, with their systemd units
  install.sh  Debian installer
docs/         these guides
tools/        build-release.sh, which builds a release
.github/      the release workflow
```

## Requirements

- Node.js 22
- `x86_64-w64-mingw32-g++` to build `edgeview.exe`
- NSIS 3 (`makensis`) for the installer

The build tools are installed with `npm ci` from `app/package-lock.json`, which records the exact version and hash of each package. Commit that file when you change a version in `app/package.json`.

## Building a release

```sh
sh tools/build-release.sh
```

This builds the server package, `edgeview.exe`, the app and the installer, and writes them with `SHA256SUMS.txt` to `release/`. Set `MAKENSIS` if `makensis` isn't on your path.

## How releases are published

`.github/workflows/release.yml` runs the same script on GitHub Actions. When the app version in `app/package.json` changes on `main`, it publishes a release tagged `v<app version>` with the installer, the server package and the checksums, using `CHANGELOG.md` as the notes. `CHANGELOG.md` holds the current release's notes only; `HISTORY.md` keeps every version. Branches named `test/...` are built but not signed or released. Building and publishing are separate jobs: the one that builds can only read the repository.

## Tests

The automated tests use private household data, so they aren't published.
