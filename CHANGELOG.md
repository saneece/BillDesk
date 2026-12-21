**Windows app 1.12.1** and **server 1.8.1**.

- **Update Bill Desk from the app.** Admins see when a new release is out. **Admin › Server and data › Update** updates the server first, then the PC you're on, which closes and opens again by itself.
- **Anyone who isn't Read-only can update the app on their own PC.** Bill Pay shows **Update this PC** when a newer app is out. Only an Admin can update the server.
- **Only genuine releases are installed.** Before installing anything, the server and the app check GitHub's signed record of how the file was built: by this repository's release workflow, from main, on GitHub's own machines, recorded in Sigstore's public log. A release must also be newer than what's installed. There's no key to create or keep, so a new PC or a rebuilt server needs nothing extra.
- On the server, the download runs under its own account that can't read your data, keys or settings, and the install runs as root with no network access. The Bill Desk service itself only leaves a request.
- Server packages are now built byte-for-byte the same every time, so anyone can rebuild one and compare it with the signed release.
- **Every recorded line can be edited.** Under Accounts, a line with nothing to choose now has an **Edit** button, and every line's details have **Edit** too. Change its name, category and sub category, amount, date, account or confirmation number. A line that came from your bank keeps the bank's amount, date and account; change what it was with **What it was** in its details.
- **Remove a line that didn't happen**, such as a draft Bill Desk expected that never came. Remove can be undone right after.
- **Charges that paid for a pass-through purchase** (such as checking paying PayPal) no longer show as Leave it out. They say **Matched, not counted** and name the purchase they paid for. **Review the match** shows both sides, opens the other one, and if the match is wrong, lets you choose what the charge really was. Both are then counted on their own and aren't matched again.
- **Pick a month or a single day** in Activity to go back and check a charge, such as everything on November 1. Choose Clear to go back to the last 120 days.
- **Choosing a payment on a bill or card keeps the bill's view.** The payment's details are added in their own section at the bottom, with **Hide** to close them.
- **Every other line is shaded** in Activity and What were these?, so it's easy to see where each line ends. Pointing at a line still highlights it, in a color of its own.
- A line matched to a bank charge no longer says it isn't matched when that charge is older than what the app had loaded. The server now sends more of your bank history to the app.

| Download | For |
|---|---|
| `Bill-Desk-Setup-1.12.1.exe` | Every PC, in either setup |
| `Bill-Desk-Server-1.8.1.tar.gz` | The home server, only for the [server setup](https://github.com/saneece/BillDesk/blob/main/docs/server.md) |
| `SHA256SUMS.txt` | Checking your downloads |

The app is unsigned, so Windows may warn you the first time. See [the Windows warning](https://github.com/saneece/BillDesk/blob/main/docs/windows-warning.md).

**Updating a server setup:** this time, update the server to 1.8.1 by hand, the usual way, then the app on each PC. From then on, an Admin can update both from **Admin › Server and data**. App 1.12.1 still works with server 1.7, without updates from the app. Every version is listed in the [version history](https://github.com/saneece/BillDesk/blob/main/HISTORY.md).
