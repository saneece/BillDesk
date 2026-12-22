# Tutorial: set up Bill Desk on one PC

Standalone keeps everything on one Windows PC, encrypted. There's no server to install and nothing is shared on your network.

**You'll need**

- a Windows 10 or 11 PC, 64-bit
- your recent bills, with their amounts and due dates
- today's balances for your checking, savings and credit cards

**Steps:** [1. Install](#1-download-and-install) · [2. Choose Standalone](#2-choose-on-this-pc-only) · [3. Your account](#3-create-your-account) · [4. Accounts and balances](#4-add-your-accounts-and-balances) · [5. Paychecks](#5-add-your-paychecks) · [6. Bills](#6-add-your-bills) · [7. When you pay](#7-say-when-you-pay) · [8. First payment](#8-record-your-first-payment) · [9. Save a copy](#9-save-a-copy)

**After setup:** [More than one person](#more-than-one-person-on-this-pc) · [Where your data lives](#where-your-data-lives) · [Updating](#updating) · [Uninstalling](#uninstalling)

## 1. Download and install

1. Open the [latest release](https://github.com/saneece/BillDesk/releases/latest) and scroll down to **Assets**.
2. Choose the file that starts with **Bill-Desk-Setup**. You don't need the others.

   ![The Assets list on the release page, with the Bill-Desk-Setup file marked](images/download-app.png)

3. Open the downloaded file. If Windows shows "Windows protected your PC", choose **More info**, then **Run anyway**. Bill Desk isn't code-signed, which is why this appears. [The Windows warning](../windows-warning.md) shows how to check the file first.
4. Choose **Install**. When it's done, leave **Open Bill Desk** ticked and choose **Finish**. You don't need administrator rights: Bill Desk goes in your own user folder, with Start menu and desktop shortcuts.

## 2. Choose "On this PC only"

The first time Bill Desk opens, it asks how you'll use it. Choose **Set up on this PC only**.

<img src="images/choose-this-pc.png" width="480" alt="How will you use Bill Desk? with Set up on this PC only marked">

## 3. Create your account

Enter your name, a user name and a password of at least 12 characters, then choose **Create account**. This first account is the **Admin**, which can change everything.

<img src="images/account-this-pc.png" width="480" alt="Create the first account, with name, user name and password filled in">

> **Save the password in your password manager.** If you're the only Admin and forget it, nobody can reset it for you. It lets you into Bill Desk and unlocks your saved sign-ins and cards. The data itself is encrypted with a separate key that Windows protects ([more on that](#where-your-data-lives)).

Bill Desk opens on **Bill Pay**, which is empty for now. Choose **Accounts** on the left.

![An empty Bill Pay page, with Accounts marked in the menu](images/empty.png)

## 4. Add your accounts and balances

Checking and cash are already there. Add the rest:

1. Choose **Edit accounts**, then **Add an account**.
2. Give it a name and a type, then choose **Add account**.

   <img src="images/add-account.png" width="520" alt="Add an account, with a savings account filled in">

3. Do the same for each savings account and credit card, then choose **Done**.

Two of the choices need some thought:

- **Whose money is it?** Leave this as **Ours** unless the account belongs to someone whose money you keep apart, such as a child.
- **Pass-through, like PayPal** is for a service that pays from another of your accounts. It keeps a purchase from being counted twice.

Now choose **Update balances**. Copy today's balances from your bank and card sites, then choose **Save balances**. Leave **Statement to pay next** blank if you don't know it.

<img src="images/balances.png" width="460" alt="Update balances, with checking, savings, cash and a card filled in">

## 5. Add your paychecks

Still on **Accounts**, scroll down to **Income** and choose **Add**.

1. Enter who is paid, where the pay comes from and how often.
2. Enter the take-home amount, after taxes and deductions.
3. Pick **any one payday**. Bill Desk works out the rest and lists the next few under **Next**. Check that they're right.
4. Choose **Done**.

<img src="images/income.png" width="460" alt="Income, paid every two weeks, with the next paydays listed at the bottom">

If the employer sends part of each check straight to savings, enter the whole take-home amount and set **Goes straight to savings**. If pay moves when payday is a weekend or holiday, set **If it lands on a day off**.

Your Accounts page now shows what you have, what you owe and the next payday.

![Accounts, with balances and the next payday filled in](images/accounts.png)

## 6. Add your bills

**Already have a Bill Desk data file?** Bring it in with **Import a file** under **Admin › Server and data** instead of typing everything again.

Go to **Bill Pay** and choose **Add a bill**. Bill Desk also calls a bill a *sub category*, because each one belongs to a category such as Housing or Utilities.

<img src="images/add-bill.png" width="460" alt="Adding a rent bill, with its amount, due date and website">

| Field | What to enter |
|---|---|
| Price | **Same each time** for rent or internet. **Varies** for electricity or water. |
| Next due | The next date it's due, not the day you like to pay. |
| Paid from | The account or card the money comes from. |
| How | **I pay it**, or **Drafts automatically** if the company takes the payment itself. |
| Website address | The payee's own site. Type it or copy it from your bookmarks, never from an email. |

Choose **Save sub category**, then add the next one. Don't add credit card payments as bills: your cards are already on Bill Pay.

## 7. Say when you pay

Once your first bills are in, Bill Pay asks two questions.

![Bill Pay with its two questions, When do you pay your bills and Choose what goes on your statements](images/bill-questions.png)

**When do you pay your bills?** Choose **Choose**, then pick each on its due date, or most on one day of the month. Any bill can have its own day.

> If you pay each bill on its due date, choose a day for every credit card too. Bill Desk only knows a card's due date if you link its bank.

![When do you pay your bills, with a day chosen for the credit card](images/when-paid.png)

**Choose what goes on your statements.** A statement is your monthly record of what was paid, with confirmation numbers. Choose what to include, or **Keep as it is**. You can change it later.

![What goes on statements, with a choice for each category](images/statements.png)

## 8. Record your first payment

Select a bill on **Bill Pay**. You can:

- choose **Pay** to open the payee's website inside Bill Desk. After you pay, Bill Desk reads the amount and confirmation number from the receipt for you to check.
- choose **Log by hand** if you already paid some other way, and type them in.

A paid bill moves to **Paid** with its date and confirmation number.

![Bill Pay with one bill paid and two to pay](images/bill-pay.png)

Then open **Forecast** to see whether checking covers what's coming. Choose 30, 60, 90 or 120 days at the top right.

Point at the **Checking balance** chart to see any day: its date, the balance at the end of that day, and what comes in or goes out. On a touch screen, tap the chart.

![Forecast at 120 days, with one day's date, balance and rent payment showing on the chart](images/forecast.png)

## 9. Save a copy

Don't skip this one. Bill Desk backs itself up every day, but those backups only open on this PC, for your Windows user. If the PC dies, you need a copy of your own.

1. Choose **Admin** at the bottom left, then **Server and data**. In Standalone, the page is titled **Data on this PC**.
2. Under **Take a copy**, choose **Save a copy**.

![Data on this PC, with Save a copy marked](images/save-copy.png)

> The copy **isn't encrypted**. Anyone who opens it can read your bills and payments. Keep it on an encrypted drive or in your password manager's file storage.

Save a new one every month or so. To restore it on a new PC, set up Bill Desk again and use **Import a file** on the same page.

## What next

- [Link your banks with Plaid](plaid.md) so balances and activity come in by themselves. This is optional.
- [Use Bitwarden](bitwarden.md) to fill in payee sign-ins, if you keep your passwords there.
- [Using Bill Desk](../using.md) covers budgets, loans, statements and more.
- [Move to a server](moving.md) when someone else needs Bill Desk on their own PC.

## More than one person on this PC

Add each person under **Admin › Users**, with their own sign-in and [role](../using.md#people-and-roles). They sign in to Bill Desk under the same Windows user as you. A different Windows user on the PC gets their own separate, empty Bill Desk.

## Where your data lives

| What | Where |
|---|---|
| Your data, encrypted | `%APPDATA%\Bill Desk\standalone\data\billdesk.dat` |
| Daily encrypted backups | `%APPDATA%\Bill Desk\standalone\data\backups\` |
| The key that opens them | `%APPDATA%\Bill Desk\standalone\key.bin`, protected by Windows |

The app starts its own private copy of the Bill Desk server when it opens and stops it when it closes. That copy listens only on a local pipe inside your PC. It opens no network port, so other devices on your network can't reach it.

The key is sealed with Windows' own data protection (DPAPI). Only your Windows user, on this PC, can open it. This means:

- If you reset Windows, delete your Windows account or move to a new PC, the backups can't be opened there. That's why [step 9](#9-save-a-copy) matters.
- Bill Desk never stores this data unencrypted. If Windows can't protect the key, Bill Desk says so and doesn't set up local data.
- Windows data protection guards against other users, not against programs running as you. Keep the PC itself secure.

## Updating

**From the app:** when a new version is out, Bill Pay says **A Bill Desk update is ready**. An Admin can also go to **Admin › Server and data › Updates**. Bill Desk closes and opens again by itself. It installs a release only if GitHub's signed record shows it was built by Bill Desk's own release workflow.

**By hand:** close Bill Desk, run the newer `Bill-Desk-Setup-<version>.exe`, and open Bill Desk again.

Either way, your data and settings are kept.

## Uninstalling

Use **Windows Settings › Apps › Bill Desk › Uninstall**. Your data in `%APPDATA%\Bill Desk` is left in place on purpose. Delete that folder if you want it gone.
