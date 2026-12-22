# Using Bill Desk

## Bill Pay

**Bill Pay** lists what's due this month and what's been paid. Choose a bill to open its payee's website inside Bill Desk. After you pay, Bill Desk reads the amount and the confirmation number from the receipt page and records them. Anything it can't read, you can type in.

- **Add a bill** adds something new to track.
- Each bill can keep its payee's website. Use **Change website** on the bill.
- **Saved sign-ins and cards** fill payee forms. They're kept by the app on each PC, locked with your Bill Desk password, or taken from Bitwarden if you use it ([how to set that up](tutorials/bitwarden.md)).
- A bill marked as paid for a month stays paid for that month, whatever bank activity comes in later.

### When bills are paid

Bill Desk asks this once your bills are in. Change it any time with **Change** on Bill Pay, or in **Admin › Server and data**.

- **Each on its due date:** Bill Pay lists what's coming up in the next two weeks.
- **Most on one day of the month:** everything due before the next bill day is paid together.

Either way, any bill or card can be different. Give it its due date, or a day of the month, such as a mortgage on the 1st when everything else is paid on the 15th. A day of the month means the last one on or before the due date. A bill's own setting is also under **Edit**, as **If you pay it, when**.

Card due dates come from your bank. If it doesn't send one, choose a day for that card. Bills that draft by themselves leave on their own dates.

### Bills with no due date

Some costs come up only when needed, such as game purchases or repairs. When adding or editing a bill, set **Repeats** to **As needed, no due date**. These never show as due or in the forecast. Matching bank charges are sorted to them, and unclear ones are flagged for you. The bill's details show how often it usually comes up and roughly when it's next likely.

## Budget

Each category has a monthly budget. **Left to spend** totals the spending categories only. Categories marked **Money set aside, not spending**, such as Savings, are shown on their own line. Change that mark under **Edit categorization**.

Loan budgets add themselves up from the bills in the Loans category, unless you type your own amount.

## Accounts

**Accounts** shows every account in groups you control: **Edit accounts › Groups**. Each group either counts toward **Funds available** or doesn't. Use the **Include cash** checkbox on Funds available to count cash on hand or leave it out.

Account types:

| Type | Use it for |
|---|---|
| Checking, Savings | Bank accounts |
| Credit card | Cards you pay off |
| Investment | Shown by balance only |
| Pass-through, like PayPal | Services that pay from another account. See [Pass-through accounts](tutorials/plaid.md#pass-through-accounts). |

Any account can be marked **Closed**. Its history is kept, and it's hidden everywhere else.

### Income

Add each paycheck under **Accounts › Income** with what reaches the account you spend from. If part of each check goes straight to savings, sort that deposit as a **direct deposit** when it arrives, and tick **Remember**.

### Loans and payoff plans

Give a loan its balance, interest rate and the date of that balance, so payments recorded after that date are taken off. Add when it started (amount borrowed, first payment, number of payments) to see interest paid so far and whether you're on schedule. **What if we pay extra?** shows the effect of paying more.

**Paying over time** tracks a card balance you're paying down in chunks.

## Forecast

**Forecast** shows where checking is headed over the next 30, 60, 90 or 120 days, from today's balance, paydays, bills, card payments and your everyday budget. **What this shows** sums it up: where today's number comes from, the next payday, the lowest point and where it ends up, then the dates it's below zero or under your cushion, what's counted today, the next card payments and the biggest amounts going out. Select its heading to close it to one line. Bill Desk remembers that on each PC.

**To see one day,** point at the **Checking balance** chart. It shows the date, the balance at the end of that day, and what comes in or goes out. On a touch screen, tap or drag along the chart. With the keyboard, move to the chart with Tab, then use the arrow keys: Page Up and Page Down move a week, and Home and End go to the first and last day. If you've entered a purchase under **Can we afford it?**, you see the balance with and without it.

The further out you look, the more it leans on averages and your budget, so treat the later months of a 90- or 120-day view as a guide.

Card payments: the next one is what's owed on the card now, less anything on a payoff plan. That includes new charges on a card whose latest statement you've already paid, if you pay it on your bill day or on a day of its own. A card you pay on its due date isn't counted again until its next statement is due. **Next card payments** under **What this shows** lists each card's next payment, or why nothing is counted. Later ones are the average of the card's payments over the last 6 months, counting what's owed now as this month. Until a card has 3 months to average, later months use what's owed now, and the forecast says so.

Anything whose date has passed with no payment recorded, such as a bill or a card payment, is counted as going out today and says so. If it's already paid, record or match the payment and the forecast goes up by that much.

### Pay that goes partly to savings

If an employer sends part of each check straight to savings, set it on that income under **Accounts › Income › Edit**. Enter the whole take-home, then what **Goes straight to savings**: a set amount or a percent, and the account. The forecast uses only what reaches checking, and the deposit into savings is matched to that pay by itself.

Don't also track it as a bill, or it comes out of checking twice. If you do, Forecast says so and asks which is right. Money you move from checking to savings yourself is different: keep that as a bill or a move.

## Statements

**Statements** lists what you paid in a month, with each payment's date and confirmation number. Use the arrows to go back through earlier years.

You choose what goes on them, category by category, with **Choose what's included** on Statements (Admins), or **On statements** beside each category under **Trackables › Categories and sub categories**:

| Choice | What's on the statement |
|---|---|
| All payments | everything in that category, including bills that draft by themselves, such as a mortgage |
| Ones I pay myself | payments you make or log. Drafts appear only with **Include automatic drafts** checked. This is where every category starts |
| Leave off | nothing from that category, such as haircuts or streaming |

Credit card payments can be included or left off too. Bill Pay asks you to choose once, after your first bills are set up.

## Past payments

**Admin › Server and data** › **Past payments** imports a Bill Desk history file of payments from before you used Bill Desk. You see a preview, choose where each payee goes, and nothing current changes. **Remove them** takes them all back out.

## People and roles

Add people under **Admin › Users**. Each person has a role. **Admin › Roles** lists every right and which roles have it:

| Right | Lets a person |
|---|---|
| Pay bills | record payments and confirmation numbers |
| Sort bank activity | sort what the banks sent |
| Add purchases | record purchases by hand |
| Update balances | enter balances and cash on hand |
| Adjust this month's budget | change the current month only |
| Change payee websites | edit a bill's website |
| Edit trackables, categories and every month's budget | change bills, categories and budgets |
| Edit accounts, groups, income, loans and payoff plans | change accounts and money settings |
| Correct or remove any recorded payment | fix mistakes in past records |
| Connect banks | manage Plaid and linked banks |
| Import and export data | save copies, import files, connect other PCs |
| Manage users and roles | add people, change roles, read the change log |

**Admin** always has every right, so nobody can lock the household out. **Member** and **Read-only** come ready-made, and you can change them, add your own roles, or remove roles nobody has. Everyone can see everything; rights only decide what a person can change. The server enforces them, whatever an app shows.

**Admin › Change log** records who changed what.
