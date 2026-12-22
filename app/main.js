'use strict';
const { app, net, utilityProcess, BaseWindow, BrowserWindow, WebContentsView, ipcMain, session, protocol, dialog, Menu, screen, clipboard, safeStorage, powerMonitor, shell } = require('electron');
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), tls = require('tls'), https = require('https'), http = require('http'), os = require('os'), crypto = require('crypto');
const { detect, dueDate, wording } = require('./detect'), { READER, PICKED } = require('./read'), { Vault, past, family, site, allowed, generate } = require('./vault'), { PROBE, script, CARDS, cardScript } = require('./fill'), { Bitwarden } = require('./bitwarden');
app.commandLine.appendSwitch('disable-component-update');
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true } }]);
if (!app.requestSingleInstanceLock()) app.quit();
const DEV = !app.isPackaged, confFile = () => path.join(app.getPath('userData'), 'connection.json');
const memoFile = () => path.join(app.getPath('userData'), 'remembered.json'); let device = '', lastUser = '';
let win, ui, server = null, token = '', bounds = null, cover = false, cur = null;
const pages = new Map(); // site host -> Edge helper

/* ---- talking to the home server: TLS, and only to the exact certificate in the connection code ---- */
const parseCode = c => { try { const [h, p, f] = JSON.parse(Buffer.from(String(c).trim().replace(/^BD1-/, ''), 'base64url')); if (typeof h == 'string' && /^[a-z0-9.:-]{1,253}$/i.test(h) && Number.isInteger(p) && p > 0 && p < 65536 && /^[0-9a-f]{64}$/.test(f)) return { host: h, port: p, finger: f }; } catch { /* not a code */ } return null; };
const agent = s => { const a = new https.Agent({ keepAlive: true, maxSockets: 2 }); a.createConnection = (_o, cb) => { const k = tls.connect({ host: s.host, port: s.port, rejectUnauthorized: false, minVersion: 'TLSv1.3' }); k.setTimeout(8000, () => k.destroy(Object.assign(new Error('timeout'), { code: 'ETIMEDOUT' })));
  k.once('secureConnect', () => { const f = k.getPeerCertificate().fingerprint256?.replace(/:/g, '').toLowerCase() || ''; if (f.length != 64 || !crypto.timingSafeEqual(Buffer.from(f), Buffer.from(s.finger))) { k.destroy(); return cb(Object.assign(new Error('pin'), { code: 'PIN' })); } k.setTimeout(0); k.removeListener('error', fail); cb(null, k); }); const fail = e => cb(e); k.once('error', fail); }; return a; };
/* ---- standalone: Bill Desk on this PC only. The app runs its own copy of the server on a local pipe that only this PC can reach.
   Its data lives in this Windows user's folder, sealed with a key that Windows itself protects (DPAPI through safeStorage). ---- */
const LDIR = () => path.join(app.getPath('userData'), 'standalone'); let local = null;
/* The key is sealed by Windows (DPAPI through safeStorage), so it only opens for this Windows user on this PC.
   A packaged app never falls back to an unsealed key: without Windows protection it refuses to set up local data. */
const sealOk = async () => { try { return await safeStorage.isAsyncEncryptionAvailable() && !(process.platform == 'linux' && safeStorage.getSelectedStorageBackend() == 'basic_text'); } catch { return false; } };
const localKey = async () => { const f = path.join(LDIR(), 'key.bin'); fs.mkdirSync(LDIR(), { recursive: true }); const ok = await sealOk(),
    seal = async k => { const b = Buffer.concat([Buffer.from('E'), await safeStorage.encryptStringAsync(k)]); fs.writeFileSync(f + '.new', b, { mode: 0o600 }); fs.renameSync(f + '.new', f); };
  if (fs.existsSync(f)) { const b = fs.readFileSync(f);
    if (b[0] == 0x45) { const r = await safeStorage.decryptStringAsync(b.subarray(1)); if (r.shouldReEncrypt && ok) await seal(r.result); return r.result; }
    if (!DEV && !ok) throw new Error('unsealed'); const k = b.subarray(1).toString('utf8'); if (ok) await seal(k); return k; } // an old unsealed key is sealed now
  if (!DEV && !ok) throw new Error('unsealed'); const k = crypto.randomBytes(32).toString('hex');
  if (ok) await seal(k); else fs.writeFileSync(f, Buffer.concat([Buffer.from('P'), Buffer.from(k)]), { mode: 0o600 }); return k; }; // unsealed only in development
function startLocal() { if (local?.ready) return local.ready; const ready = localKey().then(k => runLocal(k), e => ({ error: e.message == 'unsealed' ? 'Windows couldn’t protect the key for Bill Desk’s data on this PC, so nothing was set up. Your data is never stored here unencrypted.' : 'Windows couldn’t unlock this PC’s Bill Desk data. It only opens for the Windows user who set it up.' })); local = { ready, pending: 1 }; return ready.then(r => { if (r.error && local?.pending) local = null; return r; }); }
function runLocal(key) {
  const id = crypto.randomBytes(8).toString('hex'), pipe = n => process.platform == 'win32' ? `\\\\.\\pipe\\billdesk-${n}-${id}` : path.join(os.tmpdir(), `billdesk-${n}-${id}.sock`);
  const dir = fs.existsSync(path.join(__dirname, 'server', 'server.js')) ? path.join(__dirname, 'server') : path.join(__dirname, '..', 'server');
  const env = { ...process.env, BILLDESK_DATA: path.join(LDIR(), 'data'), BILLDESK_CONF: LDIR(), BILLDESK_KEY: 'hex:' + key, BILLDESK_SOCKET: pipe('s'), BILLDESK_PLAID_SOCKET: pipe('p') };
  const run = f => utilityProcess.fork(path.join(dir, f), [], { env, stdio: 'pipe', serviceName: 'Bill Desk data' }); // ends with the app
  const relay = run('plaid-relay.js'), proc = run('server.js'); local = { sock: env.BILLDESK_SOCKET, proc, relay, setup: '' }; let log = '';
  local.ready = new Promise(ok => { const t = setTimeout(() => ok({ error: 'Bill Desk’s data on this PC didn’t open in time. ' + log.slice(-300) }), 30000);
    proc.stderr.on('data', d => { log += d; }); proc.on('exit', () => { clearTimeout(t); if (local?.proc == proc) local = null; ok({ error: 'Bill Desk’s data on this PC couldn’t be opened. ' + log.slice(-300).trim() }); });
    proc.stdout.on('data', d => { const s = String(d), m = /SETUP (\S+)/.exec(s); if (m && local) local.setup = m[1]; if (/listening/.test(s)) { clearTimeout(t); ok({}); } }); relay.stdout.on('data', () => {}); relay.stderr.on('data', () => {}); });
  return local.ready; }
