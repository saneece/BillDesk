'use strict';
const ROLES = require('./roles');
// Who may change what. Every change arrives as a list of small edits and is checked here, whatever the app's screens show.
const LISTS = { grps: 1, accts: 1, bills: 1, tx: 1, inc: 1, plans: 1, hold: 1 }, MAPS = { bud: 1, bm: 2, open: 1, stmt: 1, urls: 1, cpaid: 1, dpaid: 1, ag: 1, ck: 1, stc: 1, cpon: 1 }, PLAIN = ['bday', 'cush', 'base', 'baseAt', 'custom', 'lfix', 'pmode', 'cwarn'];
const DATE = /^\d{4}-\d\d-\d\d$/, MONTH = /^\d{4}-\d\d$/;
// Before 1.6 four cards were built in. Data from then gets them as ordinary accounts the household can rename or remove.
const LEGACY = { amz: 'Amazon Visa', cos: 'Costco Visa', rob: 'Robinhood Gold', ppl: 'PayPal' };
// Checking, cash, and the accounts the household added. Reset at the start of every check, which always runs start to finish.
let CARDS = [], ACCTS = [], OPEN = [];
const known = s => { const l = (s.accts || []).filter(a => a.id != 'checking'); CARDS = l.filter(a => a.kind == 'card').map(a => a.id); OPEN = ['checking', 'cash', ...l.map(a => a.id)]; ACCTS = [...OPEN, 'check']; };
const inUse = (s, id) => s.tx.some(x => x.acct == id || x.to == id) || s.bills.some(x => x.acct == id) || s.hold.some(x => x.acct == id) || s.plans.some(x => x.k == id);
const ACID = /^(checking|amz|cos|rob|ppl|ac[a-z0-9]{4,40})$/ /* the four ids are cards built in before 1.6 */, label = (v, n) => str(v, n) && !/[<>"]/.test(v);
const bad = m => { const e = new Error(m); e.status = 400; throw e; }, no = m => { const e = new Error(m); e.status = 403; throw e; };
const key = k => { if (typeof k != 'string' || !k || k.length > 60 || k in Object.prototype || k == 'prototype') bad('Bad name'); return k; }; // no name that every object already has
// Ids are made by the app, never typed, so a new one can't hold anything that could pass for markup on a screen.
const plainId = v => !/[<>"`\x00-\x1f]/.test(v), newId = k => { if (!plainId(key(k))) bad('Bad name'); return k; }, ref = (v, n) => str(v, n) && plainId(v);
const num = (v, lo = 0, hi = 1e7) => typeof v == 'number' && Number.isFinite(v) && v >= lo && v <= hi, str = (v, n = 200) => typeof v == 'string' && v.length <= n, day = v => str(v, 10) && DATE.test(v) && !isNaN(Date.parse(v));
const site = v => { if (v === '') return true; try { const u = new URL(v); return str(v, 500) && u.protocol == 'https:' && !u.username && !u.password && u.hostname.includes('.'); } catch { return false; } };
const flag = v => v === 0 || v === 1 || typeof v == 'boolean';
// when one bill or card is paid, if not with the rest: on its due date, on the bill day, or on a day of the month
const ponOk = v => v === 'due' || v === 'day' || Number.isInteger(v) && v >= 1 && v <= 31;
const F = {
  grps: { name: v => label(v, 40) && v.trim(), spend: flag, ord: v => num(v, 0, 1000) },
  accts: { name: v => label(v, 40) && v.trim(), kind: v => ['checking', 'savings', 'card', 'invest', 'pass'].includes(v), who: v => label(v, 30), closed: flag, via: v => v === '' || OPEN.includes(v) && !CARDS.includes(v) && v != 'cash' },
  bills: { name: v => str(v, 80) && v, cat: v => str(v, 30) && v, next: day, amt: v => num(v), acct: v => ACCTS.includes(v), auto: flag, freq: v => [.25, .5, 1, 3, 6, 12].includes(v), var: flag, f: v => Array.isArray(v) && v.length <= 20 && v.every(r => Array.isArray(r) && r.length == 2 && r.every(x => str(x, 200))), url: site, snooze: flag, pon: ponOk, adhoc: flag, loan: v => v === null || v && typeof v == 'object' && num(v.bal) && num(v.rate, 0, 100) && day(v.d) && (v.esc === undefined || num(v.esc)) && (v.extra === undefined || num(v.extra)) && (v.bank === undefined || flag(v.bank)) && (v.orig === undefined || num(v.orig) && v.orig > 0 && day(v.d0) && num(v.term, 1, 600) && Number.isInteger(v.term)) && Object.keys(v).every(k => ['bal', 'rate', 'd', 'esc', 'extra', 'bank', 'orig', 'd0', 'term'].includes(k)) },
  tx: { date: day, desc: v => str(v, 120) && v, amt: v => num(v, -1e7), /* below zero is a refund */ acct: v => ACCTS.includes(v), cat: v => str(v, 30), type: v => ['spend', 'card', 'income'].includes(v), st: v => ['Recorded', 'By hand', 'Expected', 'Cleared'].includes(v), bill: v => ref(v, 60), conf: v => str(v, 80), txn: v => str(v, 80), by: v => str(v, 60), to: v => CARDS.includes(v), cm: v => MONTH.test(v), al: v => v && typeof v == 'object' && Object.entries(v).every(([k, a]) => key(k) && num(a)), at: v => num(v, 0, 1e14), rev: v => num(v), px: v => ref(v, 80), px2: v => ref(v, 80), py: v => ref(v, 80), dd: v => ref(v, 60), nd: flag, note: v => str(v, 200), src: v => v === 'sheet' },
  inc: { who: v => str(v, 60), label: v => str(v, 60), kind: v => ['week', 'two', 'four', 'semi', 'month', 'nth', 'once', 'irr'].includes(v), amt: v => num(v), sv: v => num(v), /* the part of each check the employer sends straight to another account, on top of amt, which is what reaches checking. savp: it's that percent of the whole check. savok: a bill of the same amount that really is separate */ sav: v => num(v), savp: v => num(v, 0, 100), savto: v => v === '' || OPEN.includes(v) && !CARDS.includes(v), savok: v => ref(v, 60), sva: v => v === '' || OPEN.includes(v), anchor: day, d1: v => num(v, 1, 31), d2: v => num(v, 1, 31), w: v => num(v, 0, 6), n: v => num(v, -1, 5), shift: v => ['before', 'after', 'none'].includes(v), off: v => Array.isArray(v) && v.length < 20 && v.every(x => str(x, 60)), extra: v => Array.isArray(v) && v.length < 200 && v.every(day) },
  plans: { k: v => CARDS.includes(v), n: v => str(v, 80) && v, type: v => ['promo', 'fixed'].includes(v), amt: v => num(v), cnt: v => num(v, 0, 60), by: v => v === '' || day(v), fix: v => num(v), m0: v => MONTH.test(v) }
};
F.hold = F.bills;
const REQ = { grps: ['name', 'spend'], accts: ['name', 'kind', 'who'], bills: ['name', 'cat', 'next', 'amt', 'acct', 'auto', 'freq'], tx: ['date', 'desc', 'amt', 'acct', 'type', 'st'], inc: ['who', 'label', 'kind', 'amt'], plans: ['k', 'n', 'type', 'amt', 'm0'] }; REQ.hold = REQ.bills;
const mapOk = (p, v) => ({ cpon: () => CARDS.includes(p[1]) && ponOk(v), bud: () => num(v), bm: () => p.length == 3 && MONTH.test(p[1]) && num(v), open: () => OPEN.includes(p[1]) && (v === null || num(v, -1e7)), stmt: () => CARDS.includes(p[1]) && (v === null || v && MONTH.test(v.m) && num(v.amt) && Object.keys(v).length == 2), urls: () => CARDS.includes(p[1]) && (v === 'phone' || site(v)), cpaid: () => CARDS.includes(p[1]) && MONTH.test(v), dpaid: () => CARDS.includes(p[1]) && day(v), ck: () => str(p[1], 30) && ['save', 'spend'].includes(v),
  /* what a category puts on statements: all its payments, only ones paid by hand, or none. ~cards is card payments, ~set means the household has chosen */ stc: () => str(p[1], 30) && ['all', 'self', 'off'].includes(v), /* whether a category is money set aside rather than spent */ ag: () => OPEN.includes(p[1]) && typeof v == 'string' && /^g[a-z0-9]{1,40}$/.test(v) })[p[0]]();
const plainOk = (k, v) => ({ cwarn: () => Array.isArray(v) && v.length == 2 && v.every(x => num(x)) && v[1] > v[0], pmode: () => ['', 'day', 'due', 'new'].includes(v), bday: () => num(v, 1, 31) && Number.isInteger(v), cush: () => num(v), base: () => day(v), baseAt: () => num(v, 0, 1e14), lfix: () => v === 0 || v === 1, custom: () => Array.isArray(v) && v.length <= 100 && v.every(x => str(x, 30) && x) })[k]();

// edits: [{p:[list,id,field], v, was}] or [{p:[list,id], v:{...}}] or [{p:[list,id], del:1}]
// Which right each kind of change needs. The role's rights come with `who`; tests and old callers can pass just a role.
const NEED = { bills: 'plan', hold: 'plan', accts: 'accounts', grps: 'accounts', inc: 'accounts', plans: 'accounts' };
function apply(state, edits, who, now, today) {
  if (!Array.isArray(edits) || !edits.length || edits.length > 5000) bad('Nothing to change');
  const R = new Set(who.rights || ROLES.rightsOf(null, who.role)), may = r => R.has(r), need = r => { if (!may(r)) no('Your role can’t change that'); }; if (!R.size) no('Your account can look but not change anything');
  const s = structuredClone(state); s.accts ??= []; known(s);
  for (const e of edits) {
    const p = e?.p; if (!Array.isArray(p) || p.length < 1 || p.length > 3) bad('Bad change'); p.forEach(key); const [top, id, f] = p;
    if (LISTS[top]) {
      const list = s[top], i = list.findIndex(x => x.id == id), old = list[i];
      if (p.length == 2 && e.del) {
        if (!old) continue;
        if (!(top == 'tx' ? may('fix') || (may('pay') || may('buy')) && old.uid == who.id && now - old.at < 864e5 : may(NEED[top]))) no('Your role can’t remove that'); if (top == 'grps' && Object.values(s.ag || {}).includes(id)) bad('Move its accounts to another group first'); if (top == 'accts' && id != 'checking' && inUse(s, id)) bad(`${old.name} has payments or bills recorded on it, so it can’t be removed. Rename it instead.`);
        list.splice(i, 1); if (top == 'accts') { known(s); if (s.ag) delete s.ag[id]; if (s.cpon) delete s.cpon[id]; }
      } else if (p.length == 2) {
        const v = e.v; if (!v || typeof v != 'object' || Array.isArray(v)) bad('Bad item'); if (old) bad('That item already exists'); newId(id);
        if (top != 'tx') need(NEED[top]);
        const o = { id }; for (const [k, x] of Object.entries(v)) { if (k == 'id' || k == 'uid' || x == null) continue; if (!F[top][key(k)] || !F[top][k](x)) bad(`Bad value for ${k}`); o[k] = x; }
        for (const k of REQ[top]) if (!(k in o)) bad(`Missing ${k}`);
        if (top == 'tx') { if (o.type == 'card' && !o.to) bad('Missing card'); if (o.date > today) bad('That date is in the future'); if (o.amt < 0) bad('Bad value for amt'); o.by = who.name; o.uid = who.id; o.at = now; if (o.src) need('data'); else need(o.type == 'spend' && !o.bill ? 'buy' : 'pay'); if (!o.src && !may('fix') && !['Recorded', 'By hand'].includes(o.st)) bad('Bad value for st'); }
        if (top == 'accts' && (!ACID.test(id) || id == 'checking' && (o.kind != 'checking' || o.who))) bad('Bad account'); if (top == 'grps' && (!/^g[a-z0-9]{1,40}$/.test(id) || list.length >= 20)) bad('That’s the most groups Bill Desk can hold'); if (top == 'accts' && list.length >= 40) bad('That’s the most accounts Bill Desk can hold');
        list.push(o); if (top == 'accts') { known(s); const g = { checking: 'gchk', savings: 'gsav', invest: 'ginv', card: 'gcr' }[o.kind]; if (s.grps?.length && g && !o.who && s.grps.some(x => x.id == g)) (s.ag ??= {})[o.id] ??= g; }
      } else {
        if (!old) bad('That item was removed by someone else'); if (!F[top][f]) bad(`Unknown field ${f}`);
        if (['uid', 'by', 'at'].includes(f)) no('Your role can’t change that'); need(top == 'tx' ? ['conf', 'txn'].includes(f) || f == 'rev' && e.del ? 'pay' : 'fix' : ['bills', 'hold'].includes(top) ? ['next', 'snooze'].includes(f) ? 'pay' : f == 'url' ? 'sites' : 'plan' : NEED[top]);
        if (top == 'bills' && f == 'next' && 'was' in e && e.was !== old.next) { const x = new Error(`${old.name} was just updated by someone else. Check it before paying.`); x.status = 409; throw x; }
        if (top == 'accts' && f != 'name' && e.v !== old[f]) { if (id == 'checking') bad('That account can only be renamed'); const swap = [e.v, old.kind].sort().join() == 'card,pass', cardUse = s.tx.some(x => x.to == id) || s.plans.some(x => x.k == id) || s.stmt?.[id] != null; /* a card and a pass-through both hold purchases, so only card payments stand in the way */ if (f == 'kind' && e.v != old.kind && (swap ? cardUse : [e.v, old.kind].some(k => k == 'card' || k == 'invest') && inUse(s, id))) bad(`${old.name} already has payments on it, so its type can’t change that way`); if (f == 'who' && e.v && (s.bills.some(x => x.acct == id) || s.plans.some(x => x.k == id))) bad(`Some of your bills are paid from ${old.name}. Change those first.`); }
        if (e.del) { if (REQ[top].includes(f)) bad(`${f} is required`); delete old[f]; } else { if (!F[top][f](e.v)) bad(`Bad value for ${f}`); old[f] = e.v; } if (top == 'accts') known(s);
      }
    } else if (MAPS[top]) {
      if (p.length != 1 + MAPS[top]) bad('Bad change');
      need({ open: 'balances', stmt: 'pay', cpaid: 'pay', dpaid: 'pay', urls: 'sites', ag: 'accounts', bud: 'plan', ck: 'plan', stc: 'plan', cpon: 'plan' }[top] || (top == 'bm' && id >= today.slice(0, 7) && may('month') ? 'month' : 'plan'));
      let m = s[top] ??= {}; if (p.length == 3) m = m[id] ??= {}; const k = p.at(-1);
      if (e.del) { delete m[k]; if (top == 'bm' && !Object.keys(m).length) delete s.bm[id]; } else { if (!mapOk(p, e.v)) bad(`Bad value for ${k}`); m[k] = e.v; }
    } else if (PLAIN.includes(top) && p.length == 1 && !e.del) { need(['base', 'baseAt'].includes(top) ? 'balances' : top == 'cwarn' ? 'accounts' : 'plan'); if (!plainOk(top, e.v)) bad(`Bad value for ${top}`); s[top] = e.v; }
    else bad('Unknown change');
  }
  return s;
}
const empty = today => ({ base: today, baseAt: 0, bday: 15, pmode: 'new', cpon: {}, cush: 500, custom: [], open: { checking: null, cash: null }, stmt: {}, cpaid: {}, dpaid: {}, urls: {}, ck: {}, stc: {}, bud: {}, bm: {}, inc: [], bills: [], hold: [], plans: [], tx: [], accts: [], grps: [], ag: {} });
// A whole starting file goes through the same checks as ordinary edits.
function importAll(data, who, now, today) {
  const s = empty(today); known(s); if (!data || typeof data != 'object') bad('That isn’t a Bill Desk starting file'); data = legacyCards({ ...data, accts: [...(Array.isArray(data.accts) ? data.accts : [])] });
  for (const t of Object.keys(LISTS)) { const ids = new Set(); for (const it of data[t] || []) { newId(it.id); if (ids.has(it.id)) bad('Duplicate item ' + it.id); ids.add(it.id); const o = { id: it.id }; for (const [k, v] of Object.entries(it)) { if (k == 'id') continue; if (k == 'uid') { if (ref(v, 60)) o.uid = v; continue; } if (!F[t][key(k)] || !F[t][k](v)) bad(`Bad ${k} in ${it.id}`); o[k] = v; } for (const k of REQ[t]) if (!(k in o)) bad(`Missing ${k} in ${it.id}`); if (t == 'accts' && (!ACID.test(it.id) || it.id == 'checking' && (o.kind != 'checking' || o.who))) bad('Bad account ' + it.id); s[t].push(o); } if (t == 'accts') known(s); }
  for (const t of Object.keys(MAPS)) for (const [k, v] of Object.entries(data[t] || {})) { key(k); if (t == 'bm') { for (const [c, x] of Object.entries(v)) { key(c); if (!mapOk(['bm', k, c], x)) bad('Bad budget'); (s.bm[k] ??= {})[c] = x; } } else { if (t == 'cpon' && !CARDS.includes(k) || t == 'ag' && !OPEN.includes(k)) continue; /* a removed account */ if (!mapOk([t, k], v)) bad(`Bad value for ${k}`); s[t][k] = v; } }
  if (!('pmode' in data) && 'bday' in data) delete s.pmode; // a copy from before 1.13 pays on its bill day
  for (const k of PLAIN) if (k in data) { if (!plainOk(k, data[k])) bad(`Bad value for ${k}`); s[k] = data[k]; }
  return groups(s);
}
// Groups on the Accounts page. Only groups marked spend count as money available.
function legacyCards(s) { s.accts ??= []; for (const [k, name] of Object.entries(LEGACY)) { if (s.accts.some(a => a.id == k)) continue; const used = (s.tx || []).some(x => x.to == k || x.acct == k) || s.stmt?.[k] !== undefined || s.cpaid?.[k] !== undefined || (s.plans || []).some(p => p.k == k) || s.urls?.[k] !== undefined || s.open?.[k] != null || s.pb?.[k] || [...(s.bills || []), ...(s.hold || [])].some(b => b.acct == k); if (used) s.accts.push({ id: k, name: Object.values(s.accts).some(a => a.name == name) ? name + ' card' : name, kind: 'card', who: '' }); } return s; }
// Before 1.6 an income source could hold the part of each check sent to savings. That part is now its own deposit, so the source keeps only what reaches checking.
function incSplit(s) { for (const p of s.inc || []) { if (p.sv > 0) p.amt = Math.round((p.amt - p.sv) * 100) / 100; delete p.sv; delete p.sva; } return s; }
// Interest used to be filed as other income.
function interest(s) { for (const x of s.tx || []) if (x.type == 'income' && x.cat == 'Income' && /^interest\b/i.test(x.desc)) x.cat = 'Interest'; return s; }
function groups(s) { legacyCards(s); incSplit(s); interest(s); s.ag ??= {}; if (s.grps?.length) { for (const a of s.accts) if (a.id != 'checking' && !s.ag[a.id]) s.ag[a.id] = { checking: 'gchk', savings: 'gsav', invest: 'ginv', card: 'gcr' }[a.kind]; return s; } s.grps = [{ id: 'gcash', name: 'Cash', spend: 1, ord: 0 }, { id: 'gchk', name: 'Checking', spend: 1, ord: 1 }, { id: 'gsav', name: 'Savings', spend: 0, ord: 2 }, { id: 'ginv', name: 'Investments', spend: 0, ord: 3 }, { id: 'gcr', name: 'Credit', spend: 0, ord: 4 }];
  const g = { checking: 'gchk', savings: 'gsav', invest: 'ginv', card: 'gcr' }; s.ag.cash ??= 'gcash'; s.ag.checking ??= 'gchk'; for (const a of s.accts || []) if (a.id != 'checking') s.ag[a.id] ??= g[a.kind]; return s; }
module.exports = { groups, apply, empty, importAll };
