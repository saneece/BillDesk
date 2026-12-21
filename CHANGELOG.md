**Windows app 1.11.1** and **server 1.7.1**.

- **Every recorded line can be edited.** Under Accounts, a line with nothing to choose now has an **Edit** button, and every line's details have **Edit** too. Change its name, category and sub category, amount, date, account or confirmation number. A line that came from your bank keeps the bank's amount, date and account; change what it was with **What it was** in its details.
- **Remove a line that didn't happen**, such as a draft Bill Desk expected that never came. Remove can be undone right after.
- **Charges that paid for a pass-through purchase** (such as checking paying PayPal) no longer show as Leave it out. They say **Matched, not counted** and name the purchase they paid for. **Review the match** shows both sides, opens the other one, and if the match is wrong, lets you choose what the charge really was. Both are then counted on their own and aren't matched again.
- **Pick a month or a single day** in Activity to go back and check a charge, such as everything on November 1. Choose Clear to go back to the last 120 days.
- **Every other line is shaded** in Activity and What were these?, so it's easy to see where each line ends. Pointing at a line still highlights it, in a color of its own.
- A line matched to a bank charge no longer says it isn't matched when that charge is older than what the app had loaded. The server now sends more of your bank history to the app.

| Download | For |
|---|---|
| `Bill-Desk-Setup-1.11.1.exe` | Every PC, in either setup |
| `Bill-Desk-Server-1.7.1.tar.gz` | The home server, only for the [server setup](https://github.com/saneece/BillDesk/blob/main/docs/server.md) |
| `SHA256SUMS.txt` | Checking your downloads |

The app is unsigned, so Windows may warn you the first time. See [the Windows warning](https://github.com/saneece/BillDesk/blob/main/docs/windows-warning.md).

**Updating a server setup:** update the server to 1.7.1 first, then the app on each PC. App 1.11.1 still works with server 1.7.0, without the way to undo a wrong pass-through match. Every version is listed in the [version history](https://github.com/saneece/BillDesk/blob/main/HISTORY.md).
