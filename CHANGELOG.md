**Windows app 1.12.2** and **server 1.8.2**.

- **Choose what goes on statements, category by category:** All payments, Ones I pay myself, or Leave off, plus whether card payments are included. Use **Choose what's included** on Statements, or **On statements** beside each category. Bill Pay asks once, after your first bills are set up. Until you choose, statements work as before.
- **Updating this PC from the app no longer leaves Bill Desk unable to open.** Bill Desk now closes every part of itself before an update, and the installer waits until all of Bill Desk's files are free, not just until its window closes. If they're still in use after a minute, it changes nothing and reopens the version you have.
- If an update from the app doesn't install, Bill Desk says why the next time it opens.

| Download | For |
|---|---|
| `Bill-Desk-Setup-1.12.2.exe` | Every PC, in either setup |
| `Bill-Desk-Server-1.8.2.tar.gz` | The home server, only for the [server setup](https://github.com/saneece/BillDesk/blob/main/docs/server.md) |
| `SHA256SUMS.txt` | Checking your downloads |

The app is unsigned, so Windows may warn you the first time. See [the Windows warning](https://github.com/saneece/BillDesk/blob/main/docs/windows-warning.md).

**Updating:** update the server to 1.8.2 first. A server on 1.8.1 can do it from **Admin › Server and data › Update**. Then install this app by hand once on each PC that's on 1.12.1, because the fix to updating is in the part that runs during an update. After that, updates from the app work as intended. App 1.12.2 still works with older servers, without choosing what goes on statements. Every version is listed in the [version history](https://github.com/saneece/BillDesk/blob/main/HISTORY.md).