const stopLocal = () => { if (!local) return; for (const p of [local.proc, local.relay]) try { p.kill(); } catch { /* already gone */ } local = null; };
app.on('will-quit', stopLocal);
function call(method, url, body, s = server) {
  return new Promise(ok => {
    if (!s) return ok({ status: 0, error: 'No server set' }); if (!s.local) s.agent ||= agent(s); const b = body === undefined ? null : Buffer.from(JSON.stringify(body));
    const q = (s.local ? http : https).request({ ...(s.local ? { socketPath: local?.sock || '-' } : { agent: s.agent, host: s.host }), method, path: url, headers: { ...(b ? { 'content-type': 'application/json', 'content-length': b.length } : {}), ...(token ? { authorization: 'Bearer ' + token } : {}) }, timeout: /plaid/.test(url) ? 120000 : 20000 }, r => { let t = ''; r.setEncoding('utf8'); r.on('data', c => t += c); r.on('end', () => { try { ok({ status: r.statusCode, ...JSON.parse(t) }); } catch { ok({ status: 0, error: 'The server sent something unexpected' }); } }); });
    q.on('timeout', () => q.destroy(new Error('timeout'))); q.on('error', e => ok({ status: 0, off: 1, error: e.code == 'PIN' ? 'This isn’t the server you connected to. Its security certificate is different, so nothing was sent.' : s.local ? 'Bill Desk’s data on this PC isn’t open. Close Bill Desk and open it again.' : 'Can’t reach the Bill Desk server. Check that you’re on your home network and the server is on.' })); if (b) q.write(b); q.end();
  });
}
const API = { 'GET state': 1, 'POST change': 1, 'POST password': 1, 'POST users': 1, 'POST roles': 1, ...Object.fromEntries(['keys', 'link', 'finish', 'map', 'sync', 'unlink', 'sort', 'about'].map(x => ['POST plaid/' + x, 1])), 'GET update': 1, 'POST update': 1 };

