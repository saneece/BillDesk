'use strict';
// The only part of Bill Desk that can reach the internet. It keeps nothing, knows nothing, and passes along only these read-only Plaid calls.
const http = require('http'), https = require('https'), fs = require('fs');
const SOCK = process.env.BILLDESK_PLAID_SOCKET || '/run/billdesk-plaid/plaid.sock', TEST = process.env.BILLDESK_PLAID_TEST; // TEST is a local stand-in, used only by the tests
const CALLS = new Set(['/link/token/create', '/link/token/get', '/item/public_token/exchange', '/item/get', '/item/remove', '/accounts/get', '/accounts/balance/get', '/transactions/sync', '/liabilities/get']);
const srv = http.createServer((q, r) => {
  const fail = (c, m) => { if (!r.headersSent) r.writeHead(c, { 'content-type': 'application/json' }); r.end(JSON.stringify({ error_code: m })); };
  if (q.method != 'POST' || !CALLS.has(q.url)) { q.resume(); return fail(403, 'RELAY_REFUSED'); }
  const b = []; let n = 0; q.on('data', c => { n += c.length; if (n > 2e5) { q.destroy(); } else b.push(c); }); q.on('end', () => {
    const body = Buffer.concat(b), t = TEST ? new URL(TEST) : null;
    const o = https.request({ host: t ? t.hostname : 'production.plaid.com', port: t ? t.port : 443, ...(t ? { ca: fs.readFileSync(process.env.BILLDESK_PLAID_TEST_CA) } : {}), minVersion: 'TLSv1.2', method: 'POST', path: q.url, headers: { 'content-type': 'application/json', 'content-length': body.length, 'plaid-version': '2020-09-14' }, timeout: 45000 }, a => { r.writeHead(a.statusCode, { 'content-type': 'application/json' }); a.pipe(r); });
    o.on('timeout', () => o.destroy(new Error('timeout'))); o.on('error', () => fail(502, 'RELAY_OFFLINE')); o.end(body); });
});
try { fs.unlinkSync(SOCK); } catch { /* first start */ }
if (process.env.BILLDESK_SOCKET) { if (process.platform != 'win32') fs.rmSync(SOCK, { force: true }); if (!process.parentPort) { process.stdin.on('end', () => process.exit(0)); process.stdin.resume(); } } // standalone: lives as long as the app
srv.listen(SOCK, () => { if (process.platform != 'win32') fs.chmodSync(SOCK, process.env.BILLDESK_SOCKET ? 0o600 : 0o660); console.log('Plaid relay ready'); });
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { srv.close(); setTimeout(() => process.exit(0), 200); });
