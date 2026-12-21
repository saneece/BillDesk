# Moving from Standalone to a server

Your data moves as one file. Nothing is lost, including payments, confirmation numbers, budgets, accounts and history.

1. Set up the [server](server.md) and connect one PC to it, but don't add anything yet.
2. On the Standalone PC, open **Admin › Data on this PC › Save a copy**.
3. On the PC connected to the server, open **Admin › Server and data › Import a file** and choose that copy.
4. Check that everything is there. Then, on the Standalone PC, use **Use a different server** at sign-in to connect it to the server too.
5. Delete the saved copy. It isn't encrypted.

People and their passwords stay with the server, so add them again under **Admin › Users** there. Saved sign-ins and cards are kept by each PC's app, separately from the data, so they stay on that PC.

Banks linked in Standalone need linking again on the server, because Plaid's access is held by the server that linked them.

Moving the other way works the same way: save a copy from the server and import it into a Standalone install.
