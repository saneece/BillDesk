# Tutorial: move from one setup to the other

Your data moves as one file: you save a copy from the old setup and import it into the new one.

- [From Standalone to a server](#from-standalone-to-a-server)
- [From a server to Standalone](#from-a-server-to-standalone)

## What moves and what doesn't

| Moves in the file | Set up again in the new place |
|---|---|
| Bills, categories and budgets | People, passwords and roles |
| Payments, dates and confirmation numbers | Linked banks and your Plaid keys |
| Accounts, balances, income and loans | Saved payee sign-ins and cards |
| When you pay, and what goes on statements | The change log |

## From Standalone to a server

Your old data stays on the PC until you delete it, so you can go back if something isn't right.

**Have a second PC?** You can connect that one to the server first, without adding anything, and import the copy there. Then connect the Standalone PC once you've checked everything.

### 1. Install the server

Follow [steps 1 to 3 of the server tutorial](server.md#1-prepare-the-server), then come back here with the **connection code** and **setup code**. Don't connect the app yet.

### 2. Save a copy of your data

In Bill Desk, choose **Admin** at the bottom left, then **Server and data**. Under **Take a copy**, choose **Save a copy** and remember where you put it.

![Data on this PC, with Save a copy marked](images/save-copy.png)

> The copy **isn't encrypted**. You'll delete it in step 6. From here on, don't record anything new until you've finished, because it wouldn't be in the copy.

### 3. Sign out and connect to the server

1. Choose **Account** at the bottom left, then **Sign out**.

   <img src="images/sign-out.png" width="520" alt="The Account window, with Sign out marked">

2. On the sign-in screen, choose **Use a different server**.

   <img src="images/different-server.png" width="440" alt="The sign-in screen, with Use a different server marked">

3. Paste the connection code and choose **Connect**.

   <img src="images/choose-server.png" width="480" alt="The connection code pasted, with Connect marked">

4. Enter the setup code and create your account. This is a new account on the server, so you can use the same name and user name as before or different ones.

   <img src="images/account-server.png" width="480" alt="Create the first account, with the setup code marked">

### 4. Import your copy

Go to **Admin › Server and data**. Under **Starting data**, choose **Import a file** and pick the copy you saved.

![Server and data, with Import a file marked](images/import.png)

Bill Desk says **Your data is in**. If there's already something on the server, it asks first, because importing **replaces everything there**:

<img src="images/replace.png" width="520" alt="Replace everything? with Choose a file and Cancel">

### 5. Check it

Before you delete anything, compare with what you had:

- **Bill Pay:** the same bills are due, and paid ones still show their confirmation numbers.
- **Accounts:** the balances match.
- **Statements:** an earlier month has the same total.

![Bill Pay on the server, showing the same bills and the same paid bill](images/imported.png)

**Something wrong?** Go back to your old data: sign out, choose **Use a different server**, then **Set up on this PC only**. Sign in with your Standalone user name and password, and everything is as you left it.

### 6. Finish up

1. **Delete the saved copy** and empty the Recycle Bin. It isn't encrypted.
2. [Add the other people](server.md#7-add-another-person) and [connect their PCs](server.md#8-connect-their-pc).
3. If you'd linked banks, [link them again](plaid.md#5-connect-your-first-bank) on the server. Plaid's access belongs to the setup that linked them, and Plaid may limit how many connections you have.
4. Add your saved payee sign-ins and cards again under **Sign-ins**, on each PC. They aren't in the copy, and each PC keeps them separately for each server.
5. After a few weeks, when you're sure, you can delete the old data. Close Bill Desk and delete the folder `%APPDATA%\Bill Desk\standalone`. This can't be undone. Leave the rest of `%APPDATA%\Bill Desk` alone, because it holds your connection to the server.

## From a server to Standalone

You need to be an Admin, or have a role that can import and export data.

1. **Save a copy from the server.** Go to **Admin › Server and data** and choose **Save a copy** under **Take a copy**. It isn't encrypted.
2. **Sign out** from **Account** at the bottom left.
3. Choose **Use a different server**, then **Set up on this PC only**.

   <img src="images/choose-this-pc.png" width="480" alt="Set up on this PC only marked">

4. **Create your account.** If this PC ran Standalone before, it opens that old data instead, so sign in with your old Standalone user name and password.
5. **Import the copy.** Go to **Admin › Server and data**, choose **Import a file** under **Starting data** and pick the copy. If there's old data on this PC, Bill Desk asks before replacing it.
6. **Check it**, as in step 5 above, then delete the saved copy.

Link your banks and add your saved sign-ins again if you use them. The server keeps its own data until you remove it, and changes on one no longer reach the other. Once nobody uses the server, you can turn it off.
