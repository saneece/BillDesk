**Windows app 1.13.0** and **server 1.9.0**.

- **Choose when each bill is paid.** Pay each bill on its due date, or most on one day of the month. Any bill or credit card can be different: on its due date, or on a day of its own, such as a mortgage on the 1st with everything else on the 15th. Bill Pay, the calendar and the forecast all follow it.
- **Bill Desk asks instead of assuming.** A new install asks once your bills are in, with a place to check each bill's next due date. Until you choose, it goes by due dates. A household from before this release keeps its bill day and is asked once whether it's right for every bill. Change it any time with **Change** on Bill Pay, or in **Admin › Server and data**.
- **Bill Pay groups what's coming up by the day you pay it.** Things with their own day show up two weeks ahead, and Pay starts with the next day's.
- **Cards use the due date from your bank.** If a card is paid on its due date and your bank hasn't sent one, Bill Desk asks for a day.
- **The forecast no longer counts a bill as going out today just because the bill day passed**, once that bill has its own day.
- **Card payments in the forecast follow what you actually owe.** The next payment for each card is what's owed on it now, from your bank, less anything on a payoff plan, which is shown in its own payments. Later months use the average of that card's payments over the last 6 months, counting what's owed now as this month. With fewer than 3 months to average, later months use what's owed now, and the forecast says more history is needed.
- Due dates for certain bills are no longer built into the app.
- Budget opens on a new install that has no bills yet.

| Download | For |
|---|---|
| `Bill-Desk-Setup-1.13.0.exe` | Every PC, in either setup |
| `Bill-Desk-Server-1.9.0.tar.gz` | The home server, only for the [server setup](https://github.com/saneece/BillDesk/blob/main/docs/server.md) |
| `SHA256SUMS.txt` | Checking your downloads |

The app is unsigned, so Windows may warn you the first time. See [the Windows warning](https://github.com/saneece/BillDesk/blob/main/docs/windows-warning.md).

**Updating:** in a server setup, an Admin updates the server first, then the PC, with **Admin › Server and data › Update**. Then **Update this PC** on the others. App 1.13.0 still works with server 1.8, with one bill day for everything. Every version is listed in the [version history](https://github.com/saneece/BillDesk/blob/main/HISTORY.md).
