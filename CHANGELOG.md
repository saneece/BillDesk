**Windows app 1.12.6** with **server 1.8.2**.

- **Card payments in the forecast follow what you actually owe.** The next payment for each card is what's owed on it now, from your bank, less anything on a payoff plan, which is shown in its own payments. Later months use the average of that card's payments over the last 6 months, counting what's owed now as this month. With fewer than 3 months to average, later months use what's owed now, and the forecast says more history is needed.

| Download | For |
|---|---|
| `Bill-Desk-Setup-1.12.6.exe` | Every PC, in either setup |
| `Bill-Desk-Server-1.8.2.tar.gz` | The home server, only for the [server setup](https://github.com/saneece/BillDesk/blob/main/docs/server.md) |
| `SHA256SUMS.txt` | Checking your downloads |

The app is unsigned, so Windows may warn you the first time. See [the Windows warning](https://github.com/saneece/BillDesk/blob/main/docs/windows-warning.md).

**Updating:** the server stays at 1.8.2. Update each PC from **Admin › Server and data**, or **Update this PC** on Bill Pay. Every version is listed in the [version history](https://github.com/saneece/BillDesk/blob/main/HISTORY.md).