/* ---- payee pages: Microsoft Edge WebView2, one helper per site ---- */
const cleanUrl = u => { try { const x = new URL(u); return x.protocol == 'https:' && !x.username && !x.password && x.hostname.includes('.') ? x.href : null; } catch { return null; } }, hostOf = u => { try { return new URL(u).hostname; } catch { return ''; } };
const siteKey = u => hostOf(u).split('.').slice(-2).join('.').toLowerCase(), dataDir = k => path.join(app.getPath('userData'), 'sites', k.replace(/[^a-z0-9.-]/gi, '_'));
const closed = () => !win || win.isDestroyed();
const push = (extra = {}) => { if (closed() || !ui?.webContents || ui.webContents.isDestroyed()) return; const p = cur && pages.get(cur); ui.webContents.send('page', { site: cur, open: !!p, ...(p ? { url: p.url, host: hostOf(p.url), home: p.home, loading: p.loading, back: p.back, forward: p.forward, popups: p.popups, failed: p.failed, edge: p.version, scan: p.scan, seen: p.seen } : {}), ...extra }); };
function place() { if (closed()) return; for (const [k, p] of pages) { const on = k == cur && bounds && bounds.width > 0 && !cover && !p.failed, z = screen.getDisplayMatching(win.getBounds()).scaleFactor, b = on ? bounds : { x: 0, y: 0, width: 0, height: 0 }; p.send('bounds', ...['x', 'y', 'width', 'height'].map(n => Math.round(b[n] * z)), on ? 1 : 0); } }
function openSite(raw, again, past) {
  past = (Array.isArray(past) ? past : []).filter(x => typeof x == 'string').slice(-40);
  const url = cleanUrl(raw); if (!url) return push({ error: 'This bill has no website address yet.' });
  const key = siteKey(url); cur = key; if (pages.has(key)) { const p = pages.get(key); p.past = past; p.seen = []; p.scan = null; p.arm = null; if (p.failed) { stop(key).then(() => openSite(raw, false, past)); return; } if (again || p.home != hostOf(url)) { p.home = hostOf(url); p.send('open', url); } place(); push(); scan(key); return; }
  const p = { past, url, home: hostOf(url), loading: true, back: false, forward: false, popups: 0, failed: '', version: '', scan: null, seen: [], turn: 0, jobs: new Map(), n: 0, send() {}, async stop() {} }; pages.set(key, p);
  const fail = m => { if (pages.get(key) != p) return; p.failed = m; p.loading = false; place(); push(); };
  const fake = DEV && process.env.FAKE_EDGE, dir = DEV ? path.join(__dirname, 'edge', 'build') : path.join(process.resourcesPath, 'edge'); if (process.platform != 'win32' && !fake) return fail('Payee sites open only on Windows');
  const h = win.getNativeWindowHandle(), hwnd = String(h.length >= 8 ? h.readBigUInt64LE() : h.readUInt32LE()); fs.mkdirSync(dataDir(key), { recursive: true });
  const c = spawn(fake ? process.env.FAKE_NODE : path.join(dir, 'edgeview.exe'), [...(fake ? [fake] : []), hwnd, dataDir(key)], { stdio: ['pipe', 'pipe', 'ignore'] }), gone = new Promise(d => { c.once('exit', d); c.once('error', d); });
  c.on('error', e => fail('Edge could not start (' + e.code + ')')); c.stdin.on('error', () => {}); c.on('exit', x => { for (const j of p.jobs.values()) j.end(); if (!p.failed) fail('Edge closed unexpectedly (' + x + ')'); });
  p.send = (...a) => { if (c.stdin.writable) c.stdin.write(a.map(x => String(x).replace(/[\t\r\n]/g, '')).join('\t') + '\n'); };
  p.stop = async () => { p.send('quit'); c.stdin.end(); const t = setTimeout(() => c.kill(), 4000); await gone; clearTimeout(t); };
  p.exec = (js, enough) => new Promise(done => { const k = String(++p.n), parts = [], end = () => { clearTimeout(t); clearTimeout(q); p.jobs.delete(k); done(parts); }, t = setTimeout(end, 1500); let q; const look = () => { if (enough && !q && parts.some(enough)) q = setTimeout(end, 120); }; /* a stuck advert frame must not hold up the sign-in box */ p.jobs.set(k, { parts, end, look }); p.send('exec', k, Buffer.from(js).toString('base64')); });
  const turn = () => { p.turn++; p.scan = null; for (const j of [...p.jobs.values()]) j.end(); };
  const on = { version: v => { p.version = v.split('.')[0]; push(); }, missing: () => fail('Microsoft Edge WebView2 is not installed on this PC'), ready: () => { place(); push(); }, error: fail, blocked: m => push({ note: m }), start: () => { p.loading = true; push(); }, hist: (b, f) => { p.back = b == '1'; p.forward = f == '1'; push(); }, nav: (u, n) => { p.url = u; if (n == '1') turn(); push(); }, done: () => { p.loading = false; push(); scan(key); }, popup: n => { p.popups = +n || 0; push(); scan(key); }, look: () => scan(key), blurred: () => { if (!closed()) ui.webContents.focus(); }, part: (k, ...j) => { try { const v = JSON.parse(j.join('\t')); const j2 = p.jobs.get(k); if (v && j2) { j2.parts.push(v); j2.look(); } } catch { /* not readable */ } }, end: k => p.jobs.get(k)?.end() };
  let buf = ''; c.stdout.setEncoding('utf8'); c.stdout.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const [n, ...a] = buf.slice(0, i).replace(/\r$/, '').split('\t'); buf = buf.slice(i + 1); if (Object.hasOwn(on, n) && pages.get(key) == p) on[n](...a); } if (buf.length > 4e6) buf = ''; });
  p.send('open', url); push();
}
const stop = async k => { const p = pages.get(k); if (!p) return; pages.delete(k); if (cur == k) cur = null; push(); await p.stop(); };
const localDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const busy = new Map();
async function scan(k, manual) {
  const p = pages.get(k); if (!p || !p.exec || p.failed) return; if (busy.has(k)) { busy.get(k).again = true; busy.get(k).manual ||= manual; return; } const me = { again: false, manual: false }; busy.set(k, me); const turn = p.turn;
  try { const parts = (await p.exec(READER)).filter(x => x && typeof x == 'object' && typeof x.text == 'string'); if (pages.get(k) != p) return; if (p.turn != turn) { me.again = true; me.manual ||= manual; return; }
    const all = parts.map(x => x.text.slice(0, 200000)).join('\n'), d = detect(all, p.past, parts.map(x => x.big).filter(x => /^\d+\.\d{2}$/.test(x)).find(Boolean)), s = { due: dueDate(all, localDay()), found: d.candidates, amount: d.thanks || (d.plain || d.like) && d.candidates.length == 1 ? d.amount : '' /* a past payment's own page counts too */, thanks: d.thanks, login: parts.some(x => x.pw === true || x.user === true), card: parts.some(x => x.card === true) }, was = JSON.stringify(p.scan); p.scan = s;
    if (p.arm && parts.some(x => x.pw === true)) finish(k);
    for (const c of s.found) if (!p.seen.some(x => x.value == c.value)) p.seen.unshift({ ...c, amount: s.amount }); p.seen = p.seen.slice(0, 6); if (manual || was != JSON.stringify(s)) push(manual ? { scanned: 1 } : {});
  } finally { busy.delete(k); if (me.again) scan(k, me.manual); }
}
const P = () => cur && pages.get(cur);

