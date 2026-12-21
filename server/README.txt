Bill Desk home server

INSTALL on a Debian 12 or 13 virtual machine (1 CPU, 1 GB memory and 8 GB disk is plenty):
  tar xzf Bill-Desk-Server.tar.gz
  cd Bill-Desk-Server
  sudo ./install.sh
Give the VM a fixed address first. To choose the address yourself: sudo ./install.sh 192.168.1.50
The installer prints a connection code, a one-time setup code and a recovery key.
Save the recovery key in your password manager. Backups cannot be opened without it.

KEEP IT PRIVATE
Don't forward port 8743 on your router or put it behind a public proxy or tunnel.
The server also refuses any address outside your home network.

WHERE THINGS ARE
  /var/lib/billdesk           encrypted data, and daily encrypted copies in backups/
  /etc/billdesk/key           the key that opens them
The key sits on the same machine so the server can start by itself. Encryption protects a copied
disk, backup or data file. It does not protect against someone who has root on this VM.

EVERYDAY
  sudo systemctl status billdesk          is it running?
  sudo journalctl -u billdesk -n 30       what went wrong?
  Update: in the app, Admin, Server and data, choose Update. Or unpack the new version and run
  sudo ./install.sh again. Either way your data is kept.

UPDATES FROM THE APP
  The server only installs a release that GitHub signed as built by Bill Desk's own release workflow
  from its main branch, and only one newer than what's installed. Nothing to set up, no key to keep.
  billdesk-fetch    downloads and checks it, as its own account that can't read your data or install anything
  billdesk-install  checks it again with no network access, then runs its install.sh as root
  sudo journalctl -u billdesk-fetch -u billdesk-install -n 40     what happened during the last update
  If the VM's address changes: sudo ./install.sh NEW-ADDRESS, then use the new connection code on each PC.

RESTORE A BACKUP
  sudo systemctl stop billdesk
  sudo install -m 600 -o billdesk -g billdesk /var/lib/billdesk/backups/billdesk-DATE.dat /var/lib/billdesk/billdesk.dat
  sudo systemctl start billdesk

BANKS (Plaid)
  billdesk-plaid.service is the only part that uses the internet. It calls out to production.plaid.com and
  nothing can call in. It runs under its own account and can't read the data or the key.
  If banks can't be reached: sudo journalctl -u billdesk-plaid -n 30
  Your network must let this VM reach the internet on port 443.
