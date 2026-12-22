# Linking banks with Plaid

> **Archived December 22, 2026, and no longer updated.** Use the [current guide](../tutorials/plaid.md) instead.

**First time?** The [step-by-step tutorial](../tutorials/plaid.md) has a picture for each screen.

Linking banks is optional. Without it, you record payments and purchases yourself and enter balances under **Accounts › Update balances**. With it, Bill Desk reads balances, transactions and card due dates, and sorts activity for you.

Bill Desk uses [Plaid](https://plaid.com) with **your own** Plaid developer account. Nobody else sees your bank data or holds your bank access. Plaid can only read: Bill Desk can't move money.

## Set up

1. Create a developer account at [dashboard.plaid.com](https://dashboard.plaid.com/signup) and confirm your email.
2. Choose a plan. Plaid's plans, prices and connection limits change over time, so check them on Plaid's site.
3. In Plaid, open **Developers › Keys**. Copy the **client ID** and the **Production secret**.
4. In Bill Desk, open **Admin › Banks**, paste both, and choose **Save and check**.
5. Choose **Connect a bank**. Your bank's sign-in opens in Plaid's own page, so Bill Desk never sees your bank password.
6. For each account, choose what it is in Bill Desk: Checking, a savings account, a card, a pass-through like PayPal, or **Add an account…**. Then save.

The keys are stored encrypted with the rest of your data and are never sent back to any PC.

## How the connection works

- **Server:** the `billdesk-plaid` service makes the calls, under its own account. It can only make the few kinds of call Bill Desk needs. Your network must let the server reach the internet on port 443.
- **Standalone:** the app runs the same relay privately on your PC, and it ends when Bill Desk closes.

Bank activity is checked a few times a day. **Admin › Banks › Check now** and **Accounts › Update balances** ask right away. Update balances asks the banks for a live balance at most once every five minutes. Plaid may charge for live balance checks on some plans.

## Sorting activity

New bank activity lands under **Accounts** and is sorted automatically when Bill Desk is sure. When it isn't sure, it's flagged under **What were these?** for you to choose. The first list shows:

- every category (bills and subscriptions are sub categories inside theirs)
- a payment to a card
- income: a paycheck, a direct deposit (part of a paycheck sent straight to another account), **Interest earned** or **Other income**
- a move between your own accounts
- **Leave it out**

Choosing a category opens a second list with its sub categories. Pick one, keep it in the category with no sub category, or choose **New sub category…** to add one there and then. A new sub category can repeat on a schedule or be **As needed, no due date**.

Interest paid into checking, savings or investment accounts is sorted as **Interest earned** by itself.

Select any line under **Accounts** to see everything about it: what the bank sent (its description, category and transaction ID), what Bill Desk recorded, and how it was sorted. For a purchase made through a pass-through account, it shows the matching charge on the account it draws on. A bill that drafts by itself shows on its due date as **expected** until the bank's charge arrives; the details say so, and which account Bill Desk expects it on.

Ticking **Remember** applies that choice to the same kind of item from then on. If you change a remembered choice later, everything it had sorted is sorted again.

## Pass-through accounts

Services like PayPal often pay for a purchase straight from your checking account. Linking both would show the purchase twice: once with PayPal's detail, once as a plain "PAYPAL" charge on checking. To prevent that, set the PayPal account's type to **Pass-through, like PayPal** in **Accounts › Edit accounts**, and choose the account it draws on. The purchase is then recorded once, with PayPal's detail, and the matching checking charge is left out.