/* ---- sign-ins: the Bill Desk vault on this PC, or the person's own Bitwarden ---- */
let me = null, vault = null, bw = null, prefs = null, shownOk = 0; const LOCK = 'Your sign-ins are locked';
const mine = ext => path.join(app.getPath('userData'), 'vaults', `${server.finger.slice(0, 12)}-${String(me.id).replace(/[^\w-]/g, '_')}${ext}`), payer = () => !!me && me.r != 'Read-only';
const keep = () => { fs.mkdirSync(path.dirname(mine('')), { recursive: true }); fs.writeFileSync(mine('.json'), JSON.stringify(prefs), { mode: 0o600 }); };
const memo = () => { prefs.bwm = bw.email ? bw.memo() : undefined; keep(); }, aim = urls => { if (urls) bw.payees = Object.values(urls).slice(0, 200).map(hostOf).filter(Boolean); };
const tell = () => { if (!closed() && ui?.webContents && !ui.webContents.isDestroyed()) ui.webContents.send('vault'); };
async function arrive(who, pass) { // the server has just confirmed this password
  if (me && me.id != who.id) await depart(); me = who; shownOk = 0; if (!payer()) return;
  try { prefs = JSON.parse(fs.readFileSync(mine('.json'), 'utf8')); } catch { prefs = null; } prefs = { src: prefs?.src == 'bw' ? 'bw' : 'own', exe: typeof prefs?.exe == 'string' ? prefs.exe : '', bwm: prefs?.bwm, dates: prefs?.dates, links: prefs?.links && typeof prefs.links == 'object' ? prefs.links : {}, cards: prefs?.cards && typeof prefs.cards == 'object' ? prefs.cards : {}, pays: prefs?.pays && typeof prefs.pays == 'object' ? prefs.pays : {} };
  if (!vault) { if (!safeStorage.isEncryptionAvailable() && !DEV) return; vault = new Vault(mine('.vault'), t => safeStorage.isEncryptionAvailable() ? safeStorage.encryptString(t) : Buffer.from(t), b => safeStorage.isEncryptionAvailable() ? safeStorage.decryptString(b) : b.toString()); }
  if (pass !== undefined) try { if (vault.state != 'open') await vault.enter(pass); else if (!await vault.isPass(pass)) await vault.rekey(pass); } catch (e) { console.error('vault', e.message); vault = null; }
  if (!bw) { bw = new Bitwarden(mine('-bitwarden')); bw.changed = tell; if (prefs.src == 'bw' && prefs.exe && !bw.known(prefs.exe, prefs.bwm)) { bw.state = 'starting'; const b = bw; b.use(prefs.exe).then(() => { if (bw == b) { memo(); tell(); } }, () => {}); } }
}
async function depart() { for (const p of pages.values()) p.arm = null; vault?.lock(); const b = bw; vault = bw = prefs = me = null; shownOk = 0; await b?.lock(); }
const lockAll = () => { const any = vault?.data || bw?.session; if (!any) return; for (const p of pages.values()) p.arm = null; shownOk = 0; vault?.lock(); bw?.lock(); tell(); };
const here = async (p, enough) => (await p.exec(PROBE, enough)).filter(x => x && typeof x == 'object' && typeof x.h == 'string');
// Puts a sign-in into the page, only in frames that belong to its website. Never presses a button.
async function put(p, l, { user = true } = {}) {
  const turn = p.turn, seen = await here(p, x => x.s == 'https:' && (x.pw || user && x.user) && allowed(l.sites, x.h)), want = seen.filter(x => x.pw || user && x.user), good = want.filter(x => x.s == 'https:' && allowed(l.sites, x.h)); let u = 0, w = 0; if (pages.get(cur) != p || cover) return { error: 'The page changed. Try again.' };
  if (!good.length) return want.length ? { wrong: want[0].h, sites: l.sites.map(s => s.replace(/^=/, '')) } : { none: 1, many: seen.some(x => x.many) };
  for (const h of new Set(good.map(x => x.h))) { if (p.turn != turn) break; const pw = good.some(x => x.h == h && x.pw); for (const r of await p.exec(script(h, user ? l.user : null, pw ? l.pass : null), r => r.u || r.p)) { u += r?.u === 1; w += r?.p === 1; } }
  return { u, p: w };
}
// Some sites ask for the user name first and the password on the next page. One press of Fill covers both, for two minutes.
async function finish(k) { const p = pages.get(k), a = p?.arm; if (!a || a.busy || k != cur) return; if (Date.now() > a.until) { p.arm = null; return; } a.busy = true; try { const l = await login(a.src, a.id); if (!l || p.arm != a) return; const r = await put(p, l, { user: false }); if (r.p) { p.arm = null; push({ note: 'Password filled in. Check the page, then sign in.' }); } } finally { a.busy = false; } }
const login = async (src, id) => src == 'bw' ? bw?.session ? bw.get(id) : null : vault?.data ? vault.get(id) : null;
const good = async pass => !!vault?.data && await vault.isPass(String(pass || ''));
const V = {
  vault: async a => !payer() ? { off: 1 } : aim(a?.urls) || { src: prefs.src, state: vault ? vault.state : 'broken', logins: vault ? vault.list() : [], cards: vault ? vault.cards() : [], links: prefs.links, match: Object.fromEntries(Object.entries(a?.urls || {}).slice(0, 200).map(([k, u]) => [k, (vault ? vault.list() : []).filter(l => allowed(l.sites, hostOf(u))).map(l => l.id)])), bw: { state: bw.state, exe: bw.exe ? path.basename(bw.exe) : '', version: bw.version, signer: bw.signer, email: bw.email, server: bw.server || '' } },
  vsrc: async s => { prefs.src = s == 'bw' ? 'bw' : 'own'; keep(); for (const p of pages.values()) p.arm = null; if (prefs.src == 'bw' && !bw.exe) { const f = prefs.exe && fs.existsSync(prefs.exe) ? prefs.exe : Bitwarden.find(); if (f) { const r = await bw.use(f); if (!r.error) { prefs.exe = f; memo(); } } } if (prefs.src == 'own') await bw.lock(); return {}; },
  vsave: async a => { const r = vault ? vault.save(a || {}) : { error: LOCK }; if (r.id && a.bill) { prefs.links[String(a.bill).slice(0, 60)] = r.id; keep(); } return r; },
  vdel: async id => { if (!vault?.data) return { error: LOCK }; vault.remove(id); return {}; },
  vshow: async ({ id, pass, card }) => { if (!vault?.data) return { error: LOCK }; if (Date.now() > shownOk) { if (!pass) return { ask: 1 }; if (!await good(pass)) return { error: 'That isn’t your Bill Desk password' }; shownOk = Date.now() + 5 * 6e4; } if (card) { const c = vault.card(id); return c ? { pass: c.num.replace(/(.{4})(?=.)/g, '$1 ') + (c.code ? `, code ${c.code}` : '') } : { error: 'That card was removed' }; } const l = vault.get(id); return l ? { pass: l.pass } : { error: 'That sign-in was removed' }; },
  csave: async a => vault ? vault.saveCard(a || {}) : { error: LOCK }, cremove: async id => { if (!vault?.data) return { error: LOCK }; vault.removeCard(id); return {}; },
  cards: async ({ bill }) => { const src = prefs.src, st = src == 'bw' ? bw.state : vault ? vault.state : 'broken', list = st != 'open' ? [] : src == 'bw' ? await bw.cards() : vault.cards().map(({ id, n, brand, last, past }) => ({ id, n, brand, last, past })), k = prefs?.cards[bill]; return { src, state: src == 'bw' ? bw?.state : vault?.state, list, pick: list.some(x => x.id == k) ? k : list.length == 1 ? list[0].id : '' }; },
  // Cards aren't tied to a website, so the form must be on the payee's own site, or on a payment company's site the person has approved for this bill.
  cardfill: async ({ bill, url, id, pass, ok }) => { const p = P(), home = hostOf(url), b = String(bill).slice(0, 60), src = prefs.src; if (!p || p.failed || !home || siteKey(url) != cur) return { error: 'Open the payee’s site first' };
    const yes = prefs.pays[b] || [], may = h => allowed([home], h) || yes.includes(h), turn = p.turn, seen = (await p.exec(CARDS, x => x.k?.includes('num') && may(x.h))).filter(x => x && typeof x.h == 'string' && Array.isArray(x.k) && x.k.length && x.s == 'https:'), num = seen.find(x => x.k.includes('num')); if (!num) return { none: 1 };
    const away = seen.find(x => x.k.includes('num') && !may(x.h)); if (away && !seen.some(x => x.k.includes('num') && may(x.h))) { if (ok !== away.h) return { other: away.h, home }; prefs.pays[b] = [...yes, away.h].slice(-6); keep(); yes.push(away.h); }
    let c = src == 'bw' ? bw?.session ? await bw.card(String(id)) : null : vault?.card(String(id)); if (!c) return { error: src == 'bw' ? 'Unlock Bitwarden and try again' : LOCK, locked: 1 }; if (c.again) { if (!pass) return { ask: 1 }; const r = await bw.once(c.id, pass); if (r.error) return r; c = r.item; } if (!c.num) return { error: 'That card has no number saved' }; if (c.yr && past(c.mon, c.yr)) return { error: 'That card has expired' };
    if (p.turn != turn || pages.get(cur) != p || cover) return { error: 'The page changed. Try again.' }; const done = [], left = []; for (const h of new Set(seen.map(x => x.h).filter(may))) { if (p.turn != turn) break; const kinds = new Set(seen.filter(x => x.h == h).flatMap(x => x.k)), give = { yr: '' }; for (const k of ['num', 'mon', 'yr', 'name', 'code', 'zip', 'email', 'phone']) if (kinds.has(k) || kinds.has('exp') && (k == 'mon' || k == 'yr')) give[k] = String(c[k] || ''); for (const r of await p.exec(cardScript(h, give))) { done.push(...(r?.done || [])); left.push(...(r?.left || [])); } }
    if (done.includes('num')) { prefs.cards[b] = c.id; keep(); } return { done, left: left.filter(k => !done.includes(k)) }; },
  vgen: async () => ({ pass: generate() }),
  vunlock: async pass => { if (!vault) return { error: 'Sign out and in again' }; if (vault.data) return {}; if (!vault.exists()) { const r = await call('POST', '/api/login', { user: me.u, pass: String(pass || '') }); if (!r.token) return { error: r.status == 401 ? 'That isn’t your Bill Desk password' : r.error }; token = r.token; } return await vault.open(String(pass || '')) ? {} : { error: 'That isn’t your Bill Desk password' }; },
  vold: async pass => await vault?.fromOld(String(pass || '')) ? {} : { error: 'That password doesn’t open them' },
  flag: async a => { if (a) { prefs.dates = 1; keep(); } return { dates: !!prefs.dates }; },
  vreset: async () => { vault?.startOver(); return {}; },
  link: async ({ bill, id }) => { prefs.links[String(bill).slice(0, 60)] = String(id).slice(0, 60); keep(); return {}; },
  bwpick: async auto => { let f = auto ? Bitwarden.find() : ''; if (!f && !auto) { const r = await dialog.showOpenDialog(win, { title: 'Choose bw.exe', properties: ['openFile'], filters: process.platform == 'win32' ? [{ name: 'Bitwarden command-line app', extensions: ['exe'] }] : [] }); if (r.canceled) return {}; f = r.filePaths[0]; } if (!f) return { error: 'Bitwarden’s app wasn’t found on this PC. Use Choose the file.' }; const r = await bw.use(f); if (!r.error) { prefs.exe = f; memo(); } return r; },
  bwserver: async u => { const x = u ? cleanUrl(u) : ''; if (u && !x) return { error: 'The address must start with https://' }; const r = await bw.setServer(x ? x.replace(/\/$/, '') : ''); if (!r.error) await bw.refresh(); return r; },
  bwsignin: async () => { const r = await bw.signIn(); memo(); return r; }, bwunlock: async ({ pass, urls }) => { aim(urls); const r = await bw.unlock(pass); if (r.error && /Sign in/.test(r.error)) { await bw.refresh(); memo(); } return r; }, bwlock: async () => { await bw.lock(); return {}; }, bwout: async () => { const r = await bw.signOut(); memo(); return r; }, bwsync: () => bw.update(),
  // What could be used for this bill: sign-ins saved for the payee's website, or for the site on screen now.
  options: async ({ bill, url }) => { if (!payer()) return { off: 1 }; const hosts = [...new Set([hostOf(url), hostOf(P()?.url || '')].filter(Boolean))], src = prefs.src, st = src == 'bw' ? bw.state : vault ? vault.state : 'broken', out = new Map(); if (st == 'open') for (const h of hosts) for (const l of src == 'bw' ? await bw.find(h) : vault.list()) if (hosts.some(x => allowed(l.sites, x))) out.set(l.id, { id: l.id, name: l.name, user: l.user }); const list = [...out.values()], k = prefs?.links[bill]; return { src, state: src == 'bw' ? bw?.state : vault?.state, list, pick: list.some(x => x.id == k) ? k : list.length == 1 ? list[0].id : '', site: family(hosts[0]) }; },
  fill: async ({ bill, id, pass }) => { const p = P(); if (!payer() || !p || p.failed) return { error: 'Open the payee’s site first' }; const src = prefs.src; let l = await login(src, String(id)); if (!l) return { error: src == 'bw' ? 'Unlock Bitwarden and try again' : LOCK, locked: 1 };
    if (l.again) { if (!pass) return { ask: 1 }; const r = await bw.once(l.id, pass); if (r.error) return r; l = r.item; } if (!l.user && !l.pass) return { error: 'That sign-in is empty' }; p.arm = null; const r = await put(p, l); if (r.u || r.p) { prefs.links[String(bill).slice(0, 60)] = l.id; keep(); if (!r.p && !l.again) p.arm = { src, id: l.id, until: Date.now() + 12e4 }; } return r; }
};

