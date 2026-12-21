'use strict';
// Bill Desk server updates, step 2 of 2: install a server package that update-fetch.js downloaded.
// The only part that runs as root. It has no network access (see billdesk-install.service), and it trusts nothing the
// download account left behind: it reads the package once into memory, checks its signature again with the checker
// already installed here, refuses anything that isn't newer than what's installed, and only then runs its install.sh.
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const { verify, newer, sha256 } = require('./verify');
const IN = process.env.BILLDESK_UPDATE_DIR || '/var/lib/billdesk-update', ST = process.env.BILLDESK_INSTALL_DIR || '/var/lib/billdesk-install';
const say = (state, extra = {}) => { fs.mkdirSync(ST, { recursive: true, mode: 0o755 }); const f = path.join(ST, 'status.json'); fs.writeFileSync(f + '.new', JSON.stringify({ state, at: Date.now(), ...extra }), { mode: 0o644 }); fs.renameSync(f + '.new', f); console.log(state, extra.error || extra.version || ''); };
const read = (f, max) => { const fd = fs.openSync(path.join(IN, f), fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW); try { const s = fs.fstatSync(fd); if (!s.isFile() || s.size > max) throw new Error('Unexpected file ' + f); return fs.readFileSync(fd); } finally { fs.closeSync(fd); } };
let tmp = '';
if (!fs.existsSync(path.join(IN, 'ready'))) process.exit(0); // nothing waiting, such as when the request file was removed
try {
 const want = JSON.parse(read('ready', 4096)), pkg = read('server.tar.gz', 50 * 1024 * 1024), bundle = JSON.parse(read('bundle.json', 1024 * 1024));
 fs.rmSync(path.join(IN, 'ready'), { force: true });
 const have = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'))).version, d = sha256(pkg);
 if (!/^\d+\.\d+\.\d+$/.test(want.version) || want.sha256 != d) throw new Error('The downloaded package changed after it was checked');
 if (!newer(want.version, have)) throw new Error(`${want.version} isn’t newer than ${have}, so it wasn’t installed`);
 verify(bundle, d); // throws with the reason
 say('installing', { have, version: want.version });
 tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'billdesk-'));
 fs.writeFileSync(path.join(tmp, 'p.tar.gz'), pkg, { mode: 0o600 });
 const list = execFileSync('tar', ['-tzf', path.join(tmp, 'p.tar.gz')], { encoding: 'utf8' }).split('\n').filter(Boolean);
 if (!list.every(n => /^Bill-Desk-Server\/[A-Za-z0-9._-]*$/.test(n))) throw new Error('The package has unexpected files');
 execFileSync('tar', ['-xzf', path.join(tmp, 'p.tar.gz'), '-C', tmp, '--no-same-owner', '--no-same-permissions'], { stdio: 'ignore' });
 const dir = path.join(tmp, 'Bill-Desk-Server'), got = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'))).version;
 if (got != want.version) throw new Error('The package is a different version than its name says');
 execFileSync('/bin/bash', ['./install.sh'], { cwd: dir, env: { ...process.env, BILLDESK_QUIET: '1' }, stdio: ['ignore', 'inherit', 'inherit'], timeout: 600000 });
 say('done', { have: got, version: got });
} catch (e) { say('error', { error: String(e.message || e).slice(0, 300) }); process.exitCode = 1; }
finally { if (tmp) fs.rmSync(tmp, { recursive: true, force: true }); }
