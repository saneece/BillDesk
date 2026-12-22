<img src="app/icon/logo.png" width="96" alt="Bill Desk logo: a paid bill on a desk">

# Bill Desk

Bill Desk is a Windows app for running a household's bills, budget and payments in one place. You pay each bill inside the app, and Bill Desk records what you paid and the confirmation number. Your data is encrypted and never leaves your PC or your own home server.

- **Bill Pay.** Each payee's website opens inside Bill Desk. The amount paid and the confirmation number are read from the receipt and saved with the payment.
- **Budget and forecast.** Monthly budgets by category, a running "Left to spend", and a forecast of your checking balance through the next paydays.
- **Accounts and banks.** Checking, savings, cards, loans and payoff plans. You can link banks through [Plaid](https://plaid.com) with your own Plaid keys, so activity sorts itself.
- **Monthly statements.** A record of when each bill was paid and its confirmation number.
- **People and roles.** Several people can use the same data, each with a role that decides what they can change.

<img src="docs/images/preview.webp" width="100%" alt="Bill Desk shown half in light mode and half in dark mode: Bill Pay with four of eight bills paid and their confirmation numbers, above the budget and forecast, accounts, monthly statement, and people and roles screens">

<sub>Real screens from the app, in light and dark mode. The people, bills and amounts are made up.</sub>

## Download

Get the latest version from **[Releases](https://github.com/saneece/BillDesk/releases/latest)**.

| File | What it is |
|---|---|
| `Bill-Desk-Setup-<version>.exe` | The Windows app. You need this in both setups. |
| `Bill-Desk-Server-<version>.tar.gz` | The home server. Only needed for the server setup. |
| `SHA256SUMS.txt` | Checksums for checking that your downloads are complete and unchanged. |

## Choose how to run it

| | **Standalone** | **Server** |
|---|---|---|
| Who it's for | One PC | Two or more people on different PCs |
| What you install | The Windows app | The Windows app on each PC, plus a small Linux server on your home network |
| Where the data lives | On that PC, in your Windows account | On your server |
| Setup time | A couple of minutes | About half an hour |
| Setup guide, with pictures | [Set up on one PC](docs/tutorials/standalone.md) | [Set up with a server](docs/tutorials/server.md) |

Both setups run the same Bill Desk server code and keep the same data. In Standalone, the app runs its own private copy of that server on your PC, so nothing extra needs installing. You can [move from Standalone to a server](docs/tutorials/moving.md) later without losing anything.

**There is no hosted service.** Bill Desk never sends your data anywhere it doesn't already live. The only outside connection is to Plaid, and only if you link banks yourself.

## Quick start: Standalone

1. Download `Bill-Desk-Setup-<version>.exe` from [Releases](https://github.com/saneece/BillDesk/releases/latest).
2. Run it. If Windows shows "Windows protected your PC", choose **More info**, then **Run anyway**. ([Why this appears](docs/windows-warning.md).)
3. Open Bill Desk and choose **Set up on this PC only** (no server; all data stored on this PC, encrypted).
4. Create your account. Its password protects your data.

## Quick start: Server

On a Debian 12 or 13 machine on your home network:

```sh
tar -xzf Bill-Desk-Server-<version>.tar.gz
cd Bill-Desk-Server
sudo ./install.sh 192.168.1.50   # this machine's fixed address
```

The installer prints three things: a connection code, a one-time setup code and a recovery key. Save the recovery key in your password manager. Then install the Windows app on each PC, choose **With a Bill Desk server** and paste the connection code. The full guide is [Set up with a home server](docs/tutorials/server.md).

## Requirements

- **Windows app:** Windows 10 or 11, 64-bit. Bill Pay uses Microsoft Edge WebView2, which comes with Windows 11 and current Windows 10.
- **Server:** Debian 12 or 13 with Node.js 18 or newer (both Debian versions include it). One CPU, 1 GB of memory and 8 GB of disk is plenty. A small virtual machine works well.

## Documentation

**New here?** Start with the [step-by-step tutorials](docs/tutorials/README.md), with pictures.

- [Set up on one PC](docs/tutorials/standalone.md): install, first bills, where your data lives, updating
- [Set up with a home server](docs/tutorials/server.md): install, update, backups and restoring
- [Move from one to the other](docs/tutorials/moving.md)
- [Link your banks with Plaid](docs/tutorials/plaid.md): setup, sorting activity, pass-through accounts
- [Use Bitwarden for payee sign-ins](docs/tutorials/bitwarden.md)
- [Using Bill Desk](docs/using.md): Bill Pay, budgets, accounts, roles
- [Security](docs/security.md): what is encrypted, and what Bill Desk protects against
- [The Windows warning](docs/windows-warning.md)
- [Building from source](docs/building.md)
- [What's new](CHANGELOG.md) and the [version history](HISTORY.md)

## Versions

The Windows app and the server are versioned separately, as `major.minor.patch`: patch for fixes, minor for new features, major for big changes. A server setup updates the server first, then the app on each PC. **Admin** shows both versions. The [changelog](CHANGELOG.md) lists what's new in the latest release, and the [version history](HISTORY.md) every version. Each release is built from this repository by GitHub Actions, and its checksums are in `SHA256SUMS.txt`.

## License

Copyright © 2026 saneece. All rights reserved. The source is published so you can see how Bill Desk works. You may not copy, change or redistribute it without written permission. See [LICENSE](LICENSE).