/* ---- remember me: a token for this PC, sealed by Windows, that the server can cancel ---- */
const canSeal = () => safeStorage.isEncryptionAvailable() || DEV, sealed = t => safeStorage.isEncryptionAvailable() ? safeStorage.encryptString(t) : Buffer.from(t), opened = b => safeStorage.isEncryptionAvailable() ? safeStorage.decryptString(b) : DEV ? b.toString() : ''; // Windows always can; only development machines fall back
const recall = () => { device = lastUser = ''; try { const r = JSON.parse(fs.readFileSync(memoFile(), 'utf8')); lastUser = String(r.user || ''); if (r.at == server?.finger && r.t) device = opened(Buffer.from(r.t, 'base64')); } catch { /* nothing remembered */ } };
const retain = (user, t) => { device = t || ''; lastUser = user || ''; if (!lastUser && !device) { fs.rmSync(memoFile(), { force: true }); return; } fs.writeFileSync(memoFile(), JSON.stringify({ user: lastUser, at: server?.finger, ...(device && canSeal() ? { t: sealed(device).toString('base64') } : {}) }), { mode: 0o600 }); };
let resuming = null; const resume = () => resuming ||= (async () => { if (!device) return null; const r = await call('POST', '/api/resume', { device }); if (r.token) { token = r.token; await arrive(r.me).catch(e => console.error('sign-ins', e.message)); return r.me; } if (r.status == 401 || r.status == 404) retain(lastUser, ''); return null; })().finally(() => { resuming = null; });

