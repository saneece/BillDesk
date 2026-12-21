**Windows app 1.12.4** with **server 1.8.2**.

- **Updating this PC no longer fails with "operation not permitted"** when a File Explorer window has Bill Desk's updates folder open. Bill Desk keeps that folder and only clears old installers out of it, and if it still can't save there, it uses a new temporary folder.
- **Checking for updates tries once more** if the network drops for a moment, such as just after the PC wakes up, and then says plainly that GitHub couldn't be reached.

| Download | For |
|---|---|
| `Bill-Desk-Setup-1.12.4.exe` | Every PC, in either setup |
| `Bill-Desk-Server-1.8.2.tar.gz` | The home server, only for the [server setup](https://github.com/saneece/BillDesk/blob/main/docs/server.md) |
| `SHA256SUMS.txt` | Checking your downloads |

The app is unsigned, so Windows may warn you the first time. See [the Windows warning](https://github.com/saneece/BillDesk/blob/main/docs/windows-warning.md).

**Updating:** the server stays at 1.8.2. Update each PC from **Admin › Server and data**, or **Update this PC** on Bill Pay. Every version is listed in the [version history](https://github.com/saneece/BillDesk/blob/main/HISTORY.md).
