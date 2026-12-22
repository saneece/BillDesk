# Version history

The Windows app and the server have their own version numbers. Each release says which server it needs.

## App 1.13.5, server 1.9.3

- **Forecast: What this shows is easier to read.** The paragraphs are now four figures (where today starts, the next payday, the lowest point and where it ends up), the dates you'd be under your cushion, and short lists of what's counted today, the next card payments and the biggest amounts going out.
- **You can close it.** Select its heading. Closed, it's one line that still shows the lowest point and whether you'd dip under your cushion or below zero. Bill Desk remembers your choice on each PC.
- A bill that leaves more than once, such as a mortgage, is one line with its dates.

## App 1.13.4, server 1.9.3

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

## App 1.13.3, server 1.9.2

- **Bill Desk has its own logo:** a bill standing on a desk, ticked as paid. It replaces the Electron logo on the app, the desktop and Start menu shortcuts, the taskbar and the installer, and it's in the menu inside the app.
- Windows' file details and Task Manager now say Bill Desk instead of Electron.
- **See any day on the forecast chart.** Point at **Checking balance** to see the date, the balance at the end of that day, and what comes in or goes out. It also works by touch and with the arrow keys. With **Can we afford it?**, it shows the balance with and without your test purchase.
- **Card payments no longer go missing from the forecast.** If a card's latest statement was already paid but you'd charged more since, its next payment was left out until the month after. A card you pay on your bill day, or on a day of its own, now counts what's owed now on the next one.
- **What this shows** on Forecast has a **Cards** line: each card's next payment and date, or why nothing is counted.
- **Forecast up to 120 days ahead,** along with 30, 60 and 90.
- **Saved sign-ins and cards work in Standalone.** The Sign-ins page was blank there, so nothing could be saved and Bitwarden couldn't be connected. If you use Remember me in Standalone, you'll sign in once after this update.
- **Step-by-step tutorials with pictures** for setting up on one PC, setting up a server, moving between them, linking banks with Plaid and connecting Bitwarden: [docs/tutorials](https://github.com/saneece/BillDesk/blob/main/docs/tutorials/README.md).

## App 1.13.2, server 1.9.2

- **Balances are color coded under Accounts.** Cash, checking and savings are green. What's owed on credit is yellow, orange above $1,000 and red above $1,500. Change those two amounts under **Edit accounts**. An overdrawn account shows red.
- **Filter Activity by money in or money out.** Choose **Money in**, **Money in: pay**, **Money in: interest** or **Money out**. Money in shows how much came in. It works along with the account, the month or day, and the search.

## App 1.13.1, server 1.9.1

- **Part of a paycheck that goes straight to savings is now set on the paycheck.** Enter the whole take-home, then the part that goes to savings, as an amount or a percent, and which account it goes to. Bill Desk works out the dollars and shows what reaches checking. The forecast uses what reaches checking.
- **The savings deposit is matched to that pay by itself** when it arrives near payday, and it counts toward the Savings budget.
- **Forecast points out savings that may be counted twice**, such as a savings bill that takes the same amount out of checking that the employer already sends straight to savings. Say it's the same money to stop tracking the bill, or that they're separate to keep both. Nothing is changed until you choose.
- If your bank already shows a deposit like this, Bill Desk offers its amount and account to fill in.
- Bills paid from a savings account no longer come out of checking in the forecast.

## App 1.13.0, server 1.9.0

- **Choose when each bill is paid.** Pay each bill on its due date, or most on one day of the month. Any bill or credit card can be different: on its due date, or on a day of its own, such as a mortgage on the 1st with everything else on the 15th. Bill Pay, the calendar and the forecast all follow it.
- **Bill Desk asks instead of assuming.** A new install asks once your bills are in, with a place to check each bill's next due date. Until you choose, it goes by due dates. A household from before this release keeps its bill day and is asked once whether it's right for every bill. Change it any time with **Change** on Bill Pay, or in **Admin › Server and data**.
- **Bill Pay groups what's coming up by the day you pay it.** Things with their own day show up two weeks ahead, and Pay starts with the next day's.
- **Cards use the due date from your bank.** If a card is paid on its due date and your bank hasn't sent one, Bill Desk asks for a day.
- **The forecast no longer counts a bill as going out today just because the bill day passed**, once that bill has its own day.
- **Card payments in the forecast follow what you actually owe.** The next payment for each card is what's owed on it now, from your bank, less anything on a payoff plan, which is shown in its own payments. Later months use the average of that card's payments over the last 6 months, counting what's owed now as this month. With fewer than 3 months to average, later months use what's owed now, and the forecast says more history is needed.
- Due dates for certain bills are no longer built into the app.
- Budget opens on a new install that has no bills yet.

## App 1.12.4, server 1.8.2

- **Updating this PC no longer fails with "operation not permitted"** when a File Explorer window has Bill Desk's updates folder open. Bill Desk keeps that folder and only clears old installers out of it, and if it still can't save there, it uses a new temporary folder.
- **Checking for updates tries once more** if the network drops for a moment, such as just after the PC wakes up, and then says plainly that GitHub couldn't be reached.

## App 1.12.3, server 1.8.2

- **Forecast explains itself.** **What this shows** says where today's number comes from, what's counted as going out today and why, the low point, when you're below zero or under your cushion, and where it ends up. Bills and card payments whose date has passed with no payment recorded now say so.

## App 1.12.2, server 1.8.2

- **Choose what goes on statements, category by category:** All payments, Ones I pay myself, or Leave off, plus whether card payments are included. Use **Choose what's included** on Statements, or **On statements** beside each category. Bill Pay asks once, after your first bills are set up. Until you choose, statements work as before.
- **Updating this PC from the app no longer leaves Bill Desk unable to open.** Bill Desk now closes every part of itself before an update, and the installer waits until all of Bill Desk's files are free, not just until its window closes. If they're still in use after a minute, it changes nothing and reopens the version you have.
- If an update from the app doesn't install, Bill Desk says why the next time it opens.

## App 1.12.1, server 1.8.1

The first release with updates from the app. (1.12.0 and server 1.8.0 were test builds only.)

- **Update Bill Desk from the app.** Admins see when a new release is out. **Admin › Server and data › Update** updates the server first, then the PC you're on, which closes and opens again by itself.
- **Anyone who isn't Read-only can update the app on their own PC.** Bill Pay shows **Update this PC** when a newer app is out. Only an Admin can update the server.
- **Only genuine releases are installed.** Before installing anything, the server and the app check GitHub's signed record of how the file was built: by this repository's release workflow, from main, on GitHub's own machines, recorded in Sigstore's public log. A release must also be newer than what's installed. There's no key to create or keep, so a new PC or a rebuilt server needs nothing extra.
- On the server, the download runs under its own account that can't read your data, keys or settings, and the install runs as root with no network access. The Bill Desk service itself only leaves a request.
- Server packages are now built byte-for-byte the same every time, so anyone can rebuild one and compare it with the signed release.
- **Every recorded line can be edited.** Under Accounts, a line with nothing to choose now has an **Edit** button, and every line's details have **Edit** too. Change its name, category and sub category, amount, date, account or confirmation number. A line that came from your bank keeps the bank's amount, date and account; change what it was with **What it was** in its details.
- **Remove a line that didn't happen**, such as a draft Bill Desk expected that never came. Remove can be undone right after.
- **Charges that paid for a pass-through purchase** (such as checking paying PayPal) no longer show as Leave it out. They say **Matched, not counted** and name the purchase they paid for. **Review the match** shows both sides, opens the other one, and if the match is wrong, lets you choose what the charge really was. Both are then counted on their own and aren't matched again.
- **Pick a month or a single day** in Activity to go back and check a charge, such as everything on November 1. Choose Clear to go back to the last 120 days.
- **Choosing a payment on a bill or card keeps the bill's view.** The payment's details are added in their own section at the bottom, with **Hide** to close them.
- **Every other line is shaded** in Activity and What were these?, so it's easy to see where each line ends. Pointing at a line still highlights it, in a color of its own.
- A line matched to a bank charge no longer says it isn't matched when that charge is older than what the app had loaded. The server now sends more of your bank history to the app.

## App 1.11.0, server 1.7.0

- **Choosing what something was is now two steps.** The first list shows every category, plus card payments, income, moves and Leave it out. Pick a category and a second list shows its sub categories, with **New sub category…** to add one on the spot. Subscriptions is an ordinary category like the rest.
- **Interest earned** is its own kind of income, apart from Other income. Interest into checking, savings or investment accounts is sorted as Interest earned by itself, and interest already recorded moves over.
- **Details for every line of activity.** Select any line under Accounts to see what the bank sent, what Bill Desk recorded and how it was sorted. Purchases made through a pass-through account show the matching charge on the account it draws on.
- A bill that drafts by itself now says **not seen at the bank yet** when its due date has passed and no charge has arrived, instead of looking paid.
- Bills can be paid from a pass-through account (such as PayPal), so a subscription paid through PayPal is expected there and not on checking.
- The first-run choice says plainly what each setup means: **On this PC only, no server** keeps all data on that PC, encrypted, and opens only for your Windows user.
- Standalone never stores data unencrypted: if Windows can't protect the key, Bill Desk says so instead of setting up. It uses Electron's newer key protection calls, ahead of the old ones being removed.
- Releases are now built and published automatically from this repository.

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
