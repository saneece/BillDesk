**Windows app 1.11.0** and **server 1.7.0**.

- **Choosing what something was is now two steps.** The first list shows every category, plus card payments, income, moves and Leave it out. Pick a category and a second list shows its sub categories, with **New sub category…** to add one on the spot. Subscriptions is an ordinary category like the rest.
- **Interest earned** is its own kind of income, apart from Other income. Interest into checking, savings or investment accounts is sorted as Interest earned by itself, and interest already recorded moves over.
- **Details for every line of activity.** Select any line under Accounts to see what the bank sent, what Bill Desk recorded and how it was sorted. Purchases made through a pass-through account show the matching charge on the account it draws on.
- A bill that drafts by itself now says **not seen at the bank yet** when its due date has passed and no charge has arrived, instead of looking paid.
- Bills can be paid from a pass-through account (such as PayPal), so a subscription paid through PayPal is expected there and not on checking.
- The first-run choice says plainly what each setup means: **On this PC only, no server** keeps all data on that PC, encrypted, and opens only for your Windows user.
- Standalone never stores data unencrypted: if Windows can't protect the key, Bill Desk says so instead of setting up. It uses Electron's newer key protection calls, ahead of the old ones being removed.
- Releases are now built and published automatically from this repository.

| Download | For |
|---|---|
| `Bill-Desk-Setup-1.11.0.exe` | Every PC, in either setup |
| `Bill-Desk-Server-1.7.0.tar.gz` | The home server, only for the [server setup](https://github.com/saneece/BillDesk/blob/main/docs/server.md) |
| `SHA256SUMS.txt` | Checking your downloads |

The app is unsigned, so Windows may warn you the first time. See [the Windows warning](https://github.com/saneece/BillDesk/blob/main/docs/windows-warning.md).

**Updating a server setup:** update the server to 1.7.0 first, then the app on each PC. App 1.11.0 still works with server 1.6, without Interest earned. Every version is listed in the [version history](https://github.com/saneece/BillDesk/blob/main/HISTORY.md).
