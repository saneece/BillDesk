# Server setup

The server holds the household's data so several PCs can share it. It's meant for your own home network. You run it, you own it, and nobody else ever holds your data.

## What you need

- A Debian 12 or 13 machine that stays on. A small virtual machine works well: 1 CPU, 1 GB of memory, 8 GB of disk.
- A fixed address on your home network, such as a DHCP reservation on your router.
- Node.js 18 or newer. Debian 12 and 13 include it: `sudo apt install nodejs`.
- A sign-in on that machine that can use `sudo`. The examples use a user called `admin`. Use your own.

## Install

Copy the server package to the machine and run the installer:

```sh
# from your PC
scp Bill-Desk-Server-<version>.tar.gz admin@192.168.1.50:~/

# on the server
tar -xzf Bill-Desk-Server-<version>.tar.gz
cd Bill-Desk-Server
sudo ./install.sh 192.168.1.50
```

Use the machine's own fixed address in place of `192.168.1.50`. The installer:

- creates a `billdesk` system account and a separate `billdesk-plaid` account for bank calls
- generates an encryption key and a security certificate
- installs and starts two services, `billdesk` and `billdesk-plaid`
- prints a **connection code**, a one-time **setup code** and a **recovery key**

**Save the recovery key in your password manager.** Backups can't be opened without it.

When it finishes, clean up:

```sh
cd ~ && rm -rf Bill-Desk-Server Bill-Desk-Server-<version>.tar.gz
```

## Connect the first PC

1. Install the Windows app from [Releases](https://github.com/saneece/BillDesk/releases/latest).
2. Open it, choose **With a Bill Desk server** and paste the connection code.
3. Enter the setup code and create the first account. It's the Admin.

## Connect more PCs

On each PC, install the app and paste the same connection code. An Admin can copy it any time from **Admin › Server and data**. Add each person under **Admin › Users**. They get a temporary password and choose their own when they first sign in.

The connection code holds the server's address and its certificate fingerprint, not a password. The app talks only to the server whose certificate matches, over TLS 1.3.

## Keep it private

- **Don't** forward port 8743 on your router, or put the server behind a public proxy, tunnel or reverse proxy.
- The server refuses connections from addresses outside private home networks.
- If you want to reach it away from home, use a VPN into your home network.

## Everyday commands

```sh
systemctl is-active billdesk billdesk-plaid      # both should say "active"
sudo journalctl -u billdesk -n 30 --no-pager      # recent messages, if something is wrong
```

## Updating

Back up first, then run the newer installer. Your data, key and certificate are kept, so PCs don't need a new connection code.

```sh
# from your PC
scp Bill-Desk-Server-<version>.tar.gz admin@192.168.1.50:~/

# on the server
sudo cp -a /var/lib/billdesk/billdesk.dat ~/billdesk-before-<version>.dat
tar -xzf Bill-Desk-Server-<version>.tar.gz
cd Bill-Desk-Server
sudo ./install.sh 192.168.1.50
systemctl is-active billdesk billdesk-plaid
sudo journalctl -u billdesk -n 5 --no-pager | grep listening
cd ~ && rm -rf Bill-Desk-Server Bill-Desk-Server-<version>.tar.gz
```

The last check should show `Bill Desk <version> is listening`. Then update the Windows app on each PC. Release notes say when a new app needs a new server, or the other way round.

## Where things are

| What | Where |
|---|---|
| Data, encrypted | `/var/lib/billdesk/billdesk.dat` |
| Daily encrypted backups | `/var/lib/billdesk/backups/` |
| Encryption key | `/etc/billdesk/key` |
| Certificate | `/etc/billdesk/tls.crt` and `tls.key` |
| Program | `/opt/billdesk/` |

The key sits on the same machine so the server can start on its own. The encryption protects a copied disk, backup or data file. It doesn't protect against someone with root on the server.

## Restoring a backup

```sh
sudo systemctl stop billdesk
sudo ls /var/lib/billdesk/backups/
sudo install -m 600 -o billdesk -g billdesk /var/lib/billdesk/backups/billdesk-<date>.dat /var/lib/billdesk/billdesk.dat
sudo systemctl start billdesk
```

To restore onto a new machine, install the server there as usual. Then swap in your recovery key and the backup:

```sh
sudo systemctl stop billdesk
echo '<recovery key>' | sudo install -m 640 -o root -g billdesk /dev/stdin /etc/billdesk/key
sudo install -m 600 -o billdesk -g billdesk ~/billdesk-<date>.dat /var/lib/billdesk/billdesk.dat
sudo systemctl start billdesk
```

The new machine has a new certificate, so paste its new connection code on each PC.

## If the address changes

Run `sudo ./install.sh NEW-ADDRESS` from the server package, then paste the new connection code on each PC.

## Banks

`billdesk-plaid` is the only part that uses the internet. It calls out to Plaid on port 443, and nothing can call in. It runs under its own account and can't read your data or the key. See [Linking banks](banks.md).
