'use strict';
// One encrypted file holds everything. AES-256-GCM, written to a temporary file and renamed so a power cut can't leave half a file.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const MAGIC = Buffer.from('BILLDESK1'), AAD = Buffer.from('billdesk-store-v1');
const seal = (key, obj) => { const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', key, iv); c.setAAD(AAD); const b = Buffer.concat([c.update(JSON.stringify(obj), 'utf8'), c.final()]); return Buffer.concat([MAGIC, iv, c.getAuthTag(), b]); };
const unseal = (key, buf) => {
  const m = MAGIC.length; if (!buf.subarray(0, m).equals(MAGIC)) throw new Error('This is not a Bill Desk data file');
  const d = crypto.createDecipheriv('aes-256-gcm', key, buf.subarray(m, m + 12)); d.setAAD(AAD); d.setAuthTag(buf.subarray(m + 12, m + 28));
  try { return JSON.parse(Buffer.concat([d.update(buf.subarray(m + 28)), d.final()]).toString('utf8')); } catch { throw new Error('The data file could not be opened. The key is wrong or the file was changed.'); }
};
class Store {
  constructor(dir, keyFile) {
    this.dir = dir; this.file = path.join(dir, 'billdesk.dat'); this.backups = path.join(dir, 'backups');
    const k = keyFile.startsWith('hex:') ? keyFile.slice(4) : fs.readFileSync(keyFile, 'utf8').trim(); // standalone hands the key over directly; it is kept protected by Windows
    if (!/^[0-9a-f]{64}(?![0-9a-f])/i.test(k)) throw new Error('The key file must hold 64 hexadecimal characters');
    this.key = Buffer.from(k, 'hex'); fs.mkdirSync(this.backups, { recursive: true, mode: 0o700 });
    this.data = fs.existsSync(this.file) ? unseal(this.key, fs.readFileSync(this.file)) : null;
  }
  save() {
    const tmp = this.file + '.tmp', fd = fs.openSync(tmp, 'w', 0o600);
    try { fs.writeSync(fd, seal(this.key, this.data)); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
    fs.renameSync(tmp, this.file); try { const d = fs.openSync(this.dir, 'r'); fs.fsyncSync(d); fs.closeSync(d); } catch { /* not supported everywhere */ }
  }
  backup(today) { // one encrypted copy a day: 30 days, then the first of each month for two years
    const f = path.join(this.backups, `billdesk-${today}.dat`); if (!fs.existsSync(this.file) || fs.existsSync(f)) return false;
    fs.copyFileSync(this.file, f); fs.chmodSync(f, 0o600);
    const all = fs.readdirSync(this.backups).filter(x => /^billdesk-\d{4}-\d\d-\d\d\.dat$/.test(x)).sort(), old = all.slice(0, -30), months = new Set();
    const keep = new Set(old.filter(x => { const m = x.slice(9, 16); if (months.has(m)) return false; months.add(m); return true; }).slice(-24));
    for (const x of old) if (!keep.has(x)) fs.unlinkSync(path.join(this.backups, x)); return true;
  }
}
module.exports = { Store, seal, unseal };
