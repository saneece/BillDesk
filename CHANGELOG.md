# Changes

The Windows app and the server have their own version numbers. Each release says which server it needs.

## App 1.10.0, server 1.6.1

- **Standalone:** run Bill Desk on one PC with nothing else to install. The app runs its own private server on a local pipe, and the data is sealed to your Windows account.
- The first run asks how you'll use Bill Desk: on this PC only, or with a server.
- Wording no longer assumes any particular household's files or accounts.

## App 1.9.0, server 1.6.0

- **Roles:** choose the rights for each role, add your own roles, and remove unused ones. Admin always keeps every right. Rights are enforced by the server.
- **Pass-through accounts** for services like PayPal that pay from checking, so a purchase is counted once.
- **Direct deposits:** part of a paycheck sent straight to another account can be sorted and remembered. The old take-home split converts automatically.
- **Bills with no due date** ("As needed"): sorted automatically or flagged, never shown as due.
- **Funds available** replaces Cash available, with an Include cash checkbox.
- **Left to spend** leaves out categories marked as money set aside.
- Loans take the date their balance is from, so later payments come off.
- Cards that were built in are now ordinary accounts that you can rename or remove.

## App 1.8.0, server 1.5.0

- Windows installer with Start menu and desktop shortcuts and an uninstaller.
- Import past payments from a Bill Desk history file, with a preview. Removable.
- Closed accounts keep their history and are hidden everywhere else.
- Statements and budgets go back to the earliest year with data.
- Fixed: correcting a remembered choice now re-sorts everything that choice had sorted.

## App 1.7.0, server 1.4.0

- Account groups, and a merged Accounts activity view filtered by account.
- Update balances asks linked banks for a live balance.
- Forecast fixes: card spending is no longer counted twice, and pending charges are handled correctly.
- Editing categories and sub categories on one page. Payee websites edited from Bill Pay.

## Earlier

- Plaid bank linking, loan payoff calculator, the Edit data page, Bitwarden and built-in saved sign-ins and cards, Bill Pay inside the app, monthly statements, budgets and forecast.
