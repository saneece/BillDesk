'use strict';
// Date, holiday and payday rules. The server and the Windows app share this file.
(root=>{
const D=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)},K=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const add=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return K(d)},gap=(a,b)=>Math.round((D(b)-D(a))/864e5),fmt=(s,o={month:'short',day:'numeric'})=>D(s).toLocaleDateString('en-US',o),wd=s=>fmt(s,{weekday:'short'}),$$=n=>(n<-.004?'-':'')+Math.abs(n).toLocaleString('en-US',{style:'currency',currency:'USD'}),r2=n=>Math.round(n*100)/100;
const addM=(s,n)=>{const d=D(s),day=d.getDate(),t=new Date(d.getFullYear(),d.getMonth()+n,1),l=new Date(t.getFullYear(),t.getMonth()+1,0).getDate();t.setDate(Math.min(day,l));return K(t)};
/* paydays */
const nth=(y,m,w,n)=>{if(n>0){const d=new Date(y,m,1);d.setDate(1+(w-d.getDay()+7)%7+7*(n-1));return K(d)}const d=new Date(y,m+1,0);d.setDate(d.getDate()-(d.getDay()-w+7)%7);return K(d)};
const obs=(y,m,n)=>{const d=new Date(y,m,n);if(d.getDay()==6)d.setDate(n-1);else if(d.getDay()==0)d.setDate(n+1);return K(d)};
const hol=y=>({[obs(y,0,1)]:"New Year's Day",[obs(y+1,0,1)]:"New Year's Day",[nth(y,0,1,3)]:'Martin Luther King Jr. Day',[nth(y,1,1,3)]:"Presidents' Day",[nth(y,4,1,-1)]:'Memorial Day',[obs(y,5,19)]:'Juneteenth',[obs(y,6,4)]:'Independence Day',[nth(y,8,1,1)]:'Labor Day',[nth(y,9,1,2)]:'Columbus Day',[obs(y,10,11)]:'Veterans Day',[nth(y,10,4,4)]:'Thanksgiving',[obs(y,11,25)]:'Christmas'});
const HN=["New Year's Day",'Martin Luther King Jr. Day',"Presidents' Day",'Memorial Day','Juneteenth','Independence Day','Labor Day','Columbus Day','Veterans Day','Thanksgiving','Christmas'];
const KIND={week:'Every week',two:'Every two weeks',four:'Every four weeks',semi:'Twice a month',month:'Once a month, on a date',nth:'Once a month, on a weekday',once:'One time',irr:'Irregular or varies'},PER={week:52,two:26,four:13,semi:24,month:12,nth:12},ND={week:7,two:14,four:28};
const adj=(p,s)=>{let d=s,why=[];if(p.shift!='none')for(;;){const w=D(d).getDay(),h=hol(+d.slice(0,4))[d];if((p.extra||[]).includes(d))why.push('day off');else if(h&&!(p.off||[]).includes(h))why.push(h);else if(w==0||w==6)why.push('weekend');else break;d=add(d,p.shift=='after'?1:-1)}return{date:d,from:s,why:[...new Set(why)].join(' and ')}};
const paydays=(p,a,b)=>{const lo=add(a,-12),hi=add(b,12),o=new Set();
 if(ND[p.kind]&&p.anchor){const n=ND[p.kind];let d=add(p.anchor,Math.floor(gap(p.anchor,lo)/n)*n);for(;d<=hi;d=add(d,n))o.add(d)}
 else if(p.kind=='once'&&p.anchor)o.add(p.anchor);
 else if(['semi','month','nth'].includes(p.kind))for(let m=addM(a.slice(0,8)+'01',-1);m<=hi;m=addM(m,1)){const l=+add(addM(m,1),-1).slice(8),y=n=>m.slice(0,8)+String(Math.min(n,l)).padStart(2,'0');if(p.kind=='nth')o.add(nth(+m.slice(0,4),+m.slice(5,7)-1,p.w,p.n));else{o.add(y(p.d1));if(p.kind=='semi')o.add(y(p.d2))}}
 return[...o].map(s=>adj(p,s)).filter(x=>x.date>a&&x.date<=b).map(x=>({...x,who:p.who,amt:Math.round((p.amt-(p.sv||0))*100)/100,sv:p.sv||p.sav||0,to:p.savto||'',full:p.amt+(p.sav||0)})).sort((x,y)=>x.date<y.date?-1:1)};
const step=(d,f)=>f==.5?add(d,14):f==.25?add(d,7):addM(d,f);
/* When a bill or card is paid. pmode is the household's way: 'day' (most on one bill day, bday), 'due' (each on its due date),
   'new' (a new install that hasn't chosen: due dates until it does), or absent (from before 1.13: one bill day, not yet confirmed).
   own is one bill's exception: 'due', 'day', or a day of the month. A day of the month means the last one on or before the due date. */
const dayIn=(m,n)=>{const l=add(addM(m+'-01',1),-1);return n>=+l.slice(8)?l:m+'-'+String(n).padStart(2,'0')},onDay=(d,n)=>{const c=dayIn(d.slice(0,7),n);return c<=d?c:dayIn(addM(d.slice(0,7)+'-01',-1).slice(0,7),n)};
const payWay=(s,own)=>own||(s.pmode=='due'||s.pmode=='new'?'due':'day'),payDate=(s,own,due)=>{const w=payWay(s,own);return w=='due'?due:onDay(due,w=='day'?s.bday:+w)};
/* paying down a loan: every payment first covers that period's interest */
const payoff=(bal,rate,per,pay)=>{const i=rate/100/per,b0=bal;let n=0,int=0,last=0;while(bal>.004){const it=r2(bal*i);if(pay<=it||++n>2000)return null;int+=it;last=Math.min(pay,r2(bal+it));bal=r2(bal+it-last)}return{n,int:r2(int),total:r2(b0+int),last}};
const api={payoff,dayIn,onDay,payWay,payDate,D,K,add,gap,fmt,wd,$$,r2,addM,nth,obs,hol,HN,KIND,PER,ND,adj,paydays,step};
if(typeof module!='undefined'&&module.exports)module.exports=api;else root.BD=api;
})(typeof globalThis!='undefined'?globalThis:this);
