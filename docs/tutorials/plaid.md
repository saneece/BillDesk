# Tutorial: link your banks with Plaid

Linking your banks is optional. With it, balances, transactions and card due dates come in by themselves, and Bill Desk sorts them for you. [Plaid](https://plaid.com) is the service that connects to the banks. You use your own free Plaid account, so nobody else holds your bank access.

Bill Desk can only **read** through Plaid. It can't move money.

**Without it,** you record payments and purchases yourself and enter balances under **Accounts › Update balances**.

**You'll need**

- to be an Admin in Bill Desk, or have a role that can connect banks
- an email address
- your bank sign-ins, including the phone that gets their codes

**Steps:** [1. Plaid account](#1-create-a-plaid-account) · [2. Trial plan](#2-start-the-free-trial-plan) · [3. Keys](#3-copy-your-two-keys) · [4. Bill Desk](#4-put-the-keys-in-bill-desk) · [5. Connect a bank](#5-connect-your-first-bank) · [6. Match accounts](#6-say-what-each-account-is) · [7. Sort activity](#7-sort-what-came-in)

**More detail:** [How sorting works](#how-sorting-works) · [Pass-through accounts](#pass-through-accounts) · [How the connection works](#how-the-connection-works)

## 1. Create a Plaid account

1. Open [dashboard.plaid.com/signup](https://dashboard.plaid.com/signup).
2. Choose **Personal use**, then **Next**. Don't choose **App user**: that's for people using someone else's app, and here you need your own keys.

   <img src="images/plaid-signup.png" width="480" alt="Plaid's sign-up page, How will you use Plaid?, with Personal use marked">

3. Follow Plaid's steps and confirm your email address.

## 2. Start the free Trial plan

A new account can only use pretend banks until you ask for real ones.

1. Open [dashboard.plaid.com/trial-plan](https://dashboard.plaid.com/trial-plan), or use the Trial plan button on Plaid's home page.
2. Fill in the form. If it asks what you're building, say it's a personal budget app for your own household.
3. Wait for approval. Most are approved automatically once Plaid has checked who you are. If yours needs a closer look, Plaid says it emails you within 2 to 3 business days.
4. If Plaid's home page lists setup steps for **Link**, finish those too. Link is the page where you'll sign in to your bank.

What to know about the Trial plan, as of December 2026:

- It's for people in the **US and Canada**, and for Plaid teams created on or after April 15, 2026.
- It covers **10 connections in total**. One sign-in at one bank is one connection, however many accounts it has.
- **Removing a connection doesn't give it back**, and neither does linking the same bank twice. Bill Desk shows how many you've used.

Plaid can change its plans, so check [Plaid's own page](https://support.plaid.com/hc/en-us/articles/39994173227159-What-is-the-Plaid-Trial-plan) for the current rules. If you can't use the Trial plan, Plaid also has a pay-as-you-go plan.

## 3. Copy your two keys

Open [dashboard.plaid.com/developers/keys](https://dashboard.plaid.com/developers/keys), or choose **Developers › Keys** in Plaid's menu. You need two of the values there:

| Copy this | Not this |
|---|---|
| **client_id** | |
| **Production** secret | the **Sandbox** secret, which only works with pretend banks |

If the Production secret isn't there yet, your Trial plan hasn't been approved.

> **Treat the secret like a password.** Don't email it, put it in a chat or leave it in a screenshot. If it ever gets out, replace it on the same Plaid page, then enter the new one in Bill Desk.

## 4. Put the keys in Bill Desk

1. In Bill Desk, choose **Admin** at the bottom left, then **Banks**.
2. Paste the client ID and the Production secret, then choose **Save and check**.

![Banks in Bill Desk, with the client ID and Production secret filled in and Save and check marked](images/plaid-keys.png)

Bill Desk says **Plaid is ready**. The keys are stored encrypted, on your server or on this PC, and are never shown again or sent back to any PC.

| If it says | Do this |
|---|---|
| Plaid didn't accept those keys | Copy both again. The usual cause is the Sandbox secret. |
| Those don't look like Plaid keys | Part of a key is missing, or there's a stray character. Copy it again. |
| The server can't reach Plaid | Check that the server, or this PC in Standalone, can reach the internet on port 443. |

## 5. Connect your first bank

Start with the bank you pay bills from.

1. Choose **Connect a bank**.

   ![Banks, with Connect a bank marked](images/plaid-connect.png)

2. Plaid's page opens in your web browser. Check that the address ends in **plaid.com**.
3. Pick your bank, sign in, and choose the accounts to share. Many banks send you to their own website for this.
4. Go back to Bill Desk. This box closes by itself when the bank is connected.

   <img src="images/plaid-browser.png" width="520" alt="Finish in your web browser, shown in Bill Desk while you sign in to the bank">

You enter your bank password on the bank's page or Plaid's, never in Bill Desk.

## 6. Say what each account is

Bill Desk lists the accounts the bank shared. For each one, choose which Bill Desk account it is, then choose **Save these accounts**.

![Three bank accounts matched to Checking, Savings and Rewards card, with Save these accounts marked](images/plaid-map.png)

- Not in the list? Choose **Add an account…**.
- Don't want it in Bill Desk? Choose **Don't use**.
- Is it PayPal or something similar that pays from your checking? Add it as **Pass-through, like PayPal**, so a purchase isn't counted twice. See [Pass-through accounts](#pass-through-accounts).

**How far back** sets the first month of bank history to use. The first load can take a few minutes.

Do steps 5 and 6 again for each bank. Use **Connect a loan** for a mortgage or car loan at a lender that isn't already connected, and **Connect an investment** for a brokerage. Each new sign-in uses one of your 10 connections.

## 7. Sort what came in

Open **Accounts**. Balances now say **From your bank**, and most activity is already sorted. Anything Bill Desk isn't sure about is under **What were these?** Choose what each one was. Leave **Remember for next time** ticked to have the same payee sorted that way from now on. [How sorting works](#how-sorting-works) explains every choice.

![Accounts with balances from the bank, and one item under What were these?](images/plaid-accounts.png)

**Forecast** now starts from your bank's balance too, so its chart shows where checking is headed from what's really there today.

A payment you'd already recorded is matched to the bank's charge, not counted again. Look over the first month to be sure it all makes sense.

## Later on

- **A bank says "Sign in again".** Banks ask for this from time to time. Choose **Sign in again** beside it in **Admin › Banks**. It repairs the same connection, so it doesn't use another one. Don't disconnect and start over.
- **New activity** arrives a few times a day. **Admin › Banks › Check now** and **Accounts › Update balances** ask right away. Update balances asks the banks for a live balance at most once every five minutes. Plaid may charge for live balance checks on some plans.
- **To stop,** choose **Disconnect** beside the bank. What's already recorded stays.

## How sorting works

New bank activity lands under **Accounts** and is sorted automatically when Bill Desk is sure. When it isn't sure, it's flagged under **What were these?** for you to choose. The first list shows:

- every category (bills and subscriptions are sub categories inside theirs)
- a payment to a card
- income: a paycheck, a direct deposit (part of a paycheck sent straight to another account), **Interest earned** or **Other income**
- a move between your own accounts
- **Leave it out**

Choosing a category opens a second list with its sub categories. Pick one, keep it in the category with no sub category, or choose **New sub category…** to add one there and then. A new sub category can repeat on a schedule or be **As needed, no due date**.

Interest paid into checking, savings or investment accounts is sorted as **Interest earned** by itself.

**To see everything about a line,** select it under **Accounts**. It shows what the bank sent (its description, category and transaction ID), what Bill Desk recorded, and how it was sorted. For a purchase made through a pass-through account, it shows the matching charge on the account it draws on.

**A bill that drafts by itself** shows on its due date as **expected** until the bank's charge arrives. The details say so, and which account Bill Desk expects it on.

**Remember for next time** applies your choice to the same kind of item from then on. If you change a remembered choice later, everything it had sorted is sorted again.

## Pass-through accounts

Services like PayPal often pay for a purchase straight from your checking account. Linking both would show the purchase twice: once with PayPal's detail, once as a plain "PAYPAL" charge on checking. To prevent that, set the PayPal account's type to **Pass-through, like PayPal** in **Accounts › Edit accounts**, and choose the account it draws on. The purchase is then recorded once, with PayPal's detail, and the matching checking charge is left out.

## How the connection works

- **Server:** the `billdesk-plaid` service makes the calls, under its own account. It can only make the few kinds of call Bill Desk needs. Your network must let the server reach the internet on port 443.
- **Standalone:** the app runs the same relay privately on your PC, and it ends when Bill Desk closes.
