'use strict';
// Finds confirmation numbers in a page's visible text. Pure functions, so they can be tested without a browser.
const LABELS = [
  // [kind, shown name, pattern, weight]
  ['confirmation', 'Confirmation number', /\b(?:payment\s+)?confirmation\s*(?:number|no\.?|num\.?|code|id|#)/i, 100],
  ['confirmation', 'Confirmation', /\bconfirmation\b(?!\s+(?:email|message|page|will|has|was|is|sent|to)\b)/i, 80],
  ['transaction', 'Transaction ID', /\btransaction\s*(?:id|number|no\.?|code|#)/i, 90],
  ['confirmation', 'Reference number', /\b(?:payment\s+)?reference\s*(?:number|no\.?|code|id|#)/i, 75],
  ['confirmation', 'Receipt number', /\breceipt\s*(?:number|no\.?|id|#)/i, 70],
  ['confirmation', 'Payment ID', /\bpayment\s*(?:id|number|no\.?|#)/i, 65],
  ['confirmation', 'Authorization code', /\bauth(?:orization)?\s*(?:code|number|no\.?|#)/i, 50],
  ['confirmation', 'Reference', /\breference\b/i, 45],
  ['confirmation', 'Approval code', /\bapproval\s*(?:code|number|no\.?|#)/i, 48],
  ['confirmation', 'Tracking number', /\b(?:tracking|trace|order)\s*(?:id|number|no\.?|code|#)/i, 44],
  ['transaction', 'Transaction', /\btransaction\b(?!s|\s+(?:fee|date|history|type|amount|detail|summary|status|total|time)\w*)/i, 43],
  ['confirmation', 'Receipt', /\breceipt\b(?!s|\s+(?:will|has|was|is|sent|to|for|date|email|by|of)\b)/i, 42]
];
const NOT_LABEL = /\b(?:account|acct|invoice|customer|member|card|routing|phone|zip|meter|check)\s*(?:number|no\.?|id|#|ending)/i;
const VALUE = /[A-Za-z0-9](?:[A-Za-z0-9-]{2,38})[A-Za-z0-9]/g;

function looksLikeValue(v, rest) {
  if (!/\d/.test(v)) return false;
  if (/^\d{1,2}-\d{1,2}-\d{2,4}$/.test(v) || /^\d{4}-\d{2}-\d{2}$/.test(v)) return false; // dates
  if (/^\d{3}-\d{3}-\d{4}$/.test(v) || /^1-\d{3}-/.test(v)) return false;               // phone numbers
  if (/^(?:19|20)\d{2}$/.test(v) && /^\s*$/.test(rest || '') === false) return false;     // a year in a sentence
  if (/^\d+(?:st|nd|rd|th|am|pm)$/i.test(v)) return false;
  return true;
}
function valuesIn(s) {
  const out = [];
  for (const m of s.matchAll(VALUE)) {
    const before = s[m.index - 1] || '', after = s.slice(m.index + m[0].length);
    if (before === '$' || before === '.' || before === '/' || before === '*' || before === '@' || /^[.,/:@]\w/.test(after)) continue; // money, dates, times, masked cards, links
    if (looksLikeValue(m[0], s.replace(m[0], ''))) out.push(m[0]);
  }
  return out;
}
// Builds a pattern from a payee's earlier numbers, such as TYLX plus digits. Needs letters they all share, so plain numbers are never guessed at.
function pattern(past) {
  const p = (past || []).filter(x => typeof x == 'string' && /^[A-Za-z0-9]{6,30}$/.test(x)).slice(-4); if (p.length < 2) return null;
  let pre = p[0]; for (const x of p) while (!x.startsWith(pre)) pre = pre.slice(0, -1); pre = pre.replace(/\d+$/, '');
  if (/^[A-Za-z]{3,}/.test(pre)) { const n = p.map(x => x.length - pre.length), num = p.every(x => /^\d+$/.test(x.slice(pre.length))); return new RegExp(`\\b${pre}${num ? '\\d' : '[A-Za-z0-9]'}{${Math.max(3, Math.min(...n) - 2)},${Math.max(...n) + 2}}\\b`, 'g'); }
  if (p.some(x => x.length != p[0].length)) return null; let letters = 0; const at = [...p[0]].map((c, i) => { const all = p.map(x => x[i]); if (all.every(x => x == c) && /[A-Za-z]/.test(c)) { letters++; return c; } return all.every(x => /\d/.test(x)) ? '[A-Za-z0-9]' : '[A-Za-z0-9]'; });
  return letters >= 3 ? new RegExp(`\\b${at.join('')}\\b`, 'g') : null;
}
const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'], two = n => String(n).padStart(2, '0');
// The due date a payee's page shows, only when the page gives exactly one that makes sense.
function dueDate(text, today) {
  const out = new Set(), now = Date.parse(today + 'T12:00Z'), t = String(text || '').slice(0, 300000), D = String.raw`(?:(\d{4})-(\d{2})-(\d{2})|(\d{1,2})[/-](\d{1,2})(?:[/-](\d{4}|\d{2}))?|(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(\d{4}))?)(?![\d/])`;
  for (const m of t.matchAll(new RegExp(String.raw`\b(?:(?<!past\s)due\s*(?:date|on|by)?|pay\s+by|payment\s+deadline)\s*[:\-]?\s*(?:(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*,?\s+)?` + D, 'gi'))) {
    const mo = +(m[2] || m[4] || MON.indexOf((m[7] || '').toLowerCase()) + 1), d = +(m[3] || m[5] || m[8]); let y = m[1] || m[6] || m[9]; if (mo < 1 || mo > 12 || d < 1 || d > 31) continue;
    const at = y => { const x = new Date(Date.UTC(y, mo - 1, d, 12)); return x.getUTCMonth() == mo - 1 ? x : null; }, Y = +today.slice(0, 4), x = y ? at(+(y.length == 2 ? '20' + y : y)) : [Y - 1, Y, Y + 1].map(at).filter(Boolean).sort((a, b) => Math.abs(a - now) - Math.abs(b - now))[0];
    if (x && x - now > -45 * 864e5 && x - now < 75 * 864e5) out.add(`${x.getUTCFullYear()}-${two(mo)}-${two(d)}`);
  }
  return out.size == 1 ? [...out][0] : '';
}
// The page's wording with the private parts hidden, for working out why a receipt wasn't recognized.
const wording = text => [...new Set(String(text || '').split(/\r?\n/).map(l => l.replace(/\s+/g, ' ').trim()).filter(l => l && l.length < 160))].filter(l => /\d|\$|confirm|receipt|thank|paid|payment|total|amount|reference|transaction|approv|success|due/i.test(l)).slice(0, 60).map(l => l.replace(/\S+@\S+/g, 'EMAIL').replace(/\S*\d\S*/g, w => shape(w)).slice(0, 140)).join('\n');
function detect(text, past, big) {
  const lines = String(text || '').slice(0, 300000).split(/\r?\n/).map(l => l.replace(/\u00a0/g, ' ').trimEnd()).filter(l => l.trim());
  const found = new Map();
  const add = (kind, label, value, score) => {
    const old = found.get(value);
    if (!old || old.score < score) found.set(value, { kind, label, value, score });
  };
  lines.forEach((line, i) => {
    const cells = line.split('\t').map(c => c.trim());
    if (cells.length > 1 && lines[i + 1]) { // a table: label in the header, value underneath
      const under = lines[i + 1].split('\t').map(c => c.trim());
      cells.forEach((c, k) => {
        const L = LABELS.find(l => l[2].test(c));
        if (L && !NOT_LABEL.test(c) && !valuesIn(c.replace(L[2], '')).length && under.length === cells.length && under[k]) {
          const v = valuesIn(under[k]); if (v.length === 1 && v[0] === under[k]) add(L[0], L[1], v[0], L[3]);
        }
      });
    }
    let from = 0;
    while (from < line.length) { // a line can hold several labels
      const rest = line.slice(from);
      const hits = LABELS.map(L => ({ L, m: L[2].exec(rest) })).filter(h => h.m).sort((a, b) => a.m.index - b.m.index || b.L[3] - a.L[3]);
      if (!hits.length) break;
      const { L, m } = hits[0], start = m.index + m[0].length;
      let tail = rest.slice(start);
      const next = Math.min(...[...LABELS.map(l => l[2]), NOT_LABEL].map(r => { const x = r.exec(tail); return x ? x.index : Infinity; }));
      if (next !== Infinity) tail = tail.slice(0, next);
      const same = valuesIn(tail.slice(0, 80));
      if (same.length) add(L[0], L[1], same[0], L[3]);
      else if (/^[\s:#.\-]*$|^\s*(?:is|for (?:this|your) payment(?: is)?)\s*:?\s*$/i.test(tail) && next === Infinity) {
        const below = (lines[i + 1] || '').trim(), v = valuesIn(below); // label on its own line, value on the next
        if (cells.length === 1 && v.length && below.length < 60 && !NOT_LABEL.test(below)) add(L[0], L[1], v[0], L[3] - 5);
      }
      from += start;
    }
  });
  const re = pattern(past); if (re) for (const v of new Set(String(text || '').slice(0, 300000).match(re) || [])) if (!past.includes(v) && /\d/.test(v)) add('confirmation', found.get(v)?.label || 'Looks like your earlier numbers', v, 92);
  const all = [...found.values()].sort((a, b) => b.score - a.score);
  const t = String(text || '').slice(0, 300000), M = String.raw`\$\s{0,3}([\d,]+\.\d{2})\b`;
  const said = [ // most specific first, so an advert's price is never mistaken for the payment; a total with its fee beats the bill alone
    new RegExp(String.raw`(?:total\s+(?:charged?|paid|payment|amount\s+(?:paid|charged))|amount\s+charged)\b[^\n$]{0,20}\n?[^\n$]{0,10}` + M, 'i'),
    new RegExp(String.raw`(?:got|received|processed|accepted|submitted|scheduled)\s+(?:your|a)\s+(?:payment\s+(?:of|for)\s+)?` + M, 'i'),
    new RegExp(String.raw`(?:you(?:'|’)?(?:ve| have)?\s+paid|payment\s+of|paid)\s*:?\s*` + M, 'i'),
    new RegExp(String.raw`(?:payment\s+amount|amount\s+paid|total\s+paid|amount\s+of\s+payment)[^\n$]{0,20}\n?[^\n$]{0,10}` + M, 'i'),
    new RegExp(M + String.raw`\s+payment\s+(?:was|has|is|and|received|submitted)`, 'i'),
    big ? /^/ : /(?!)/, // the page's headline figure
    new RegExp(String.raw`(?:^|\n)(?![^\n]{0,60}(?:minimum|\bdue\b|balance|last|past|previous|credit|limit|available|fee))[^\n$]{0,40}\b(?:amount|total|payment)\b(?![^\n$]{0,40}(?:minimum|\bdue\b|balance|last|past|previous|credit|limit|available|fee))[^\n$]{0,40}\n?\s{0,4}` + M, 'i')
  ].map(r => r.exec(t)), hit = said.findIndex(Boolean), plain = hit >= 0 && hit < 5; // the last pattern is only a guess
  const thanks = /payment (?:of \$[\d,.]+ )?(?:was |has been |is )?(?:received|successful|submitted|complete|processed|scheduled|sent|approved|accepted|posted|confirmed)|(?:transaction|payment)\s*(?:status)?\s*:?\s*(?:approved|successful|complete)|thank you for (?:your|making (?:a|your)) (?:online )?payment|successfully (?:paid|submitted)|(?:got|received) your (?:\$[\d,.]+ )?payment|payment confirmation|you(?:'|’)?(?:ve| have)\s+(?:scheduled|paid|made|submitted)\s+(?:a|your)\b/i.test(t);
  return { candidates: all.slice(0, 6), amount: hit == 5 ? big : hit >= 0 ? said[hit][1].replace(/,/g, '') : '', plain, thanks, like: !!re && all.some(c => c.score == 92 || re.test(c.value)) };
}
// Describes a number without giving it away: letters become A, digits become 9.
const shape = v => String(v || '').replace(/[A-Z]/g, 'A').replace(/[a-z]/g, 'a').replace(/\d/g, '9');
module.exports = { detect, shape, pattern, dueDate, wording };
