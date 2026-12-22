# Tutorial: use Bitwarden for payee sign-ins

If you keep your passwords in [Bitwarden](https://bitwarden.com), Bill Desk can fill them in on payee websites, along with your saved cards. It does this through Bitwarden's own command-line app, called the **CLI**. You install it once and never have to type a command.

**Don't use Bitwarden?** You don't need this. Bill Desk has its own encrypted sign-ins: open **Sign-ins** and leave it on **Bill Desk**.

**You'll need**

- a Bitwarden account and its master password
- two-step login by **authenticator app, email or YubiKey**, if you use two-step login. The CLI doesn't work with Duo or passkeys.
- app version 1.13.3 or later if you run Bill Desk in Standalone

This is set up separately by each person, on each PC.

**Steps:** [1. Download](#1-download-the-cli) · [2. Unzip](#2-put-it-somewhere-it-can-stay) · [3. Connect](#3-show-bill-desk-where-it-is) · [4. Sign in](#4-sign-in-to-bitwarden) · [5. Unlock](#5-unlock-it) · [6. Payee addresses](#6-check-your-payees-addresses) · [7. Pay a bill](#7-pay-a-bill)

## 1. Download the CLI

1. Open [bitwarden.com/download](https://bitwarden.com/download/#command-line-interface) and find **Command Line Interface**. It's near the bottom, and it isn't the same as the desktop app.
2. Choose the **Windows** logo. A zip file named like `bw-windows-<version>.zip` downloads.

<img src="images/bw-download.png" width="620" alt="Command Line Interface on Bitwarden's download page, with the Windows logo marked">

> **Use this download, not npm.** On April 22, 2026, attackers briefly put a tampered copy, version 2026.4.0, on npm. [Bitwarden says](https://community.bitwarden.com/t/bitwarden-statement-on-checkmarx-supply-chain-incident/96127) only people who installed that version from npm in a window of about an hour and a half were affected. Bill Desk refuses to use that version.

## 2. Put it somewhere it can stay

Bill Desk runs this file each time, so don't leave it in Downloads. The easiest way is to open **PowerShell** and paste this, with the version number from your file's name:

```powershell
Expand-Archive "$HOME\Downloads\bw-windows-<version>.zip" "$env:LOCALAPPDATA\Programs\Bitwarden CLI" -Force
```

It puts `bw.exe` in a folder where Bill Desk knows to look.

Rather not use PowerShell? Right-click the zip file, choose **Extract All**, and pick a folder you'll keep, such as a Bitwarden folder in your user folder.

## 3. Show Bill Desk where it is

1. In Bill Desk, open **Sign-ins** and choose **Bitwarden** at the top.
2. If you used the PowerShell command, choose **Look for it on this PC**. Otherwise choose **Choose the file** and pick `bw.exe`.

![Sign-ins with Bitwarden chosen, and the two buttons for finding the file marked](images/bw-choose.png)

Bill Desk shows the version and who signed the file. If it says Windows couldn't confirm who made it, stop, delete the file and download it again from bitwarden.com.

## 4. Sign in to Bitwarden

![Sign in to Bitwarden, with the button marked](images/bw-signin.png)

1. **Only if your account isn't on bitwarden.com:** enter your server's address first and choose **Use this server**. For the European service, that's `https://vault.bitwarden.eu`.
2. Choose **Sign in to Bitwarden**. A black window opens. It's Bitwarden's own, and Bill Desk can't see what you type there.
3. Enter your email address and press Enter.
4. Enter your master password and press Enter. Nothing appears as you type, or only stars. That's normal.
5. If it asks for a two-step or emailed code, enter it.

The window closes by itself when you're signed in. If it says that didn't work, close it and try again.

## 5. Unlock it

Bill Desk now shows **Bitwarden is locked**. Choose **Unlock** and enter your master password.

<img src="images/bw-unlock.png" width="520" alt="Unlock Bitwarden, asking for the master password">

It's passed to Bitwarden's app and isn't saved. The first unlock takes a few seconds.

![Bitwarden is unlocked, with buttons to get changes and to lock](images/bw-open.png)

It locks again when you sign out, close Bill Desk, lock Windows or leave the PC for 15 minutes. You stay signed in, so next time you only unlock.

## 6. Check your payees' addresses

Bill Desk offers a sign-in only on the website it's saved for, so the addresses have to match.

- **In Bitwarden,** each payee's login needs its **website (URI)** filled in.
- **In Bill Desk,** each bill needs its website address. Select the bill on **Bill Pay** and choose **Change website** to see or fix it.

To have card forms filled in as well, save the card in Bitwarden. If payees ask for more than the card itself, add custom fields to it named **Zip**, **Email** and **Phone**.

Bill Desk only reads from Bitwarden. Add and change things in Bitwarden, then choose **Get the latest changes** on the Sign-ins page.

## 7. Pay a bill

1. On **Bill Pay**, select a bill and choose **Pay**. The payee's website opens inside Bill Desk.
2. When the site asks you to sign in, Bill Desk offers the matching sign-in from Bitwarden. Choose **Fill in sign-in**.
3. Check the page and press the site's own sign-in button. Bill Desk fills the boxes but never presses the button for you.

## If something goes wrong

| What you see | What to do |
|---|---|
| Bitwarden's app wasn't found on this PC | Use **Choose the file** and pick `bw.exe` yourself. |
| That isn't Bitwarden's command-line app | You may have picked the desktop app or the zip file. Pick `bw.exe`. |
| Bitwarden has no sign-in for a site | Check both addresses in step 6, then choose **Get the latest changes**. |
| You can't sign in with Duo or a passkey | Turn on an authenticator app or email code in Bitwarden as well, and use that here. |

**To update the CLI,** download the new zip and do step 2 again. **To stop using it,** choose **Sign out of Bitwarden**, then **Bill Desk** at the top of Sign-ins. Nothing in Bitwarden changes.
