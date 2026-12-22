'use strict';
// Checks that a downloaded Bill Desk release file was built by this repository's release workflow from main.
// GitHub signs each release file's SHA-256 with a short-lived Sigstore certificate tied to the workflow that built it,
// and records the signature in Sigstore's public transparency log. This file checks all of that with nothing but
// Node's own crypto, offline: no key to keep, nothing to set up on a new PC or server.
// The Sigstore certificates and log key below come from Sigstore's trusted root (github.com/sigstore/root-signing,
// targets/trusted_root.json). If Sigstore replaces them, checks fail closed and Bill Desk is updated once by hand.
const crypto = require('crypto');
const { X509Certificate } = crypto;

// Who may produce a release: this repository (by GitHub's numeric ids, so a renamed or re-created repository
// doesn't count), this workflow file, the main branch only, run by GitHub Actions.
const RELEASE = {
 repo: 'saneece/BillDesk', repoId: '1505882057', ownerId: '92107529',
 workflow: '.github/workflows/release.yml', ref: 'refs/heads/main',
 issuer: 'https://token.actions.githubusercontent.com'
};
const TRUST = {
 fulcio: { start: '2022-04-13T20:06:15Z', certs: [ // intermediate, then root
  'MIICGjCCAaGgAwIBAgIUALnViVfnU0brJasmRkHrn/UnfaQwCgYIKoZIzj0EAwMwKjEVMBMGA1UEChMMc2lnc3RvcmUuZGV2MREwDwYDVQQDEwhzaWdzdG9yZTAeFw0yMjA0MTMyMDA2MTVaFw0zMTEwMDUxMzU2NThaMDcxFTATBgNVBAoTDHNpZ3N0b3JlLmRldjEeMBwGA1UEAxMVc2lnc3RvcmUtaW50ZXJtZWRpYXRlMHYwEAYHKoZIzj0CAQYFK4EEACIDYgAE8RVS/ysH+NOvuDZyPIZtilgUF9NlarYpAd9HP1vBBH1U5CV77LSS7s0ZiH4nE7Hv7ptS6LvvR/STk798LVgMzLlJ4HeIfF3tHSaexLcYpSASr1kS0N/RgBJz/9jWCiXno3sweTAOBgNVHQ8BAf8EBAMCAQYwEwYDVR0lBAwwCgYIKwYBBQUHAwMwEgYDVR0TAQH/BAgwBgEB/wIBADAdBgNVHQ4EFgQU39Ppz1YkEZb5qNjpKFWixi4YZD8wHwYDVR0jBBgwFoAUWMAeX5FFpWapesyQoZMi0CrFxfowCgYIKoZIzj0EAwMDZwAwZAIwPCsQK4DYiZYDPIaDi5HFKnfxXx6ASSVmERfsynYBiX2X6SJRnZU84/9DZdnFvvxmAjBOt6QpBlc4J/0DxvkTCqpclvziL6BCCPnjdlIB3Pu3BxsPmygUY7Ii2zbdCdliiow=',
  'MIIB9zCCAXygAwIBAgIUALZNAPFdxHPwjeDloDwyYChAO/4wCgYIKoZIzj0EAwMwKjEVMBMGA1UEChMMc2lnc3RvcmUuZGV2MREwDwYDVQQDEwhzaWdzdG9yZTAeFw0yMTEwMDcxMzU2NTlaFw0zMTEwMDUxMzU2NThaMCoxFTATBgNVBAoTDHNpZ3N0b3JlLmRldjERMA8GA1UEAxMIc2lnc3RvcmUwdjAQBgcqhkjOPQIBBgUrgQQAIgNiAAT7XeFT4rb3PQGwS4IajtLk3/OlnpgangaBclYpsYBr5i+4ynB07ceb3LP0OIOZdxexX69c5iVuyJRQ+Hz05yi+UF3uBWAlHpiS5sh0+H2GHE7SXrk1EC5m1Tr19L9gg92jYzBhMA4GA1UdDwEB/wQEAwIBBjAPBgNVHRMBAf8EBTADAQH/MB0GA1UdDgQWBBRYwB5fkUWlZql6zJChkyLQKsXF+jAfBgNVHSMEGDAWgBRYwB5fkUWlZql6zJChkyLQKsXF+jAKBggqhkjOPQQDAwNpADBmAjEAj1nHeXZp+13NWBNa+EDsDP8G1WWg1tCMWP/WHPqpaVo0jhsweNFZgSs0eE7wYI4qAjEA2WB9ot98sIkoF3vZYdd3/VtWB5b9TNMea7Ix/stJ5TfcLLeABLE4BNJOsQ4vnBHJ'] },
 rekor: { origin: 'rekor.sigstore.dev', id: 'wNI9atQGlz+VWfO6LRygH4QUfY/8W4RFwiT5i5WRgB0=', start: '2021-01-12T11:53:27Z',
  key: 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAE2G2Y+2tabdTV5BcGiBIx0a9fAFwrkBbmLSGtks4L3qX6yYY0zufBnhC8Ur/iy55GhWP/9A/bY2LhC30M9+RYtw==' }
};
const no = m => { throw new Error(m); };
const sha256 = b => crypto.createHash('sha256').update(b).digest();
const b64 = s => Buffer.from(String(s || ''), 'base64');

// The smallest DER reader that can find a certificate's extensions.
function der(buf, at = 0) {
 const tag = buf[at]; let len = buf[at + 1], o = at + 2;
 if (len & 0x80) { const n = len & 0x7f; if (n < 1 || n > 4) no('Bad certificate'); len = 0; for (let i = 0; i < n; i++) len = len * 256 + buf[o + i]; o += n; }
 if (o + len > buf.length) no('Bad certificate');
 return { tag, start: o, end: o + len, next: o + len, body: buf.subarray(o, o + len) };
}
const kids = (buf, n) => { const out = []; for (let o = n.start; o < n.end;) { const k = der(buf, o); out.push(k); o = k.next; } return out; };
const oid = b => { const p = [Math.floor(b[0] / 40), b[0] % 40]; let v = 0; for (let i = 1; i < b.length; i++) { v = v * 128 + (b[i] & 0x7f); if (!(b[i] & 0x80)) { p.push(v); v = 0; } } return p.join('.'); };
function extensions(raw) {
 const cert = der(raw), tbs = kids(raw, cert)[0], ext = kids(raw, tbs).find(k => k.tag == 0xa3);
 const out = {};
 if (!ext) return out;
 for (const e of kids(raw, kids(raw, ext)[0])) {
  const f = kids(raw, e), id = oid(f[0].body), val = f[f.length - 1].body;
  if (out[id]) no('Bad certificate');
  out[id] = val;
 }
 return out;
}
// Fulcio's newer extensions (.8 on) hold a DER UTF8String; the first six hold the bare text.
const text = (x, id) => { const v = x[id]; if (!v) return ''; if (+id.split('.').pop() <= 6) return v.toString('utf8'); const s = der(v); if (s.tag != 0x0c) no('Bad certificate'); return s.body.toString('utf8'); };

// RFC 6962: the leaf is in the tree whose root the log signed.
function inTree(leaf, index, size, path, root) {
 if (index >= size) return false;
 let fn = index, sn = size - 1, r = leaf;
 for (const p of path) {
  if (sn == 0) return false;
  if (fn % 2 == 1 || fn == sn) { r = sha256(Buffer.concat([Buffer.from([1]), p, r])); if (fn % 2 == 0) while (fn % 2 == 0 && fn != 0) { fn = Math.floor(fn / 2); sn = Math.floor(sn / 2); } }
  else r = sha256(Buffer.concat([Buffer.from([1]), r, p]));
  fn = Math.floor(fn / 2); sn = Math.floor(sn / 2);
 }
 return sn == 0 && r.equals(root);
}

// bundle: one Sigstore bundle from GitHub's attestations. digest: the SHA-256 of the downloaded file, in hex.
// Returns the release's commit when everything checks out; throws with a plain reason when anything doesn't.
function verify(bundle, digest, want = RELEASE, trust = TRUST) {
 if (!/^[0-9a-f]{64}$/.test(digest)) no('Bad file digest');
 if (!bundle || !/^application\/vnd\.dev\.sigstore\.bundle(\.v0\.3\+json|\+json;version=0\.3)$/.test(bundle.mediaType)) no('Unknown signature format');
 const vm = bundle.verificationMaterial || {}, env = bundle.dsseEnvelope;
 if (!vm.certificate?.rawBytes || !env) no('The signature is incomplete');
 const raw = b64(vm.certificate.rawBytes), leaf = new X509Certificate(raw);
 const [inter, root] = trust.fulcio.certs.map(c => new X509Certificate(b64(c)));

 // 1. The transparency log recorded this signature, at a time the certificate was valid.
 const tl = (vm.tlogEntries || []).filter(e => e.logId?.keyId == trust.rekor.id);
 if (tl.length != 1) no('The signature isn’t in Sigstore’s public log');
 const e = tl[0], when = Number(e.integratedTime), body = b64(e.canonicalizedBody), rk = crypto.createPublicKey({ key: b64(trust.rekor.key), format: 'der', type: 'spki' });
 if (!Number.isSafeInteger(when) || when * 1000 < Date.parse(trust.rekor.start) || when * 1000 > Date.now() + 600e3) no('The log time is wrong');
 if (e.kindVersion?.kind != 'dsse' || e.kindVersion?.version != '0.0.1') no('Unknown log entry');
 const set = `{"body":${JSON.stringify(e.canonicalizedBody)},"integratedTime":${when},"logID":${JSON.stringify(b64(e.logId.keyId).toString('hex'))},"logIndex":${Number(e.logIndex)}}`;
 if (!crypto.verify('sha256', Buffer.from(set), rk, b64(e.inclusionPromise?.signedEntryTimestamp))) no('The log’s promise doesn’t check out');
 const pr = e.inclusionProof;
 if (!pr) no('The log’s proof is missing');
 if (!inTree(sha256(Buffer.concat([Buffer.from([0]), body])), Number(pr.logIndex), Number(pr.treeSize), pr.hashes.map(b64), b64(pr.rootHash))) no('The log’s proof doesn’t check out');
 const note = String(pr.checkpoint?.envelope || ''), cut = note.indexOf('\n\n'), lines = note.slice(0, cut).split('\n');
 if (cut < 0 || lines[0].split(' - ')[0] != trust.rekor.origin || lines[1] != String(Number(pr.treeSize)) || lines[2] != pr.rootHash) no('The log’s checkpoint doesn’t match');
 const sl = note.slice(cut + 2).split('\n').find(l => l.startsWith(`\u2014 ${trust.rekor.origin} `));
 const sg = sl && b64(sl.split(' ').pop());
 if (!sg || sg.length < 5 || !sg.subarray(0, 4).equals(b64(trust.rekor.id).subarray(0, 4)) || !crypto.verify('sha256', Buffer.from(note.slice(0, cut + 1)), rk, sg.subarray(4))) no('The log’s checkpoint isn’t signed by Sigstore');

 // 2. The certificate was issued by Sigstore's certificate authority and was valid at that time.
 const t = when * 1000, ok = c => Date.parse(c.validFrom) <= t && t <= Date.parse(c.validTo);
 if (t < Date.parse(trust.fulcio.start) || ![leaf, inter, root].every(ok)) no('The certificate wasn’t valid when it was used');
 if (!leaf.checkIssued(inter) || !leaf.verify(inter.publicKey) || !inter.checkIssued(root) || !inter.verify(root.publicKey) || !root.verify(root.publicKey)) no('The certificate isn’t from Sigstore');
 if (leaf.ca) no('The certificate isn’t a signing certificate');

 // 3. The certificate belongs to this repository's release workflow, on main, run by GitHub Actions.
 const x = extensions(raw), u = `https://github.com/${want.repo}`;
 if (leaf.subjectAltName != `URI:${u}/${want.workflow}@${want.ref}`) no('It wasn’t built by Bill Desk’s release workflow from main');
 if (text(x, '1.3.6.1.4.1.57264.1.8') != want.issuer || text(x, '1.3.6.1.4.1.57264.1.12') != u || text(x, '1.3.6.1.4.1.57264.1.14') != want.ref) no('It wasn’t built by Bill Desk’s release workflow from main');
 if (want.repoId && text(x, '1.3.6.1.4.1.57264.1.15') != want.repoId) no('It wasn’t built in Bill Desk’s repository');
 if (want.ownerId && text(x, '1.3.6.1.4.1.57264.1.17') != want.ownerId) no('It wasn’t built in Bill Desk’s repository');
 if (text(x, '1.3.6.1.4.1.57264.1.11') != 'github-hosted') no('It wasn’t built on GitHub’s own machines');

 // 4. The certificate signed the statement, and the log entry is for this very signature and statement.
 const pay = b64(env.payload), sig = env.signatures?.length == 1 && b64(env.signatures[0].sig), type = String(env.payloadType || '');
 if (type != 'application/vnd.in-toto+json' || !sig) no('Unknown signature format');
 const pae = Buffer.concat([Buffer.from(`DSSEv1 ${Buffer.byteLength(type)} ${type} ${pay.length} `), pay]);
 if (!crypto.verify('sha256', pae, leaf.publicKey, sig)) no('The signature doesn’t check out');
 let rec; try { rec = JSON.parse(body); } catch { no('Unknown log entry'); }
 const rs = rec?.spec?.signatures;
 if (rec?.kind != 'dsse' || rec.spec?.payloadHash?.algorithm != 'sha256' || rec.spec.payloadHash.value != sha256(pay).toString('hex') || !Array.isArray(rs) || rs.length != 1 || !b64(rs[0].signature).equals(sig)) no('The log entry is for something else');
 const pem = b64(rs[0].verifier).toString('utf8');
 if (!new X509Certificate(pem).raw.equals(raw)) no('The log entry is for something else');

 // 5. The statement names this exact file.
 let st; try { st = JSON.parse(pay); } catch { no('Unknown signature format'); }
 if (st._type != 'https://in-toto.io/Statement/v1' || st.predicateType != 'https://slsa.dev/provenance/v1') no('Unknown signature format');
 if (!Array.isArray(st.subject) || !st.subject.some(s => s?.digest?.sha256 === digest)) no('The signature is for a different file');
 const wf = st.predicate?.buildDefinition?.externalParameters?.workflow;
 if (wf?.repository != u || wf?.path != want.workflow || wf?.ref != want.ref) no('It wasn’t built by Bill Desk’s release workflow from main');
 return { commit: st.predicate?.buildDefinition?.resolvedDependencies?.find(d => d.digest?.gitCommit)?.digest.gitCommit || '', time: when, names: st.subject.filter(s => s?.digest?.sha256 === digest).map(s => s.name) }; // the names this file was built under
}
// Versions compare by number, so 1.10 is newer than 1.9.
const newer = (a, b) => { const p = v => String(v || '').split('.').map(n => +n || 0); const x = p(a), y = p(b); for (let i = 0; i < 3; i++) if ((x[i] || 0) != (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
module.exports = { verify, newer, RELEASE, TRUST, sha256: b => sha256(b).toString('hex') };
