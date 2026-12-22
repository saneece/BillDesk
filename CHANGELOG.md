**Windows app 1.13.3** and **server 1.9.2**.

- **Bill Desk has its own logo:** a bill standing on a desk, ticked as paid. It replaces the Electron logo on the app, the desktop and Start menu shortcuts, the taskbar and the installer, and it's in the menu inside the app.
- Windows' file details and Task Manager now say Bill Desk instead of Electron.
- **See any day on the forecast chart.** Point at **Checking balance** to see the date, the balance at the end of that day, and what comes in or goes out. It also works by touch and with the arrow keys. With **Can we afford it?**, it shows the balance with and without your test purchase.
- **Card payments no longer go missing from the forecast.** If a card's latest statement was already paid but you'd charged more since, its next payment was left out until the month after. A card you pay on your bill day, or on a day of its own, now counts what's owed now on the next one.
- **What this shows** on Forecast has a **Cards** line: each card's next payment and date, or why nothing is counted.
- **Forecast up to 120 days ahead,** along with 30, 60 and 90.
- **Saved sign-ins and cards work in Standalone.** The Sign-ins page was blank there, so nothing could be saved and Bitwarden couldn't be connected. If you use Remember me in Standalone, you'll sign in once after this update.
- **Step-by-step tutorials with pictures** for setting up on one PC, setting up a server, moving between them, linking banks with Plaid and connecting Bitwarden: [docs/tutorials](https://github.com/saneece/BillDesk/blob/main/docs/tutorials/README.md).

| Download | For |
|---|---|
| `Bill-Desk-Setup-1.13.3.exe` | Every PC, in either setup |
| `Bill-Desk-Server-1.9.2.tar.gz` | The home server, only for the [server setup](https://github.com/saneece/BillDesk/blob/main/docs/server.md) |
| `SHA256SUMS.txt` | Checking your downloads |

The app is unsigned, so Windows may warn you the first time. See [the Windows warning](https://github.com/saneece/BillDesk/blob/main/docs/windows-warning.md).

**Updating:** in a server setup, an Admin updates the server first, then the PC, with **Admin › Server and data › Update**. Then **Update this PC** on the others. The server hasn't changed, so if yours is already 1.9.2, only the PCs need this update. Every version is listed in the [version history](https://github.com/saneece/BillDesk/blob/main/HISTORY.md).
