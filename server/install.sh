#!/bin/bash
# Installs or updates the Bill Desk server on Debian 12 or newer.
#   sudo ./install.sh                     uses this machine's address
#   sudo ./install.sh 192.168.1.50        uses the address you give
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "Run this with sudo."; exit 1; }
cd "$(dirname "$0")"
ADDR="${1:-}"; ZONE="${BILLDESK_TZ:-America/Chicago}"
[ -f /etc/billdesk/billdesk.env ] && OLD="$(sed -n 's/^BILLDESK_ADDRESS=//p' /etc/billdesk/billdesk.env)" || OLD=""
ADDR="${ADDR:-${OLD:-$(ip -4 route get 1.1.1.1 2>/dev/null | sed -n 's/.* src \([0-9.]*\).*/\1/p')}}"
[[ "$ADDR" =~ ^[A-Za-z0-9.-]+$ ]] || { echo "Couldn't work out this machine's address. Run: sudo ./install.sh 192.168.x.x"; exit 1; }
echo "Installing Bill Desk at $ADDR"
need=(); command -v node >/dev/null || need+=(nodejs); command -v openssl >/dev/null || need+=(openssl); [ -e "/usr/share/zoneinfo/$ZONE" ] || need+=(tzdata)
if [ ${#need[@]} -gt 0 ]; then apt-get update -q; apt-get install -y -q --no-install-recommends "${need[@]}"; fi
[ "$(node -p 'process.versions.node.split(".")[0]')" -ge 18 ] || { echo "Node.js 18 or newer is needed. Debian 12 and 13 include it."; exit 1; }
id billdesk >/dev/null 2>&1 || useradd --system --home-dir /var/lib/billdesk --shell /usr/sbin/nologin billdesk
install -d -m 755 /opt/billdesk; install -d -m 750 -g billdesk /etc/billdesk
# A separate account for the only part that reaches the internet. It can't read the data or the keys.
id billdesk-plaid >/dev/null 2>&1 || useradd --system --user-group --home-dir /nonexistent --shell /usr/sbin/nologin billdesk-plaid
usermod -aG billdesk-plaid billdesk
# Updates from the app: one account downloads and checks them (it can't read the data or keys, or install anything),
# and a root step with no network checks them again and installs them. Nothing to set up and no key to keep.
id billdesk-update >/dev/null 2>&1 || useradd --system --user-group --home-dir /nonexistent --shell /usr/sbin/nologin billdesk-update
install -d -m 755 -o billdesk-update -g billdesk-update /var/lib/billdesk-update
install -m 644 plaid.js plaid-relay.js /opt/billdesk/
install -m 644 server.js store.js rules.js roles.js dates.js verify.js update-fetch.js update-install.js package.json /opt/billdesk/
new=0
if [ ! -s /etc/billdesk/key ]; then
  [ ! -e /var/lib/billdesk/billdesk.dat ] || { echo "Found Bill Desk data but not its key. Put the key back in /etc/billdesk/key first."; exit 1; }
  (umask 077; openssl rand -hex 32 > /etc/billdesk/key); new=1
fi
[ -s /etc/billdesk/tls.key ] || (umask 077; openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 7300 -subj "/CN=billdesk" -keyout /etc/billdesk/tls.key -out /etc/billdesk/tls.crt 2>/dev/null)
chown root:billdesk /etc/billdesk/key /etc/billdesk/tls.key /etc/billdesk/tls.crt; chmod 640 /etc/billdesk/key /etc/billdesk/tls.key; chmod 644 /etc/billdesk/tls.crt
printf 'BILLDESK_ADDRESS=%s\nBILLDESK_PORT=8743\nTZ=%s\n' "$ADDR" "$ZONE" > /etc/billdesk/billdesk.env
install -m 644 billdesk.service billdesk-plaid.service billdesk-fetch.service billdesk-fetch.path billdesk-install.service billdesk-install.path /etc/systemd/system/
systemctl daemon-reload; systemctl enable -q billdesk-plaid billdesk billdesk-fetch.path billdesk-install.path; systemctl restart billdesk-plaid billdesk; systemctl restart billdesk-fetch.path billdesk-install.path
for _ in $(seq 20); do systemctl is-active -q billdesk && [ -e /var/lib/billdesk/billdesk.dat ] && break; sleep .5; done
systemctl is-active -q billdesk || { echo "The server didn't start. See: journalctl -u billdesk -n 30"; exit 1; }
[ -z "${BILLDESK_QUIET:-}" ] || { echo "Bill Desk is running."; exit 0; } # an update from the app: no codes to show
out="$(runuser -u billdesk -- env BILLDESK_ADDRESS="$ADDR" node /opt/billdesk/server.js code)"
echo; echo "Bill Desk is running."; echo; echo "Connection code, paste it into the Windows app:"; sed -n 1p <<<"$out"
setup="$(sed -n 2p <<<"$out")"; [ -z "$setup" ] || { echo; echo "Setup code, used once to create the first Admin:"; echo "$setup"; }
if [ $new = 1 ]; then echo; echo "Recovery key. Save it in your password manager now. Backups can't be opened without it:"; cat /etc/billdesk/key; fi
