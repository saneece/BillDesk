'use strict';
// Scripts that find and fill sign-in boxes. Each runs in every frame of the page, so the password is put only into a script that checks, with values a page cannot fake, that the frame is the right https site.
const FIND = `const all=[],walk=r=>{for(const e of r.querySelectorAll('*')){if(e.tagName==='INPUT')all.push(e);if(e.shadowRoot)walk(e.shadowRoot)}};walk(document);
const ok=e=>{const b=e.getBoundingClientRect(),c=getComputedStyle(e);return b.width>20&&b.height>8&&c.visibility!=='hidden'&&!e.disabled},says=e=>[e.name,e.id,e.autocomplete,e.placeholder,e.getAttribute('aria-label'),...[...(e.labels||[])].map(l=>l.innerText)].join(' ').slice(0,600);
const vis=all.filter(ok),pws=vis.filter(e=>e.type==='password'&&e.autocomplete!=='new-password'&&!/ssn|social.?sec|cvv|cvc|security.?code|one.?time|\\botp\\b|verification|card.?(number|num)|new.?pass|confirm.?pass/i.test(says(e))),cp=pws.filter(e=>e.autocomplete==='current-password'),pw=pws.length===1?pws[0]:cp.length===1?cp[0]:null;
const text=vis.filter(e=>['text','email','tel',''].includes(e.type)),score=e=>{const s=says(e);if(/search|zip|promo|coupon|one.?time|\\botp\\b|captcha|verification|card|routing|first.?name|last.?name|subscribe|newsletter|amount/i.test(s))return 0;return /username/.test(e.autocomplete)?4:/user|log.?in|sign.?in|log.?on|\\bid\\b/i.test(s)?3:e.type==='email'||/e-?mail/i.test(s)?2:0};
let user=null;if(pw){const i=all.indexOf(pw),near=text.filter(e=>all.indexOf(e)<i&&(!pw.form||e.form===pw.form));user=near.filter(e=>score(e)).at(-1)||near.at(-1)||null}else if(!pws.length){const best=text.map(e=>[score(e),e]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0])[0];user=best?best[1]:null}`;
const PROBE = `(()=>{const h=location.hostname,s=location.protocol;${FIND};return{h,s,pw:!!pw,user:!!user,many:pws.length>1&&!pw}})()`;
const script = (host, user, pass) => `(()=>{if(location.protocol!=='https:'||location.hostname!==${JSON.stringify(host)})return null;${FIND};
const set=(e,v)=>{e.focus();Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,v);for(const n of['input','change'])e.dispatchEvent(new Event(n,{bubbles:true,composed:true}));return e.value===v};
const r={u:0,p:0};${user == null ? '' : `if(user)r.u=set(user,${JSON.stringify(user)})?1:0;`}${pass == null ? '' : `if(pw)r.p=set(pw,${JSON.stringify(pass)})?1:0;`}return r})()`;