/* ---- what the screen may ask for ---- */
/* ---- updates: from GitHub releases of Bill Desk. A download is installed only when GitHub's signed record says
   Bill Desk's own release workflow built it from main (server/verify.js checks that offline). The server is updated by Admins only; the app on a PC by anyone who isn't Read-only. ---- */
const VDIR = fs.existsSync(path.join(__dirname, 'server', 'verify.js')) ? path.join(__dirname, 'server') : path.join(__dirname, '..', 'server');
const { verify, newer, RELEASE } = require(path.join(VDIR, 'verify.js'));
const GH = new Set(['api.github.com', 'github.com', 'objects.githubusercontent.com', 'release-assets.githubusercontent.com']); let upd = { at: 0 }, upBusy = false;
const gh = async (url, json) => { if (new URL(url).protocol != 'https:' || !GH.has(new URL(url).hostname)) throw new Error('Unexpected address');
  let r; for (let i = 0; ; i++) { try { r = await net.fetch(url, { headers: { accept: json ? 'application/vnd.github+json' : 'application/octet-stream', 'user-agent': 'Bill-Desk/' + app.getVersion(), 'x-github-api-version': '2022-11-28' }, redirect: 'follow', signal: AbortSignal.timeout(180000) }); break; } catch (e) { if (i) throw new Error('Bill Desk couldn’t reach GitHub. Check the internet connection and try again.'); await new Promise(z => setTimeout(z, 2500)); } } // one retry: a network blip, or just after waking from sleep
  if (!r.ok) throw new Error(r.status == 403 || r.status == 429 ? 'GitHub is limiting requests. Try again in an hour.' : `GitHub answered ${r.status}`); const fin = r.url || url; if (!GH.has(new URL(fin).hostname)) throw new Error('Unexpected download address'); // Electron's net.fetch can leave r.url blank
  const b = Buffer.from(await r.arrayBuffer()); if (b.length > 400 * 1024 * 1024) throw new Error('The download is too big'); return json ? JSON.parse(b) : b; };
