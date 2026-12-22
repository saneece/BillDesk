# Standalone setup

> **Archived December 22, 2026, and no longer updated.** Use the [current guide](../tutorials/standalone.md) instead.

**First time?** The [step-by-step tutorial](../tutorials/standalone.md) has a picture for each screen.

Standalone runs Bill Desk on one PC with no server to install. All of your data is stored on that PC, encrypted. The app starts its own private copy of the Bill Desk server whenever it opens and stops it when it closes. That copy listens only on a local pipe inside your PC. It opens no network port, so other devices on your network can't reach it.

## Install

1. Download `Bill-Desk-Setup-<version>.exe` from [Releases](https://github.com/saneece/BillDesk/releases/latest).
2. Run it. If Windows shows "Windows protected your PC", choose **More info**, then **Run anyway**. See [The Windows warning](../windows-warning.md).
3. The installer puts Bill Desk in your user folder, with Start menu and desktop shortcuts. You don't need administrator rights.

## First run

1. Open Bill Desk. Under **On this PC only, no server**, choose **Set up on this PC only**.
2. Create the first account. It's the Admin. Choose a password of 12 characters or more and keep it in your password manager. It's what lets you into Bill Desk, and it unlocks saved sign-ins and cards. The data itself is encrypted with a separate key that Windows protects (below).
3. Add your bills under **Bill Pay › Add a bill**, or import a Bill Desk data file under **Admin › Server and data**.

More than one person can use the same PC. Add them under **Admin › Users**, each with their own sign-in and [role](../using.md#people-and-roles).

## Where your data lives

| What | Where |
|---|---|
| Your data, encrypted | `%APPDATA%\Bill Desk\standalone\data\billdesk.dat` |
| Daily encrypted backups | `%APPDATA%\Bill Desk\standalone\data\backups\` |
| The key that opens them | `%APPDATA%\Bill Desk\standalone\key.bin`, protected by Windows |

The key is sealed with Windows' own data protection (DPAPI). Only your Windows user, on this PC, can open it. This means:

- Another Windows user on the same PC gets their own separate, empty Bill Desk.
- If you reset Windows, delete your Windows account or move to a new PC, the backups can't be opened there.
- Bill Desk never stores this data unencrypted. If Windows can't protect the key, Bill Desk says so and doesn't set up local data.
- Windows data protection guards against other users, not against programs running as you. Keep the PC itself secure.

**So save a copy now and then:** **Admin › Server and data › Save a copy**. The copy is a normal file, not encrypted, so keep it somewhere safe, such as an encrypted drive or your password manager's file storage. To restore it, use **Import a file** on the same page.

## Updating

Close Bill Desk, run the newer `Bill-Desk-Setup-<version>.exe`, and open Bill Desk again. Your data and settings are kept.

## Uninstalling

Use **Windows Settings › Apps › Bill Desk › Uninstall**. Your data in `%APPDATA%\Bill Desk` is left in place on purpose. Delete that folder if you want it gone.

## Outgrowing Standalone

If someone else needs Bill Desk on their own PC, set up a [server](server.md) and [move your data to it](moving.md).
