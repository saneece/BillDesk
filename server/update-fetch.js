'use strict';
// Bill Desk server updates, step 1 of 2: find and download a newer server from GitHub, and check it.
// Runs as its own account (billdesk-update) that can reach GitHub but can't read Bill Desk's data, keys or settings,
// and can't install anything. Started when an Admin chooses Update in the app (the server writes a request file).
// What it leaves behind is checked again, offline, by update-install.js, which is the only part that runs as root.
const fs = require('fs'), path = require('path');
const { verify, newer, sha256, RELEASE } = require('./verify');
const OUT = process.env.BILLDESK_UPDATE_DIR || '/var/lib/billdesk-update', MAX = 50 * 1024 * 1024;
const HOSTS = new Set(['api.github.com', 'github.com', 'objects.githubusercontent.com', 'release-assets.githubusercontent.com']);
const API = process.env.BILLDESK_UPDATE_API || `https://api.github.com/repos/${RELEASE.repo}`; // only changed by tests
const say = (state, extra = {}) => { const f = path.join(OUT, 'status.json'); fs.writeFileSync(f + '.new', JSON.stringify({ state, at: Date.now(), ...extra })); fs.renameSync(f + '.new', f); console.log(state, extra.error || extra.version || ''); };
const get = async (url, json) => {
 const u = new URL(url); if (u.protocol != 'https:' && !process.env.BILLDESK_UPDATE_API) throw new Error('Not a secure address');
 if (!HOSTS.has(u.hostname) && !process.env.BILLDESK_UPDATE_API) throw new Error('Unexpected download address ' + u.hostname);
 const r = await fetch(url, { headers: { accept: json ? 'application/vnd.github+json' : 'application/octet-stream', 'user-agent': 'Bill-Desk-Server-Updater', 'x-github-api-version': '2022-11-28' }, redirect: 'follow', signal: AbortSignal.timeout(120000) });
 if (!r.ok) throw new Error(r.status == 403 || r.status == 429 ? 'GitHub is limiting requests. Try again in an hour.' : `GitHub answered ${r.status}`);
 if (!HOSTS.has(new URL(r.url || url).hostname) && !process.env.BILLDESK_UPDATE_API) throw new Error('Unexpected download address');
 const b = Buffer.from(await r.arrayBuffer()); if (b.length > MAX) throw new Error('The download is too big');
 return json ? JSON.parse(b) : b;
};
(async () => {
 const have = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'))).version;
 try {
  say('checking', { have });
  const rel = await get(`${API}/releases/latest`, true);
  const a = (rel.assets || []).find(x => /^Bill-Desk-Server-\d+\.\d+\.\d+\.tar\.gz$/.test(x.name)), v = a?.name.match(/(\d+\.\d+\.\d+)/)[1];
  if (!a) throw new Error('The latest release has no server package');
  if (!newer(v, have)) return say('current', { have, version: v });
  say('downloading', { have, version: v });
  const pkg = await get(a.browser_download_url), d = sha256(pkg);
  if (a.digest && a.digest != 'sha256:' + d) throw new Error('The download doesn’t match what GitHub listed');
  const att = await get(`${API}/attestations/sha256:${d}`, true), bundles = (att.attestations || []).map(x => x.bundle).filter(Boolean);
  let ok = null, good = null, why = 'No signature was found for it';
  for (const b of bundles) { try { const v = verify(b, d); if (!v.names.includes(a.name)) throw new Error('It was built under a different name, so it may be an older version'); ok = v; good = b; break; } catch (e) { why = e.message; } }
  if (!ok) throw new Error('The download didn’t pass the signature check: ' + why);
  for (const f of ['server.tar.gz', 'bundle.json', 'ready']) fs.rmSync(path.join(OUT, f), { force: true });
  fs.writeFileSync(path.join(OUT, 'server.tar.gz'), pkg, { mode: 0o644 });
  fs.writeFileSync(path.join(OUT, 'bundle.json'), JSON.stringify(good), { mode: 0o644 });
  say('installing', { have, version: v, commit: ok.commit });
  fs.writeFileSync(path.join(OUT, 'ready'), JSON.stringify({ version: v, sha256: d }), { mode: 0o644 }); // starts update-install
 } catch (e) { say('error', { have, error: String(e.message || e).slice(0, 300) }); process.exitCode = 1; }
})();
