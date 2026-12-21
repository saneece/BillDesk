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
  plaid-relay.js  the only part that reaches the internet
  install.sh  Debian installer
docs/         these guides
```

## Requirements

- Node.js 22
- `x86_64-w64-mingw32-g++` to build `edgeview.exe`
- NSIS 3 (`makensis`) for the installer

## Server package

```sh
mkdir -p dist/Bill-Desk-Server
cp server/*.js server/package.json server/*.service server/install.sh server/README.txt dist/Bill-Desk-Server/
tar -czf dist/Bill-Desk-Server-$(node -p "require('./server/package.json').version").tar.gz -C dist Bill-Desk-Server
```

## Windows app

```sh
cd app
npm install
sh edge/build.sh            # builds edge/build/edgeview.exe
npm run bundle-server       # copies the server into the app for Standalone
npx electron-builder --win  # builds dist/win-unpacked
cd installer
makensis -DVERSION=$(node -p "require('../package.json').version") billdesk.nsi
```

The installer is written to `app/dist/Bill-Desk-Setup-<version>.exe`.

## Tests

The automated tests use private household data, so they aren't published.
