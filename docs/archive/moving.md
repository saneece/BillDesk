# Moving from Standalone to a server

> **Archived December 22, 2026, and no longer updated.** Use the [current guide](../tutorials/moving.md) instead.

**With pictures:** [Tutorial: move from one setup to the other](../tutorials/moving.md). It also covers moving back, and doing it with only one PC.

Your data moves as one file. Nothing is lost, including payments, confirmation numbers, budgets, accounts and history.

1. Set up the [server](server.md) and connect one PC to it, but don't add anything yet.
2. On the Standalone PC, open **Admin › Server and data › Save a copy**.
3. On the PC connected to the server, open **Admin › Server and data › Import a file** and choose that copy.
4. Check that everything is there. Then, on the Standalone PC, sign out and choose **Use a different server** to connect it to the server too.
5. Delete the saved copy. It isn't encrypted.

People and their passwords stay with the server, so add them again under **Admin › Users** there. Saved sign-ins and cards aren't in the copy, and each PC keeps them separately for each server, so add them again under **Sign-ins** after moving.

Banks linked in Standalone need linking again on the server, because Plaid's access is held by the server that linked them.

Moving the other way works the same way: save a copy from the server and import it into a Standalone install.