async function latest(force) { if (!force && Date.now() - upd.at < 6 * 36e5 && !upd.error) return upd;
  try { const r = await gh(`https://api.github.com/repos/${RELEASE.repo}/releases/latest`, true), v = re => (r.assets || []).find(a => re.test(a.name));
    const ex = v(/^Bill-Desk-Setup-\d+\.\d+\.\d+\.exe$/), tz = v(/^Bill-Desk-Server-\d+\.\d+\.\d+\.tar\.gz$/), ver = a => a?.name.match(/(\d+\.\d+\.\d+)/)[1] || '';
    upd = { at: Date.now(), app: app.getVersion(), latestApp: ver(ex), latestServer: ver(tz), tag: String(r.tag_name || '').slice(0, 30), url: /^https:\/\/github\.com\//.test(r.html_url) ? r.html_url : '', exe: ex && { url: ex.browser_download_url, digest: ex.digest || '' } };
  } catch (e) { upd = { at: Date.now(), app: app.getVersion(), error: 'Couldn’t check for updates: ' + String(e.message || e).slice(0, 160) }; }
  return upd; }
// Close everything Bill Desk started (payee-site helpers, sign-ins, the local server), then exit outright, so the
// installer finds every file free. A normal quit can leave parts running for a while.
async function quitForUpdate() { ended = true; for (const w of BrowserWindow.getAllWindows()) try { w.hide(); } catch { /* gone */ } if (!closed()) win.hide();
  await Promise.race([Promise.all([...[...pages.keys()].map(stop), depart(), token ? call('POST', '/api/logout', {}) : 0]), new Promise(r => setTimeout(r, 6000))]).catch(() => {});
  stopLocal(); app.exit(0); }
// What the installer left when an update from inside the app didn't install. Shown once.
const lastFail = () => { const f = path.join(app.getPath('userData'), 'update-result.txt'); try { const t = fs.readFileSync(f, 'utf8').slice(0, 300); fs.rmSync(f, { force: true }); return t; } catch { return ''; } };
let failNote = null;
const pubUpd = u => ({ at: u.at, app: u.app, latestApp: u.latestApp, latestServer: u.latestServer, tag: u.tag, url: u.url, error: u.error, busy: upBusy || undefined, failed: (() => { const t = failNote ?? lastFail(); failNote = ''; return t || undefined; })() });
async function selfUpdate() {
  if (!payer()) return { error: 'A Read-only account can’t update Bill Desk' }; // the app on this PC: any role that can change things. The server: Admin only, enforced by the server
  if (process.platform != 'win32' || DEV) return { error: 'Updates install on the Windows app only' };
  if (upBusy) return { error: 'An update is already running' }; upBusy = true;
  try { const u = await latest(true); if (u.error) return { error: u.error }; if (!newer(u.latestApp, app.getVersion())) return { current: 1 };
    const exe = await gh(u.exe.url), d = crypto.createHash('sha256').update(exe).digest('hex');
    if (u.exe.digest && u.exe.digest != 'sha256:' + d) return { error: 'The download doesn’t match what GitHub listed, so nothing was installed.' };
    const att = await gh(`https://api.github.com/repos/${RELEASE.repo}/attestations/sha256:${d}`, true); let why = 'No signature was found for it';
    if (!(att.attestations || []).some(a => { try { verify(a.bundle, d); return true; } catch (e) { why = e.message; return false; } })) return { error: `The download didn’t pass the signature check, so nothing was installed. ${why}.` };
    // The download folder is kept and only old installers in it are removed: deleting the folder fails while a File Explorer window has it open.
    const name = `Bill-Desk-Setup-${u.latestApp}.exe`, put = dir => { fs.mkdirSync(dir, { recursive: true }); for (const n of fs.readdirSync(dir)) if (n != name) try { fs.rmSync(path.join(dir, n), { recursive: true, force: true }); } catch { /* in use: left for next time */ } const f = path.join(dir, name); fs.writeFileSync(f, exe); return f; };
    let f; try { f = put(path.join(app.getPath('userData'), 'updates')); } catch { f = put(fs.mkdtempSync(path.join(app.getPath('temp'), 'Bill-Desk-update-'))); }
    if (crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex') != d) return { error: 'The download changed on disk, so nothing was installed.' };
    spawn(f, ['/S'], { detached: true, stdio: 'ignore', windowsHide: true }).unref(); // waits until every part of Bill Desk has exited, installs, then opens it again
    setTimeout(quitForUpdate, 400); return { ok: 1, version: u.latestApp };
  } catch (e) { return { error: 'The update didn’t download: ' + String(e.message || e).slice(0, 200) }; } finally { upBusy = false; } }
const handlers = { ...Object.fromEntries(Object.entries(V).map(([k, f]) => [k, a => payer() && prefs ? f(a) : { off: 1 }])),
  boot: async () => { try { const c = JSON.parse(fs.readFileSync(confFile(), 'utf8')); server = c.local ? { local: 1, finger: 'local', host: 'This PC' } : parseCode(c.code); } catch { /* first run */ } if (!server) return { need: 'code' }; if (server.local) { const r = await startLocal(); if (r.error) return { need: 'retry', error: r.error, local: 1 }; } const h = await call('GET', '/api/hello'); return h.error ? { need: 'retry', error: h.error } : h.setup ? { need: 'setup', at: server.host } : (recall(), { need: 'login', at: server.host, me: await resume(), user: lastUser }); },
  standalone: async () => { stopLocal(); server = { local: 1, finger: 'local', host: 'This PC' }; const r = await startLocal(); if (r.error) { server = null; return r; } const h = await call('GET', '/api/hello'); if (h.error) { server = null; stopLocal(); return h; } token = ''; fs.mkdirSync(path.dirname(confFile()), { recursive: true }); fs.writeFileSync(confFile(), JSON.stringify({ local: 1 }), { mode: 0o600 }); return { need: h.setup ? 'setup' : 'login', at: 'This PC', local: 1 }; },
  connect: async c => { const s = parseCode(c); if (!s) return { error: 'That isn’t a complete connection code. It starts with BD1-.' }; const h = await call('GET', '/api/hello', undefined, s); if (h.error) return h; if (h.app != 'billdesk') return { error: 'That isn’t a Bill Desk server' }; stopLocal(); server = s; token = ''; fs.mkdirSync(path.dirname(confFile()), { recursive: true }); fs.writeFileSync(confFile(), JSON.stringify({ code: String(c).trim() }), { mode: 0o600 }); return { need: h.setup ? 'setup' : 'login', at: s.host }; },
  disconnect: async () => { if (token) await call('POST', '/api/logout', {}); await depart(); retain('', ''); token = ''; server = null; stopLocal(); fs.rmSync(confFile(), { force: true }); return {}; },
  enter: async a => { const r = await call('POST', a.setup ? '/api/setup' : '/api/login', { name: a.name, user: a.user, pass: a.pass, code: server?.local && a.setup ? local?.setup : a.code, remember: !a.setup && a.remember === true }); if (r.token) { token = r.token; if (!a.setup) retain(a.remember === true ? a.user : '', r.device); if (!r.change) await arrive(r.me, a.pass).catch(e => console.error('sign-ins', e.message)); /* never stops you signing in */ return { me: r.me, change: r.change, old: !a.setup && a.remember === true && !r.change && !r.device }; } return { error: r.error }; },
  leave: async () => { await depart(); await call('POST', '/api/logout', device ? { device } : {}); retain(lastUser, ''); token = ''; for (const k of [...pages.keys()]) await stop(k); return {}; },
  api: async ({ m, p, q, body }) => { if (!API[`${m} ${p}`]) return { error: 'Not allowed' }; const go = () => call(m, `/api/${p}${q ? '?' + new URLSearchParams(q) : ''}`, m == 'POST' ? { ...body, ...(p == 'password' && device ? { device } : {}) } : undefined); let r = await go(); if (r.status == 401 && device && me) { const who = me.id, back = await resume(); if (back?.id == who) r = await go(); }
    if (p == 'password' && r.me) { if (device) retain(lastUser, r.device); delete r.device; } if (r.status == 401) token = ''; if (p == 'password' && r.me) { if (me && vault?.data) await vault.rekey(String(body.pass)); else { vault?.lock(); await arrive(r.me, String(body.pass)).catch(e => console.error('sign-ins', e.message)); } } return r; },
  site: a => { openSite(a.url, a.again, a.past); }, wording: async () => { const p = P(); if (!p) return {}; const parts = (await p.exec(READER)).filter(x => typeof x?.text == 'string'); return { text: wording(parts.map(x => x.text).join('\n')), host: hostOf(p.url) + ' (' + parts.map(x => String(x.note || '').slice(0, 160)).join(' / ') + ')' }; }, bounds: b => { bounds = b && Object.fromEntries(['x', 'y', 'width', 'height'].map(k => [k, Math.max(0, Math.round(+b[k] || 0))])); place(); }, cover: v => { cover = !!v; place(); }, hide: () => { if (P()) P().arm = null; cur = null; place(); }, closeAll: async () => { cur = null; for (const k of [...pages.keys()]) await stop(k); },
  nav: n => { if (['back', 'forward', 'reload'].includes(n)) P()?.send(n); }, look: () => cur && scan(cur, true), focus: () => { P()?.send('blur'); ui.webContents.focus(); },
  selected: async () => { const p = P(); if (!p) return { text: '' }; const t = (await p.exec(PICKED)).map(x => String(x).trim()).find(Boolean) || ''; return { text: t.slice(0, 80) }; },
  forget: async url => { const k = siteKey(cleanUrl(url) || ''); if (!k) return {}; await stop(k); await fs.promises.rm(dataDir(k), { recursive: true, force: true, maxRetries: 12, retryDelay: 250 }).catch(() => {}); return { gone: !fs.existsSync(dataDir(k)) }; },
  browse: u => { const x = cleanUrl(u); if (!x || !/(^|\.)plaid\.com$/.test(hostOf(x))) return { error: 'That page can’t be opened' }; if (DEV && process.env.FAKE_EDGE) { fs.appendFileSync(process.env.FAKE_LOG, 'browser ' + x + '\n'); return {}; } shell.openExternal(x); },
  copy: t => { clipboard.writeText(String(t).slice(0, 200000)); },
  updates: async force => pubUpd(await latest(force === true)), appupdate: () => selfUpdate(),
  pdf: async ({ html, name }) => { const r = await dialog.showSaveDialog(win, { defaultPath: String(name).replace(/[^\w .-]/g, ''), filters: [{ name: 'PDF', extensions: ['pdf'] }] }); if (r.canceled) return {}; const w = new BrowserWindow({ show: false, webPreferences: { session: session.fromPartition('print', { cache: false }), javascript: false, sandbox: true } }); try { await w.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(String(html).slice(0, 1.5e6))); fs.writeFileSync(r.filePath, await w.webContents.printToPDF({ pageSize: 'Letter', printBackground: true, margins: { top: .6, bottom: .6, left: .6, right: .6 } })); return { saved: 1 }; } catch { return { error: 'The PDF could not be saved. Is the old one open?' }; } finally { w.destroy(); } },
  importFile: async replace => { const r = await dialog.showOpenDialog(win, { properties: ['openFile'], filters: [{ name: 'Bill Desk data', extensions: ['json'] }] }); if (r.canceled) return {}; let d; try { if (fs.statSync(r.filePaths[0]).size > 7e6) throw 0; d = JSON.parse(fs.readFileSync(r.filePaths[0], 'utf8')); } catch { return { error: 'That file can’t be read' }; } if (!d.billdesk) return { error: 'That isn’t a Bill Desk data file' }; const x = await call('POST', '/api/import', { data: d.data, replace: replace === true }); return x.error ? { error: x.error } : { ok: 1 }; },
  exportFile: async () => { const r = await dialog.showSaveDialog(win, { defaultPath: 'Bill-Desk-data.json', filters: [{ name: 'Bill Desk data', extensions: ['json'] }] }); if (r.canceled) return {}; const x = await call('GET', '/api/export'); if (x.error) return { error: x.error }; fs.writeFileSync(r.filePath, JSON.stringify({ billdesk: 1, data: x.data }, null, 1), { mode: 0o600 }); return { ok: 1 }; }
};
const serve = req => { const u = new URL(req.url), n = path.basename(u.pathname), t = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }[path.extname(n)]; if (u.host != 'ui' || !t) return new Response('', { status: 404 }); try { return new Response(fs.readFileSync(path.join(__dirname, 'ui', n)), { headers: { 'content-type': t + '; charset=utf-8' } }); } catch { return new Response('', { status: 404 }); } };
const noSpell = s => { s.setSpellCheckerLanguages([]); s.setSpellCheckerEnabled(false); s.setSpellCheckerDictionaryDownloadURL('https://localhost.invalid/'); };
app.whenReady().then(() => {
  const home = session.fromPartition('app-ui', { cache: false }); noSpell(home); noSpell(session.defaultSession); home.protocol.handle('app', serve); home.setPermissionRequestHandler((_w, _p, d) => d(false)); home.setPermissionCheckHandler(() => false); Menu.setApplicationMenu(null);
  win = new BaseWindow({ width: 1440, height: 920, minWidth: 1040, minHeight: 640, title: 'Bill Desk', backgroundColor: '#f4f4f1' }); ui = new WebContentsView({ webPreferences: { session: home, preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false, devTools: DEV } }); win.contentView.addChildView(ui);
  const fit = () => { const [w, h] = win.getContentSize(); ui.setBounds({ x: 0, y: 0, width: w, height: h }); }; fit(); win.on('resize', fit); for (const e of ['move', 'resize']) win.on(e, () => { P()?.send('moved'); place(); });
  ui.webContents.on('will-navigate', e => e.preventDefault()); ui.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  ui.webContents.on('context-menu', (_e, p) => { if (p.isEditable || p.selectionText) Menu.buildFromTemplate([{ role: 'cut', enabled: p.editFlags.canCut }, { role: 'copy', enabled: p.editFlags.canCopy }, { role: 'paste', enabled: p.editFlags.canPaste }]).popup(); });
  ipcMain.handle('do', async (e, name, arg) => { if (e.senderFrame != ui.webContents.mainFrame || !e.senderFrame.url.startsWith('app://ui/') || !Object.hasOwn(handlers, name)) return { error: 'Not allowed' }; try { return await handlers[name](arg) ?? {}; } catch (x) { console.error(x); return { error: 'Something went wrong: ' + String(x.message || x).slice(0, 120) }; } });
  ui.webContents.loadURL('app://ui/index.html'); for (const e of ['lock-screen', 'suspend']) powerMonitor.on(e, lockAll); setInterval(() => { if (powerMonitor.getSystemIdleTime() > 15 * 60) lockAll(); }, 2e4);
  setInterval(() => { if (cur && !cover && bounds?.width) scan(cur); }, 2000); win.on('close', e => { if (!ended) { e.preventDefault(); win.hide(); app.quit(); } }); // let Edge save its sign-ins first
});
app.on('second-instance', () => { if (!closed()) { if (win.isMinimized()) win.restore(); win.focus(); } }); app.on('window-all-closed', () => app.quit());
let ended = false; app.on('before-quit', e => { if (ended) return; e.preventDefault(); ended = true; Promise.race([Promise.all([...[...pages.keys()].map(stop), depart(), token ? call('POST', '/api/logout', {}) : 0]), new Promise(r => setTimeout(r, 5000))]).finally(() => app.quit()); });
