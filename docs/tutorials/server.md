# Tutorial: set up Bill Desk with a home server

In a server setup, a small Linux machine in your home holds the data, and each person uses the Windows app on their own PC.

**You'll need**

- a machine that stays on, running Debian 12 or 13. A virtual machine is fine: 1 CPU, 1 GB of memory and 8 GB of disk.
- a sign-in on it that can use `sudo`
- a Windows 10 or 11 PC for each person
- your password manager open, because the installer shows a key you must save

**Steps:** [1. Prepare](#1-prepare-the-server) · [2. Download](#2-download-both-files) · [3. Install the server](#3-install-the-server) · [4. Connect the first PC](#4-connect-the-first-pc) · [5. Your account](#5-create-the-admin-account) · [6. Bills](#6-add-your-accounts-and-bills) · [7. Add people](#7-add-another-person) · [8. Connect their PC](#8-connect-their-pc) · [9. Keep it private](#9-keep-it-private)

## 1. Prepare the server

1. **Install Debian.** When its installer offers software, tick **SSH server**. When it asks for a root password, leave it blank, so your own sign-in can use `sudo`.
2. **Give it a fixed address.** In your router, reserve an address for the machine. Every PC looks for the server at that address, so it mustn't change.

This tutorial uses the address `192.168.1.50` and a sign-in called `admin`. Use your own in their place.

## 2. Download both files

On your PC, open the [latest release](https://github.com/saneece/BillDesk/releases/latest) and scroll down to **Assets**. Download the files that start with **Bill-Desk-Server** and **Bill-Desk-Setup**.

![The Assets list on the release page, with the server and setup files marked](images/download-both.png)

## 3. Install the server

In these commands, replace `<version>` with the number in the name of the file you downloaded.

On your PC, open **PowerShell** and copy the server file across, then sign in to the server:

```powershell
cd ~\Downloads
scp .\Bill-Desk-Server-<version>.tar.gz admin@192.168.1.50:~/
ssh admin@192.168.1.50
```

You're now typing on the server. Unpack the file and run the installer:

```sh
tar -xzf Bill-Desk-Server-<version>.tar.gz
cd Bill-Desk-Server
sudo ./install.sh 192.168.1.50
```

It ends by showing three things:

![The installer's output, with a connection code, a setup code and a recovery key](images/term-install.png)

| | What it's for | What to do with it |
|---|---|---|
| **Connection code** | Tells each PC where your server is. It isn't a password. | Copy it for step 4. |
| **Setup code** | Creates the first account. It works once. | Copy it for step 5. |
| **Recovery key** | Opens your backups if the server is lost. | **Save it in your password manager now.** |

> Cover the setup code and recovery key if you ever take a screenshot of this.

**Not in US Central time?** The server uses Central time to decide what "today" is. To change it, use your own [time zone name](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones) here, and run it again after each server update, because updating sets it back to Central:

```sh
sudo sed -i 's|^TZ=.*|TZ=America/New_York|' /etc/billdesk/billdesk.env
sudo systemctl restart billdesk
```

Once the recovery key is saved, delete the install files and check that both services are running:

```sh
cd ~ && rm -rf Bill-Desk-Server Bill-Desk-Server-<version>.tar.gz
systemctl is-active billdesk billdesk-plaid
```

Both should say `active`.

![Both services showing active](images/term-check.png)

Type `exit` to leave the server.

## 4. Connect the first PC

1. Run the **Bill-Desk-Setup** file you downloaded. If Windows shows "Windows protected your PC", choose **More info**, then **Run anyway**. ([Why this appears](../windows-warning.md).)
2. Choose **Install**, then **Finish** with **Open Bill Desk** ticked.
3. Under **With a Bill Desk server**, paste the connection code and choose **Connect**.

<img src="images/choose-server.png" width="480" alt="How will you use Bill Desk? with the connection code pasted and Connect marked">

If it says it can't reach the server, check that the PC is on your home network and that both services say `active`.

## 5. Create the Admin account

Enter the **setup code**, your name, a user name and a password of at least 12 characters. Then choose **Create account**. This first account is the **Admin**.

<img src="images/account-server.png" width="480" alt="Create the first account, with the setup code marked">

> **Save the password in your password manager.** If you're the only Admin and forget it, nobody can reset it for you.

## 6. Add your accounts and bills

**Already use Bill Desk on one PC?** Don't type it all in again. Follow [Move from one to the other](moving.md).

**Starting fresh?** This part is the same in both setups. Follow steps 4 to 8 of the Standalone tutorial, then come back:

- [Add your accounts and balances](standalone.md#4-add-your-accounts-and-balances)
- [Add your paychecks](standalone.md#5-add-your-paychecks)
- [Add your bills](standalone.md#6-add-your-bills)
- [Say when you pay](standalone.md#7-say-when-you-pay)
- [Record your first payment](standalone.md#8-record-your-first-payment)

## 7. Add another person

Give each person their own sign-in, so the record shows who paid what.

1. Choose **Admin** at the bottom left, then **Users**, then **Add user**.
2. Enter their name and a user name, and choose a role:
   - **Member** can pay bills, sort activity and add purchases.
   - **Read-only** can look but not change anything.
   - **Admin** can change everything, including people and data.

   <img src="images/add-user.png" width="460" alt="Add user, with a name, user name and the Member role">

3. Bill Desk shows a temporary password **once**. Give it to them privately.

   <img src="images/temp-password.png" width="520" alt="The temporary password for the new person">

4. They need the connection code too. Go to **Admin › Server and data** and choose **Copy code**.

![Server and data, with Copy code marked](images/connection-code.png)

## 8. Connect their PC

On the other person's PC:

1. Install the app and paste the connection code, as in step 4. There's no setup code this time.
2. Sign in with their user name and the temporary password.

   <img src="images/sign-in-server.png" width="440" alt="Signing in to the server">

3. Enter the temporary password once more and choose a new one that only they know.

   <img src="images/own-password.png" width="440" alt="Choose your own password">

They see the same bills you do, with only the buttons their role allows.

![Bill Pay on the second PC, signed in as a Member](images/second-pc.png)

## 9. Keep it private

- **Don't** forward port 8743 on your router, and don't put the server behind a public proxy or tunnel.
- To use Bill Desk away from home, use a VPN into your home network.
- The server makes an encrypted backup every day, but keeps it on the same machine. Copy `/var/lib/billdesk/backups/` somewhere else now and then. You'll need the recovery key to open those backups.

## What next

- [Link your banks with Plaid](plaid.md) so balances and activity come in by themselves. This is optional.
- [Use Bitwarden](bitwarden.md) to fill in payee sign-ins, if you keep your passwords there.
- [Server setup](../server.md) covers updating, backups, restoring and changing the server's address.
- [Using Bill Desk](../using.md) covers budgets, loans, statements and more.
