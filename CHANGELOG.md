**Windows app 1.13.4** and **server 1.9.3**.

- **A security pass over the whole app and server.** Nothing here suggests anyone's data was exposed. Your bills, payments, passwords and connection stay as they are.
- **Managing users no longer means being able to become an Admin.** Someone with a custom role that can manage users and roles can only give rights they have themselves, and can't change, reset or remove an Admin.
- **The change log shows more.** Wrong passwords at sign-in and changes to where a bill or card is paid are written down by the server, with who or where they came from.
- **A payee site with a bad security certificate isn't opened.** Edge offers a way to continue anyway. Bill Desk doesn't, because passwords and cards are filled in there.
- **Passwords are stored in a form that's about four times slower to guess.** Yours is updated the next time you type it to sign in.
- **Guessing the current password** from someone's open Bill Desk is now limited, like sign-in already was.
- **In Standalone, the part that talks to Plaid is no longer given the key to your data.** It never used it.
- **An older version can't be passed off as a newer one** when Bill Desk updates itself.
- **Bitwarden's app is checked before it's started,** and refused if Windows says the file was changed after it was signed.
- Item names made by the app are checked by the server, so a tampered file can't put false buttons on a screen when it's brought in.
- Saving a statement as a PDF never fetches anything from the internet.
- Releases are built with exact, recorded versions of every tool, and the step that builds them can no longer sign or publish.

| Download | For |
|---|---|
| `Bill-Desk-Setup-1.13.4.exe` | Every PC, in either setup |
| `Bill-Desk-Server-1.9.3.tar.gz` | The home server, only for the [server setup](https://github.com/saneece/BillDesk/blob/main/docs/tutorials/server.md) |
| `SHA256SUMS.txt` | Checking your downloads |

The app is unsigned, so Windows may warn you the first time. See [the Windows warning](https://github.com/saneece/BillDesk/blob/main/docs/windows-warning.md).

**Updating:** in a server setup, an Admin updates the server first, then the PC, with **Admin › Server and data › Update**. Then **Update this PC** on the others. Both changed in this release. Once you've signed in on server 1.9.3, an older server can't check your password. To go back, restore a backup from before the update. Every version is listed in the [version history](https://github.com/saneece/BillDesk/blob/main/HISTORY.md).