/* ---- payment cards ---- */
const CARD = `const cAll=[],cWalk=r=>{for(const e of r.querySelectorAll('*')){if(e.tagName==='INPUT'||e.tagName==='SELECT')cAll.push(e);if(e.shadowRoot)cWalk(e.shadowRoot)}};cWalk(document);
const cVis=cAll.filter(e=>{const b=e.getBoundingClientRect();return b.width>14&&b.height>8&&getComputedStyle(e).visibility!=='hidden'&&!e.disabled&&(e.tagName==='SELECT'||['text','tel','number','password','email',''].includes(e.type))});
const cSay=e=>[e.name,e.id,e.autocomplete,e.placeholder,e.getAttribute('aria-label'),...[...(e.labels||[])].map(l=>l.innerText)].join(' ').slice(0,500);
const cNear=e=>{let p=e.parentElement;for(let i=0;p&&i<6;i++,p=p.parentElement){if(cVis.filter(x=>p.contains(x)).length>1)return '';const c=p.cloneNode(true);for(const s of c.querySelectorAll('select,script,style'))s.remove();const t=(c.textContent||'').trim();if(t)return t.slice(0,90)}return ''};
const cPrev=e=>{let x=e;for(let i=0;x&&i<4;i++){let q=x.previousElementSibling;if(q&&!q.matches('input,select')&&!q.querySelector('input,select')){const t=q.textContent.trim();if(t)return t.slice(0,90)}if(q)return '';x=x.parentElement}return ''};
const cKind=s=>/gift|routing|last.?(4|four)|one.?time|\\botp\\b/i.test(s)?'':/cvv|cvc|csc|security.?code|card.?(code|verif)/i.test(s)?'code':/cc-number|card.?(number|num|no\\b|#)|\\bcc.?(number|num|no)\\b/i.test(s)?'num':/mm.{0,3}yy|month.{0,9}year/i.test(s)?'exp':/exp.{0,14}(month|\\bmm?\\b|mo\\b)|month.{0,10}exp/i.test(s)?'mon':/exp.{0,14}(year|\\byy|yr\\b)|year.{0,10}exp/i.test(s)?'yr':/cc-exp|expir|exp.?date/i.test(s)?'exp':/cc-name|name.{0,4}on.{0,5}card|card.?holder|name.?on.?cc/i.test(s)?'name':/postal|\\bzip|zip.?code|zip$/i.test(s)?'zip':/e-?mail/i.test(s)?'email':/phone|mobile/i.test(s)?'phone':'';
const cF={},cT={};for(const e of cVis){const a=cSay(e),n=cNear(e)||cPrev(e),k=cKind(a)||cKind(n);if(k&&!cF[k]){cF[k]=e;cT[k]=a+' '+n}}
if(!cF.num)for(const k of['name','zip','email','phone'])delete cF[k]`;
const CARDS = `(()=>{const h=location.hostname,s=location.protocol,cards=1;${CARD};return{h,s,k:Object.keys(cF)}})()`;
const cardScript = (host, c) => `(()=>{if(location.protocol!=='https:'||location.hostname!==${JSON.stringify(host)})return null;${CARD};const c=${JSON.stringify(c)},done=[],left=[];
const put=(e,v)=>{e.focus();const P=e.tagName==='SELECT'?HTMLSelectElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(P,'value').set.call(e,v);for(const n of['input','change'])e.dispatchEvent(new Event(n,{bubbles:true,composed:true}));const z=x=>x.replace(/[^a-z0-9@.]/gi,'').toLowerCase();return z(e.value)===z(v)};
const yy=c.yr.slice(-2),NM=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'],two=(e,t)=>e.maxLength===2||/2.?digit|two.?digit|\\byy\\b/i.test(t);
const pick=(e,f)=>{const o=[...e.options].find(f);return o?o.value:null};
for(const k of Object.keys(cF)){const e=cF[k],t=cT[k],S=e.tagName==='SELECT';let v=c[k]||'';
 if(k==='mon'&&c.mon)v=S?pick(e,o=>{const x=o.text.trim(),y=o.value.trim();return /^\\d{1,2}$/.test(x)?+x===+c.mon:x?x.toLowerCase().startsWith(NM[c.mon-1])||/^\\d{1,2}\\b/.test(x)&&parseInt(x,10)===+c.mon:/^\\d{1,2}$/.test(y)&&+y===+c.mon}):c.mon;
 else if(k==='yr'&&c.yr)v=S?pick(e,o=>[o.text.trim(),o.value.trim()].some(x=>/^(20)?\\d\\d$/.test(x)&&x.slice(-2)===yy)):two(e,t)?yy:c.yr;
 else if(k==='exp')v=S||!c.mon||!c.yr?'':c.mon+'/'+(/yyyy/i.test(t)||e.maxLength===7&&!/yy/i.test(t)?c.yr:yy);
 else if(S)v='';
 if(v&&put(e,v))done.push(k);else left.push(k)}
return{done,left}})()`;
module.exports = { PROBE, script, CARD, CARDS, cardScript };
