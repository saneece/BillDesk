#!/bin/sh
# Builds the release files into ./release: the Windows installer, the server package and SHA256SUMS.txt.
# Used by the GitHub release workflow and for test builds. Needs Node.js 22, x86_64-w64-mingw32-g++ and makensis.
set -eu
cd "$(dirname "$0")/.."
APP=$(node -p "require('./app/package.json').version")
SRV=$(node -p "require('./server/package.json').version")
MAKENSIS=${MAKENSIS:-makensis}
rm -rf release app/dist && mkdir -p release/Bill-Desk-Server
cp server/*.js server/package.json server/*.service server/*.path server/install.sh server/README.txt release/Bill-Desk-Server/
chmod 755 release/Bill-Desk-Server/install.sh
# byte-for-byte the same wherever it is built, so a local build can be checked against the signed one
chmod 644 release/Bill-Desk-Server/*; chmod 755 release/Bill-Desk-Server/install.sh
tar --sort=name --mtime=2000-01-01T00:00:00Z --owner=0 --group=0 --numeric-owner --format=gnu -cf - -C release Bill-Desk-Server | gzip -n -9 > "release/Bill-Desk-Server-$SRV.tar.gz"
rm -rf release/Bill-Desk-Server
cd app
# exactly the packages in package-lock.json, each checked against its recorded hash, and none may run a script while installing
[ -d node_modules ] || npm ci --ignore-scripts --no-audit --no-fund
sh edge/build.sh
npm run bundle-server
npx electron-builder --win dir --x64 --publish never
cd installer && "$MAKENSIS" -V2 -DVERSION="$APP" billdesk.nsi && cd ../..
cp "app/dist/Bill-Desk-Setup-$APP.exe" release/
cd release && sha256sum "Bill-Desk-Setup-$APP.exe" "Bill-Desk-Server-$SRV.tar.gz" > SHA256SUMS.txt && cat SHA256SUMS.txt
