'use strict';
// Sign-ins kept on this PC, one file per person. The file is locked twice: with the person's Bill Desk password, then with Windows' own account protection.
const crypto = require('crypto'), fs = require('fs'), path = require('path');
const COST = { N: 2 ** 17, r: 8, p: 1, maxmem: 200 * 1024 * 1024 };
const derive = (pass, salt) => new Promise((ok, no) => crypto.scrypt(String(pass).normalize('NFKC'), salt, 32, COST, (e, k) => e ? no(e) : ok(k)));
const str = (v, n) => typeof v == 'string' && v.length <= n;

/* ---- which sites belong together ---- */
// Places where strangers can each have their own address, so only the exact host counts.
const SHARED = /(?:^|\.)(?:github\.io|gitlab\.io|web\.app|firebaseapp\.com|pages\.dev|workers\.dev|netlify\.app|vercel\.app|herokuapp\.com|azurewebsites\.net|azurestaticapps\.net|azureedge\.net|windows\.net|cloudfront\.net|amazonaws\.com|amplifyapp\.com|onrender\.com|myshopify\.com|wixsite\.com|weebly\.com|wordpress\.com|blogspot\.com|squarespace\.com|googleusercontent\.com|appspot\.com|run\.app|force\.com|site\.com|sharepoint\.com|zendesk\.com|duckdns\.org|ngrok\.io|ngrok-free\.app|trycloudflare\.com)$/;
const family = h => { h = String(h || '').toLowerCase().replace(/\.$/, ''); if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(h) || /^[\d.]+$/.test(h)) return ''; if (SHARED.test(h)) return h; const p = h.split('.'); return p.slice(/^(?:co|com|org|net|gov|ac|edu|or|ne|go)$/.test(p.at(-2)) && p.at(-1).length == 2 && p.length > 2 ? -3 : -2).join('.'); };
const site = s => { s = String(s || '').trim(); try { const u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : 'https://' + s); return /^https?:$/.test(u.protocol) && family(u.hostname) ? u.hostname.toLowerCase() : ''; } catch { return ''; } };
const fits = (sites, host) => { const f = family(host); return !!f && sites.some(s => family(s) == f); };

// A leading "=" means exactly that host.
const allowed = (sites, host) => sites.some(s => s[0] == '=' ? s.slice(1) === String(host).toLowerCase() : site(s) && fits([site(s)], host));

const WORDS = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789', MARKS = '!@#$%*-_=+?';
const generate = (n = 20) => { for (;;) { const s = Array.from({ length: n }, () => { const a = WORDS + MARKS; return a[crypto.randomInt(a.length)]; }).join(''); if (/[A-Z]/.test(s) && /[a-z]/.test(s) && /\d/.test(s) && /[^A-Za-z0-9]/.test(s)) return s; } };

