# Security

## What's protected, and how

| | How |
|---|---|
| Data at rest | AES-256-GCM, in one file plus daily encrypted backups |
| Server key | A random 256-bit key in `/etc/billdesk/key`, readable only by the service |
| Standalone key | A random 256-bit key sealed with Windows data protection (DPAPI), so only your Windows user on that PC can open it. Bill Desk refuses to set up local data if Windows can't protect the key |
| App to server | TLS 1.3, pinned to the server's own certificate from the connection code. A different certificate is refused before anything is sent |
| Standalone app to its server | A local pipe inside the PC. No network port is opened |
| Sign-in | Passwords of 12 characters or more, stored as salted hashes. Repeated wrong attempts are slowed down |
| Saved sign-ins and cards | Kept by the app on each PC, encrypted with your Bill Desk password, never sent to the server |
| Bank access | Through your own Plaid account. Read-only: Bill Desk can't move money |
| Bank calls | A separate service under its own account, limited to the few Plaid calls Bill Desk needs. It can't read your data or the key |
| Updates | Only an Admin can update the server. Anyone who isn't Read-only can update the app on their own PC. The app and the server install a release only if GitHub's signed build record (Sigstore) shows it was built by this repository's release workflow from main, on GitHub's own machines, and it's newer than what's installed. The checks run offline against Sigstore's certificate authority and public log, built into Bill Desk. On the server, the download runs under an account that can't read your data, and the install runs as root with no network |

## Network

- The server accepts connections only from private home network addresses (such as 10.x, 172.16–31.x and 192.168.x).
- It refuses requests that come from web pages, so a website you visit can't talk to it.
- Don't expose it to the internet. Use a VPN into your home network if you need it away from home.

## What it doesn't protect against

- Someone with root on the server, or someone signed in as you on a Standalone PC, can open the data. The key has to be there for Bill Desk to start on its own.
- A **saved copy** (Save a copy) isn't encrypted. Keep it somewhere safe and delete it when you're done with it.
- The Windows installer isn't code-signed. Updates from inside the app check GitHub's signed build record instead. For a download by hand, check it with `gh attestation verify Bill-Desk-Setup-<version>.exe -R saneece/BillDesk`, or its checksum against `SHA256SUMS.txt`.
- Updates trust GitHub and this repository's release workflow. Someone who could change that workflow on main could publish a release the app would install. Keep two-factor sign-in on the GitHub accounts that can push to it.

## Payments

Bill Desk never submits a payment for you. You press the payee's own Pay button. Bill Desk then reads the receipt and records it.

## Reporting a problem

If you find a security problem, please open a [private security advisory](https://github.com/saneece/BillDesk/security/advisories/new) rather than a public issue.