const luhn = n => { let s = 0; [...n].reverse().forEach((d, i) => { d = +d; if (i % 2 && (d *= 2) > 9) d -= 9; s += d; }); return s % 10 == 0; };
const brand = n => /^4/.test(n) ? 'Visa' : /^(5[1-5]|2[2-7])/.test(n) ? 'Mastercard' : /^3[47]/.test(n) ? 'American Express' : /^(6011|65|64[4-9])/.test(n) ? 'Discover' : 'Card';
const past = (mon, yr, d = new Date()) => +yr < d.getFullYear() || +yr == d.getFullYear() && +mon < d.getMonth() + 1;
class Vault {
  constructor(file, seal, unseal) { this.file = file; this.seal = seal; this.unseal = unseal; this.key = null; this.next = null; this.data = null; }
  get state() { return this.data ? 'open' : this.next ? 'old' : 'locked'; }
  exists() { return fs.existsSync(this.file); }
  read() { let b; try { b = fs.readFileSync(this.file); } catch (e) { if (e.code == 'ENOENT') return null; throw e; } const o = JSON.parse(this.unseal(b)); if (o.v !== 1) throw new Error('unknown vault format'); return o; }
  async open(pass) { // true, or false when the password is not the one this file was locked with
    const o = this.read();
    if (!o) { const salt = crypto.randomBytes(16); this.key = { salt, k: await derive(pass, salt) }; this.data = { logins: [] }; this.next = null; this.write(); return true; }
    const salt = Buffer.from(o.salt, 'base64'), k = await derive(pass, salt);
    try { const d = crypto.createDecipheriv('aes-256-gcm', k, Buffer.from(o.iv, 'base64')); d.setAAD(Buffer.from('billdesk-vault-1')); d.setAuthTag(Buffer.from(o.tag, 'base64')); const t = Buffer.concat([d.update(Buffer.from(o.data, 'base64')), d.final()]); this.data = JSON.parse(t); t.fill(0); this.key = { salt, k }; this.next = null; return true; } catch { k.fill(0); return false; }
  }
  // After signing in: the password was just proven right by the server, so a mismatch means it was changed elsewhere.
  async enter(pass) { if (await this.open(pass)) return; const salt = crypto.randomBytes(16); this.next = { salt, k: await derive(pass, salt) }; }
  async fromOld(old) { const n = this.next; if (!n || !await this.open(old)) return false; this.key = n; this.next = null; this.write(); return true; }
  startOver() { if (!this.next) return; fs.renameSync(this.file, this.file + '.old-' + Date.now()); this.key = this.next; this.next = null; this.data = { logins: [] }; this.write(); }
  async rekey(pass) { if (!this.data) return this.enter(pass); const salt = crypto.randomBytes(16); this.key = { salt, k: await derive(pass, salt) }; this.write(); }
  async isPass(pass) { if (!this.key) return false; const k = await derive(pass, this.key.salt); return crypto.timingSafeEqual(k, this.key.k); }
  lock() { this.key?.k.fill(0); this.next?.k.fill(0); this.key = this.next = this.data = null; }
  write() { const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', this.key.k, iv); c.setAAD(Buffer.from('billdesk-vault-1')); const data = Buffer.concat([c.update(JSON.stringify(this.data), 'utf8'), c.final()]);
    const out = this.seal(JSON.stringify({ v: 1, salt: this.key.salt.toString('base64'), iv: iv.toString('base64'), tag: c.getAuthTag().toString('base64'), data: data.toString('base64') }));
    fs.mkdirSync(path.dirname(this.file), { recursive: true }); const tmp = this.file + '.tmp', f = fs.openSync(tmp, 'w', 0o600); try { fs.writeSync(f, out); fs.fsyncSync(f); } finally { fs.closeSync(f); } fs.renameSync(tmp, this.file); }
  list() { return (this.data?.logins || []).map(({ id, name, user, sites, at }) => ({ id, name, user, sites, at })); }
  get(id) { return this.data?.logins.find(x => x.id === id) || null; }
  save(a) { // returns { id } or { error }
    if (!this.data) return { error: 'Your sign-ins are locked' }; const old = a.id ? this.get(a.id) : null; if (a.id && !old) return { error: 'That sign-in was removed' };
    const name = String(a.name || '').trim(), user = String(a.user || '').trim(), sites = [...new Set(String(a.sites || '').split(/[\s,]+/).filter(Boolean).map(site))];
    if (!name || !str(name, 80)) return { error: 'Give it a name' }; if (!user || !str(user, 200)) return { error: 'Enter the user name or email' }; if (!sites.length || sites.includes('') || sites.length > 8) return { error: 'Check the website. It should look like att.com' };
    const pass = a.pass || old?.pass; if (!pass || !str(pass, 500)) return { error: 'Enter the password' };
    const before = JSON.stringify(this.data), x = { id: old?.id || crypto.randomUUID(), name, user, pass, sites, at: a.pass && a.pass !== old?.pass ? Date.now() : old.at };
    if (old) Object.assign(old, x); else this.data.logins.push(x); try { this.write(); } catch { this.data = JSON.parse(before); return { error: 'This PC couldn’t save the file' }; } return { id: x.id }; }
  cards() { return (this.data?.cards || []).map(c => ({ id: c.id, n: c.n, brand: brand(c.num), last: c.num.slice(-4), mon: c.mon, yr: c.yr, name: c.name, zip: c.zip, email: c.email, phone: c.phone, hasCode: !!c.code, past: past(c.mon, c.yr) })); }
  card(id) { return this.data?.cards?.find(x => x.id === id) || null; }
  saveCard(a) { if (!this.data) return { error: 'Your sign-ins are locked' }; const old = a.id ? this.card(a.id) : null; if (a.id && !old) return { error: 'That card was removed' }; const t = (k, n) => String(a[k] ?? '').trim().slice(0, n), num = String(a.num || '').replace(/[\s-]/g, '') || old?.num || '', e = /^(\d{1,2})\s*[/-]\s*(?:20)?(\d\d)$/.exec(t('exp', 9));
    if (!/^\d{13,19}$/.test(num) || !luhn(num)) return { error: 'Check the card number. It doesn’t look complete.' }; if (!e || +e[1] < 1 || +e[1] > 12) return { error: 'Enter the expiration like 08/29' }; if (!t('name', 80)) return { error: 'Enter the name on the card' }; const code = a.noCode ? '' : t('code', 4) || (a.num ? '' : old?.code) || ''; if (code && !/^\d{3,4}$/.test(code)) return { error: 'The security code is 3 or 4 digits' };
    const c = { id: old?.id || crypto.randomUUID(), n: t('n', 60) || brand(num), num, mon: e[1].padStart(2, '0'), yr: '20' + e[2], name: t('name', 80), code, zip: t('zip', 12), email: t('email', 120), phone: t('phone', 24) }; if (past(c.mon, c.yr)) return { error: 'That card has expired' };
    const before = JSON.stringify(this.data); this.data.cards ||= []; if (old) Object.assign(old, c); else this.data.cards.push(c); try { this.write(); } catch { this.data = JSON.parse(before); return { error: 'This PC couldn’t save the file' }; } return { id: c.id }; }
  removeCard(id) { if (!this.data?.cards) return; this.data.cards = this.data.cards.filter(x => x.id !== id); this.write(); }
  remove(id) { if (!this.data) return; this.data.logins = this.data.logins.filter(x => x.id !== id); this.write(); }
}
module.exports = { allowed, past, brand, Vault, family, site, fits, generate };
