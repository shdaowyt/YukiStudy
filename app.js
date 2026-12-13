{
// =================== helpers ===================
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-4);
const pad=n=>String(n).padStart(2,'0');
const dstr=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const today=()=>dstr(new Date());
const pd=s=>{const[y,m,d]=String(s).split('-').map(Number);return new Date(y,(m||1)-1,d||1)};
const addDays=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return dstr(d)};
const dayDiff=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const hhmm=(d=new Date())=>`${pad(d.getHours())}:${pad(d.getMinutes())}`;
const fmtDate=s=>pd(s).toLocaleDateString(undefined,{month:'short',day:'numeric'});
const fmtDT=ts=>new Date(ts).toLocaleDateString(undefined,{month:'short',day:'numeric'})+' · '+hhmm(new Date(ts));
const fmtDur=s=>{s=Math.max(0,Math.round(s||0));if(!s)return'0m';const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?`${h}h ${m}m`:m?`${m}m`:`${s}s`};
const mmss=s=>{s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600);return h?`${h}:${pad(Math.floor(s%3600/60))}:${pad(s%60)}`:`${pad(Math.floor(s/60))}:${pad(s%60)}`};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const plural=(n,w,p)=>`${n} ${n===1?w:(p||w+'s')}`;
const pct=x=>x==null?'–':Math.round(x*100)+'%';
const clone=o=>JSON.parse(JSON.stringify(o));
const isHex=c=>/^#[0-9a-f]{6}$/i.test(c||'');
const norm=s=>String(s??'').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim().replace(/^(the|a|an) /,'');
function lev(a,b){if(a===b)return 0;const m=a.length,n=b.length;if(!m||!n)return m||n;let p=Array.from({length:n+1},(_,i)=>i);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
function typedOk(given,ans){const g=norm(given);if(!g)return false;const vs=[ans,...String(ans).split(/\s*;\s*|\s+\/\s+|\s+or\s+/i)];for(const v of vs){const n=norm(v);if(!n)continue;if(n===g)return true;if(n.length>=4&&lev(n,g)<=Math.max(1,Math.floor(n.length*.15)))return true}return false}
let toastT=null;
const toast=(msg,ms=2800,act)=>{$$('.toast').forEach(x=>x.remove());clearTimeout(toastT);const t=document.createElement('div');t.className='toast';t.setAttribute('role','status');const sp=document.createElement('span');sp.textContent=msg;t.append(sp);
  if(act){const b=document.createElement('button');b.className='tact';b.textContent=act.label||'Undo';b.addEventListener('click',()=>{t.remove();act.fn()});t.append(b);ms=Math.max(ms,6500)}
  document.body.append(t);toastT=setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.remove(),250)},ms)};
const undoToast=(msg,fn)=>toast(msg,6500,{label:'Undo',fn:()=>{fn();toast('Restored');render()}});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const withTimeout=(p,ms)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej({code:'timeout'}),ms))]);
function b64(str){const b=new TextEncoder().encode(str);let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode.apply(null,b.subarray(i,i+8192));return btoa(s)}
function unb64(s){const bin=atob(s);const b=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)b[i]=bin.charCodeAt(i);return new TextDecoder().decode(b)}
const PAL=['#ff3d9a','#3db8ff','#a46bff','#ffb547','#36e0c0','#ff6a4a','#8be35a','#e8e8f0'];
const IC={today:'<path d="M4 6h16v14H4zM4 10h16M9 3v4M15 3v4"/>',session:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 3h6"/>',planner:'<path d="M10 6h10M10 12h10M10 18h10M4 6l1.2 1.2L7.5 5M4 12l1.2 1.2L7.5 11M4 18l1.2 1.2L7.5 17"/>',subjects:'<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>',sets:'<rect x="3" y="7" width="14" height="12" rx="2"/><path d="M7 4h12a2 2 0 0 1 2 2v10"/>',notes:'<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5"/>',maps:'<circle cx="12" cy="12" r="3"/><circle cx="4.5" cy="5" r="2"/><circle cx="19.5" cy="5" r="2"/><circle cx="19.5" cy="19" r="2"/><path d="M6 6.5l3.8 3.6M18 6.5l-3.8 3.6M18 17.5l-3.8-3.6"/>',tests:'<path d="M8 3h8v3H8zM6 4.5H5V21h14V4.5h-1M8.5 12l2 2 4-4M8.5 17h7"/>',mistakes:'<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>',stats:'<path d="M4 20V11M10 20V4M16 20v-7M21 20H3"/>'};
Object.assign(IC,{math:'<path d="M6.5 20c2 0 2.6-1.6 3.1-4.5l1.6-8.5C11.7 4.5 12.6 3.5 15 3.5M7.5 10H14M14.5 14l5 5M19.5 14l-5 5"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/>',star:'<path d="M12 3.5l2.6 5.3 5.9.9-4.25 4.1 1 5.8L12 16.9 6.75 19.6l1-5.8L3.5 9.7l5.9-.9z"/>',chevL:'<path d="M15 5l-7 7 7 7"/>',chevR:'<path d="M9 5l7 7-7 7"/>',search:'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',circle:'<circle cx="12" cy="12" r="7"/>',back:'<path d="M19 12H5M11 6l-6 6 6 6"/>',plus:'<path d="M12 5v14M5 12h14"/>',pause:'<path d="M9 5v14M15 5v14"/>'});
const icon=(k,cls="")=>`<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
const starIc=on=>on?icon('star','filled'):icon('star');

// =================== state ===================
const blank=()=>({v:2,streak:{freezes:0,frozen:[],best:0,bestCombo:0,doneDay:'',lastEarn:''},graphs:[],mstats:{},subjects:[],sets:{},notes:{},maps:{},tests:[],results:[],sessions:[],tasks:[],cantdo:[],goal:null,tq:null,log:{},best:{},settings:{petals:false,bet:true,focus:25,short:5,long:15,every:4,sound:true,dailyGoal:60,mode:'pomo'}});
let S=blank();
const OFFCLAUDE=(()=>{try{return window.top===window&&!/claude/i.test(location.hostname)}catch(e){return false}})();
const ui={sf:'',search:'',limit:100,tq:'',goalText:'',ptab:'tasks',tfilter:'open',cal:'',calDay:'',ns:'',nsub:'',msub:'',lastKey:'',mapView:{},nt:{},sess:{subject:'',topic:'',method:'Flashcards',target:0},tf:{title:'',type:'homework',subject:'',due:'',pri:'med'}};
const IV=[0,1,3,7,14,30];
let VER=0;const MEMO={};
function cached(k,fn){const m=MEMO[k];if(m&&m.v===VER)return m.r;const r=fn();MEMO[k]={v:VER,r};return r}
const isNew=c=>!c.box;
const isDue=(c,t=today())=>c.box>0&&(!c.due||c.due<=t);
const live=c=>c.q||c.a;
function mkCard(q,a,ch,ai){const c={id:uid(),q:String(q??''),a:String(a??''),box:0,due:'',r:0,w:0,st:0,h:'',diff:'',mist:false,cm:false,fool:'',lw:'',star:false};if(Array.isArray(ch)&&ch.length>1){c.ch=ch.map(String);c.ai=Math.max(0,Math.min(ch.length-1,ai|0));c.a=c.ch[c.ai]}return c}
function mkSet(name,subject,topic){const s={id:uid(),name:name||'Untitled set',folder:subject||'',topic:topic||'',created:Date.now(),updated:Date.now(),cards:[]};S.sets[s.id]=s;changed('set',s.id);return s}
const items=s=>s.cards.filter(live).map(c=>({s,c}));
const allItems=()=>cached('all',()=>Object.values(S.sets).flatMap(items));
const subj=id=>S.subjects.find(s=>s.id===id);
const subjName=id=>(subj(id)||{}).name||'';
const subjColor=id=>{const s=subj(id);return s&&isHex(s.color)?s.color:'#6b6b84'};
const dot=id=>`<i class="dot" style="background:${subjColor(id)};color:${subjColor(id)}"></i>`;
function topicMap(){return cached('tmap',()=>{const m=new Map();for(const s of S.subjects)for(const ch of s.chapters)for(const t of ch.topics)m.set(t.id,{s,ch,t});return m})}
const topicOf=id=>id?topicMap().get(id)||null:null;
const topicName=id=>{const x=topicOf(id);return x?x.t.name:''};
function subjOptions(sel,none='No subject'){return`<option value="">${none}</option>`+S.subjects.map(s=>`<option value="${s.id}"${s.id===sel?' selected':''}>${esc(s.name)}</option>`).join('')}
function topicOptions(sid,sel){const s=subj(sid);let h='<option value="">No topic</option>';if(s)h+=s.chapters.filter(c=>c.topics.length).map(ch=>`<optgroup label="${esc(ch.name)}">${ch.topics.map(t=>`<option value="${t.id}"${t.id===sel?' selected':''}>${esc(t.name)}</option>`).join('')}</optgroup>`).join('');return h}
function logDay(d=today()){return S.log[d]||(S.log[d]={s:0,c:0,r:0})}
function grade(it,q,conf){if(q===true)q=2;else if(q===false)q=0;const c=it.c,t=today(),ok=q>0;
  c.h=((c.h||'')+(ok?'1':'0')).slice(-8);
  if(ok){c.r=(c.r||0)+1;c.st=(c.st||0)+1;
    if(q===1){c.box=Math.max(1,c.box||0);c.due=addDays(t,1);c.diff='hard'}
    else{c.box=Math.min((c.box||0)+(q===3?2:1),5);c.due=addDays(t,IV[c.box]);if(q===3)c.diff='easy';else if(c.diff==='hard'&&c.st>=2)c.diff='medium'}
    if(c.mist&&c.st>=2){c.mist=false;c.cm=false}}
  else{c.w=(c.w||0)+1;c.st=0;c.box=1;c.due=t;c.mist=true;c.lw=t;c.diff='hard';if(conf!=null&&conf>=7)c.cm=true}
  it.s.updated=Date.now();const L=logDay();L.c=(L.c||0)+1;if(ok)L.r=(L.r||0)+1;changed('set',it.s.id);changed('meta');comboHit(ok);dayCheck()}

// =================== saving ===================
const LKEY='yukistudy.v1';
const KV={meta:['v','subjects','cantdo','goal','tq','settings','best','log','tests','streak'],hist:['results','sessions'],plan:['tasks'],math:['graphs','mstats']};
let mode='loading',col=null,flushT=null,localT=null,flushing=false,again=false,saveErr='';
const parts={};const dirty={kv:new Set(),sets:new Set(),notes:new Set(),maps:new Set(),del:new Set()};
const isBusy=()=>flushing||dirty.kv.size||dirty.sets.size||dirty.notes.size||dirty.maps.size||dirty.del.size;
let IDB=null;
function idbOpen(){if(IDB)return IDB;IDB=new Promise(res=>{try{const r=indexedDB.open('yukistudy',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>res(null);r.onblocked=()=>res(null)}catch(e){res(null)}});return IDB}
async function idbGet(k){const db=await idbOpen();if(!db)return undefined;return new Promise(res=>{try{const q=db.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>res(undefined)}catch(e){res(undefined)}})}
async function idbSet(k,v){const db=await idbOpen();if(!db)return false;return new Promise(res=>{try{const tx=db.transaction('kv','readwrite');tx.objectStore('kv').put(v,k);tx.oncomplete=()=>res(true);tx.onerror=tx.onabort=()=>res(false)}catch(e){res(false)}})}
let localWarned=false;
async function saveLocal(){const txt=JSON.stringify(S);if(await idbSet(LKEY,txt)){try{localStorage.removeItem(LKEY)}catch(e){}return}
  try{localStorage.setItem(LKEY,txt)}catch(e){if(mode!=='cloud'&&!localWarned){localWarned=true;toast("This browser is out of space for YukiStudy. Open it signed in to Claude so your work saves to your account.",7000)}}}
async function loadLocal(){let t=await idbGet(LKEY);if(typeof t!=='string'){try{t=localStorage.getItem(LKEY)}catch(e){t=null}}if(t){try{return fix(JSON.parse(t))}catch(e){}}return null}
const saveLocalSoon=()=>{clearTimeout(localT);localT=setTimeout(()=>{(window.requestIdleCallback||setTimeout)(()=>saveLocal(),{timeout:1500})},900)};
function fix(o){o=o||{};const r=Object.assign(blank(),o);r.settings=Object.assign(blank().settings,o.settings||{});
  for(const k of ['subjects','tests','results','sessions','tasks','cantdo','graphs'])if(!Array.isArray(r[k]))r[k]=[];
  if(!r.streak||typeof r.streak!=='object'||Array.isArray(r.streak))r.streak=blank().streak;if(!Array.isArray(r.streak.frozen))r.streak.frozen=[];
  for(const k of ['sets','notes','maps','log','best','mstats'])if(!r[k]||typeof r[k]!=='object'||Array.isArray(r[k]))r[k]={};
  if(Array.isArray(o.folders)&&o.folders.length&&!(Array.isArray(o.subjects)&&o.subjects.length)){r.subjects=o.folders.map((f,i)=>({id:f.id,name:f.name,color:PAL[i%PAL.length],chapters:[]}));r._mig=true}
  if(Array.isArray(o.exams)&&o.exams.length){for(const e of o.exams)if(!r.tasks.some(t=>t.id===e.id))r.tasks.push({id:e.id,title:e.name,type:'test',subject:'',due:e.date,pri:'high',done:'',sets:e.sets||[],created:Date.now()});r._mig=true}
  delete r.folders;delete r.exams;
  for(const s of r.subjects){if(!Array.isArray(s.chapters))s.chapters=[];if(!isHex(s.color))s.color=PAL[0];for(const c of s.chapters){if(!Array.isArray(c.topics))c.topics=[];for(const t of c.topics){if(!Array.isArray(t.rec))t.rec=[]}}}
  for(const s of Object.values(r.sets)){if(!Array.isArray(s.cards))s.cards=[];if(s.topic==null)s.topic=''}
  r.v=2;return r}
function changed(kind,id){
  VER++;
  if(KV[kind])dirty.kv.add(kind);else if(kind==='set')dirty.sets.add(id);else if(kind==='note')dirty.notes.add(id);else if(kind==='map')dirty.maps.add(id);
  else if(kind==='del'){const[k,x]=id.split(':');({s:dirty.sets,n:dirty.notes,m:dirty.maps})[k].delete(x);dirty.del.add(id)}
  saveLocalSoon();
  if(mode==='offline'){try{localStorage.setItem(LKEY+'.off','1')}catch(e){}}
  if(mode==='cloud'){clearTimeout(flushT);flushT=setTimeout(flush,900)}
  setSync()}
function chunk(cards){const out=[];let cur=[],size=0;for(const c of cards){const n=JSON.stringify(c).length+1;if(cur.length&&size+n>170000){out.push(cur);cur=[];size=0}cur.push(c);size+=n}out.push(cur);return out}
const LIM=200000;const size=o=>JSON.stringify(o).length;
function kvObj(k){const pick=()=>{const o={};for(const f of KV[k])o[f]=S[f];return o};
  if(k==='hist'){while(size(pick())>LIM&&(S.sessions.length||S.results.length)){if(S.sessions.length>=S.results.length)S.sessions.shift();else S.results.shift()}}
  if(k==='plan'){while(size(pick())>LIM){const i=S.tasks.findIndex(t=>t.done);if(i<0)break;S.tasks.splice(i,1)}}
  if(k==='meta'){const days=Object.keys(S.log).sort();while(size(pick())>LIM&&days.length>400)delete S.log[days.shift()]}
  return clone({...pick(),_k:k})}
async function flush(){
  if(mode!=='cloud')return;
  if(flushing){again=true;return}
  flushing=true;setSync();let err=null;
  try{
    for(const d of [...dirty.del]){const[k,id]=d.split(':');if(k==='s'){const n=parts[id]||1;for(let i=0;i<n;i++)await col.doc(`s_${id}_${i}`).delete();delete parts[id]}else await col.doc(`${k}_${id}`).delete();dirty.del.delete(d)}
    for(const id of [...dirty.sets]){dirty.sets.delete(id);const s=S.sets[id];if(!s)continue;
      try{const ch=chunk(s.cards);const{cards,...head}=s;
        for(let i=0;i<ch.length;i++)await col.doc(`s_${id}_${i}`).set(clone({...head,part:i,parts:ch.length,cards:ch[i],_k:`s_${id}_${i}`}));
        for(let i=ch.length;i<(parts[id]||0);i++)await col.doc(`s_${id}_${i}`).delete();
        parts[id]=ch.length}catch(e){dirty.sets.add(id);throw e}}
    for(const[k,set,store]of[['n',dirty.notes,S.notes],['m',dirty.maps,S.maps]])for(const id of [...set]){set.delete(id);const o=store[id];if(!o)continue;try{await col.doc(`${k}_${id}`).set(clone({...o,_k:`${k}_${id}`}))}catch(e){set.add(id);throw e}}
    for(const k of [...dirty.kv]){dirty.kv.delete(k);try{await col.doc(k).set(kvObj(k))}catch(e){dirty.kv.add(k);throw e}}
    saveErr='';
  }catch(e){err=e}
  flushing=false;
  if(err){const c=err&&err.code;
    if(c==='quota_exceeded'){saveErr='Storage full';toast('Your storage is full. Delete some old sets or notes so new ones can save.',5000)}
    else if(c==='resource_exhausted'||c==='unavailable'||c==='timeout'){saveErr='Retrying…';clearTimeout(flushT);flushT=setTimeout(flush,4000+Math.random()*2000)}
    else if(c==='invalid_argument'){saveErr='One save was refused';toast('Something was too big to save. Try splitting a huge set or note.',5000)}
    else{mode='offline';saveErr='';toast('Lost the connection to your account. Saving in this browser for now.',5000)}}
  else if(again||isBusy()){again=false;clearTimeout(flushT);flushT=setTimeout(flush,300)}
  setSync()}
function setSync(){const el=$('#sync');if(!el)return;let t='',w=false;
  if(mode==='loading')t='Loading…';else if(mode==='cloud')t=saveErr||(isBusy()?'Saving…':'Saved to your account');else if(mode==='offline'){t='Offline · saved here';w=true}else{t='Saved in this browser';w=true}
  if(saveErr)w=true;el.className='sync'+(w?' warn':'');el.lastElementChild.textContent=t;el.title=t;el.setAttribute('aria-label',t)}
function assemble(docs){const got={};for(const d of docs)if(d.exists){const o=clone(d.data()||{});delete o._k;got[d.id]=o}
  const base={};for(const k of ['meta','hist','plan','math'])if(got[k])Object.assign(base,got[k]);
  const r=fix(base);r.sets={};r.notes={};r.maps={};
  const g={};for(const[id,o]of Object.entries(got)){let m;
    if((m=/^s_([0-9a-z]+)_(\d+)$/.exec(id)))(g[m[1]]=g[m[1]]||[]).push(o);
    else if((m=/^n_([0-9a-z]+)$/.exec(id)))r.notes[m[1]]=Object.assign({id:m[1],title:'',subject:'',topic:'',html:'',tx:'',updated:0},o,{id:m[1]});
    else if((m=/^m_([0-9a-z]+)$/.exec(id))){const mm=Object.assign({id:m[1],name:'Mind map',subject:'',nodes:[],links:[]},o,{id:m[1]});if(Array.isArray(mm.nodes)&&mm.nodes.length)r.maps[m[1]]=mm}}
  for(const[id,ps]of Object.entries(g)){ps.sort((a,b)=>a.part-b.part);const h=ps[0];r.sets[id]={id,name:h.name||'Untitled set',folder:h.folder||'',topic:h.topic||'',created:h.created||Date.now(),updated:h.updated||Date.now(),cards:ps.flatMap(p=>Array.isArray(p.cards)?p.cards:[])};parts[id]=Math.max(ps.length,h.parts||0)}
  if(got.meta&&(got.meta.folders||got.meta.exams))r._mig=true;
  return r}
async function loadAll(){const by=new Map();let last=null;
  for(let i=0;i<40;i++){let q=col.orderBy('_k');if(last)q=q.where('_k','>',last);const snap=await withTimeout(q.limit(1000).get(),15000);for(const d of snap.docs)by.set(d.id,d);if(snap.size<1000)break;last=snap.docs[snap.docs.length-1].id}
  const legacy=await withTimeout(col.limit(1000).get(),15000);let old=false;for(const d of legacy.docs)if(!by.has(d.id)){by.set(d.id,d);old=true}
  const docs=[...by.values()];return{docs,empty:!docs.length,old}}
function markAll(){['meta','hist','plan','math'].forEach(k=>dirty.kv.add(k));Object.keys(S.sets).forEach(k=>dirty.sets.add(k));Object.keys(S.notes).forEach(k=>dirty.notes.add(k));Object.keys(S.maps).forEach(k=>dirty.maps.add(k))}
async function boot(){
  setSync();
  for(let i=0;i<(OFFCLAUDE?0:30)&&!(window.claude&&window.claude.use);i++)await wait(100);
  let db=null,user=null,id=null;
  if(window.claude&&window.claude.use){try{[db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);if(user)id=await user.id()}catch(e){}}
  const local=await loadLocal();
  if(db&&id){
    try{col=db.collection('data/users/'+id);
      const snap=await loadAll();
      mode='cloud';let off=false;try{off=localStorage.getItem(LKEY+'.off')==='1'}catch(e){}
      if(local&&(off||(snap.empty&&(Object.keys(local.sets).length||Object.keys(local.notes).length)))){
        const cl=assemble(snap.docs);S=local;
        for(const k of Object.keys(cl.sets))if(!S.sets[k])dirty.del.add('s:'+k);for(const k of Object.keys(cl.notes))if(!S.notes[k])dirty.del.add('n:'+k);for(const k of Object.keys(cl.maps))if(!S.maps[k])dirty.del.add('m:'+k);
        markAll();flush();try{localStorage.removeItem(LKEY+'.off')}catch(e){}
        setTimeout(()=>toast(off?'Synced the changes you made while offline.':'Moved your study data from this browser into your account.'),900)}
      else{S=assemble(snap.docs);VER++;if(S._mig||snap.old){const mig=S._mig;delete S._mig;markAll();flush();if(!mig){saveLocal();return finishBoot()}setTimeout(()=>toast('YukiStudy upgraded. Your sets and progress came along.'),900)}saveLocal()}
    }catch(e){S=local||blank();mode='offline'}
  }else{S=local||blank();mode='local'}
  if(S._mig){delete S._mig;saveLocal()}
  finishBoot()}
function finishBoot(){VER++;tmRestore();applyFreezes();{const k=STK(),n=streakNow();if(n>(k.best||0)){k.best=n;changed('meta')}}render();setSync();petalsApply();
  const b=$('#boot');if(b){b.classList.add('gone');setTimeout(()=>b.remove(),600)}}
let hiddenAt=0;
document.addEventListener('visibilitychange',async()=>{
  if(document.hidden){hiddenAt=Date.now();return}
  if(mode!=='cloud'||!col||ST||M||isBusy()||TM.state!=='idle'||Date.now()-hiddenAt<30000)return;
  const r=route();if(r.v==='note'||r.v==='map')return;
  try{const snap=await loadAll();if(ST||M||isBusy())return;S=assemble(snap.docs);VER++;delete S._mig;saveLocal();render()}catch(e){}});

// =================== performance & weakness engine ===================
function perfOf(cards){let n=0,ok=0,rn=0,rok=0,on=0,ook=0,due=0;const t=today();
  for(const c of cards){if(!live(c))continue;const h=c.h||'';for(let i=0;i<h.length;i++){const v=h[i]==='1';n++;if(v)ok++;if(i>=h.length-3){rn++;if(v)rok++}else{on++;if(v)ook++}}if(isDue(c,t))due++}
  return{n,acc:n?ok/n:null,racc:rn?rok/rn:null,oacc:on>=3?ook/on:null,due,cards:cards.filter(live).length}}
const setIdx=()=>cached('sidx',()=>{const t=new Map(),s=new Map();for(const x of Object.values(S.sets)){if(x.topic){(t.get(x.topic)||t.set(x.topic,[]).get(x.topic)).push(x)}if(x.folder){(s.get(x.folder)||s.set(x.folder,[]).get(x.folder)).push(x)}}return{t,s}});
const setsOfTopic=tid=>setIdx().t.get(tid)||[];
const setsOfSubject=sid=>setIdx().s.get(sid)||[];
const cardsOfTopic=tid=>setsOfTopic(tid).flatMap(s=>s.cards);
const cardsOfSubject=sid=>setsOfSubject(sid).flatMap(s=>s.cards);
function strength(p,rec){let a=p.n>=4?p.racc:null;
  if(a==null&&rec&&rec.length){const r=rec.slice(-3);a=r.reduce((x,y)=>x+y.v,0)/(r.length*3)}
  if(a==null)return{lab:'No data yet',cls:'',a:null,tr:0};
  const tr=p.oacc!=null&&p.racc!=null?p.racc-p.oacc:0;
  return{lab:a>=.85?'Strong':a>=.6?'Getting there':'Needs work',cls:a>=.85?'ok':a>=.6?'mid':'bad',a,tr}}
const trendTxt=tr=>tr>.15?' ↑':tr<-.15?' ↓':'';
const strBadge=st=>`<span class="badge ${st.cls}" title="${st.a==null?'Answer some questions on this to see how strong it is':`About ${pct(st.a)} right recently${st.tr>.15?', improving':st.tr<-.15?', slipping':''}`}">${st.lab}${trendTxt(st.tr)}</span>`;
function recommend(limit=5,sid){const out=[];
  for(const[id,{s,ch,t}]of topicMap()){if(sid&&s.id!==sid)continue;if(t.done&&t.diff!=='hard')continue;
    const p=perfOf(cardsOfTopic(id)),st=strength(p,t.rec);let sc=st.a==null?.3:(1-st.a);const why=[];
    if(st.a!=null)why.push(`${pct(st.a)} right recently`);else why.push(p.cards?'not practised yet':'no cards or recall yet');
    if(t.diff==='hard'){sc+=.25;why.push('marked difficult')}else if(t.diff==='medium')sc+=.08;
    if(p.due){sc+=Math.min(.3,p.due*.03);why.push(`${plural(p.due,'card')} due`)}
    if(st.tr<-.15){sc+=.15;why.push('slipping')}
    out.push({s,ch,t,p,st,sc,why})}
  return out.sort((a,b)=>b.sc-a.sc).slice(0,limit)}
function subjectPerf(sid){const s=subj(sid);const p=perfOf(cardsOfSubject(sid));let tn=0,td=0;if(s)for(const ch of s.chapters)for(const t of ch.topics){tn++;if(t.done)td++}
  const res=S.results.filter(r=>r.subject===sid);const tacc=res.length?res.reduce((a,r)=>a+r.score/Math.max(1,r.total),0)/res.length:null;
  const secs=S.sessions.filter(x=>x.subject===sid).reduce((a,x)=>a+(x.secs||0),0);
  const known=p.cards?cardsOfSubject(sid).filter(c=>live(c)&&c.box>=3).length/p.cards:null;
  return{p,st:strength(p),tn,td,tacc,secs,known,tests:res.length}}

// =================== paste sorter ===================
function splitPair(s){s=s.trim();for(const sep of ['\t',' — ',' – ',' - ',' = ',': ',' : ']){const i=s.indexOf(sep);if(i>0){const a=s.slice(0,i).trim(),b=s.slice(i+sep.length).trim();if(a&&b)return[a,b]}}return null}
function parseCards(raw){
  const lines=String(raw||'').replace(/\r/g,'').split('\n').map(l=>l.replace(/\*\*|__|`/g,'').replace(/^\s*>\s?/,'').replace(/\s+$/,''));
  const qRe=/^\s*(?:#{1,6}\s*)?(?:(?:q(?:uestion)?|card)\s*)?(\d{1,4})\s*[.):\]]\s*(.*)$/i;
  const optRe=/^\s*[-•*]?\s*\(?([a-hA-H])\s*[.)\]]\s+(.+)$/;
  const ansRe=/^\s*[-•*]?\s*(?:correct\s+answer|answer|ans|correct)\s*[:\-–=]\s*(.*)$/i;
  const xRe=/^\s*[-•*]?\s*(?:explanation|why|reason|note|hint)\s*[:\-–]/i;
  const out=[],warn=[];
  const nQ=lines.filter(l=>qRe.test(l)).length;
  if(nQ>=2||(nQ>=1&&lines.some(l=>ansRe.test(l)))){
    let cur=null;
    const fin=()=>{if(!cur)return;const q=cur.q.join(' ').trim(),at=cur.a.join(' ').trim();
      if(!q){warn.push(`#${cur.n}: empty question, skipped.`);cur=null;return}
      if(cur.o.length>=2){let ai=-1;
        const m=at.match(/^(?:option\s+|choice\s+)?\(?([a-h])\)?(?:\s*[.):\]]|\s*$)/i);
        if(m)ai=m[1].toUpperCase().charCodeAt(0)-65;
        if(ai<0||ai>=cur.o.length){const t=norm(at.replace(/^\(?[a-h]\s*[.)\]]\s*/i,''));ai=t?cur.o.findIndex(o=>norm(o)===t):-1}
        if(ai<0)warn.push(`#${cur.n}: couldn't tell which option is right, skipped.`);else out.push({q,ch:cur.o,ai})}
      else if(at)out.push({q,a:at});
      else{const sp=splitPair(q);if(sp)out.push({q:sp[0],a:sp[1]});else warn.push(`#${cur.n}: no answer found, skipped.`)}
      cur=null};
    for(const l of lines){if(!l.trim())continue;let m;
      if((m=l.match(qRe))){fin();cur={n:m[1],q:[m[2]],o:[],a:[],st:'q'};continue}
      if(!cur)continue;
      if(xRe.test(l)){cur.st='x';continue}
      if((m=l.match(ansRe))){cur.a.push(m[1]);cur.st='a';continue}
      if(cur.st!=='a'&&cur.st!=='x'&&(m=l.match(optRe))){cur.o.push(m[2].trim());cur.st='o';continue}
      if(cur.st==='q')cur.q.push(l.trim());else if(cur.st==='a')cur.a.push(l.trim());else if(cur.st==='o')cur.o[cur.o.length-1]+=' '+l.trim()}
    fin()}
  else{
    const qa=/^\s*(?:q|question|front|term)\s*[:\-–]\s*(.*)$/i,aa=/^\s*(?:a|answer|back|definition)\s*[:\-–]\s*(.*)$/i;
    if(lines.some(l=>qa.test(l))&&lines.some(l=>aa.test(l))){let q=null,m;
      for(const l of lines){if((m=l.match(qa))){if(q)warn.push(`No answer for "${q.slice(0,50)}", skipped.`);q=m[1].trim()}else if((m=l.match(aa))){if(q){out.push({q,a:m[1].trim()});q=null}}else if(l.trim()&&q)q+=' '+l.trim()}
      if(q)warn.push(`No answer for "${q.slice(0,50)}", skipped.`)}
    else for(const l of lines){if(!l.trim())continue;const sp=splitPair(l.replace(/^\s*[-•*]\s*/,''));if(sp)out.push({q:sp[0],a:sp[1]});else warn.push(`No answer on the line "${l.trim().slice(0,50)}", skipped.`)}}
  return{cards:out,warn}}
const AI_PROMPT=`Make 20 questions about [TOPIC]. Use EXACTLY this format and nothing else (no intro, no bold, no notes at the end):

1. Question text
A) option
B) option
C) option
D) option
Answer: B

For a question without options (flashcard style), use:
2. Question or term
Answer: the answer

Number every question. Put "Answer:" on its own line under each one.`;

// =================== rich text ===================
const OKT=new Set(['B','STRONG','I','EM','U','MARK','H2','H3','P','DIV','BR','UL','OL','LI','SPAN','FONT','BLOCKQUOTE']);
function sanitize(html){const t=document.createElement('template');t.innerHTML=String(html||'');
  const walk=n=>{for(const c of [...n.childNodes]){if(c.nodeType===3)continue;if(c.nodeType!==1){c.remove();continue}
    if(!OKT.has(c.tagName)){if(['SCRIPT','STYLE','IFRAME','OBJECT','EMBED','IMG','SVG','LINK','META','VIDEO','AUDIO','CANVAS','INPUT','BUTTON','TEXTAREA','SELECT','FORM'].includes(c.tagName)){c.remove();continue}walk(c);c.replaceWith(...c.childNodes);continue}
    const bg=c.style?c.style.backgroundColor:'';for(const a of [...c.attributes])c.removeAttribute(a.name);if(bg&&/^(rgba?\([\d\s.,%]+\)|#[0-9a-f]{3,8})$/i.test(bg))c.style.backgroundColor=bg;walk(c)}};
  walk(t.content);const d=document.createElement('div');d.append(t.content);return d.innerHTML}
const plainOf=html=>{const d=document.createElement('div');d.innerHTML=sanitize(html);return(d.innerText||d.textContent||'').trim()};

// =================== modal ===================
let M=null;
function openModal(html,mount){closeModal();const el=document.createElement('div');el.className='modal';el.innerHTML=`<div class="mbox" role="dialog" aria-modal="true">${html}</div>`;el.addEventListener('mousedown',e=>{if(e.target===el)closeModal()});document.body.append(el);M={el,data:{}};if(mount)mount(el.firstElementChild,M.data);const f=$('[autofocus]',el)||$('input,textarea,select,button',el);if(f)f.focus()}
function closeModal(){if(M){M.el.remove();M=null}}
function confirmBox(title,body,ok,fn){openModal(`<h2>${esc(title)}</h2><p class="mute" style="margin:10px 0 18px">${esc(body)}</p><div class="row"><span class="sp"></span><button class="btn" data-act="closeModal">Cancel</button><button class="btn pri" data-act="mOk">${esc(ok)}</button></div>`,(b,d)=>{d.ok=fn})}
async function copy(text){try{await navigator.clipboard.writeText(text);toast('Copied')}catch(e){if(M){const box=$('.mbox',M.el);let t=$('#cpfb',box);if(!t){t=document.createElement('textarea');t.id='cpfb';t.className='in';t.rows=8;t.readOnly=true;t.style.marginTop='12px';box.append(t)}t.value=text;t.focus();t.select();toast('Copy blocked: select the text below and copy it');return}
  openModal(`<h2>Copy this</h2><p class="mute small" style="margin:6px 0 10px">Your browser blocked the copy button. Select all and copy it yourself.</p><textarea class="in" rows="12" readonly>${esc(text)}</textarea><div class="row" style="margin-top:12px"><span class="sp"></span><button class="btn pri" data-act="closeModal">Done</button></div>`,b=>{const t=$('textarea',b);setTimeout(()=>{t.focus();t.select()},30)})}}
const emptyBox=(ic,title,body,btns='')=>`<div class="empty"><div class="ico">${icon(ic)}</div><h2>${title}</h2><p class="mute" style="max-width:520px;margin:0 auto">${body}</p>${btns?`<div class="row" style="justify-content:center;margin-top:16px">${btns}</div>`:''}</div>`;
function ring(p,txt,size=108){const r=size/2-8,C=2*Math.PI*r;const o=C*(1-Math.max(0,Math.min(1,p)));return`<svg class="ring" viewBox="0 0 ${size} ${size}" style="width:${size}px;height:${size}px"><circle class="bgc" cx="${size/2}" cy="${size/2}" r="${r}"/><circle class="fg" style="--C:${C.toFixed(1)}" cx="${size/2}" cy="${size/2}" r="${r}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${o.toFixed(1)}" transform="rotate(-90 ${size/2} ${size/2})"/><text x="${size/2}" y="${size/2+8}">${esc(txt)}</text></svg>`}

// =================== routing + shell ===================
const VIEWS=['today','session','planner','subjects','sets','notes','maps','tests','math','mistakes','stats'];
function route(){const h=location.hash.slice(1);let m;
  if((m=/^(set|subject|note|map)-([0-9a-z]+)$/.exec(h)))return{v:m[1],id:m[2]};
  if(h==='timer')return{v:'session'};if(h==='goals'){ui.ptab='cantdo';return{v:'planner'}}
  return{v:VIEWS.includes(h)?h:'today'}}
function navHtml(v){const all=allItems();const mist=all.filter(it=>it.c.mist).length,due=all.filter(it=>isDue(it.c)).length;const over=S.tasks.filter(t=>!t.done&&t.due&&t.due<=today()).length;
  const par={set:'sets',subject:'subjects',note:'notes',map:'maps'}[v]||v;
  const G=[['Study',[['today','Today',due],['session','Session',0],['planner','Planner',over]]],['Library',[['subjects','Subjects',0],['sets','Cards',0],['notes','Notes',0],['maps','Mind maps',0]]],['Practice',[['tests','Tests',0],['math','Math',0],['mistakes','Mistakes',mist]]],['Progress',[['stats','Stats',0]]]];
  return G.map(([g,L])=>`<div class="ng">${g}</div>`+L.map(([k,t,n])=>`<a href="#${k}"${par===k?' aria-current="page"':''}>${icon(k)}${t}${n?`<span class="n">${n>99?'99+':n}</span>`:''}</a>`).join('')).join('')}
let mounted=null;
function render(){
  if(GV){if(GV.ro)GV.ro.disconnect();if(GV.raf)cancelAnimationFrame(GV.raf);GV=null}
  const r=route();if(r.v!=='sets')ui.selSets=null;$('#nav').innerHTML=navHtml(r.v);
  let h='';
  if(mode==='local'&&!ui.hideBanner)h+=OFFCLAUDE?`<div class="banner"><span class="sp">YukiStudy saves on this device only. Download a backup every week or so, so you can't lose your cards and can move them to another device.</span><button class="btn sm" data-act="backup">Back up</button><button class="btn sm ghost" data-act="hideBanner">Got it</button></div>`:`<div class="banner"><span class="sp">Saving in this browser only. Open YukiStudy while signed in to Claude to keep everything on all your devices.</span><button class="btn sm ghost" data-act="hideBanner">Got it</button></div>`;
  const miss=(w)=>emptyBox('notes','That page is gone.',`It may have been deleted.`,`<a class="btn" href="#${w}">Go back</a>`);
  if(r.v==='set')h+=S.sets[r.id]?vSet(S.sets[r.id]):miss('sets');
  else if(r.v==='subject')h+=subj(r.id)?vSubject(subj(r.id)):miss('subjects');
  else if(r.v==='note')h+=S.notes[r.id]?vNote(S.notes[r.id]):miss('notes');
  else if(r.v==='map')h+=S.maps[r.id]?vMap(S.maps[r.id]):miss('maps');
  else h+=({today:vToday,session:vSession,planner:vPlanner,subjects:vSubjects,sets:vSets,notes:vNotes,maps:vMaps,tests:vTests,math:vMath,mistakes:vMistakes,stats:vStats})[r.v]();
  const key=r.v+(r.id||'');const anim=key!==ui.lastKey;ui.lastKey=key;
  $('#main').innerHTML=`<div class="view${anim?' anim':''}">${h}</div>`;
  const ttl={set:()=>S.sets[r.id]&&S.sets[r.id].name,subject:()=>subjName(r.id),note:()=>S.notes[r.id]&&(S.notes[r.id].title||'Untitled note'),map:()=>S.maps[r.id]&&S.maps[r.id].name}[r.v];
  document.title=(ttl&&ttl()?ttl()+' · ':'')+'YukiStudy';
  setStreakPill();
  mounted=null;
  if(r.v==='note'&&S.notes[r.id])mountNote(S.notes[r.id]);
  if(r.v==='map'&&S.maps[r.id])mountMap(S.maps[r.id]);
  if(r.v==='math'&&(ui.mtab||'graph')==='graph')mountGraph();
  tick()}
function renderKeep(){const a=document.activeElement;const key=a&&a.dataset&&a.dataset.in;const s=a&&a.selectionStart;render();if(key){const n=$(`[data-in="${key}"]`);if(n){n.focus();try{n.setSelectionRange(s,s)}catch(e){}}}}

// =================== views: today ===================
function ent(t,sub,title,body,actions,cls=''){return`<div class="entry"><div class="t ${cls}">${t}${sub?`<small>${sub}</small>`:''}</div><div><h3>${title}</h3>${body?`<div class="mute">${body}</div>`:''}${actions?`<div class="row">${actions}</div>`:''}</div></div>`}
function weekSecs(end=today()){let s=0;for(let i=0;i<7;i++){const L=S.log[addDays(end,-i)];if(L)s+=L.s||0}return s}
function tqBox(){return`<div class="tq"><h3>Leave tomorrow ready</h3><p class="mute small" style="margin:4px 0 10px">One question you can't answer yet, or the first line of the next problem. It'll be waiting at the top of your diary.</p><div class="row"><input class="in" style="flex:1" data-in="tq" placeholder="If a fever helps me, why does everyone bring it down?" value="${esc(ui.tq)}" maxlength="300"><button class="btn pri" data-act="saveTq">Save</button></div></div>`}
function recList(recs){return recs.length?recs.map(x=>`<div class="rec"><div><b>${dot(x.s.id)}${esc(x.t.name)}</b><div class="tiny mute">${esc(x.s.name)} · ${esc(x.why.join(' · '))}</div></div><div class="row" style="gap:6px">${x.p.cards?`<button class="btn sm" data-act="study" data-mode="learn" data-scope="topic" data-id="${x.t.id}">Learn</button>`:''}<button class="btn sm ghost" data-act="topicRecall" data-id="${x.t.id}">Recall</button></div></div>`).join(''):`<p class="mute small">Add topics to your subjects and link sets to them. YukiStudy then tracks which ones are weak from your real answers.</p>`}
function vToday(){
  const t=today(),sets=Object.values(S.sets),all=allItems();
  const due=all.filter(it=>isDue(it.c)),nw=all.filter(it=>isNew(it.c)),mist=all.filter(it=>it.c.mist);
  const now=hhmm(),E=[];
  if(!sets.length)E.push(ent(now,'now','Your diary is empty.','Make a set: paste questions from an AI and YukiStudy sorts them into cards, or type your own. Add subjects first if you want everything organised.',`<button class="btn pri" data-act="pasteNew">Paste questions</button><button class="btn" data-act="newSet">Type a new set</button><a class="btn ghost" href="#subjects">Set up subjects</a>`));
  else if(due.length||nw.length)E.push(ent(now,'now',due.length?`${plural(due.length,'card')} due for review`:`${plural(nw.length,'new card')} to learn`,due.length?`Spaced repetition picked the ones you're about to forget.${nw.length?` Plus ${plural(nw.length,'card')} you haven't studied yet.`:''}`:'Nothing to review yet, so start on the new ones.',`<button class="btn pri" data-act="reviewDue">Review now</button>${mist.length?`<button class="btn" data-act="study" data-mode="learn" data-scope="mist">Learn my ${plural(mist.length,'mistake')}</button>`:''}`));
  else{const nd=all.map(it=>it.c.due).filter(Boolean).sort()[0];E.push(ent(now,'now','All caught up.',`Every card is scheduled for later${nd?` (next on ${fmtDate(nd)})`:''}. A practice test or a blurt keeps it fresh.`,'<a class="btn" href="#tests">Practice tests</a>','b'))}
  if(S.tq&&S.tq.text){const d=new Date(S.tq.at||Date.now());E.push(ent(hhmm(d),dstr(d)===t?'today':fmtDate(dstr(d)),'You left yourself a question',`<q>${esc(S.tq.text)}</q>`,`<button class="btn sm" data-act="tqDone">I answered it</button>`))}
  const g=S.cantdo.find(x=>x.id===S.goal&&!x.done);
  if(g)E.push(ent(now,'goal','Working on it',`I can't <b>${esc(g.text)}</b> yet.`,`<button class="btn sm" data-act="goalDone" data-id="${g.id}">I can do it now</button><a class="btn sm ghost" href="#session">Start a session</a>`,'b'));
  const up=S.tasks.filter(k=>!k.done&&k.due&&dayDiff(t,k.due)<=7).sort((a,b)=>a.due<b.due?-1:a.due>b.due?1:(PRI[a.pri]-PRI[b.pri])).slice(0,5);
  for(const k of up){const n=dayDiff(t,k.due);const its=(k.sets||[]).filter(id=>S.sets[id]).flatMap(id=>items(S.sets[id]));
    E.push(ent(n<0?`${-n}d`:n===0?'today':`${n}d`,n<0?'late':fmtDate(k.due),`${esc(k.title)} <span class="badge">${esc(TYPES[k.type]||'Task')}</span>`,`${k.subject?`${dot(k.subject)} ${esc(subjName(k.subject))} · `:''}${dueLabel(k.due)}${its.length?` · ${plural(its.length,'card')} to go over`:''}`,`<button class="btn sm" data-act="taskToggle" data-id="${k.id}">Mark done</button>${its.length?`<button class="btn sm pri" data-act="study" data-mode="learn" data-scope="task" data-id="${k.id}">Learn round</button>`:''}`,n<0?'r':''))}
  const L=S.log[t]||{s:0,c:0,r:0};const goal=S.settings.dailyGoal;const mins=Math.round((L.s||0)/60);
  const d=new Date();
  return`<div class="dash"><div><section class="diary"><div class="dhead"><div><p class="mute" style="font-weight:600">${d.toLocaleDateString(undefined,{weekday:'long'})}</p><h1>${d.toLocaleDateString(undefined,{month:'long',day:'numeric'})}</h1></div><span class="sp"></span><a class="btn pri" href="#session">Start a study session</a></div>${E.join('')}</section>
  <div class="stats" style="margin-top:16px"><div class="stat"><b>${mins}</b><span>minutes focused today</span></div><div class="stat"><b>${L.c||0}</b><span>answers today${L.c&&L.r!=null?` · ${pct(L.r/L.c)} right`:''}</span></div><div class="stat"><b>${Math.round(weekSecs()/60)}</b><span>minutes this week</span></div><div class="stat"><b>${STK().best||streak()}</b><span>best streak (days)</span></div></div>
  <div style="margin-top:16px">${tqBox()}</div></div>
  <div class="stack">${streakCard()}<div class="card"><div class="ringw">${ring(goal?mins/goal:0,goal?Math.min(999,Math.round(mins/goal*100))+'%':'–')}<div><h3 style="margin:0">Daily goal</h3><p class="mute small" style="margin-top:4px">${mins} of ${goal} focused minutes today.${mins>=goal&&goal?' Done for today. Anything more is a bonus.':''}</p><a class="btn sm ghost" style="margin-top:8px;padding-left:0" href="#planner">Change goal</a></div></div></div>
  <div class="card"><h3>Review next</h3><p class="tiny mute" style="margin:-4px 0 6px">Picked from your real answers: weakest and most overdue first.</p>${recList(recommend(4))}</div>
  <div class="card"><h3>How a good session goes</h3><ol class="small mute" style="margin:0;padding-left:18px"><li>Phone in another room. One task.</li><li>Bet on the answer before you look. Confident misses stick best.</li><li>Check every answer right away. Write what fooled you.</li><li>Breaks without screens.</li><li>End by leaving tomorrow's question.</li></ol></div></div></div>`}

// =================== views: subjects ===================
function vSubjects(){
  const tiles=S.subjects.map(s=>{const P=subjectPerf(s.id);const prog=P.tn?P.td/P.tn:0;
    return`<a class="tile" href="#subject-${s.id}"><span class="tname">${dot(s.id)}${esc(s.name)}</span><span class="small mute">${P.tn?`${P.td}/${P.tn} topics done`:'No topics yet'} · ${plural(P.p.cards,'card')}${P.secs?` · ${fmtDur(P.secs)} studied`:''}</span><span class="row" style="gap:6px">${strBadge(P.st)}${P.tacc!=null?`<span class="badge">tests ${pct(P.tacc)}</span>`:''}</span><span class="bar" title="${Math.round(prog*100)}% of topics done"><i style="width:${prog*100}%;background:${subjColor(s.id)};box-shadow:0 0 8px ${subjColor(s.id)}"></i></span></a>`}).join('');
  const loose=Object.values(S.sets).filter(s=>!s.folder).length;
  return`<div class="ph"><div><h1>Subjects</h1><p class="mute">Each subject holds chapters, and chapters hold topics. Link sets and notes to topics and YukiStudy tracks each one's strength from your real answers.</p></div><span class="sp"></span><button class="btn pri" data-act="newSubject">New subject</button></div>
  ${tiles?`<div class="grid">${tiles}</div>`:emptyBox('subjects','No subjects yet','Start with the classes you take, like Biology or History. Give each a color so you can spot it everywhere.','<button class="btn pri" data-act="newSubject">New subject</button>')}
  ${loose&&S.subjects.length?`<p class="small mute" style="margin-top:16px">${plural(loose,'set')} ${loose===1?'has':'have'} no subject yet. Open a set in <a href="#sets">Cards</a> to give it one.</p>`:''}`}
function subjModal(s){const cur=s?s.color:PAL[S.subjects.length%PAL.length];
  openModal(`<h2>${s?'Edit subject':'New subject'}</h2><div class="stack" style="margin-top:14px"><div><label class="f" for="sn">Name</label><input class="in" id="sn" value="${esc(s?s.name:'')}" placeholder="e.g. Biology" maxlength="60" autofocus><div class="err" id="snErr"></div></div>
  <div><label class="f">Color</label><div class="swatches">${PAL.map(c=>`<button class="sw" data-act="pickColor" data-c="${c}" style="background:${c};color:${c}" aria-label="Color ${c}" aria-pressed="${c===cur}"></button>`).join('')}<input type="color" id="sc" value="${cur}" aria-label="Custom color"></div></div></div>
  <div class="row" style="margin-top:18px"><span class="sp"></span><button class="btn" data-act="closeModal">Cancel</button><button class="btn pri" data-act="saveSubject">${s?'Save':'Create'}</button></div>`,(b,d)=>{d.id=s?s.id:null;$('#sc',b).addEventListener('input',()=>$$('.sw',b).forEach(x=>x.setAttribute('aria-pressed','false')))})}
function vSubject(s){
  const P=subjectPerf(s.id);const recs=recommend(3,s.id);
  const chaps=s.chapters.map(ch=>`<div class="card chap" data-ch="${ch.id}"><div class="chaph"><input class="in" data-in="chName" value="${esc(ch.name)}" aria-label="Chapter name" maxlength="80"><span class="sp"></span><span class="tiny mute" style="white-space:nowrap">${ch.topics.filter(t=>t.done).length}/${ch.topics.length} done</span><button class="iconb" data-act="delChapter" aria-label="Delete chapter" title="Delete chapter">${icon('x')}</button></div>
    ${ch.topics.map(t=>{const p=perfOf(cardsOfTopic(t.id)),st=strength(p,t.rec);const last=t.rec&&t.rec.length?t.rec[t.rec.length-1]:null;
      return`<div class="trow${t.done?' done':''}" data-tid="${t.id}"><input type="checkbox" class="cbx" data-in="tDone"${t.done?' checked':''} aria-label="Topic done"><div><input class="in" data-in="tName" value="${esc(t.name)}" maxlength="100" aria-label="Topic name"><div class="tiny dim" style="padding-left:8px">${plural(p.cards,'card')}${p.n?` · ${pct(p.acc)} right overall`:''}${last?` · last recall ${['none','some','most','all'][last.v]} (${fmtDate(last.d)})`:''}${t.done?` · done ${fmtDate(t.done)}`:''}</div></div>
      <div class="diff" role="group" aria-label="Difficulty">${['easy','medium','hard'].map(v=>`<button data-act="tDiff" data-v="${v}" aria-pressed="${t.diff===v}" title="${v}">${v[0].toUpperCase()}</button>`).join('')}</div><span class="tstr">${strBadge(st)}</span>
      <div class="tacts">${p.cards?`<button class="btn sm" data-act="study" data-mode="learn" data-scope="topic" data-id="${t.id}">Learn</button>`:''}<button class="btn sm ghost" data-act="linkSets" data-id="${t.id}" title="Choose which sets belong to this topic">${p.cards?'Sets':'Link sets'}</button><button class="btn sm ghost" data-act="topicRecall" data-id="${t.id}">Recall</button><button class="iconb" data-act="delTopic" aria-label="Delete topic" title="Delete topic">${icon('x')}</button></div></div>`}).join('')}
    <div class="row" style="margin-top:10px"><input class="in" style="flex:1" data-in="newTopic" data-ch="${ch.id}" placeholder="Add a topic, e.g. Cell respiration" value="${esc(ui.nt[ch.id]||'')}" maxlength="100"><button class="btn" data-act="addTopic">Add topic</button></div></div>`).join('');
  const sets=setsOfSubject(s.id),notes=Object.values(S.notes).filter(n=>n.subject===s.id),maps=Object.values(S.maps).filter(m=>m.subject===s.id);
  return`<a class="bk" href="#subjects">${icon('back')}Subjects</a><div class="row" style="align-items:center"><span class="dot" style="width:16px;height:16px;background:${subjColor(s.id)};color:${subjColor(s.id)}"></span><h1 style="flex:1">${esc(s.name)}</h1><button class="btn sm" data-act="editSubject" data-id="${s.id}">Edit</button><button class="btn sm ghost danger" data-act="delSubject" data-id="${s.id}">Delete</button></div>
  <div class="stats" style="margin-top:18px"><div class="stat"><b>${P.tn?Math.round(P.td/P.tn*100):0}%</b><span>topics done (${P.td}/${P.tn})</span></div><div class="stat"><b>${P.st.a==null?'–':pct(P.st.a)}</b><span>right recently${trendTxt(P.st.tr)}</span></div><div class="stat"><b>${P.tacc==null?'–':pct(P.tacc)}</b><span>test average (${P.tests})</span></div><div class="stat"><b>${fmtDur(P.secs)}</b><span>time in sessions</span></div></div>
  <div class="two" style="margin-top:16px"><div class="card"><h3>Review next in ${esc(s.name)}</h3>${recList(recs)}</div><div class="card"><h3>Study the whole subject</h3><p class="mute small" style="margin-bottom:12px">${plural(P.p.cards,'card')} across ${plural(sets.length,'set')}${P.p.due?` · ${P.p.due} due`:''}.</p><div class="row">${P.p.cards?`<button class="btn pri" data-act="study" data-mode="learn" data-scope="subject" data-id="${s.id}">Learn round</button><button class="btn" data-act="study" data-mode="flash" data-scope="subject" data-id="${s.id}">Flashcards</button><button class="btn" data-act="study" data-mode="recall" data-scope="subject" data-id="${s.id}">Active recall</button>`:`<button class="btn" data-act="pasteNew" data-sub="${s.id}">Paste questions</button>`}</div></div></div>
  <div class="row" style="margin-top:26px"><h2>Chapters &amp; topics</h2><span class="sp"></span></div>
  ${chaps||`<p class="mute" style="margin-top:8px">No chapters yet. Add one below, then add topics inside it.</p>`}
  <div class="row" style="margin-top:14px"><input class="in" style="max-width:360px" data-in="newChapter" placeholder="New chapter, e.g. Unit 3: Cells" value="${esc(ui.nch||'')}" maxlength="80"><button class="btn" data-act="addChapter">Add chapter</button></div>
  <h2 style="margin-top:30px">In this subject</h2>
  <div class="three" style="margin-top:12px"><div class="card"><h3>Sets (${sets.length})</h3>${sets.length?sets.map(x=>`<div class="rec"><a href="#set-${x.id}" style="color:var(--ink);font-weight:600;text-decoration:none">${esc(x.name)}</a><span class="tiny mute">${x.topic?esc(topicName(x.topic)):'no topic'}</span></div>`).join(''):'<p class="mute small">None yet.</p>'}<button class="btn sm" style="margin-top:10px" data-act="newSet" data-sub="${s.id}">New set</button></div>
  <div class="card"><h3>Notes (${notes.length})</h3>${notes.length?notes.slice(0,8).map(n=>`<div class="rec"><a href="#note-${n.id}" style="color:var(--ink);font-weight:600;text-decoration:none">${esc(n.title||'Untitled note')}</a><span class="tiny mute">${n.topic?esc(topicName(n.topic)):''}</span></div>`).join(''):'<p class="mute small">None yet.</p>'}<button class="btn sm" style="margin-top:10px" data-act="newNote" data-sub="${s.id}">New note</button></div>
  <div class="card"><h3>Mind maps (${maps.length})</h3>${maps.length?maps.map(m=>`<div class="rec"><a href="#map-${m.id}" style="color:var(--ink);font-weight:600;text-decoration:none">${esc(m.name)}</a><span class="tiny mute">${plural(m.nodes.length,'idea')}</span></div>`).join(''):'<p class="mute small">None yet.</p>'}<button class="btn sm" style="margin-top:10px" data-act="newMap" data-sub="${s.id}">New mind map</button></div></div>`}

// =================== views: cards ===================
function setStats(s){const cs=s.cards.filter(live);const n=cs.length,t=today();let due=0,nw=0,m=0;for(const c of cs){if(isDue(c,t))due++;if(isNew(c))nw++;if(c.box>=3)m++}return{n,due,nw,mast:n?Math.round(m/n*100):0}}
function bkCounts(d){const sets=Object.values(d.sets||{});return{s:sets.length,c:sets.reduce((a,x)=>a+((x&&x.cards)||[]).length,0),n:Object.keys(d.notes||{}).length}}
function bkText(){return JSON.stringify({app:'yukistudy',v:1,at:Date.now(),data:S})}
function bkRestore(txt){let o=null;try{o=JSON.parse(String(txt).trim())}catch(e){}
  const d=o&&o.app==='yukistudy'&&o.data?o.data:(o&&o.sets&&o.log?o:null);
  if(!d||typeof d.sets!=='object'||Array.isArray(d.sets)){toast("That isn't a YukiStudy backup.",3500);return}
  const k=bkCounts(d),when=o.at?new Date(o.at).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}):'';
  confirmBox('Restore this backup?',`It has ${plural(k.s,'set')}, ${plural(k.c,'card')} and ${plural(k.n,'note')}${when?`, saved ${when}`:''}. Everything in YukiStudy here gets replaced by it. Back up what's here first if you might want it.`,'Replace with backup',()=>{
    const old=S,nd=fix(clone(d));
    for(const id in old.sets)if(!nd.sets[id])changed('del','s:'+id);for(const id in old.notes)if(!nd.notes[id])changed('del','n:'+id);for(const id in old.maps)if(!nd.maps[id])changed('del','m:'+id);
    S=nd;ST=null;markAll();changed('meta');saveLocal();location.hash='today';render();toast('Backup restored',3000)})}
function visibleSets(){const f=ui.sf,q=ui.search.toLowerCase().trim();let sets=Object.values(S.sets);if(f==='-')sets=sets.filter(s=>!s.folder);else if(f)sets=sets.filter(s=>s.folder===f);if(q)sets=sets.filter(s=>(s.name||'').toLowerCase().includes(q));return sets}
function removeSets(ids,msg){const gone=ids.map(id=>S.sets[id]).filter(Boolean);if(!gone.length)return;const kill=new Set(gone.map(s=>s.id));
  const refs=new Map();S.tasks.forEach(k=>{if(k.sets)refs.set(k,k.sets.slice())});S.tests.forEach(t=>refs.set(t,t.sets.slice()));
  for(const s of gone){delete S.sets[s.id];changed('del','s:'+s.id)}
  S.tasks.forEach(k=>{if(k.sets)k.sets=k.sets.filter(x=>!kill.has(x))});S.tests.forEach(t=>{t.sets=t.sets.filter(x=>!kill.has(x))});changed('plan');changed('meta');
  undoToast(msg,()=>{for(const s of gone){S.sets[s.id]=s;dirty.del.delete('s:'+s.id);changed('set',s.id)}for(const[o,v]of refs)o.sets=v;changed('plan');changed('meta')})}
function vSets(){
  const f=ui.sf,q=ui.search.toLowerCase().trim();
  let sets=Object.values(S.sets).sort((a,b)=>(b.updated||0)-(a.updated||0));
  if(f==='-')sets=sets.filter(s=>!s.folder);else if(f)sets=sets.filter(s=>s.folder===f);if(q)sets=sets.filter(s=>s.name.toLowerCase().includes(q));
  const chips=`<div class="chips" style="margin:0 0 14px"><button class="chip" aria-pressed="${!f}" data-act="sfilter" data-id="">All</button>${S.subjects.map(x=>`<button class="chip" aria-pressed="${f===x.id}" data-act="sfilter" data-id="${x.id}">${dot(x.id)}${esc(x.name)}</button>`).join('')}${S.subjects.length?`<button class="chip" aria-pressed="${f==='-'}" data-act="sfilter" data-id="-">No subject</button>`:''}${Object.keys(S.sets).length&&!ui.selSets?`<button class="btn sm ghost selbtn" data-act="selStart">${icon('trash')}Select to delete</button>`:''}</div>`;
  const sel=ui.selSets;const tiles=sets.map(s=>{const st=setStats(s);const on=sel&&sel.has(s.id);return`<div class="tilew${sel?' selmode':''}${on?' picked':''}">${sel?`<button class="tile" data-act="pickSet" data-id="${s.id}" aria-pressed="${on}"><span class="tick" aria-hidden="true">${on?icon('check'):''}</span>`:`<a class="tile" href="#set-${s.id}">`}<span class="tname">${s.folder?dot(s.folder):''}${esc(s.name||'Untitled set')}</span><span class="small mute">${plural(st.n,'card')}${st.due?` · <b style="color:var(--pink)">${st.due} due</b>`:''}${st.nw?` · ${st.nw} new`:''}</span><span class="tiny dim">${s.folder?esc(subjName(s.folder)):'No subject'}${s.topic?' · '+esc(topicName(s.topic)):''}</span><span class="bar" title="${st.mast}% known well"><i style="width:${st.mast}%"></i></span>${sel?'</button>':`</a><button class="tdel" data-act="delSet" data-id="${s.id}" aria-label="Delete ${esc(s.name||'set')}" title="Delete set">${icon('trash')}</button>`}</div>`}).join('');
  const total=Object.keys(S.sets).length;
  return`<div class="ph"><div><h1>Cards</h1><p class="mute">Your flashcard and question sets. No limits on sets or cards.</p></div><span class="sp"></span>${sel?'':`<button class="btn" data-act="importCode">Import code</button><button class="btn" data-act="pasteNew">Paste questions</button><button class="btn pri" data-act="newSet">New set</button>`}</div>${sel?`<div class="selbar" role="toolbar" aria-label="Selected sets"><b>${sel.size} selected</b><button class="btn sm ghost" data-act="selAll">${sets.length&&sets.every(x=>sel.has(x.id))?'Select none':'Select all'+(sets.length<total?' shown':'')}</button><span class="sp"></span><button class="btn sm" data-act="selCancel">Cancel</button><button class="btn sm danger pri" data-act="delSel"${sel.size?'':' disabled'}>${icon('trash')}Delete ${sel.size||''}</button></div>`:''}${chips}
  ${total>6?`<input class="in" style="max-width:360px;margin-bottom:14px" data-in="search" placeholder="Search sets" value="${esc(ui.search)}">`:''}
  ${tiles?`<div class="grid">${tiles}</div>`:total?emptyBox('sets','Nothing here','No set matches this filter or search.'):emptyBox('sets','No sets yet','Paste questions from any AI, or type your own cards. "Copy AI prompt" gives you the exact wording to ask for.','<button class="btn pri" data-act="pasteNew">Paste questions</button><button class="btn" data-act="newSet">Type a new set</button><button class="btn ghost" data-act="aiPrompt">Copy AI prompt</button>')}
  <p class="small dim" style="margin-top:20px">The bar on each set shows how much of it you know well.</p>`}
function cardRow(c,i){
  const back=c.ch?`<div class="cf"><label class="f">Options (pick the right one)</label>${c.ch.map((o,j)=>`<label class="chrow"><input type="radio" name="r_${c.id}" data-in="cai" value="${j}"${j===c.ai?' checked':''} aria-label="Option ${String.fromCharCode(65+j)} is right"><input class="in" data-in="cch" data-i="${j}" value="${esc(o)}"></label>`).join('')}</div>`
    :`<div class="cf"><label class="f">Back</label><textarea class="in" data-in="ca" rows="2">${esc(c.a)}</textarea></div>`;
  return`<div class="crow" data-cid="${c.id}"><div class="num">${i+1}</div><div class="cf"><label class="f">Front${c.mist?' <span class="badge bad">mistake</span>':''}</label><textarea class="in" data-in="cq" rows="2">${esc(c.q)}</textarea></div>${back}<div class="cact"><button class="iconb${c.star?' on':''}" data-act="star" aria-label="Star card" title="Star">${starIc(c.star)}</button><button class="dtag" data-act="cDiff" data-v="${c.diff||''}" title="Difficulty: tap to change">${c.diff?{easy:'Easy',medium:'Med',hard:'Hard'}[c.diff]:'–'}</button><button class="iconb" data-act="delCard" aria-label="Delete card" title="Delete">${icon('x')}</button></div></div>`}
function vSet(s){
  const st=setStats(s);
  const M6=[['flash','Flashcards','Flip, bet how sure you are, then rate it.'],['learn','Learn','Rounds of 10 that drill what you miss.'],['recall','Active recall','Explain it from memory, reveal, rate yourself.'],['test','Test','A practice test with a score.'],['match','Match','Race to pair every term.'],['blurt','Blurt','Write all you remember, see what you forgot.']];
  const rows=s.cards.slice(0,ui.limit).map(cardRow).join('');
  return`<a class="bk" href="#sets">${icon('back')}Cards</a>
  <input class="titlein" data-in="setName" value="${esc(s.name)}" aria-label="Set name" maxlength="120">
  <div class="row small mute" style="margin-top:8px"><span>${plural(st.n,'card')} · ${st.due} due · ${st.nw} new · ${st.mast}% known well</span><span class="sp"></span><select class="in" style="width:auto;min-height:36px" data-in="setSubject" aria-label="Subject">${subjOptions(s.folder)}</select><select class="in" style="width:auto;min-height:36px" data-in="setTopic" aria-label="Topic"${s.folder?'':' disabled'}>${topicOptions(s.folder,s.topic)}</select></div>
  ${st.n?`<div class="modes">${M6.map(([k,t,d])=>`<button class="mode" data-act="study" data-mode="${k}" data-scope="set" data-id="${s.id}"><b>${t}</b><span>${d}</span></button>`).join('')}</div>`:''}
  <div class="row" style="margin:30px 0 6px"><h2>Cards</h2><span class="sp"></span><button class="btn sm" data-act="aiPrompt">Copy AI prompt</button><button class="btn sm" data-act="pasteInto" data-id="${s.id}">Paste questions</button><button class="btn sm" data-act="shareSet" data-id="${s.id}">Share code</button><button class="btn sm ghost danger" data-act="delSet" data-id="${s.id}">Delete set</button></div>
  ${s.cards.length?'':emptyBox('sets','No cards yet','Add one below, or paste a batch.')}
  <div id="rows">${rows}</div>
  ${s.cards.length>ui.limit?`<div class="row" style="justify-content:center;margin-top:12px"><button class="btn" data-act="more">Show ${Math.min(100,s.cards.length-ui.limit)} more</button></div>`:''}
  <div class="row" style="margin-top:14px"><button class="btn" data-act="addCard" data-id="${s.id}">+ Add card</button><button class="btn" data-act="addMC" data-id="${s.id}">+ Multiple-choice card</button></div>`}

// =================== views: tests ===================
function testStats(id){const r=S.results.filter(x=>x.test===id);const ps=r.map(x=>x.score/Math.max(1,x.total));return{n:r.length,last:ps.length?ps[ps.length-1]:null,best:ps.length?Math.max(...ps):null,ps:ps.slice(-10)}}
function vTests(){
  const T=S.tests.map(t=>{const st=testStats(t.id);const pool=(t.sets||[]).filter(x=>S.sets[x]);const n=pool.reduce((a,x)=>a+items(S.sets[x]).length,0);
    return`<div class="card"><div class="row"><h3 style="margin:0;flex:1">${esc(t.name)}</h3><button class="iconb" data-act="editTest" data-id="${t.id}" aria-label="Edit test" title="Edit">${icon('edit')}</button><button class="iconb" data-act="delTest" data-id="${t.id}" aria-label="Delete test" title="Delete">${icon('x')}</button></div>
    <p class="tiny mute" style="margin-top:6px">${plural(Math.min(t.n,n),'question')} from ${plural(pool.length,'set')} · ${['mc','typed','tf'].filter(k=>t.types[k]).map(k=>({mc:'multiple choice',typed:'written',tf:'true/false'})[k]).join(', ')}${t.mins?` · ${t.mins} min`:''}</p>
    <div class="row" style="margin-top:12px;gap:16px"><div><div class="disp" style="font-size:26px">${pct(st.last)}</div><div class="tiny mute">last</div></div><div><div class="disp" style="font-size:26px">${pct(st.best)}</div><div class="tiny mute">best</div></div><div><div class="disp" style="font-size:26px">${st.n}</div><div class="tiny mute">attempts</div></div>
    ${st.ps.length>1?`<div style="flex:1;min-width:120px"><div class="bars" style="height:56px;padding-top:4px;border:0">${st.ps.map(p=>`<div class="bc b"><i style="height:${Math.max(4,p*100)}%"></i></div>`).join('')}</div><div class="tiny dim" style="text-align:right">last ${st.ps.length} scores</div></div>`:''}</div>
    <button class="btn pri" style="margin-top:14px;width:100%" data-act="takeTest" data-id="${t.id}"${n?'':' disabled'}>${n?'Take test':'Its sets are empty'}</button></div>`}).join('');
  const hist=S.results.slice(-20).reverse();
  return`<div class="ph"><div><h1>Practice tests</h1><p class="mute">Build tests from any of your sets, retake them, and watch the score move.</p></div><span class="sp"></span><button class="btn pri" data-act="newTest">New test</button></div>
  ${T?`<div class="grid wide">${T}</div>`:emptyBox('tests','No saved tests yet',Object.keys(S.sets).length?'Pick sets, how many questions, which types and a time limit. Every attempt is saved.':'Make a set of cards first, then build a test from it.',Object.keys(S.sets).length?'<button class="btn pri" data-act="newTest">New test</button>':'<a class="btn" href="#sets">Go to Cards</a>')}
  <h2 style="margin-top:30px">Results history</h2>
  ${hist.length?`<div class="card" style="margin-top:12px;padding:6px 20px">${hist.map(r=>`<div class="hist"><span class="d">${Math.round(r.score/Math.max(1,r.total)*100)}%</span><div><b>${esc(r.name)}</b><div class="tiny mute">${r.score}/${r.total} right · ${fmtDT(r.at)}${r.secs?` · ${fmtDur(r.secs)}`:''}${r.subject?` · ${esc(subjName(r.subject))}`:''}</div></div>${r.test&&S.tests.some(t=>t.id===r.test)?`<button class="btn sm" data-act="takeTest" data-id="${r.test}">Retry</button>`:'<span></span>'}</div>`).join('')}</div>`:'<p class="mute" style="margin-top:8px">No results yet. Tests you take from a set or from here show up in this list.</p>'}`}
function testModal(t){const sets=Object.values(S.sets);const sel=new Set(t?t.sets:[]);
  const grp=[...S.subjects.map(s=>[s.name,s.id]),['No subject','']].map(([n,id])=>{const ss=sets.filter(x=>(x.folder||'')===id);return ss.length?`<div style="margin-top:8px"><div class="tiny dim">${esc(n)}</div>${ss.map(x=>`<label class="check"><input type="checkbox" class="tset" value="${x.id}"${sel.has(x.id)?' checked':''}> ${esc(x.name)} <span class="dim small">(${items(x).length})</span></label>`).join('')}</div>`:''}).join('');
  const ty=t?t.types:{mc:true,typed:true,tf:false};
  openModal(`<h2>${t?'Edit test':'New practice test'}</h2><div class="stack" style="margin-top:14px"><div><label class="f" for="tnm">Name</label><input class="in" id="tnm" value="${esc(t?t.name:'')}" placeholder="e.g. Bio unit 4 mock" maxlength="80" autofocus></div>
  <div><label class="f">Sets to pull questions from</label>${grp||'<p class="mute small">No sets yet.</p>'}</div>
  <div class="row"><div><label class="f" for="tnq">Questions</label><input class="in" id="tnq" type="number" min="1" max="500" value="${t?t.n:20}"></div><div><label class="f" for="tmn">Time limit</label><select class="in" id="tmn">${[0,5,10,15,20,30,45,60].map(m=>`<option value="${m}"${(t?t.mins:0)===m?' selected':''}>${m?m+' min':'No timer'}</option>`).join('')}</select></div></div>
  <div><label class="f">Question types</label><label class="check"><input type="checkbox" id="tmc"${ty.mc?' checked':''}> Multiple choice</label><label class="check"><input type="checkbox" id="tty"${ty.typed?' checked':''}> Written answer</label><label class="check"><input type="checkbox" id="ttf"${ty.tf?' checked':''}> True / false</label></div><div class="err" id="terr"></div></div>
  <div class="row" style="margin-top:16px"><span class="sp"></span><button class="btn" data-act="closeModal">Cancel</button><button class="btn pri" data-act="saveTest">${t?'Save':'Create test'}</button></div>`,(b,d)=>{d.id=t?t.id:null})}

// =================== views: notes ===================
function vNotes(){
  const q=ui.ns.trim().toLowerCase();let ns=Object.values(S.notes).sort((a,b)=>(b.updated||0)-(a.updated||0));
  if(ui.nsub==='-')ns=ns.filter(n=>!n.subject);else if(ui.nsub)ns=ns.filter(n=>n.subject===ui.nsub);
  if(q)ns=ns.filter(n=>(n.title||'').toLowerCase().includes(q)||(n.tx||'').toLowerCase().includes(q));
  const snip=n=>{const tx=n.tx||'';if(q){const i=tx.toLowerCase().indexOf(q);if(i>=0){const a=Math.max(0,i-60);return(a?'…':'')+esc(tx.slice(a,i))+'<mark>'+esc(tx.slice(i,i+q.length))+'</mark>'+esc(tx.slice(i+q.length,i+q.length+120))}}return esc(tx.slice(0,200))||'<i>Empty note</i>'};
  const total=Object.keys(S.notes).length;
  return`<div class="ph"><div><h1>Notes</h1><p class="mute">Write, highlight, and link notes to topics. Active recall on a topic shows its notes when you reveal.</p></div><span class="sp"></span><button class="btn pri" data-act="newNote">New note</button></div>
  ${total?`<div class="row" style="margin-bottom:12px"><input class="in" style="max-width:380px" data-in="ns" placeholder="Search notes" value="${esc(ui.ns)}"></div><div class="chips" style="margin-bottom:14px"><button class="chip" aria-pressed="${!ui.nsub}" data-act="nsub" data-id="">All</button>${S.subjects.map(x=>`<button class="chip" aria-pressed="${ui.nsub===x.id}" data-act="nsub" data-id="${x.id}">${dot(x.id)}${esc(x.name)}</button>`).join('')}</div>`:''}
  ${ns.length?`<div class="grid">${ns.map(n=>`<a class="tile ncard" href="#note-${n.id}"><span class="tname">${n.subject?dot(n.subject):''}${esc(n.title||'Untitled note')}</span><span class="snip">${snip(n)}</span><span class="tiny dim" style="margin-top:auto">${n.subject?esc(subjName(n.subject)):'No subject'}${n.topic?' · '+esc(topicName(n.topic)):''} · ${fmtDT(n.updated||Date.now())}</span></a>`).join('')}</div>`:total?emptyBox('notes','No matches','Nothing matches that search or subject.'):emptyBox('notes','No notes yet','Notes support headings, lists, bold, and pink or blue highlights. Search finds words inside every note.','<button class="btn pri" data-act="newNote">New note</button>')}`}
function vNote(n){
  const words=(n.tx||'').trim()?(n.tx||'').trim().split(/\s+/).length:0;
  return`<a class="bk" href="#notes">${icon('back')}Notes</a>
  <input class="titlein" data-in="noteTitle" value="${esc(n.title)}" placeholder="Untitled note" aria-label="Note title" maxlength="140">
  <div class="row" style="margin:10px 0 14px"><select class="in" style="width:auto;min-height:36px" data-in="noteSubject" aria-label="Subject">${subjOptions(n.subject)}</select><select class="in" style="width:auto;min-height:36px" data-in="noteTopic" aria-label="Topic"${n.subject?'':' disabled'}>${topicOptions(n.subject,n.topic)}</select><span class="sp"></span><span class="tiny mute" id="nsaved">Saved</span><button class="btn sm ghost danger" data-act="delNote" data-id="${n.id}">Delete</button></div>
  <div class="tb" role="toolbar" aria-label="Formatting"><button data-cmd="bold" title="Bold (Ctrl+B)"><b>B</b></button><button data-cmd="italic" title="Italic (Ctrl+I)"><i>I</i></button><button data-cmd="underline" title="Underline (Ctrl+U)"><u>U</u></button><span class="sep"></span><button data-cmd="hlp" title="Pink highlight"><span style="background:rgb(255 61 154/.45);padding:0 5px;border-radius:3px">H</span></button><button data-cmd="hlb" title="Blue highlight"><span style="background:rgb(61 184 255/.45);padding:0 5px;border-radius:3px">H</span></button><span class="sep"></span><button data-cmd="h2" title="Heading">H1</button><button data-cmd="h3" title="Subheading">H2</button><button data-cmd="ul" title="Bullet list">• List</button><button data-cmd="ol" title="Numbered list">1. List</button><span class="sep"></span><button data-cmd="clear" title="Clear formatting">Clear</button></div>
  <div class="editor" id="ned" contenteditable="true" spellcheck="true" data-ph="Start writing… Select text and use the toolbar to highlight what matters."></div>
  <p class="tiny dim" style="margin-top:8px" id="nwc">${plural(words,'word')}</p>`}
let noteT=null;
function mountNote(n){const ed=$('#ned');if(!ed)return;ed.innerHTML=sanitize(n.html);mounted={kind:'note',n};
  const save=()=>{n.html=sanitize(ed.innerHTML);n.tx=(ed.innerText||'').slice(0,20000);n.updated=Date.now();changed('note',n.id);const s=$('#nsaved');if(s)s.textContent='Saved';const w=$('#nwc');if(w){const k=n.tx.trim()?n.tx.trim().split(/\s+/).length:0;w.textContent=plural(k,'word')}};
  ed.addEventListener('input',()=>{const s=$('#nsaved');if(s)s.textContent='Editing…';clearTimeout(noteT);noteT=setTimeout(save,500)});
  ed.addEventListener('blur',()=>{if(noteT){clearTimeout(noteT);noteT=null;save()}});
  ed.addEventListener('paste',e=>{e.preventDefault();const t=(e.clipboardData||window.clipboardData).getData('text/plain');document.execCommand('insertText',false,t)});
  mounted.save=save;
  if(!n.html&&!n.title)setTimeout(()=>{const t=$('.titlein');if(t)t.focus()},30)}
function noteCmd(cmd){const ed=$('#ned');if(!ed)return;ed.focus();
  try{document.execCommand('styleWithCSS',false,true)}catch(e){}
  const hl=c=>{if(!document.execCommand('hiliteColor',false,c))document.execCommand('backColor',false,c)};
  ({bold:()=>document.execCommand('bold'),italic:()=>document.execCommand('italic'),underline:()=>document.execCommand('underline'),hlp:()=>hl('rgba(255,61,154,0.38)'),hlb:()=>hl('rgba(61,184,255,0.38)'),h2:()=>document.execCommand('formatBlock',false,'h2'),h3:()=>document.execCommand('formatBlock',false,'h3'),ul:()=>document.execCommand('insertUnorderedList'),ol:()=>document.execCommand('insertOrderedList'),clear:()=>{document.execCommand('removeFormat');document.execCommand('formatBlock',false,'div')}})[cmd]?.();
  ed.dispatchEvent(new Event('input'))}

// =================== views: mind maps ===================
function vMaps(){const ms=Object.values(S.maps).sort((a,b)=>(b.updated||0)-(a.updated||0));
  return`<div class="ph"><div><h1>Mind maps</h1><p class="mute">Start from one idea in the middle, branch out, and link ideas across branches.</p></div><span class="sp"></span><button class="btn pri" data-act="newMap">New mind map</button></div>
  ${ms.length?`<div class="grid">${ms.map(m=>`<a class="tile" href="#map-${m.id}"><span class="tname">${m.subject?dot(m.subject):''}${esc(m.name)}</span><span class="small mute">${plural(m.nodes.length,'idea')}${(m.links||[]).length?` · ${plural(m.links.length,'link')}`:''}</span><span class="tiny dim" style="margin-top:auto">${m.subject?esc(subjName(m.subject))+' · ':''}${fmtDT(m.updated||Date.now())}</span></a>`).join('')}</div>`:emptyBox('maps','No mind maps yet','Great for seeing how a chapter fits together before a test. Tab adds a branch, Enter adds a sibling, double-click renames.','<button class="btn pri" data-act="newMap">New mind map</button>')}`}
function vMap(m){return`<a class="bk" href="#maps">${icon('back')}Mind maps</a><div class="row"><input class="titlein" style="flex:1;font-size:28px" data-in="mapName" value="${esc(m.name)}" aria-label="Mind map name" maxlength="100"><select class="in" style="width:auto;min-height:36px" data-in="mapSubject" aria-label="Subject">${subjOptions(m.subject)}</select><button class="btn sm ghost danger" data-act="delMap" data-id="${m.id}">Delete</button></div>
  <div class="mapbar" id="mapbar" style="margin-top:12px"><button class="btn sm" data-act="mChild">+ Branch <span class="dim tiny">Tab</span></button><button class="btn sm" data-act="mSibling">+ Sibling <span class="dim tiny">Enter</span></button><button class="btn sm" data-act="mEdit">Rename <span class="dim tiny">F2</span></button><button class="btn sm" id="mLinkBtn" data-act="mLink">Link two ideas</button><button class="btn sm ghost danger" data-act="mDel">Delete <span class="dim tiny">Del</span></button><span class="sp"></span><button class="btn sm" data-act="mZoom" data-z="-1" aria-label="Zoom out">−</button><button class="btn sm" data-act="mZoom" data-z="1" aria-label="Zoom in">+</button><button class="btn sm" data-act="mFit">Fit</button></div>
  <div class="mapwrap" id="mapwrap"><svg id="msvg" aria-label="Mind map canvas"><defs><filter id="glowP" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="0" stdDeviation="5" flood-color="#ff3d9a" flood-opacity=".8"/></filter></defs><g id="mvp"></g></svg></div>
  <p class="tiny dim" style="margin-top:8px" id="mhint">Click an idea to select it. Drag ideas to move them, drag empty space to pan, scroll to zoom. Double-click an idea to rename it.</p>`}
let MP=null;
const mNode=id=>MP&&MP.m.nodes.find(n=>n.id===id);
function wrapText(t,max){const words=String(t||'').split(/\s+/).filter(Boolean);const L=[];let cur='';for(const w0 of words){let w=w0;while(w.length>max){if(cur){L.push(cur);cur=''}L.push(w.slice(0,max));w=w.slice(max)}if(!w)continue;if(!cur)cur=w;else if((cur+' '+w).length<=max)cur+=' '+w;else{L.push(cur);cur=w}}if(cur)L.push(cur);if(!L.length)L.push('…');return L.slice(0,6)}
function nodeBox(n){const L=wrapText(n.t,20);const w=Math.max(70,Math.min(220,Math.max(...L.map(l=>l.length))*7.8+32));return{L,w,h:L.length*18+22}}
function branchColor(m,n){if(!n.p)return PAL[0];const by=new Map(m.nodes.map(x=>[x.id,x]));let c=n,prev=null,guard=0;while(c&&c.p&&guard++<500){prev=c;c=by.get(c.p)}if(!c||!prev)return PAL[1];const kids=m.nodes.filter(x=>x.p===c.id);return PAL[(kids.indexOf(prev)+1)%PAL.length]||PAL[1]}
function drawMap(){if(!MP)return;const{m,v}=MP;const g=$('#mvp');if(!g)return;const by=new Map(m.nodes.map(n=>[n.id,n]));
  let e='';for(const n of m.nodes){if(!n.p)continue;const p=by.get(n.p);if(!p)continue;const c=branchColor(m,n);const mx=(p.x+n.x)/2;e+=`<path d="M${p.x} ${p.y} C${mx} ${p.y} ${mx} ${n.y} ${n.x} ${n.y}" stroke="${c}" stroke-opacity=".75" stroke-width="2.2" fill="none"/>`}
  for(const[a,b]of m.links||[]){const A=by.get(a),B=by.get(b);if(A&&B)e+=`<path d="M${A.x} ${A.y} L${B.x} ${B.y}" stroke="#3db8ff" stroke-dasharray="7 6" stroke-width="1.6" fill="none" opacity=".85"/>`}
  let ns='';for(const n of m.nodes){const{L,w,h}=nodeBox(n);const c=branchColor(m,n);const sel=MP.sel===n.id;const root=!n.p;
    ns+=`<g class="mn" data-nid="${n.id}" transform="translate(${(n.x-w/2).toFixed(1)} ${(n.y-h/2).toFixed(1)})"><rect width="${w}" height="${h}" rx="12" fill="${root?'#2a0f1e':'#14141e'}" stroke="${c}" stroke-width="${sel?2.6:root?2:1.3}"${sel||root?' filter="url(#glowP)"':''}/><text fill="#f2f2f8" font-size="${root?15:14}" font-weight="${root?700:500}" text-anchor="middle">${L.map((l,i)=>`<tspan x="${w/2}" y="${(h-L.length*18)/2+14+i*18}">${esc(l)}</tspan>`).join('')}</text></g>`}
  g.innerHTML=e+ns;g.setAttribute('transform',`translate(${v.tx} ${v.ty}) scale(${v.k})`);
  const lb=$('#mLinkBtn');if(lb){lb.classList.toggle('on',!!MP.link);lb.textContent=MP.link?'Now click the idea to link to…':'Link two ideas'}}
function fitMap(){if(!MP)return;const svg=$('#msvg');if(!svg)return;const W=svg.clientWidth||800,H=svg.clientHeight||500;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const n of MP.m.nodes){const{w,h}=nodeBox(n);x0=Math.min(x0,n.x-w/2);x1=Math.max(x1,n.x+w/2);y0=Math.min(y0,n.y-h/2);y1=Math.max(y1,n.y+h/2)}
  const bw=Math.max(1,x1-x0),bh=Math.max(1,y1-y0);const k=Math.max(.25,Math.min(1.3,(W-80)/bw,(H-80)/bh));MP.v.k=k;MP.v.tx=W/2-(x0+bw/2)*k;MP.v.ty=H/2-(y0+bh/2)*k;drawMap()}
function mountMap(m){const keep=MP&&MP.m===m?MP.sel:null;const v=ui.mapView[m.id]||(ui.mapView[m.id]={tx:0,ty:0,k:1,fit:true});MP={m,sel:keep,link:false,drag:null,pan:null,v};mounted={kind:'map'};
  const svg=$('#msvg');if(!svg)return;
  if(v.fit){v.fit=false;requestAnimationFrame(fitMap)}drawMap();
  const pt=e=>{const r=svg.getBoundingClientRect();return{x:(e.clientX-r.left-MP.v.tx)/MP.v.k,y:(e.clientY-r.top-MP.v.ty)/MP.v.k}};
  svg.addEventListener('pointerdown',e=>{if(e.button&&e.button!==0)return;const g=e.target.closest('.mn');const P=pt(e);
    if(g){const id=g.dataset.nid;
      if(MP.link&&MP.sel&&id!==MP.sel){toggleLink(MP.sel,id);MP.link=false;drawMap();return}
      MP.sel=id;const n=mNode(id);MP.drag={id,dx:P.x-n.x,dy:P.y-n.y,sx:e.clientX,sy:e.clientY,moved:false};drawMap()}
    else MP.pan={sx:e.clientX,sy:e.clientY,tx:MP.v.tx,ty:MP.v.ty,moved:false};
    try{svg.setPointerCapture(e.pointerId)}catch(x){}});
  svg.addEventListener('pointermove',e=>{if(MP.drag){const d=MP.drag;if(!d.moved&&Math.hypot(e.clientX-d.sx,e.clientY-d.sy)<4)return;d.moved=true;const P=pt(e);const n=mNode(d.id);if(n){n.x=Math.round(P.x-d.dx);n.y=Math.round(P.y-d.dy);drawMap()}}
    else if(MP.pan){const p=MP.pan;if(!p.moved&&Math.hypot(e.clientX-p.sx,e.clientY-p.sy)<4)return;p.moved=true;svg.classList.add('panning');MP.v.tx=p.tx+e.clientX-p.sx;MP.v.ty=p.ty+e.clientY-p.sy;$('#mvp').setAttribute('transform',`translate(${MP.v.tx} ${MP.v.ty}) scale(${MP.v.k})`)}});
  const up=()=>{if(MP.drag&&MP.drag.moved)saveMap();if(MP.pan&&!MP.pan.moved){MP.sel=null;MP.link=false;drawMap()}MP.drag=null;MP.pan=null;svg.classList.remove('panning')};
  svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
  svg.addEventListener('dblclick',e=>{const g=e.target.closest('.mn');if(g){MP.sel=g.dataset.nid;editNode(MP.sel)}});
  svg.addEventListener('wheel',e=>{e.preventDefault();const r=svg.getBoundingClientRect();zoomAt(e.deltaY<0?1.12:1/1.12,e.clientX-r.left,e.clientY-r.top)},{passive:false})}
function zoomAt(f,cx,cy){const v=MP.v;const k=Math.max(.2,Math.min(3,v.k*f));const x=(cx-v.tx)/v.k,y=(cy-v.ty)/v.k;v.k=k;v.tx=cx-x*k;v.ty=cy-y*k;drawMap()}
function saveMap(){MP.m.updated=Date.now();changed('map',MP.m.id)}
function toggleLink(a,b){const m=MP.m;m.links=m.links||[];const i=m.links.findIndex(([x,y])=>(x===a&&y===b)||(x===b&&y===a));if(i>=0){m.links.splice(i,1);toast('Link removed')}else{m.links.push([a,b]);toast('Linked')}saveMap()}
function addNode(pid){const m=MP.m;const p=mNode(pid);if(!p)return;const root=m.nodes.find(n=>!n.p);const kids=m.nodes.filter(n=>n.p===pid);
  let dir=p.p?(Math.sign(p.x-root.x)||1):(kids.filter(k=>k.x>=p.x).length<=kids.filter(k=>k.x<p.x).length?1:-1);
  const side=kids.filter(k=>Math.sign(k.x-p.x)===dir);const i=side.length;const off=i===0?0:(i%2?1:-1)*Math.ceil(i/2)*78;
  const n={id:uid(),p:pid,x:Math.round(p.x+dir*(p.p?210:250)),y:Math.round(p.y+off),t:'New idea'};m.nodes.push(n);MP.sel=n.id;saveMap();showNode(n);drawMap();editNode(n.id,true)}
function showNode(n){const svg=$('#msvg');if(!svg)return;const W=svg.clientWidth,H=svg.clientHeight,v=MP.v,{w,h}=nodeBox(n);const sx=n.x*v.k+v.tx,sy=n.y*v.k+v.ty,mx=w*v.k/2+30,my=h*v.k/2+30;if(sx<mx)v.tx+=mx-sx;else if(sx>W-mx)v.tx-=sx-(W-mx);if(sy<my)v.ty+=my-sy;else if(sy>H-my)v.ty-=sy-(H-my)}
function editNode(id,fresh){const n=mNode(id);if(!n)return;const wrap=$('#mapwrap');if(!wrap)return;const old=$('#medit');if(old)old.remove();
  const{w}=nodeBox(n);const v=MP.v;const inp=document.createElement('input');inp.id='medit';inp.className='in';inp.maxLength=120;inp.value=n.t;
  const W=Math.max(180,w*v.k);inp.style.width=W+'px';inp.style.left=(n.x*v.k+v.tx-W/2)+'px';inp.style.top=(n.y*v.k+v.ty-20)+'px';wrap.append(inp);inp.focus();inp.select();
  let done=false;const commit=ok=>{if(done)return;done=true;if(ok){const t=inp.value.trim();if(t)n.t=t;else if(fresh&&n.p){MP.m.nodes=MP.m.nodes.filter(x=>x!==n);MP.sel=n.p}saveMap()}inp.remove();drawMap()};
  inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();commit(true)}else if(e.key==='Escape'){e.preventDefault();commit(!fresh?false:true)}});
  inp.addEventListener('blur',()=>commit(true))}
function delNode(id){const m=MP.m;const n=mNode(id);if(!n)return;if(!n.p){toast("The center idea can't be deleted. Rename it instead.");return}
  const kill=new Set([id]);let grew=true;while(grew){grew=false;for(const x of m.nodes)if(x.p&&kill.has(x.p)&&!kill.has(x.id)){kill.add(x.id);grew=true}}
  m.nodes=m.nodes.filter(x=>!kill.has(x.id));m.links=(m.links||[]).filter(([a,b])=>!kill.has(a)&&!kill.has(b));MP.sel=n.p;saveMap();drawMap();if(kill.size>1)toast(`Deleted ${kill.size} ideas`)}

// =================== views: planner ===================
const TYPES={homework:'Homework',assignment:'Assignment',test:'Test / exam',task:'Task'};
const PRI={high:0,med:1,low:2};
function dueLabel(d){const n=dayDiff(today(),d);return n===0?'Today':n===1?'Tomorrow':n===-1?'Yesterday':n<0?`${-n} days late`:n<7?pd(d).toLocaleDateString(undefined,{weekday:'long'}):fmtDate(d)}
function taskRow(k){const its=(k.sets||[]).filter(id=>S.sets[id]);const late=!k.done&&k.due&&k.due<today();
  return`<div class="task${k.done?' done':''}" data-kid="${k.id}"><input type="checkbox" class="cbx" data-in="kDone"${k.done?' checked':''} aria-label="Done"><div><div class="tt">${esc(k.title)}</div><div class="tmeta"><span class="badge pri-${k.pri}">${{high:'High',med:'Medium',low:'Low'}[k.pri]||'Medium'}</span><span class="badge">${esc(TYPES[k.type]||'Task')}</span>${k.subject?`<span class="row" style="gap:5px">${dot(k.subject)}${esc(subjName(k.subject))}</span>`:''}${k.due?`<span style="${late?'color:#ff9a80;font-weight:600':''}">${dueLabel(k.due)}${k.due&&dayDiff(today(),k.due)>=7?'':` · ${fmtDate(k.due)}`}</span>`:''}${k.done?`<span>done ${fmtDate(k.done)}</span>`:''}</div></div><div class="row" style="gap:4px">${its.length&&!k.done?`<button class="btn sm" data-act="study" data-mode="learn" data-scope="task" data-id="${k.id}">Learn</button>`:''}<button class="iconb" data-act="editTask" data-id="${k.id}" aria-label="Edit" title="Edit">${icon('edit')}</button><button class="iconb" data-act="delTask" data-id="${k.id}" aria-label="Delete" title="Delete">${icon('x')}</button></div></div>`}
function sortTasks(a){return a.sort((x,y)=>(x.due||'9999')<(y.due||'9999')?-1:(x.due||'9999')>(y.due||'9999')?1:PRI[x.pri]-PRI[y.pri])}
function vPlanner(){
  const t=today(),goal=S.settings.dailyGoal,mins=Math.round(((S.log[t]||{}).s||0)/60);
  const tabs=`<div class="seg" role="tablist">${[['tasks','Tasks'],['calendar','Calendar'],['cantdo',"Can't do yet"]].map(([k,n])=>`<button role="tab" aria-pressed="${ui.ptab===k}" data-act="ptab" data-id="${k}">${n}</button>`).join('')}</div>`;
  let body='';
  if(ui.ptab==='calendar')body=calHtml();else if(ui.ptab==='cantdo')body=vGoals();else{
    const f=ui.tf;const form=`<div class="card"><h3>Add to your list</h3><div class="pform"><div><label class="f" for="kt">What</label><input id="kt" class="in" data-in="kfTitle" placeholder="e.g. Chem worksheet 4" value="${esc(f.title)}" maxlength="140"></div><div><label class="f" for="ky">Type</label><select id="ky" class="in" data-in="kfType">${Object.entries(TYPES).map(([k,n])=>`<option value="${k}"${f.type===k?' selected':''}>${n}</option>`).join('')}</select></div><div><label class="f" for="ks">Subject</label><select id="ks" class="in" data-in="kfSubject">${subjOptions(f.subject)}</select></div><div><label class="f" for="kd">Due</label><input id="kd" type="date" class="in" data-in="kfDue" value="${esc(f.due)}"></div><div><label class="f" for="kp">Priority</label><select id="kp" class="in" data-in="kfPri">${[['high','High'],['med','Medium'],['low','Low']].map(([k,n])=>`<option value="${k}"${f.pri===k?' selected':''}>${n}</option>`).join('')}</select></div><button class="btn pri" data-act="addTask">Add</button></div><div class="err" id="kerr"></div></div>`;
    let list=S.tasks.filter(k=>ui.tfilter==='all'||(ui.tfilter==='done'?k.done:!k.done));
    const G={over:[],today:[],week:[],later:[],none:[],done:[]};for(const k of list){if(k.done)G.done.push(k);else if(!k.due)G.none.push(k);else if(k.due<t)G.over.push(k);else if(k.due===t)G.today.push(k);else if(dayDiff(t,k.due)<=7)G.week.push(k);else G.later.push(k)}
    const sec=(key,title,cls)=>G[key].length?`<div class="tgroup"><h3${cls?` style="color:#ff9a80"`:''}>${title} <span class="badge">${G[key].length}</span></h3>${sortTasks(G[key]).map(taskRow).join('')}</div>`:'';
    const open=S.tasks.filter(k=>!k.done).length;
    body=form+`<div class="row" style="margin-top:20px"><div class="seg">${[['open',`Open (${open})`],['done','Done'],['all','All']].map(([k,n])=>`<button aria-pressed="${ui.tfilter===k}" data-act="tfilter" data-id="${k}">${n}</button>`).join('')}</div></div>`+
      (list.length?sec('over','Overdue',1)+sec('today','Today')+sec('week','Next 7 days')+sec('later','Later')+sec('none','No due date')+sec('done','Done'):`<div style="margin-top:14px">${emptyBox('planner',ui.tfilter==='done'?'Nothing finished yet':'Nothing on your list','Add homework, assignments, tests and deadlines above. Overdue ones turn red, and the top few show up in your Today diary.')}</div>`)}
  return`<div class="ph"><div><h1>Planner</h1><p class="mute">Homework, tests, deadlines and goals in one place.</p></div><span class="sp"></span>${tabs}</div>
  <div class="card" style="margin-bottom:16px"><div class="ringw">${ring(goal?mins/goal:0,goal?Math.min(999,Math.round(mins/goal*100))+'%':'–',96)}<div style="flex:1"><h3 style="margin:0">Daily study goal</h3><p class="mute small" style="margin:4px 0 8px">${mins} of ${goal} focused minutes today. Time counts while a session timer runs.</p><div class="row"><label class="small mute" for="dg">Goal (minutes)</label><input id="dg" class="in" type="number" min="5" max="720" step="5" data-in="dailyGoal" value="${goal}" style="max-width:100px"></div></div></div></div>${body}`}
function calHtml(){const t=today();const ym=ui.cal||t.slice(0,7);const[y,m]=ym.split('-').map(Number);const first=new Date(y,m-1,1);const start=new Date(y,m-1,1-first.getDay());
  const by={};for(const k of S.tasks)if(k.due)(by[k.due]=by[k.due]||[]).push(k);
  const cells=[];for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);const ds=dstr(d);const L=sortTasks((by[ds]||[]).slice());
    cells.push(`<button class="cday${d.getMonth()!==m-1?' out':''}${ds===t?' today':''}${ds===ui.calDay?' sel':''}" data-act="calDay" data-id="${ds}" aria-label="${d.toDateString()}, ${plural(L.length,'item')}"><span class="n">${d.getDate()}</span>${L.slice(0,3).map(k=>`<span class="ct${k.pri==='high'?' high':''}${k.done?' done':''}">${esc(k.title)}</span>`).join('')}${L.length>3?`<span class="tiny dim">+${L.length-3} more</span>`:''}<span class="dots2">${L.slice(0,6).map(k=>`<i class="${k.pri==='high'?'high':''}"></i>`).join('')}</span></button>`)}
  const sd=ui.calDay;const dl=sd?sortTasks((by[sd]||[]).slice()):[];
  return`<div class="card"><div class="row" style="margin-bottom:14px"><h2 style="margin:0;flex:1">${first.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</h2><button class="btn sm" data-act="calNav" data-z="-1" aria-label="Previous month">${icon('chevL')}</button><button class="btn sm" data-act="calNav" data-z="0">Today</button><button class="btn sm" data-act="calNav" data-z="1" aria-label="Next month">${icon('chevR')}</button></div>
  <div class="cal">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(w=>`<div class="wd">${w}</div>`).join('')}${cells.join('')}</div></div>
  ${sd?`<div class="card" style="margin-top:16px"><div class="row"><h3 style="margin:0;flex:1">${pd(sd).toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}</h3><button class="btn sm pri" data-act="addOnDay" data-id="${sd}">Add on this day</button></div>${dl.length?dl.map(taskRow).join(''):'<p class="mute small" style="margin-top:8px">Nothing due this day.</p>'}</div>`:'<p class="small mute" style="margin-top:12px">Tap a day to see or add what\'s due.</p>'}`}
function taskModal(k,due){const n=!k;k=k||{title:'',type:'homework',subject:'',due:due||'',pri:'med',sets:[]};const sel=new Set(k.sets||[]);
  openModal(`<h2>${n?'Add to your list':'Edit'}</h2><div class="stack" style="margin-top:14px"><div><label class="f" for="mt">What</label><input class="in" id="mt" value="${esc(k.title)}" maxlength="140" autofocus></div>
  <div class="row"><div style="flex:1"><label class="f" for="my">Type</label><select class="in" id="my">${Object.entries(TYPES).map(([x,nm])=>`<option value="${x}"${k.type===x?' selected':''}>${nm}</option>`).join('')}</select></div><div style="flex:1"><label class="f" for="mp">Priority</label><select class="in" id="mp">${[['high','High'],['med','Medium'],['low','Low']].map(([x,nm])=>`<option value="${x}"${k.pri===x?' selected':''}>${nm}</option>`).join('')}</select></div></div>
  <div class="row"><div style="flex:1"><label class="f" for="ms">Subject</label><select class="in" id="ms">${subjOptions(k.subject)}</select></div><div style="flex:1"><label class="f" for="md">Due</label><input class="in" id="md" type="date" value="${esc(k.due)}"></div></div>
  ${Object.keys(S.sets).length?`<details${sel.size?' open':''}><summary class="small mute" style="cursor:pointer">Link sets to study for it (optional)</summary>${Object.values(S.sets).map(s=>`<label class="check"><input type="checkbox" class="mset" value="${s.id}"${sel.has(s.id)?' checked':''}> ${esc(s.name)}</label>`).join('')}</details>`:''}<div class="err" id="merr"></div></div>
  <div class="row" style="margin-top:16px"><span class="sp"></span><button class="btn" data-act="closeModal">Cancel</button><button class="btn pri" data-act="saveTask">${n?'Add':'Save'}</button></div>`,(b,d)=>{d.id=n?null:k.id})}
function vGoals(){
  const open=S.cantdo.filter(g=>!g.done),done=S.cantdo.filter(g=>g.done).sort((a,b)=>a.done<b.done?1:-1);
  const cur=open.find(g=>g.id===S.goal);
  return`<p class="mute" style="max-width:660px">Specific things you can't do <i>yet</i>, with the date. Pick one per session and work until you can do it or 40 minutes pass, then cross it out. The crossed-out list is your proof that it works.</p>
  ${cur?`<div class="gnow"><p class="small" style="font-weight:700;color:#ff8cc3">Working on now</p><p class="gt" style="margin-top:4px">I can't ${esc(cur.text)} yet.</p><div class="row" style="margin-top:10px"><button class="btn pri" data-act="goalDone" data-id="${cur.id}">I can do it now</button><a class="btn" href="#session">Start a session</a><button class="btn ghost" data-act="goalStop">Not today</button></div></div>`:''}
  <div class="card" style="margin-top:16px"><label class="f" for="gin">I can't … yet</label><div class="row"><input id="gin" class="in" style="flex:1" data-in="goalText" placeholder="explain what inflation is without reading" value="${esc(ui.goalText)}" maxlength="200"><button class="btn pri" data-act="addGoal">Add</button></div><p class="tiny mute" style="margin-top:8px">Be precise. "Bad at math" can never be crossed out; "divide by a fraction and explain why it gets bigger" can.</p></div>
  <h2 style="margin-top:26px">Still to do${open.length?` (${open.length})`:''}</h2>
  ${open.length?open.map(g=>`<div class="gitem"><div><div class="gt">${esc(g.text)}</div><div class="tiny mute">added ${fmtDate(g.added)}</div></div><div class="row">${g.id===S.goal?'<span class="badge pink">now</span>':`<button class="btn sm" data-act="goalPick" data-id="${g.id}">Work on this</button>`}<button class="btn sm" data-act="goalDone" data-id="${g.id}">Can do ✓</button><button class="iconb" data-act="goalDel" data-id="${g.id}" aria-label="Delete" title="Delete">${icon('x')}</button></div></div>`).join(''):'<p class="mute" style="margin-top:8px">Nothing on the list. Add the next thing that confuses you.</p>'}
  ${done.length?`<h2 style="margin-top:26px">Proof (${done.length})</h2><p class="mute small">Things that used to be hard.</p>${done.map(g=>`<div class="gitem done"><div><div class="gt">${esc(g.text)}</div><div class="tiny mute">added ${fmtDate(g.added)} · crossed out ${fmtDate(g.done)} (${plural(Math.max(0,dayDiff(g.added,g.done)),'day')})</div></div><button class="iconb" data-act="goalDel" data-id="${g.id}" aria-label="Delete" title="Delete">${icon('x')}</button></div>`).join('')}`:''}`}

// =================== session timer ===================
const METHODS=['Flashcards','Learn','Active recall','Practice test','Match','Blurt','Notes','Mind map','Reading','Homework','Practice problems','Other'];
const METHOD_KIND={'Flashcards':'flash','Learn':'learn','Active recall':'recall','Practice test':'test','Match':'match','Blurt':'blurt'};
const TM={state:'idle',phase:'focus',end:0,left:0,len:0,acc:0,last:0,cycle:0,fstart:0,elapsed:0,hit:false,sess:null};
let AC=null;
function ensureAudio(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}}
function beep(){if(!AC||!S.settings.sound)return;try{const t=AC.currentTime;[0,.28,.56].forEach((d,i)=>{const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=i===2?988:740;g.gain.setValueAtTime(.0001,t+d);g.gain.exponentialRampToValueAtTime(.18,t+d+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d+.24);o.connect(g).connect(AC.destination);o.start(t+d);o.stop(t+d+.26)})}catch(e){}}
const TKEY='yukistudy.tm';
function tmSave(){try{if(TM.state==='idle'||!TM.sess)localStorage.removeItem(TKEY);else{tmAccrue();localStorage.setItem(TKEY,JSON.stringify({...TM,savedAt:Date.now()}))}}catch(e){}}
function tmRestore(){let o=null;try{o=JSON.parse(localStorage.getItem(TKEY)||'null')}catch(e){}if(!o||!o.sess||!['run','pause','done'].includes(o.state))return;
  const at=o.savedAt||Date.now();Object.assign(TM,o);delete TM.savedAt;TM.acc=0;
  if(o.state==='run'){if(o.phase==='free')TM.elapsed=Math.max(0,(at-o.fstart)/1000);else TM.left=Math.max(0,Math.ceil((o.end-at)/1000));TM.state='pause'}
  TM.last=Date.now();if(o.state!=='done')setTimeout(()=>toast('Your study session was paused while the page was closed. Resume it from Session.',6000,{label:'Open',fn:()=>{location.hash='session'}}),1200)}
const counting=()=>TM.state==='run'&&(TM.phase==='focus'||TM.phase==='free');
function tmAccrue(){if(counting()){const n=Date.now(),d=(n-TM.last)/1000;TM.acc+=d;TM.sess.secs+=d;TM.last=n}else TM.last=Date.now()}
function tmLog(){const s=Math.floor(TM.acc);if(s>0){logDay().s=(logDay().s||0)+s;TM.acc-=s;changed('meta')}}
const phaseLen=p=>(p==='focus'?S.settings.focus:p==='short'?S.settings.short:S.settings.long)*60;
function phaseStart(p,run){TM.phase=p;TM.len=phaseLen(p);TM.left=TM.len;TM.state=run?'run':'pause';TM.last=Date.now();if(run)TM.end=Date.now()+TM.left*1000}
function clampSet(){const s=S.settings;const c=(v,a,b,d)=>{v=Math.round(+v);return Number.isFinite(v)?Math.max(a,Math.min(b,v)):d};s.focus=c(s.focus,1,180,25);s.short=c(s.short,1,60,5);s.long=c(s.long,1,90,15);s.every=c(s.every,2,8,4);s.dailyGoal=c(s.dailyGoal,5,720,60)}
function sessStart(){clampSet();ensureAudio();const f=ui.sess;TM.sess={id:uid(),subject:f.subject,topic:f.topic,method:f.method,mode:S.settings.mode,start:Date.now(),tasks:[],note:'',secs:0};TM.cycle=0;TM.acc=0;TM.hit=false;
  if(S.settings.mode==='free'){TM.phase='free';TM.len=(+f.target||0)*60;TM.elapsed=0;TM.fstart=Date.now();TM.state='run';TM.last=Date.now()}else phaseStart('focus',true);changed('meta')}
function tmPause(){tmAccrue();if(TM.phase==='free')TM.elapsed=(Date.now()-TM.fstart)/1000;else TM.left=Math.max(0,Math.ceil((TM.end-Date.now())/1000));TM.state='pause';tmLog()}
function tmResume(){ensureAudio();TM.state='run';TM.last=Date.now();if(TM.phase==='free')TM.fstart=Date.now()-TM.elapsed*1000;else TM.end=Date.now()+TM.left*1000}
function tmFinish(){tmAccrue();if(TM.phase==='free')TM.elapsed=(Date.now()-TM.fstart)/1000;tmLog();TM.state='done';TM.sess.end=Date.now()}
function tmSkip(){tmAccrue();tmLog();if(TM.phase==='focus'){TM.cycle++;phaseStart(TM.cycle%S.settings.every===0?'long':'short',true)}else if(TM.phase!=='free')phaseStart('focus',true)}
function sessStudy(){const s=TM.sess||ui.sess;const kind=METHOD_KIND[s.method];
  if(!kind){if(s.method==='Notes'){ui.nsub=s.subject||'';location.hash='notes'}else if(s.method==='Mind map')location.hash='maps';else toast('This method has no study screen. Use the timer and tick off tasks.');return}
  if(s.topic&&scopeItems('topic',s.topic).length)startStudy(kind,'topic',s.topic);else if(s.subject&&scopeItems('subject',s.subject).length)startStudy(kind,'subject',s.subject);else if(allItems().length)startStudy(kind,'all');else toast('Make a set of cards first.')}
const PHASE_NAME={focus:'Focus',short:'Short break',long:'Long break',free:'Free study'};
function vSession(){
  const s=S.settings;
  if(TM.state==='idle'){const f=ui.sess;
    return`<div class="ph"><div><h1>Study session</h1><p class="mute">Pick what you're studying and how. The timer logs focused time to your diary and stats.</p></div></div>
    <div class="two"><div class="card stack"><div><label class="f" for="ss1">Subject</label><select id="ss1" class="in" data-in="ssSubject">${subjOptions(f.subject,'Any / none')}</select></div>
    <div><label class="f" for="ss2">Topic</label><select id="ss2" class="in" data-in="ssTopic"${f.subject?'':' disabled'}>${topicOptions(f.subject,f.topic)}</select></div>
    <div><label class="f" for="ss3">Study method</label><select id="ss3" class="in" data-in="ssMethod">${METHODS.map(m=>`<option${m===f.method?' selected':''}>${m}</option>`).join('')}</select></div>
    ${f.topic?(()=>{const p=perfOf(cardsOfTopic(f.topic)),st=strength(p,(topicOf(f.topic)||{t:{}}).t.rec);return`<p class="small mute">${esc(topicName(f.topic))}: ${strBadge(st)} · ${plural(p.cards,'card')}${p.due?` · ${p.due} due`:''}</p>`})():''}</div>
    <div class="card stack"><div><label class="f">Timer</label><div class="seg"><button aria-pressed="${s.mode==='pomo'}" data-act="tmMode" data-id="pomo">Pomodoro</button><button aria-pressed="${s.mode==='free'}" data-act="tmMode" data-id="free">Free timer</button></div></div>
    ${s.mode==='pomo'?`<div class="drow"><div><label class="f" for="d1">Focus</label><input id="d1" class="in" type="number" min="1" max="180" data-in="setFocus" value="${s.focus}"></div><div><label class="f" for="d2">Short break</label><input id="d2" class="in" type="number" min="1" max="60" data-in="setShort" value="${s.short}"></div><div><label class="f" for="d3">Long break</label><input id="d3" class="in" type="number" min="1" max="90" data-in="setLong" value="${s.long}"></div><div><label class="f" for="d4">Long break every</label><input id="d4" class="in" type="number" min="2" max="8" data-in="setEvery" value="${s.every}"></div></div><div class="chips">${[[25,5,15],[50,10,20],[90,15,30]].map(([a,b,c])=>`<button class="chip" data-act="tmPreset" data-f="${a}" data-b="${b}" data-l="${c}" aria-pressed="${s.focus===a&&s.short===b&&s.long===c}">${a} / ${b}</button>`).join('')}</div><p class="tiny mute">Minutes. Breaks start on their own; after a break the timer waits for you.</p>`
    :`<div><label class="f" for="d5">Target (optional, minutes)</label><input id="d5" class="in" type="number" min="0" max="600" data-in="ssTarget" value="${f.target||0}"></div><p class="tiny mute">Counts up. A beep plays when you reach the target, and it keeps counting.</p>`}
    <label class="check"><input type="checkbox" data-in="sound"${s.sound?' checked':''}> Sound when a block ends</label>
    <button class="btn pri" style="min-height:50px;font-size:16px" data-act="sessStart">Start session</button></div></div>
    ${histHtml(8)}`}
  const ss=TM.sess;
  if(TM.state==='done'){const done=ss.tasks.filter(x=>x.done);
    return`<div class="ph"><div><h1>Session complete</h1><p class="mute">${fmtDT(ss.start)} → ${hhmm(new Date(ss.end))}</p></div></div>
    <div class="two"><div class="card"><div class="big">${fmtDur(ss.secs)}</div><p class="mute">focused study time</p><div class="stack" style="margin-top:16px"><div class="row small"><span class="mute" style="width:90px">Subject</span><b>${ss.subject?dot(ss.subject)+' '+esc(subjName(ss.subject)):'None'}</b></div><div class="row small"><span class="mute" style="width:90px">Topic</span><b>${ss.topic?esc(topicName(ss.topic)):'None'}</b></div><div class="row small"><span class="mute" style="width:90px">Method</span><b>${esc(ss.method)}</b></div><div class="row small"><span class="mute" style="width:90px">Tasks</span><b>${done.length} of ${ss.tasks.length} completed</b></div></div>
    ${ss.tasks.length?`<div class="taskl" style="margin-top:12px">${ss.tasks.map(x=>`<label><span style="color:${x.done?'var(--blue)':'var(--dim)'};display:flex">${x.done?icon('check'):icon('circle')}</span>${esc(x.t)}</label>`).join('')}</div>`:''}</div>
    <div class="card"><label class="f" for="snote">Session notes</label><textarea id="snote" class="in" rows="7" data-in="sNote" placeholder="What clicked? What's still confusing? What should next session start with?">${esc(ss.note)}</textarea><div class="row" style="margin-top:14px"><button class="btn ghost danger" data-act="sessDiscard">Discard</button><span class="sp"></span><button class="btn pri" data-act="sessSave">Save to history</button></div><p class="tiny dim" style="margin-top:8px">Focused minutes are already in your diary either way.</p></div></div>`}
  const pomo=TM.phase!=='free',brk=TM.phase==='short'||TM.phase==='long';
  return`<div class="ph"><div><h1>${brk?'Break time':'Studying'}</h1><p class="mute">${ss.subject?`${dot(ss.subject)} ${esc(subjName(ss.subject))}`:'No subject'}${ss.topic?' · '+esc(topicName(ss.topic)):''} · ${esc(ss.method)}</p></div><span class="sp"></span><button class="btn" data-act="sessFinish">Finish session</button></div>
  <div class="two"><div class="card" style="text-align:center;padding:28px 20px">
    <div class="sring"><svg viewBox="0 0 240 240"><circle class="bgc" cx="120" cy="120" r="108"/><circle class="fg" id="sringfg" cx="120" cy="120" r="108" stroke-dasharray="678.6" stroke-dashoffset="678.6"/></svg><div class="mid"><span class="tphase${brk?' b':''}" id="tphase">${PHASE_NAME[TM.phase]}${TM.state==='pause'?' · paused':''}</span><span class="clock" id="tclock">00:00</span><span class="tiny mute" id="tsub" style="margin-top:6px"></span></div></div>
    <p class="mute small" style="margin-top:16px;min-height:42px">${brk?'No screens. Walk, water, stretch. Your brain is still sorting what you just learned.':'One task. Phone in another room, not face down on the desk.'}</p>
    <div class="row" style="justify-content:center;margin-top:8px"><button class="btn pri" style="min-width:130px" data-act="tmToggle">${TM.state==='run'?'Pause':'Resume'}</button>${pomo?`<button class="btn" data-act="tmSkip">Skip to ${TM.phase==='focus'?'break':'focus'}</button>`:''}</div>
    <p class="tiny dim" style="margin-top:14px">Focused this session: <b id="tfocus">${fmtDur(ss.secs)}</b>${pomo?` · block ${TM.cycle+1}`:''}</p></div>
  <div class="stack"><div class="card"><h3>Study now</h3><p class="mute small" style="margin-bottom:12px">${METHOD_KIND[ss.method]?`Opens ${esc(ss.method)} on ${ss.topic?'this topic':ss.subject?'this subject':'all your cards'}. The timer keeps running, and finished rounds are added to your tasks.`:'Work on your own; tick tasks off as you go.'}</p>${METHOD_KIND[ss.method]||ss.method==='Notes'||ss.method==='Mind map'?`<button class="btn pri" data-act="sessStudy">Open ${esc(ss.method)}</button>`:''}</div>
  <div class="card"><h3>Tasks for this session</h3><div class="row"><input class="in" style="flex:1" data-in="sTask" placeholder="e.g. Finish questions 1–10" maxlength="140" value="${esc(ui.stask||'')}"><button class="btn" data-act="sAddTask">Add</button></div><div class="taskl">${ss.tasks.map((x,i)=>`<label><input type="checkbox" class="cbx" data-in="sTaskDone" data-i="${i}"${x.done?' checked':''}> ${esc(x.t)}</label>`).join('')||'<p class="mute small" style="margin-top:8px">No tasks yet. Small, checkable steps work best.</p>'}</div></div>
  ${(()=>{const g=S.cantdo.find(x=>x.id===S.goal&&!x.done);return g?`<div class="gnow" style="margin:0"><p class="small" style="font-weight:700;color:#ff8cc3">This session's finish line</p><p class="gt">I can't ${esc(g.text)} yet.</p><button class="btn sm" style="margin-top:8px" data-act="goalDone" data-id="${g.id}">I can do it now</button></div>`:''})()}</div></div>`}
function histHtml(n){const H=S.sessions.slice(-n).reverse();if(!H.length)return'';
  return`<h2 style="margin-top:28px">Recent sessions</h2><div class="card" style="margin-top:12px;padding:6px 20px">${H.map(x=>`<div class="hist"><span class="d">${fmtDur(x.secs)}</span><div><b>${x.subject?dot(x.subject)+' '+esc(subjName(x.subject)):'No subject'}${x.topic?' · '+esc(topicName(x.topic)):''}</b><div class="tiny mute">${fmtDT(x.start)} · ${esc(x.method)} · ${x.tasks.filter(t=>t.done).length}/${x.tasks.length} tasks${x.note?` · “${esc(x.note.slice(0,80))}${x.note.length>80?'…':''}”`:''}</div></div><button class="iconb" data-act="delSession" data-id="${x.id}" aria-label="Delete session" title="Delete">${icon('x')}</button></div>`).join('')}</div>${S.sessions.length>n?`<p class="small" style="margin-top:8px"><a href="#stats">See all in Stats</a></p>`:''}`}

// =================== views: stats ===================
function vStats(){
  const t=today();const logs=Object.entries(S.log);const totS=logs.reduce((a,[,L])=>a+(L.s||0),0);const totC=logs.reduce((a,[,L])=>a+(L.r!=null?(L.c||0):0),0),totR=logs.reduce((a,[,L])=>a+(L.r||0),0);
  const days=[...Array(14)].map((_,i)=>addDays(t,i-13));const mins=days.map(d=>((S.log[d]||{}).s||0)/60);const goal=S.settings.dailyGoal;const mx=Math.max(goal,...mins,1)*1.08;
  const weeks=[...Array(8)].map((_,i)=>{const end=addDays(t,-(7-i)*7);let s=0,c=0,r=0;for(let j=0;j<7;j++){const L=S.log[addDays(end,-j)];if(L){s+=L.s||0;if(L.r!=null){c+=L.c||0;r+=L.r}}}return{end,m:s/60,acc:c?r/c:null,c}});const wmx=Math.max(1,...weeks.map(w=>w.m))*1.08;
  const bySub={};for(const x of S.sessions){const k=x.subject||'';bySub[k]=(bySub[k]||0)+(x.secs||0)}const subRows=Object.entries(bySub).sort((a,b)=>b[1]-a[1]);const smx=Math.max(1,...subRows.map(r=>r[1]));
  const res=S.results;const tAvg=res.length?res.reduce((a,r)=>a+r.score/Math.max(1,r.total),0)/res.length:null;
  let tn=0,td=0;for(const[,{t:tp}]of topicMap()){tn++;if(tp.done)td++}
  const subPerf=S.subjects.map(s=>({s,P:subjectPerf(s.id)})).filter(x=>x.P.st.a!=null).sort((a,b)=>a.P.st.a-b.P.st.a);
  const recs=recommend(8);
  const week=weekSecs();
  return`<div class="ph"><div><h1>Stats</h1><p class="mute">Everything here comes from your real saved sessions and answers.</p></div><span class="sp"></span><button class="btn" data-act="backup">Backup &amp; restore</button></div>
  <div class="stats"><div class="stat"><b>${fmtDur(totS)}</b><span>total focused time</span></div><div class="stat"><b>${fmtDur(week)}</b><span>this week · ${fmtDur(week/7)}/day avg</span></div><div class="stat"><b>${totC?pct(totR/totC):'–'}</b><span>answers right (${totC} tracked)</span></div><div class="stat"><b>${tAvg==null?'–':pct(tAvg)}</b><span>test average (${res.length})</span></div></div>
  <div class="card" style="margin-top:16px"><div class="row" style="align-items:flex-start"><div style="flex:1;min-width:240px"><h3>Streak</h3><div class="row" style="gap:22px;margin-top:6px"><div><div class="disp" style="font-size:30px">${streakNow()}</div><div class="tiny mute">current (days)</div></div><div><div class="disp" style="font-size:30px">${STK().best}</div><div class="tiny mute">best</div></div><div><div class="disp" style="font-size:30px">${STK().freezes}</div><div class="tiny mute">freezes</div></div><div><div class="disp" style="font-size:30px">${STK().bestCombo}</div><div class="tiny mute">best combo</div></div></div><p class="tiny mute" style="margin-top:10px">A day counts once you answer ${GOAL} questions. Every 7 days in a row earns a freeze (max 2) that saves a missed day.</p></div><div style="flex:2;min-width:280px">${heatmap()}</div></div></div>
  <div class="two" style="margin-top:16px"><div class="card"><h3>Last 14 days</h3><p class="tiny mute" style="margin:-4px 0 6px">Focused minutes per day · dashed line is your ${goal}-minute goal</p><div class="bars">${days.map((d,i)=>`<div class="bc${d===t?' today':''}" title="${fmtDate(d)}: ${Math.round(mins[i])} min"><span class="bv" style="bottom:calc(${mins[i]/mx*100}% + 2px)">${mins[i]>=1?Math.round(mins[i]):''}</span><i style="height:${mins[i]/mx*100}%"></i></div>`).join('')}<div class="goalline" style="bottom:${goal/mx*100}%"><span>goal</span></div></div><div class="blabels">${days.map((d,i)=>`<span>${i%2?'':pd(d).getDate()}</span>`).join('')}</div></div>
  <div class="card"><h3>Weekly progress</h3><p class="tiny mute" style="margin:-4px 0 6px">Minutes per week, with % of answers right underneath</p><div class="bars">${weeks.map(w=>`<div class="bc b" title="Week ending ${fmtDate(w.end)}: ${Math.round(w.m)} min"><span class="bv" style="bottom:calc(${w.m/wmx*100}% + 2px)">${w.m>=1?Math.round(w.m):''}</span><i style="height:${w.m/wmx*100}%"></i></div>`).join('')}</div><div class="blabels">${weeks.map(w=>`<span>${fmtDate(w.end)}</span>`).join('')}</div><div class="blabels" style="margin-top:2px;color:var(--mute)">${weeks.map(w=>`<span>${w.acc==null?'–':pct(w.acc)}</span>`).join('')}</div></div></div>
  <div class="two" style="margin-top:16px"><div class="card"><h3>Study time by subject</h3>${subRows.length?subRows.map(([k,s])=>`<div class="hbar"><span class="k">${k?dot(k):''}${esc(k?subjName(k)||'Deleted subject':'No subject')}</span><span class="tr"><i style="width:${s/smx*100}%;background:${k?subjColor(k):'#6b6b84'};box-shadow:0 0 8px ${k?subjColor(k):'transparent'}"></i></span><span class="v">${fmtDur(s)}</span></div>`).join(''):'<p class="mute small">Finish a study session with a subject picked to see this.</p>'}</div>
  <div class="card"><h3>Weakest subjects</h3><p class="tiny mute" style="margin:-4px 0 6px">% right on recent answers</p>${subPerf.length?subPerf.map(({s,P})=>`<div class="hbar"><a class="k" href="#subject-${s.id}" style="color:var(--ink);text-decoration:none">${dot(s.id)}${esc(s.name)}</a><span class="tr"><i style="width:${P.st.a*100}%;background:${P.st.a>=.85?'var(--blue)':P.st.a>=.6?'var(--mid)':'var(--bad)'}"></i></span><span class="v">${pct(P.st.a)}${trendTxt(P.st.tr)}</span></div>`).join(''):'<p class="mute small">Link sets to subjects and answer some questions to see this.</p>'}</div></div>
  <div class="two" style="margin-top:16px"><div class="card"><h3>Topics that need practice</h3>${recList(recs)}</div>
  <div class="card"><h3>Topics completed</h3><div class="ringw" style="margin-bottom:10px">${ring(tn?td/tn:0,tn?Math.round(td/tn*100)+'%':'–',96)}<p class="mute small">${td} of ${tn} topics marked done.</p></div>${S.subjects.map(s=>{let a=0,b=0;for(const c of s.chapters)for(const x of c.topics){a++;if(x.done)b++}return a?`<div class="hbar"><span class="k">${dot(s.id)}${esc(s.name)}</span><span class="tr"><i style="width:${b/a*100}%;background:${subjColor(s.id)}"></i></span><span class="v">${b}/${a}</span></div>`:''}).join('')}</div></div>
  <div class="two" style="margin-top:16px"><div class="card"><h3>Recent tests</h3>${res.length?res.slice(-8).reverse().map(r=>`<div class="hbar"><span class="k">${esc(r.name)}</span><span class="tr"><i style="width:${r.score/Math.max(1,r.total)*100}%;background:var(--pink)"></i></span><span class="v">${Math.round(r.score/Math.max(1,r.total)*100)}% · ${fmtDate(dstr(new Date(r.at)))}</span></div>`).join(''):'<p class="mute small">Take a test from <a href="#tests">Tests</a> or any set.</p>'}</div>
  <div class="card"><h3>Study history</h3>${S.sessions.length?S.sessions.slice(-12).reverse().map(x=>`<div class="hist" style="padding:9px 0"><span class="d" style="font-size:16px">${fmtDur(x.secs)}</span><div><b class="small">${x.subject?esc(subjName(x.subject)):'No subject'}${x.topic?' · '+esc(topicName(x.topic)):''}</b><div class="tiny mute">${fmtDT(x.start)} · ${esc(x.method)}</div></div><span></span></div>`).join(''):'<p class="mute small">Saved sessions show up here. <a href="#session">Start one</a>.</p>'}</div></div>`}

// =================== views: mistakes ===================
function vMistakes(){
  let its=allItems().filter(it=>it.c.mist).sort((a,b)=>(b.c.cm-a.c.cm)||((b.c.lw||'')>(a.c.lw||'')?1:(b.c.lw||'')<(a.c.lw||'')?-1:0));
  const subs=[...new Set(its.map(it=>it.s.folder||''))];
  if(ui.msub==='-')its=its.filter(it=>!it.s.folder);else if(ui.msub)its=its.filter(it=>it.s.folder===ui.msub);
  const total=allItems().filter(it=>it.c.mist).length;const cm=its.filter(it=>it.c.cm).length;
  if(!total)return`<div class="ph"><div><h1>Mistake notebook</h1></div></div>${emptyBox('mistakes','Nothing in here','Every question you miss, in any mode, lands here automatically with the correct answer and space for your own explanation. It leaves after you get it right twice in a row.')}`;
  return`<div class="ph"><div><h1>Mistake notebook</h1><p class="mute">${plural(its.length,'card')}${cm?` · <b style="color:#ff8cc3">${cm} confident ${cm===1?'miss':'misses'}</b> (you bet 7+ and were wrong; fix these first)`:''}. A card leaves after you get it right twice in a row.</p></div><span class="sp"></span><button class="btn" data-act="study" data-mode="flash" data-scope="mist">Flashcards</button><button class="btn pri" data-act="study" data-mode="learn" data-scope="mist">Learn round</button></div>
  <div class="chips" style="margin-bottom:6px"><button class="chip" aria-pressed="${!ui.msub}" data-act="msub" data-id="">All (${total})</button>${subs.map(k=>`<button class="chip" aria-pressed="${ui.msub===(k||'-')}" data-act="msub" data-id="${k||'-'}">${k?dot(k)+esc(subjName(k)):'No subject'}</button>`).join('')}</div>
  <div style="margin-top:10px">${its.slice(0,ui.mlim||60).map(it=>`<div class="mrow" data-sid="${it.s.id}" data-cid="${it.c.id}"><div><div class="row small" style="gap:6px;margin-bottom:4px"><span class="badge">${it.s.folder?dot(it.s.folder):''}${esc(it.s.name)}</span>${it.c.cm?'<span class="badge pink">confident miss</span>':''}${it.c.lw?`<span class="mute">missed ${fmtDate(it.c.lw)}</span>`:''}</div><div style="font-weight:600;overflow-wrap:anywhere">${esc(it.c.q)}</div><div class="small" style="margin-top:2px;overflow-wrap:anywhere"><span class="mute">Correct answer:</span> <b style="color:#8fd6ff">${esc(it.c.ch?`${String.fromCharCode(65+it.c.ai)}) ${it.c.a}`:it.c.a)}</b></div><textarea class="in" rows="2" style="margin-top:8px;min-height:44px" data-in="mFool" placeholder="Your explanation: why is that the answer, and what fooled you?" maxlength="400">${esc(it.c.fool)}</textarea></div><div><button class="btn sm ghost" data-act="clearMist">Remove</button></div></div>`).join('')}</div>${its.length>(ui.mlim||60)?`<div class="row" style="justify-content:center;margin-top:14px"><button class="btn" data-act="moreMist">Show ${Math.min(60,its.length-(ui.mlim||60))} more of ${its.length}</button></div>`:''}`}

// =================== study engine ===================
let ST=null;
function scopeItems(scope,id){
  if(scope==='set'){const s=S.sets[id];return s?items(s):[]}
  if(scope==='topic')return setsOfTopic(id).flatMap(items);
  if(scope==='subject')return setsOfSubject(id).flatMap(items);
  if(scope==='mist')return allItems().filter(it=>it.c.mist);
  if(scope==='task'){const k=S.tasks.find(x=>x.id===id);return k?(k.sets||[]).filter(x=>S.sets[x]).flatMap(x=>items(S.sets[x])):[]}
  return allItems()}
function scopeName(scope,id){return scope==='set'?(S.sets[id]||{}).name||'Set':scope==='topic'?topicName(id)||'Topic':scope==='subject'?subjName(id)||'Subject':scope==='mist'?'Mistakes':scope==='task'?((S.tasks.find(x=>x.id===id)||{}).title||'Task'):'All cards'}
function openStudy(st){ST=st;$('#study').hidden=false;document.body.style.overflow='hidden';drawStudy();$('#study').scrollTop=0}
function closeStudy(){if(ST&&ST.summary&&TM.sess&&(TM.state==='run'||TM.state==='pause')){TM.sess.tasks.push({t:ST.summary,done:true})}ST=null;$('#study').hidden=true;$('#study').innerHTML='';document.body.style.overflow='';render()}
function head(title,extra=''){return`<div class="shead"><button class="iconb" data-act="closeStudy" aria-label="Close (Esc)" title="Close (Esc)">${icon('x')}</button><h2>${esc(title)}</h2><span class="sp"></span>${comboPill()}${TM.state==='run'||TM.state==='pause'?`<span class="pill" id="spill"></span>`:''}${extra}</div>`}
function answerPool(pool){const seen=new Set(),out=[];for(const it of pool){const a=it.c.a;const k=norm(a);if(k&&!seen.has(k)){seen.add(k);out.push(a)}}return out}
function priority(pool){const t=today();const pri=it=>(it.c.mist?0:1)*8e6+(isDue(it.c,t)?0:1)*4e6+(it.c.diff==='hard'?0:1)*2e6+(isNew(it.c)?0:1)*1e6+(it.c.box||0)*1e5+Math.random()*9e4;return pool.map(it=>({it,p:pri(it)})).sort((a,b)=>a.p-b.p).map(x=>x.it)}
function makeQ(it,ans,force){const c=it.c;
  if(c.ch&&c.ch.length>1&&force!=='tf'){const ord=shuffle(c.ch.map((_,i)=>i));return{it,type:'mc',prompt:c.q,opts:ord.map(i=>c.ch[i]),ans:ord.indexOf(c.ai)}}
  const k=norm(c.a);const others=ans.filter(a=>norm(a)!==k);
  let type=force||((c.box||0)<2&&others.length>=3?'mc':'typed');
  if(type==='mc'&&others.length<3)type='typed';if(type==='tf'&&!others.length)type=c.ch?'mc':'typed';
  if(type==='mc'&&c.ch){const ord=shuffle(c.ch.map((_,i)=>i));return{it,type:'mc',prompt:c.q,opts:ord.map(i=>c.ch[i]),ans:ord.indexOf(c.ai)}}
  if(type==='mc'){const opts=shuffle([c.a,...shuffle(others).slice(0,3)]);return{it,type,prompt:c.q,opts,ans:opts.indexOf(c.a)}}
  if(type==='tf'){const tr=Math.random()<.5;return{it,type,prompt:c.q,shown:tr?c.a:shuffle(others)[0],ans:tr}}
  return{it,type:'typed',prompt:c.q,ans:c.a}}
function drawStudy(){const k=ST.kind;$('#study').innerHTML=`<div class="sin">${({flash:dFlash,recall:dRecall,trecall:dTRecall,learn:dLearn,test:dTest,match:dMatch,blurt:dBlurt,math:dMath,daily:dDaily})[k]()}</div>`;const f=$('#study [data-focus]');if(f)f.focus();tick()}
function startStudy(kind,scope,id){
  const pool=scopeItems(scope,id),name=scopeName(scope,id);
  if(!pool.length){toast('No cards here yet. Link a set to it or add cards first.');return}
  if(kind==='flash')openStudy({kind,name,phase:scope==='set'?'setup':'run',pool,fscope:pool.some(it=>isDue(it.c)||isNew(it.c))?'due':'all',shuf:true,...(scope==='set'?{}:flashQueue(priority(pool),'all',false))});
  else if(kind==='recall')openStudy({kind,name,q:priority(pool).slice(0,30),i:0,shown:false,text:'',cnt:[0,0,0,0],missed:[]});
  else if(kind==='learn')openStudy(newRound({kind,name,pool,ans:answerPool(pool),rn:0}));
  else if(kind==='test')openStudy({kind,name,phase:'setup',pool,ans:answerPool(pool),n:Math.min(20,pool.length),types:{mc:true,typed:true,tf:true},mins:0,testId:''});
  else if(kind==='match'){const ok=pool.filter(it=>it.c.q.length<=140&&it.c.a.length<=140);if(new Set(ok.map(it=>norm(it.c.a))).size<3){toast('Match needs at least 3 short cards with different answers.');return}openStudy(newMatch({kind,name,pool:ok,key:scope+':'+(id||'')}))}
  else if(kind==='blurt'){const seen=new Set();const keys=pool.map(it=>({it,k:blurtKey(it.c)})).filter(x=>{if(!x.k)return false;const n=norm(x.k);if(seen.has(n))return false;seen.add(n);return true});if(!keys.length){toast('Blurt needs cards with short terms or answers.');return}openStudy({kind,name,phase:'write',keys,text:''})}}
const RATE=[['Forgot','again today'],['Hard','tomorrow'],['Good','spaced out'],['Easy','much later']];
const rateBtns=act=>`<div class="rate">${RATE.map(([t,s],i)=>`<button class="btn r${i}" data-act="${act}" data-q="${i}">${t}<small>${i+1} · ${s}</small></button>`).join('')}</div>`;
// flashcards
function flashQueue(pool,sc,shuf){const t=today();let q=pool;
  if(sc==='due')q=pool.filter(it=>isDue(it.c,t)||isNew(it.c));else if(sc==='star')q=pool.filter(it=>it.c.star);else if(sc==='mist')q=pool.filter(it=>it.c.mist);else if(sc==='hard')q=pool.filter(it=>it.c.diff==='hard');
  return{q:shuf?shuffle(q):q.slice(),i:0,flipped:false,bet:null,betv:5,cnt:[0,0,0,0],missed:[]}}
function dFlash(){
  if(ST.phase==='setup'){const t=today(),p=ST.pool;const n={all:p.length,due:p.filter(it=>isDue(it.c,t)||isNew(it.c)).length,hard:p.filter(it=>it.c.diff==='hard').length,star:p.filter(it=>it.c.star).length,mist:p.filter(it=>it.c.mist).length};
    const L=[['due','Due and new'],['all','All cards'],['hard','Difficult'],['star','Starred'],['mist','Mistakes']];
    return head('Flashcards · '+ST.name)+`<div class="card stack"><h3>Which cards?</h3>${L.map(([k,t])=>`<label class="check"><input type="radio" name="fs" data-in="fscope" value="${k}"${ST.fscope===k?' checked':''}${n[k]?'':' disabled'}> ${t} <span class="mute">(${n[k]})</span></label>`).join('')}<label class="check"><input type="checkbox" data-in="fshuf"${ST.shuf?' checked':''}> Shuffle</label><label class="check"><input type="checkbox" data-in="betOn"${S.settings.bet?' checked':''}> Bet how sure I am before flipping</label><button class="btn pri" data-act="flashGo" data-focus>Start</button></div>`}
  if(ST.phase==='end'){const n=ST.cnt.reduce((a,b)=>a+b,0);ST.summary=`Flashcards · ${ST.name}: ${n} cards, ${n-ST.cnt[0]} remembered`;return endScreen('Flashcards done',`${n-ST.cnt[0]}/${n}`,`${ST.cnt[3]} easy · ${ST.cnt[2]} good · ${ST.cnt[1]} hard · ${ST.cnt[0]} forgot`,ST.missed,'flashAgain')}
  const it=ST.q[ST.i];const c=it.c;const bet=S.settings.bet;const n=ST.q.length;
  const long=(c.q.length>140||(c.ch&&c.ch.join('').length>200))?' sm':'';const longB=c.a.length>140?' sm':'';
  const front=`${esc(c.q)}${c.ch?`<ol>${c.ch.map((o,j)=>`<li><b>${String.fromCharCode(65+j)})</b> ${esc(o)}</li>`).join('')}</ol>`:''}`;
  const backTxt=c.ch?`${String.fromCharCode(65+c.ai)}) ${esc(c.a)}`:esc(c.a);
  const needBet=bet&&ST.bet==null&&!ST.flipped;
  return head('Flashcards · '+ST.name,`<span class="small mute">${ST.i+1} / ${n}</span><button class="iconb${c.star?' on':''}" data-act="starCur" aria-label="Star" title="Star">${starIc(c.star)}</button>`)+`<div class="prog"><i style="width:${ST.i/n*100}%"></i></div>
  <div class="fc${ST.flipped?' flip':''}" data-act="flip" role="button" aria-label="Flip card" tabindex="0" data-focus><div class="fci"><div class="face front${long}"><span class="lab">FRONT${c.diff?` · ${c.diff}`:''}</span><div>${front}</div></div><div class="face back${longB}"><span class="lab">ANSWER</span><div>${backTxt}</div></div></div></div>
  ${needBet?`<div class="betbox"><span class="small" style="font-weight:600">How sure are you?</span><input type="range" min="0" max="10" step="1" value="${ST.betv}" data-in="bet" aria-label="Confidence 0 to 10"><span class="betv" id="betv">${ST.betv}</span><button class="btn pri" data-act="lockBet">Lock in &amp; flip</button></div><p class="tiny mute" style="margin-top:8px">Guess the answer in your head first. Space locks your bet and flips.</p>`
  :ST.flipped?`${ST.bet!=null?`<p class="small mute" style="margin-top:12px;text-align:center">You bet <b style="color:var(--pink)">${ST.bet}/10</b>.</p>`:''}${rateBtns('fgrade')}`
  :`<p class="tiny mute" style="margin-top:12px;text-align:center">Tap the card or press space to flip.</p>`}`}
function flip(){if(!ST||ST.kind!=='flash'||ST.phase!=='run')return;if(S.settings.bet&&ST.bet==null&&!ST.flipped){toast('Lock in your bet first, or turn bets off.');return}ST.flipped=!ST.flipped;drawStudy()}
function fgrade(q){const it=ST.q[ST.i];const b=ST.bet;grade(it,q,b);ST.cnt[q]++;
  if(q===0){ST.missed.push(it);if(b!=null&&b>=7)toast('Confident miss, flagged. These stick best once you fix them.')}
  ST.i++;ST.flipped=false;ST.bet=null;if(ST.i>=ST.q.length)ST.phase='end';drawStudy()}
function endScreen(title,big,line,missed,againAct){
  return head(title)+`<div class="card" style="text-align:center"><div class="big">${esc(big)}</div><p class="mute" style="margin-top:6px">${esc(line)}</p></div>
  ${missed.length?`<div class="card" style="margin-top:16px"><h3>Missed</h3>${missed.map(it=>`<div style="padding:10px 0;border-top:1px solid var(--line)"><div style="font-weight:600">${esc(it.c.q)}</div><div class="small"><span class="mute">Answer:</span> ${esc(it.c.a)}</div>${it.c.fool?`<div class="small" style="color:#ff9a80">Your note: ${esc(it.c.fool)}</div>`:''}</div>`).join('')}</div>`:''}
  <div style="margin-top:16px">${tqBox()}</div>
  <div class="row" style="margin-top:16px"><span class="sp"></span>${missed.length&&againAct?`<button class="btn" data-act="${againAct}">Go again on the missed</button>`:''}<button class="btn pri" data-act="closeStudy" data-focus>Done</button></div>`}
// active recall (cards)
function dRecall(){
  if(ST.i>=ST.q.length){const n=ST.cnt.reduce((a,b)=>a+b,0);ST.summary=`Active recall · ${ST.name}: ${n} questions`;return endScreen('Recall done',`${n-ST.cnt[0]}/${n}`,`${ST.cnt[3]} perfectly · ${ST.cnt[2]} mostly · ${ST.cnt[1]} partly · ${ST.cnt[0]} not at all`,ST.missed,'recallAgain')}
  const it=ST.q[ST.i],c=it.c,n=ST.q.length;
  return head('Active recall · '+ST.name,`<span class="small mute">${ST.i+1} / ${n}</span>`)+`<div class="prog"><i style="width:${ST.i/n*100}%"></i></div>
  <div class="qcard"><p class="lab">RECALL WITHOUT LOOKING</p><div class="qtext">${esc(c.q)}</div></div>
  ${ST.shown?`<div class="two" style="margin-top:16px"><div class="card"><p class="tiny mute" style="font-weight:700;margin-bottom:6px">YOU WROTE</p><div style="white-space:pre-wrap;overflow-wrap:anywhere">${ST.text.trim()?esc(ST.text):'<span class="dim">Nothing written. That\'s fine if you said it in your head.</span>'}</div></div><div class="card" style="box-shadow:var(--gB)"><p class="tiny" style="font-weight:700;margin-bottom:6px;color:var(--blue)">ANSWER</p><div style="font-size:18px;font-weight:600;overflow-wrap:anywhere">${esc(c.ch?`${String.fromCharCode(65+c.ai)}) ${c.a}`:c.a)}</div></div></div>
    <p class="small" style="margin-top:16px;font-weight:600">How well did you remember it?</p><div class="rate">${['Not at all','Partly','Mostly','Perfectly'].map((t,i)=>`<button class="btn r${i}" data-act="rgrade" data-q="${i}">${t}<small>${i+1}</small></button>`).join('')}</div>`
  :`<textarea class="in" style="margin-top:16px;min-height:140px;font-size:16.5px" data-in="rtext" data-focus placeholder="Explain it in your own words before you look (optional). Struggling here is what makes it stick.">${esc(ST.text)}</textarea><div class="row" style="margin-top:12px"><span class="tiny mute">Ctrl+Enter to reveal</span><span class="sp"></span><button class="btn pri" data-act="reveal">Reveal answer</button></div>`}`}
// active recall (topic)
function dTRecall(){const x=topicOf(ST.tid);if(!x)return head('Recall')+'<p class="mute">That topic is gone.</p>';const{s,ch,t}=x;
  if(ST.phase==='write')return head('Active recall · '+t.name)+`<div class="qcard"><p class="lab">${esc(s.name)} · ${esc(ch.name)}</p><div class="qtext">${esc(t.name)}</div><p class="mute small" style="margin-top:10px">Without looking at anything: write what this topic is about, the key terms, how the pieces connect, and an example.</p></div><textarea class="in" style="margin-top:16px;min-height:240px;font-size:16.5px" data-in="rtext" data-focus placeholder="Start writing from memory…">${esc(ST.text)}</textarea><div class="row" style="margin-top:12px"><span class="tiny mute">Ctrl+Enter to reveal</span><span class="sp"></span><button class="btn pri" data-act="treveal">Reveal my notes &amp; cards</button></div>`;
  if(ST.phase==='done')return head('Active recall · '+t.name)+`<div class="card" style="text-align:center"><div class="big">${['None','Some','Most','All'][ST.v]}</div><p class="mute">Saved to ${esc(t.name)}. It feeds the topic's strength and your review list.</p></div><div style="margin-top:16px">${tqBox()}</div><div class="row" style="margin-top:16px"><span class="sp"></span><button class="btn pri" data-act="closeStudy" data-focus>Done</button></div>`;
  const notes=Object.values(S.notes).filter(n=>n.topic===ST.tid);const cards=cardsOfTopic(ST.tid).filter(live).slice(0,40);
  return head('Active recall · '+t.name)+`<div class="two"><div class="card"><p class="tiny mute" style="font-weight:700;margin-bottom:6px">YOU WROTE</p><div style="white-space:pre-wrap;overflow-wrap:anywhere">${ST.text.trim()?esc(ST.text):'<span class="dim">Nothing written.</span>'}</div></div>
  <div class="card" style="box-shadow:var(--gB)"><p class="tiny" style="font-weight:700;margin-bottom:6px;color:var(--blue)">YOUR MATERIAL</p>${notes.length?notes.slice(0,3).map(n=>`<h3 style="margin:8px 0 4px">${esc(n.title||'Untitled note')}</h3><div class="notebody">${sanitize(n.html)}</div>`).join(''):''}${cards.length?`<div style="margin-top:10px">${cards.map(c=>`<div style="padding:6px 0;border-top:1px solid var(--line)"><b class="small">${esc(c.q)}</b><div class="small mute">${esc(c.a)}</div></div>`).join('')}</div>`:''}${!notes.length&&!cards.length?'<p class="mute small">Nothing is linked to this topic yet. Link a note or a set to it so you have something to check against.</p>':''}</div></div>
  <p class="small" style="margin-top:16px;font-weight:600">How much did you get?</p><div class="rate">${['Almost none','Some','Most','All of it'].map((x,i)=>`<button class="btn r${i}" data-act="tgrade" data-q="${i}">${x}<small>${i+1}</small></button>`).join('')}</div>`}
// learn
function newRound(st){const pick=priority(st.pool).slice(0,10);
  st.rn=(st.rn||0)+1;st.phase='run';st.queue=pick.map(it=>({it,retry:0}));st.qi=0;st.first=new Map();st.size=pick.length;st.missed=[];st.done=false;st.typed='';st.fool='';st.stuck=null;st.res=null;st.prev=null;st.pick=null;st.q=makeQ(pick[0],st.ans);return st}
function learnQ(){ST.q=makeQ(ST.queue[ST.qi].it,ST.ans);ST.done=false;ST.typed='';ST.fool='';ST.stuck=null;ST.res=null;ST.prev=null;ST.pick=null}
function dots(){const f=ST.first;const base=ST.queue.slice(0,ST.size);return`<div class="dots" aria-hidden="true">${base.map((x,i)=>`<i class="${f.has(x.it.c.id)?(f.get(x.it.c.id)?'ok':'bad'):''}${ST.qi===i?' cur':''}"></i>`).join('')}</div>`}
function dLearn(){
  if(ST.phase==='end'){const n=ST.size,ok=[...ST.first.values()].filter(Boolean).length,p=n?ok/n:0;ST.summary=`Learn · ${ST.name}: round ${ST.rn}, ${ok}/${n} first try`;
    const adv=p>=.9?['Too easy.',`${ok} of ${n} means this level is done. Move on to harder material or a new set.`]:p>=.6?['Right level.',`${ok} of ${n} is the sweet spot: hard, but doable. Keep going at this level.`]:['The gap is further back.',`${ok} of ${n} usually means something earlier is missing. Read your notes on what you missed below, and go back over the basics they depend on.`];
    return head('Learn · '+ST.name)+`<div class="card" style="text-align:center"><p class="mute small" style="font-weight:600">Round ${ST.rn}</p><div class="big">${ok}/${n}</div><p class="mute">right on the first try</p><div class="advice" style="text-align:left"><b class="disp" style="font-size:19px">${adv[0]}</b><p style="margin-top:4px">${adv[1]}</p></div></div>
    ${ST.missed.length?`<div class="card" style="margin-top:16px"><h3>What you missed</h3>${ST.missed.map(it=>`<div style="padding:10px 0;border-top:1px solid var(--line)"><div style="font-weight:600">${esc(it.c.q)}</div><div class="small"><span class="mute">Answer:</span> ${esc(it.c.a)}</div>${it.c.fool?`<div class="small" style="color:#ff9a80">Your note: ${esc(it.c.fool)}</div>`:''}</div>`).join('')}</div>`:''}
    <div style="margin-top:16px">${tqBox()}</div>
    <div class="row" style="margin-top:16px"><span class="sp"></span><button class="btn" data-act="closeStudy">Done</button><button class="btn pri" data-act="nextRound" data-focus>Next round</button></div>`}
  const q=ST.q,c=q.it.c,res=ST.res;
  let body='';
  if(q.type==='mc')body=q.opts.map((o,i)=>{let cl='';if(ST.done){if(i===q.ans)cl=' ok';else if(i===ST.pick)cl=' bad'}return`<button class="opt${cl}" data-act="lAns" data-i="${i}"${ST.done?' disabled':''}><span class="k">${i+1}</span><span>${esc(o)}</span></button>`}).join('');
  else if(q.type==='tf')body=`<div class="qcard" style="margin-top:12px;padding:18px"><p class="lab">IS THIS THE ANSWER?</p><div class="qtext" style="font-size:20px">${esc(q.shown)}</div></div>`+[['True',true],['False',false]].map(([t,v],i)=>`<button class="opt${ST.done?(v===q.ans?' ok':v===ST.pick?' bad':''):''}" data-act="lAns" data-i="${v?1:0}"${ST.done?' disabled':''}><span class="k">${i+1}</span><span>${t}</span></button>`).join('');
  else body=`<div style="margin-top:14px"><input class="in" style="font-size:18px;min-height:52px" data-in="typed" placeholder="Type the answer" value="${esc(ST.typed)}"${ST.done?' disabled':' data-focus'} autocomplete="off" autocapitalize="off" spellcheck="false"></div>${ST.done?'':`<div class="row" style="margin-top:12px"><button class="btn pri" data-act="lCheck">Check</button><button class="btn" data-act="stuckOpen">I'm stuck</button><button class="btn ghost" data-act="lDunno">Don't know</button></div>`}`;
  let fb='';
  if(ST.done){fb=res?`<div class="fb ok"><b class="disp" style="font-size:19px">Got it.</b>${q.type==='typed'&&norm(ST.typed)!==norm(c.a)?`<div class="ans small">Exact answer: ${esc(c.a)}</div>`:''}</div>`
    :`<div class="fb bad"><b class="disp" style="font-size:19px">Not quite.</b><div class="ans"><span class="mute small">Correct answer:</span> ${esc(c.ch?`${String.fromCharCode(65+c.ai)}) ${c.a}`:c.a)}</div>${q.type==='typed'&&ST.typed?`<div class="small mute" style="margin-top:4px">You wrote: ${esc(ST.typed)}</div><button class="btn sm" style="margin-top:8px" data-act="lOverride">I was right, count it</button>`:''}<label class="f" style="margin-top:12px">Your explanation: what fooled you? (optional, saved to the mistake notebook)</label><input class="in" data-in="fool" placeholder="e.g. mixed up mitosis and meiosis" value="${esc(ST.fool||c.fool||'')}" data-focus maxlength="400"></div>`;
    fb+=`<div class="row" style="margin-top:14px"><span class="sp"></span><button class="btn pri" data-act="lNext"${res?' data-focus':''}>Continue ↵</button></div>`}
  const st=ST.stuck;
  const stuck=st&&!ST.done?`<div class="stuck"><div class="row"><b class="disp" style="font-size:19px">Stuck? Fight it for a bit.</b><span class="sp"></span><span class="clk" id="sclk">${mmss((st.end-Date.now())/1000)}</span></div><ol class="small"><li>What exactly is it asking?</li><li>Can I try it with easier numbers or a simpler case?</li><li>Is there a small piece I can already answer?</li></ol>${st.h?`<p style="margin-top:10px"><span class="mute small">Hint:</span> <b>${esc(c.a.slice(0,Math.max(1,Math.ceil(c.a.length*st.h/4))))}…</b></p>`:''}<div class="row" style="margin-top:10px"><button class="btn sm" data-act="stuckHint">${st.h?'Bigger hint':'Show a hint'}</button><button class="btn sm ghost" data-act="stuckClose">Back to my answer</button></div><p class="tiny mute" style="margin-top:8px">Answers often show up around minute 6. Copying the answer right away teaches nothing.</p></div>`:'';
  const retry=ST.qi>=ST.size;
  return head('Learn · '+ST.name,`<span class="small mute">Round ${ST.rn}</span>`)+`<div style="margin-bottom:16px">${dots()}</div>
  <div class="qcard"><p class="lab">${retry?'<span style="color:var(--pink)">ONE MORE TRY</span> · ':''}${q.type==='mc'?'PICK THE ANSWER':q.type==='tf'?'TRUE OR FALSE':'TYPE THE ANSWER'}</p><div class="qtext">${esc(q.prompt)}</div></div>${body}${stuck}${fb}`}
function learnAnswer(ok,pick){if(ST.done)return;ST.pick=pick;ST.done=true;ST.res=ok;const e=ST.queue[ST.qi],id=e.it.c.id;
  if(!ST.first.has(id)){ST.first.set(id,ok);ST.prev={...e.it.c};grade(e.it,ok);if(!ok)ST.missed.push(e.it)}
  if(!ok&&e.retry<2)ST.queue.push({it:e.it,retry:e.retry+1});
  ST.stuck=null;drawStudy()}
function learnNext(){if(!ST.done)return;if(!ST.res&&ST.fool.trim()){const c=ST.q.it.c;c.fool=ST.fool.trim().slice(0,400);changed('set',ST.q.it.s.id)}
  ST.qi++;if(ST.qi>=ST.queue.length){ST.phase='end';drawStudy();return}learnQ();drawStudy()}
function learnCheck(){const v=ST.typed.trim();if(!v){toast('Type an answer, or tap "Don\'t know".');return}learnAnswer(typedOk(v,ST.q.ans))}
function learnOverride(){const e=ST.queue[ST.qi];const c=e.it.c;
  if(ST.prev&&ST.first.get(c.id)===false){Object.assign(c,ST.prev);const L=logDay();L.c=Math.max(0,(L.c||0)-1);ST.first.set(c.id,true);ST.missed=ST.missed.filter(x=>x!==e.it);grade(e.it,true)}
  for(let i=ST.queue.length-1;i>ST.qi;i--)if(ST.queue[i].it===e.it){ST.queue.splice(i,1);break}
  ST.res=true;drawStudy()}
// test
function dTest(){
  if(ST.phase==='setup'){const T=ST.types;const max=ST.pool.length;return head('Test · '+ST.name)+`<div class="card stack"><div><label class="f" for="tn">Questions (1–${max})</label><input id="tn" class="in" type="number" min="1" max="${max}" data-in="tn" value="${ST.n}"></div>
    <div><label class="f">Question types</label><label class="check"><input type="checkbox" data-in="tt" data-k="mc"${T.mc?' checked':''}> Multiple choice</label><label class="check"><input type="checkbox" data-in="tt" data-k="typed"${T.typed?' checked':''}> Written</label><label class="check"><input type="checkbox" data-in="tt" data-k="tf"${T.tf?' checked':''}> True / false</label></div>
    <div><label class="f" for="tm">Time limit</label><select id="tm" class="in" data-in="tmins">${[0,5,10,20,30,45].map(m=>`<option value="${m}"${m===ST.mins?' selected':''}>${m?m+' minutes':'No timer'}</option>`).join('')}</select></div><button class="btn pri" data-act="testGo" data-focus>Start test</button></div>`}
  const graded=ST.phase==='done';
  const qs=ST.qs.map((q,i)=>{const a=ST.a[i];let inner='';const ok=graded?ST.ok[i]:null;
    if(q.type==='mc')inner=q.opts.map((o,j)=>`<label class="o"${graded&&j===q.ans?' style="background:var(--blueT)"':graded&&String(j)===a&&!ok?' style="background:var(--badT)"':''}><input type="radio" name="t${i}" data-in="tans" data-i="${i}" value="${j}"${String(j)===a?' checked':''}${graded?' disabled':''}><span>${esc(o)}</span></label>`).join('');
    else if(q.type==='tf')inner=`<div style="margin:6px 0 4px;padding:10px 12px;border-radius:10px;background:var(--panel2);overflow-wrap:anywhere">${esc(q.shown)}</div>`+['true','false'].map(v=>`<label class="o"${graded&&String(q.ans)===v?' style="background:var(--blueT)"':graded&&a===v&&!ok?' style="background:var(--badT)"':''}><input type="radio" name="t${i}" data-in="tans" data-i="${i}" value="${v}"${a===v?' checked':''}${graded?' disabled':''}><span>${v==='true'?'True':'False'}</span></label>`).join('');
    else inner=`<input class="in" data-in="tans" data-i="${i}" value="${esc(a||'')}" placeholder="Your answer"${graded?' disabled':''} autocomplete="off" spellcheck="false">${graded&&!ok?`<div class="small" style="margin-top:6px"><span class="mute">Correct:</span> <b>${esc(q.ans)}</b> <button class="btn sm" data-act="tOverride" data-i="${i}">I was right</button></div>`:''}`;
    return`<div><div class="row" style="gap:8px"><span class="qn">${i+1} · ${q.type==='mc'?'MULTIPLE CHOICE':q.type==='tf'?'TRUE / FALSE':'WRITTEN'}</span>${graded?`<span class="badge ${ok?'ok':'bad'}">${ok?'right':'wrong'}</span>`:''}</div><div style="font-weight:600;font-size:17.5px;margin:6px 0;overflow-wrap:anywhere;white-space:pre-wrap">${esc(q.prompt)}</div>${inner}</div>`}).join('');
  const score=graded?ST.ok.filter(Boolean).length:0;
  if(graded)ST.summary=`Test · ${ST.name}: ${Math.round(score/ST.qs.length*100)}%`;
  return head('Test · '+ST.name,graded?'':ST.mins?`<span class="pill" id="tleft">${mmss((ST.end-Date.now())/1000)}</span>`:'')+
  (graded?`<div class="card" style="text-align:center;margin-bottom:10px"><div class="big">${Math.round(score/ST.qs.length*100)}%</div><p class="mute">${score} of ${ST.qs.length} right in ${fmtDur(ST.secs)}. Everything you missed is in the mistake notebook, and this result is saved.</p><div class="row" style="justify-content:center;margin-top:12px"><button class="btn" data-act="closeStudy">Done</button><button class="btn" data-act="testRetry">Retry same questions</button><button class="btn pri" data-act="testAgain">New questions</button></div></div>`:'')+
  `<div class="tlist">${qs}</div>${graded?`<div style="margin-top:16px">${tqBox()}</div>`:`<div class="row" style="margin-top:18px"><span class="sp"></span><span class="small mute">${ST.a.filter(x=>x!=null&&x!=='').length} of ${ST.qs.length} answered</span><button class="btn pri" data-act="testSubmit">Submit test</button></div>`}`}
function testBuild(){const ty=Object.keys(ST.types).filter(k=>ST.types[k]);if(!ty.length){toast('Pick at least one question type.');return false}
  const n=Math.max(1,Math.min(ST.pool.length,Math.round(+ST.n)||1));ST.n=n;
  const pick=shuffle(ST.pool).slice(0,n);ST.qs=pick.map((it,i)=>makeQ(it,ST.ans,ty[i%ty.length]));ST.a=ST.qs.map(()=>null);ST.ok=[];ST.prev=[];ST.phase='run';ST.sure=false;ST.t0=Date.now();ST.end=ST.mins?Date.now()+ST.mins*60000:0;return true}
function testSubmit(){ST.ok=ST.qs.map((q,i)=>{const a=ST.a[i];if(a==null||a==='')return false;if(q.type==='mc')return +a===q.ans;if(q.type==='tf')return(a==='true')===q.ans;return typedOk(a,q.ans)});
  ST.prev=ST.qs.map(q=>({...q.it.c}));ST.qs.forEach((q,i)=>grade(q.it,ST.ok[i]));ST.phase='done';ST.secs=Math.round((Date.now()-ST.t0)/1000);
  const ss=[...new Set(ST.qs.map(q=>q.it.s.folder||''))],tt=[...new Set(ST.qs.map(q=>q.it.s.topic||''))];const score=ST.ok.filter(Boolean).length;
  const r={id:uid(),test:ST.testId||'',name:ST.name,at:Date.now(),secs:ST.secs,score,total:ST.qs.length,subject:ss.length===1?ss[0]:'',topic:tt.length===1?tt[0]:''};S.results.push(r);ST.resId=r.id;changed('hist');
  drawStudy();$('#study').scrollTop=0}
// match
function newMatch(st){const seen=new Set(),pick=[];for(const it of shuffle(st.pool)){const a=norm(it.c.a),q=norm(it.c.q);if(seen.has(a)||seen.has(q))continue;seen.add(a);seen.add(q);pick.push(it);if(pick.length===6)break}st.tiles=shuffle(pick.flatMap(it=>[{id:it.c.id,k:'q',t:it.c.q},{id:it.c.id,k:'a',t:it.c.a}]));st.sel=null;st.gone=new Set();st.bad=null;st.start=Date.now();st.pen=0;st.fin=0;st.phase='run';return st}
function dMatch(){const best=S.best[ST.key];
  if(ST.phase==='end'){ST.summary=`Match · ${ST.name}: ${ST.fin.toFixed(1)}s`;return head('Match · '+ST.name)+`<div class="card" style="text-align:center"><div class="big">${ST.fin.toFixed(1)}s</div><p class="mute">${ST.pen?`includes ${ST.pen}s of penalties · `:''}${ST.newBest?'<b style="color:var(--pink)">New best!</b>':best?`best ${best.toFixed(1)}s`:''}</p><div class="row" style="justify-content:center;margin-top:14px"><button class="btn" data-act="closeStudy">Done</button><button class="btn pri" data-act="matchAgain" data-focus>Play again</button></div></div>`}
  return head('Match · '+ST.name,`<span class="pill" id="mtime">0.0s</span>`)+`<p class="small mute" style="margin-bottom:12px">Tap a term, then its answer. Wrong pairs add 1 second.${best?` Best: ${best.toFixed(1)}s.`:''}</p><div class="mgrid">${ST.tiles.map((t,i)=>`<button class="mt${t.k==='a'?' a':''}${ST.gone.has(t.id)?' gone':''}${ST.sel===i?' sel':''}${ST.bad&&ST.bad.includes(i)?' bad':''}" data-act="mPick" data-i="${i}">${esc(t.t)}</button>`).join('')}</div>`}
function matchPick(i){const t=ST.tiles[i];if(ST.gone.has(t.id))return;ST.bad=null;
  if(ST.sel==null)ST.sel=i;else if(ST.sel===i)ST.sel=null;else{const s=ST.tiles[ST.sel];
    if(s.id===t.id&&s.k!==t.k){ST.gone.add(t.id);ST.sel=null;if(ST.gone.size*2===ST.tiles.length){ST.fin=(Date.now()-ST.start)/1000+ST.pen;const b=S.best[ST.key];ST.newBest=!b||ST.fin<b;if(ST.newBest){S.best[ST.key]=+ST.fin.toFixed(2);changed('meta')}ST.phase='end'}}
    else{ST.bad=[ST.sel,i];ST.pen+=1;ST.sel=null}}
  drawStudy()}
// blurt
const STOP=new Set('the a an of and or to in on for with from by at as is are was were be been that this these those it its into than then which what when where who why how'.split(' '));
function blurtKey(c){const w=s=>s.trim()?s.trim().split(/\s+/).length:99;const q=c.q.trim();if(q&&!/\?\s*$/.test(q)&&w(q)<=4)return q;if(w(c.a)<=6)return c.a;if(w(q)<=6)return q;return null}
function blurtHit(text,key){const T=' '+norm(text)+' ',k=norm(key);if(!k)return false;if(T.includes(' '+k+' ')||T.includes(k))return true;const ws=k.split(' ').filter(x=>x.length>3&&!STOP.has(x));if(ws.length>=2)return ws.filter(x=>T.includes(x)).length/ws.length>=.75;return false}
function dBlurt(){
  if(ST.phase==='write')return head('Blurt · '+ST.name)+`<div class="card"><h3>Write everything you remember.</h3><p class="mute small" style="margin:0 0 12px">No peeking. Terms, definitions, how things connect, anything. Then compare it with the ${plural(ST.keys.length,'key term')} in this set.</p><textarea class="in" style="min-height:280px;font-size:16.5px" data-in="blurt" data-focus placeholder="Start writing…">${esc(ST.text)}</textarea><div class="row" style="margin-top:12px"><span class="small mute" id="bwc">${ST.text.trim()?ST.text.trim().split(/\s+/).length:0} words</span><span class="sp"></span><button class="btn pri" data-act="blurtCheck">Compare with my set</button></div></div>`;
  const hit=ST.keys.filter(x=>x.hit),miss=ST.keys.filter(x=>!x.hit);ST.summary=`Blurt · ${ST.name}: ${hit.length}/${ST.keys.length} terms`;
  return head('Blurt · '+ST.name)+`<div class="card" style="text-align:center"><div class="big">${hit.length}/${ST.keys.length}</div><p class="mute">key terms remembered</p></div>
  <div class="card" style="margin-top:16px"><h3 style="color:#ff9a80">You didn't mention (${miss.length})</h3><div class="found">${miss.map(x=>`<span class="badge bad">${esc(x.k)}</span>`).join('')||'<span class="mute">Nothing. You got them all.</span>'}</div>
  <h3 style="margin-top:20px;color:#8fd6ff">You remembered (${hit.length})</h3><div class="found">${hit.map(x=>`<span class="badge ok">${esc(x.k)}</span>`).join('')||'<span class="mute">None yet. That\'s normal on the first try.</span>'}</div>
  <p class="tiny mute" style="margin-top:14px">This checks words, not meaning: if you described something without the exact term, it counts as missed. Be honest with yourself.</p></div>
  <div class="row" style="margin-top:16px"><span class="sp"></span><button class="btn" data-act="closeStudy">Done</button>${miss.length?`<button class="btn pri" data-act="blurtDrill" data-focus>Flashcards on the ${miss.length} I forgot</button>`:''}</div>`}

// =================== global search ===================
const PAGES=[['today','Today'],['session','Study session'],['planner','Planner'],['subjects','Subjects'],['sets','Cards'],['notes','Notes'],['maps','Mind maps'],['tests','Practice tests'],['math','Math: graph, practice, formulas'],['mistakes','Mistake notebook'],['stats','Stats']];
function openSearch(){openModal(`<div class="srch"><div class="srow">${icon('search')}<input class="in" id="sq" placeholder="Search sets, cards, notes, topics, tasks…" autocomplete="off" spellcheck="false" autofocus aria-label="Search"><span class="kbd">Esc</span></div><div id="sres" class="sres" role="listbox"></div><p class="tiny dim" style="margin-top:10px">↑ ↓ to move · Enter to open</p></div>`,(b,d)=>{d.search=true;d.sel=0;const q=$('#sq',b);const go=()=>{d.sel=0;searchDraw(q.value)};q.addEventListener('input',go);go()});M.el.classList.add('top')}
function hl(t,q){t=String(t);if(!q)return esc(t);const i=t.toLowerCase().indexOf(q);if(i<0)return esc(t.length>120?t.slice(0,120)+'…':t);const a=Math.max(0,i-40);return(a?'…':'')+esc(t.slice(a,i))+'<mark>'+esc(t.slice(i,i+q.length))+'</mark>'+esc(t.slice(i+q.length,i+q.length+80))}
function searchDraw(raw){const q=raw.trim().toLowerCase();const R=[];const add=(g,h,title,sub,col)=>R.push({g,h,title,sub,col});
  if(!q){PAGES.forEach(([h,n])=>add('Go to','#'+h,esc(n),''));Object.values(S.sets).sort((a,b)=>(b.updated||0)-(a.updated||0)).slice(0,4).forEach(x=>add('Recent sets','#set-'+x.id,esc(x.name),plural(x.cards.length,'card'),x.folder));Object.values(S.notes).sort((a,b)=>(b.updated||0)-(a.updated||0)).slice(0,4).forEach(n=>add('Recent notes','#note-'+n.id,esc(n.title||'Untitled note'),'',n.subject))}
  else{PAGES.filter(([,n])=>n.toLowerCase().includes(q)).forEach(([h,n])=>add('Go to','#'+h,hl(n,q),''));
    S.subjects.filter(x=>x.name.toLowerCase().includes(q)).slice(0,5).forEach(x=>add('Subjects','#subject-'+x.id,hl(x.name,q),'',x.id));
    let n=0;for(const[,{s:sb,ch,t}]of topicMap()){if(n>=6)break;if(t.name.toLowerCase().includes(q)){n++;add('Topics','#subject-'+sb.id,hl(t.name,q),esc(sb.name+' · '+ch.name),sb.id)}}
    Object.values(S.sets).filter(x=>x.name.toLowerCase().includes(q)).slice(0,6).forEach(x=>add('Sets','#set-'+x.id,hl(x.name,q),plural(x.cards.length,'card'),x.folder));
    n=0;outer:for(const x of Object.values(S.sets))for(const c of x.cards){if(n>=8)break outer;if(c.q.toLowerCase().includes(q)||c.a.toLowerCase().includes(q)){n++;add('Cards','#set-'+x.id,hl(c.q,q),hl(c.a,q)+' · '+esc(x.name),x.folder)}}
    Object.values(S.notes).filter(x=>(x.title||'').toLowerCase().includes(q)||(x.tx||'').toLowerCase().includes(q)).slice(0,6).forEach(x=>add('Notes','#note-'+x.id,hl(x.title||'Untitled note',q),(x.tx||'').toLowerCase().includes(q)?hl(x.tx,q):'',x.subject));
    Object.values(S.maps).filter(m=>m.name.toLowerCase().includes(q)||m.nodes.some(nd=>(nd.t||'').toLowerCase().includes(q))).slice(0,4).forEach(m=>add('Mind maps','#map-'+m.id,hl(m.name,q),'',m.subject));
    S.tasks.filter(k=>k.title.toLowerCase().includes(q)).slice(0,5).forEach(k=>add('Planner','#planner',hl(k.title,q),k.due?dueLabel(k.due):'',k.subject))}
  const el=$('#sres');if(!el)return;M.data.res=R;M.data.sel=Math.min(M.data.sel,Math.max(0,R.length-1));
  if(!R.length){el.innerHTML=`<div class="sempty">Nothing matches “${esc(raw.trim())}”.</div>`;return}
  let g='',h='';R.forEach((r,i)=>{if(r.g!==g){g=r.g;h+=`<div class="sg">${esc(g)}</div>`}h+=`<a class="si${i===M.data.sel?' on':''}" href="${r.h}" data-i="${i}" role="option" aria-selected="${i===M.data.sel}">${r.col?dot(r.col):'<i class="dot" style="background:var(--line2);box-shadow:none"></i>'}<span><b>${r.title}</b>${r.sub?`<small>${r.sub}</small>`:''}</span></a>`});el.innerHTML=h}
function searchMove(d){const R=M.data.res||[];if(!R.length)return;M.data.sel=(M.data.sel+d+R.length)%R.length;$$('#sres .si').forEach((a,i)=>{a.classList.toggle('on',i===M.data.sel);a.setAttribute('aria-selected',String(i===M.data.sel));if(i===M.data.sel)a.scrollIntoView({block:'nearest'})})}
function searchGo(){const r=(M.data.res||[])[M.data.sel];if(!r)return;if(r.h==='#planner')ui.ptab='tasks';closeModal();if(location.hash===r.h)render();else location.hash=r.h}

// =================== actions ===================
const curSet=()=>{const r=route();return r.v==='set'?S.sets[r.id]:null};
const curSubj=()=>{const r=route();return r.v==='subject'?subj(r.id):null};
const cardOf=el=>{const s=curSet();const id=el.closest('[data-cid]')?.dataset.cid;return s&&id?s.cards.find(c=>c.id===id):null};
const chapOf=el=>{const s=curSubj();const id=el.closest('[data-ch]')?.dataset.ch;return s&&id?s.chapters.find(c=>c.id===id):null};
const topicEl=el=>{const id=el.closest('[data-tid]')?.dataset.tid;return id?topicOf(id):null};
function pasteDialog(target,sub){
  openModal(`<h2>${target?'Paste questions into this set':'New set from pasted questions'}</h2>
  <p class="mute small" style="margin:6px 0 12px">Paste numbered questions (with A) B) C) options and an "Answer:" line), or one card per line like <b>term - definition</b>. Ask any AI with the prompt for the best results.</p>
  ${target?'':`<div class="row" style="margin-bottom:10px"><input class="in" style="flex:2;min-width:180px" id="pName" placeholder="Set name, e.g. Bio unit 4" maxlength="120" autofocus><select class="in" style="flex:1;min-width:140px" id="pSub">${subjOptions(sub||(ui.sf&&ui.sf!=='-'?ui.sf:''))}</select></div>`}
  <textarea class="in" id="pText" rows="9" placeholder="1. What organelle makes ATP?
A) Nucleus
B) Mitochondria
C) Ribosome
D) Golgi body
Answer: B"${target?' autofocus':''}></textarea>
  <div class="row" style="margin-top:8px"><button class="btn sm" data-act="aiPrompt">Copy AI prompt</button><span class="sp"></span><span class="small mute" id="pCount">Nothing pasted yet</span></div>
  <div id="pPrev"></div>
  <div class="row" style="margin-top:16px"><span class="sp"></span><button class="btn" data-act="closeModal">Cancel</button><button class="btn pri" data-act="pasteAdd" id="pAdd" disabled>Add cards</button></div>`,(b,d)=>{d.target=target;d.res={cards:[],warn:[]};
    const ta=$('#pText',b);let t=null;ta.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(()=>pastePreview(b,d),180)})})}
function pastePreview(b,d){const r=parseCards($('#pText',b).value);d.res=r;const n=r.cards.length,mc=r.cards.filter(c=>c.ch).length;
  $('#pCount',b).innerHTML=n?`Found <b>${n}</b>: ${mc} multiple choice, ${n-mc} flashcards`:'No cards found yet';
  $('#pAdd',b).disabled=!n;$('#pAdd',b).textContent=n?`Add ${plural(n,'card')}`:'Add cards';
  $('#pPrev',b).innerHTML=(n?`<div class="pv">${r.cards.slice(0,200).map((c,i)=>`<div><span class="mute">${i+1}.</span><span class="q">${esc(c.q)}</span><span class="mute" style="margin-left:auto;flex:none;max-width:45%;text-align:right;overflow-wrap:anywhere">→ ${esc(c.ch?`${String.fromCharCode(65+c.ai)}) ${c.ch[c.ai]}`:c.a)}</span></div>`).join('')}${n>200?`<div class="mute">…and ${n-200} more</div>`:''}</div>`:'')+(r.warn.length?`<div class="warn">${r.warn.slice(0,6).map(esc).join('<br>')}${r.warn.length>6?`<br>…and ${r.warn.length-6} more skipped`:''}</div>`:'')}
function newNote(sub,topic){const n={id:uid(),title:'',subject:sub||'',topic:topic||'',html:'',tx:'',created:Date.now(),updated:Date.now()};S.notes[n.id]=n;changed('note',n.id);location.hash='note-'+n.id}
function err(id,msg){const e=$('#'+id);if(e)e.textContent=msg;return false}
const A={
  closeModal,closeStudy,
  mOk(){const f=M&&M.data.ok;closeModal();if(f)f()},
  hideBanner(){ui.hideBanner=true;render()},
  search(){openSearch()},
  petals(){S.settings.petals=!S.settings.petals;changed('meta');petalsApply();if(S.settings.petals&&matchMedia('(prefers-reduced-motion: reduce)').matches)toast('Your device asks for less motion, so keep an eye on whether the petals bother you.',4000)},
  // subjects
  newSubject(){subjModal(null)},
  editSubject(b){subjModal(subj(b.dataset.id))},
  pickColor(b){$$('.sw',M.el).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$('#sc',M.el).value=b.dataset.c},
  saveSubject(){const n=$('#sn').value.trim();if(!n)return err('snErr','Give the subject a name.');const c=$('#sc').value;const color=isHex(c)?c:PAL[0];
    if(S.subjects.some(s=>s.name.toLowerCase()===n.toLowerCase()&&s.id!==M.data.id))return err('snErr','You already have a subject with that name.');
    if(M.data.id){const s=subj(M.data.id);s.name=n;s.color=color}else{const s={id:uid(),name:n,color,chapters:[]};S.subjects.push(s);closeModal();changed('meta');location.hash='subject-'+s.id;return}
    changed('meta');closeModal();toast('Subject saved');render()},
  delSubject(b){const s=subj(b.dataset.id);confirmBox(`Delete "${s.name}"?`,`Its chapters and topics go too. Sets, notes and maps stay, just without a subject.`,'Delete subject',()=>{
    const tids=new Set();s.chapters.forEach(c=>c.topics.forEach(t=>tids.add(t.id)));S.subjects=S.subjects.filter(x=>x!==s);
    for(const x of Object.values(S.sets))if(x.folder===s.id){x.folder='';x.topic='';changed('set',x.id)}
    for(const x of Object.values(S.notes))if(x.subject===s.id){x.subject='';x.topic='';changed('note',x.id)}
    for(const x of Object.values(S.maps))if(x.subject===s.id){x.subject='';changed('map',x.id)}
    S.tasks.forEach(k=>{if(k.subject===s.id)k.subject=''});changed('meta');changed('plan');location.hash='subjects'})},
  addChapter(){const s=curSubj();const n=(ui.nch||'').trim();if(!n){toast('Name the chapter first.');const i=$('[data-in=newChapter]');if(i)i.focus();return}s.chapters.push({id:uid(),name:n.slice(0,80),topics:[]});ui.nch='';changed('meta');render()},
  delChapter(b){const s=curSubj(),ch=chapOf(b);if(!ch)return;const go=()=>{s.chapters=s.chapters.filter(c=>c!==ch);const ids=new Set(ch.topics.map(t=>t.id));for(const x of Object.values(S.sets))if(ids.has(x.topic)){x.topic='';changed('set',x.id)}for(const x of Object.values(S.notes))if(ids.has(x.topic)){x.topic='';changed('note',x.id)}changed('meta');render()};
    if(ch.topics.length)confirmBox(`Delete "${ch.name}"?`,`Its ${plural(ch.topics.length,'topic')} go too. Linked sets and notes stay.`,'Delete chapter',go);else go()},
  addTopic(b){const ch=chapOf(b);if(!ch)return;const n=(ui.nt[ch.id]||'').trim();if(!n){toast('Type a topic name first.');return}ch.topics.push({id:uid(),name:n.slice(0,100),done:'',diff:'',rec:[]});ui.nt[ch.id]='';changed('meta');render();const i=$(`[data-in="newTopic"][data-ch="${ch.id}"]`);if(i)i.focus()},
  delTopic(b){const x=topicEl(b);if(!x)return;const i=x.ch.topics.indexOf(x.t);x.ch.topics.splice(i,1);const ss=[],nn=[];for(const s of Object.values(S.sets))if(s.topic===x.t.id){s.topic='';ss.push(s);changed('set',s.id)}for(const n of Object.values(S.notes))if(n.topic===x.t.id){n.topic='';nn.push(n);changed('note',n.id)}changed('meta');render();
    undoToast(`Topic "${x.t.name.slice(0,40)}" deleted`,()=>{x.ch.topics.splice(i,0,x.t);ss.forEach(s=>{s.topic=x.t.id;changed('set',s.id)});nn.forEach(n=>{n.topic=x.t.id;changed('note',n.id)});changed('meta')})},
  tDiff(b){const x=topicEl(b);if(!x)return;x.t.diff=x.t.diff===b.dataset.v?'':b.dataset.v;changed('meta');render()},
  linkSets(b){const x=topicOf(b.dataset.id);if(!x)return;const sets=Object.values(S.sets).sort((a,c)=>(a.folder===x.s.id?0:1)-(c.folder===x.s.id?0:1)||a.name.localeCompare(c.name));
    if(!sets.length){toast('Make a set first, then link it here.',3500,{label:'New set',fn:()=>A.newSet({dataset:{sub:x.s.id}})});return}
    openModal(`<h2>Sets for “${esc(x.t.name)}”</h2><p class="mute small" style="margin:6px 0 12px">Ticked sets count toward this topic's strength, Learn rounds and recall. Linking also files the set under ${esc(x.s.name)}.</p><div style="max-height:52vh;overflow:auto">${sets.map(z=>`<label class="check"><input type="checkbox" class="lset" value="${z.id}"${z.topic===x.t.id?' checked':''}> <span>${esc(z.name)} <span class="tiny dim">${plural(z.cards.length,'card')}${z.topic&&z.topic!==x.t.id?` · now in ${esc(topicName(z.topic))}`:z.folder&&z.folder!==x.s.id?` · ${esc(subjName(z.folder))}`:''}</span></span></label>`).join('')}</div><div class="row" style="margin-top:16px"><span class="sp"></span><button class="btn" data-act="closeModal">Cancel</button><button class="btn pri" data-act="saveLinks">Save</button></div>`,(bx,d)=>{d.tid=x.t.id;d.sid=x.s.id})},
  saveLinks(){const{tid,sid}=M.data;const on=new Set($$('.lset:checked').map(e=>e.value));let n=0;
    for(const z of Object.values(S.sets)){if(on.has(z.id)&&z.topic!==tid){z.topic=tid;z.folder=sid;changed('set',z.id);n++}else if(!on.has(z.id)&&z.topic===tid){z.topic='';changed('set',z.id);n++}}
    closeModal();toast(n?`Updated ${plural(n,'set')}`:'No changes');render()},
  topicRecall(b){if(!topicOf(b.dataset.id)){toast('That topic is gone.');return}openStudy({kind:'trecall',tid:b.dataset.id,phase:'write',text:''})},
  // cards
  newSet(b){const sub=b&&b.dataset&&b.dataset.sub||(ui.sf&&ui.sf!=='-'?ui.sf:'');const s=mkSet('Untitled set',sub);s.cards.push(mkCard('',''));location.hash='set-'+s.id;setTimeout(()=>{const t=$('.titlein');if(t){t.focus();t.select()}},60)},
  pasteNew(b){pasteDialog(null,b&&b.dataset&&b.dataset.sub)},
  pasteInto(b){pasteDialog(b.dataset.id)},
  pasteAdd(){const d=M.data,cs=d.res.cards;if(!cs.length)return;let s;
    if(d.target)s=S.sets[d.target];else s=mkSet(($('#pName').value||'').trim()||'Pasted set',$('#pSub').value);
    if(!s)return;if(d.target&&s.cards.length===1&&!live(s.cards[0]))s.cards=[];
    for(const c of cs)s.cards.push(c.ch?mkCard(c.q,'',c.ch,c.ai):mkCard(c.q,c.a));s.updated=Date.now();changed('set',s.id);closeModal();toast(`Added ${plural(cs.length,'card')}`);if(location.hash!=='#set-'+s.id)location.hash='set-'+s.id;else render()},
  aiPrompt(){copy(AI_PROMPT)},
  sfilter(b){ui.sf=b.dataset.id;render()},
  addCard(b){const s=S.sets[b.dataset.id];s.cards.push(mkCard('',''));s.updated=Date.now();changed('set',s.id);ui.limit=Math.max(ui.limit,s.cards.length);render();const r=$$('#rows .crow');const l=r[r.length-1];if(l){$('textarea',l).focus();l.scrollIntoView({block:'center'})}},
  addMC(b){const s=S.sets[b.dataset.id];s.cards.push(mkCard('','',['','','',''],0));changed('set',s.id);ui.limit=Math.max(ui.limit,s.cards.length);render();const r=$$('#rows .crow');const l=r[r.length-1];if(l){$('textarea',l).focus();l.scrollIntoView({block:'center'})}},
  more(){ui.limit+=100;render()},
  star(b){const c=cardOf(b);if(!c)return;c.star=!c.star;changed('set',curSet().id);b.classList.toggle('on',c.star);b.innerHTML=starIc(c.star)},
  cDiff(b){const c=cardOf(b);if(!c)return;const o=['','easy','medium','hard'];c.diff=o[(o.indexOf(c.diff||'')+1)%4];changed('set',curSet().id);b.dataset.v=c.diff;b.textContent=c.diff?{easy:'Easy',medium:'Med',hard:'Hard'}[c.diff]:'–'},
  delCard(b){const s=curSet(),c=cardOf(b);if(!s||!c)return;const i=s.cards.indexOf(c);s.cards.splice(i,1);s.updated=Date.now();changed('set',s.id);render();undoToast('Card deleted',()=>{s.cards.splice(i,0,c);changed('set',s.id)})},
  delSet(b){const s=S.sets[b.dataset.id];if(!s)return;const onPage=location.hash.startsWith('#set-');removeSets([s.id],`"${(s.name||'Untitled set').slice(0,40)}" deleted`);if(onPage)location.hash='sets';else render()},
  selStart(){ui.selSets=new Set();render()},
  selCancel(){ui.selSets=null;render()},
  pickSet(b){const x=ui.selSets;if(!x)return;const id=b.dataset.id;x.has(id)?x.delete(id):x.add(id);render()},
  selAll(){const x=ui.selSets;if(!x)return;const shown=visibleSets().map(s=>s.id);if(shown.length&&shown.every(id=>x.has(id)))shown.forEach(id=>x.delete(id));else shown.forEach(id=>x.add(id));render()},
  delSel(){const ids=[...(ui.selSets||[])].filter(id=>S.sets[id]);if(!ids.length)return;const n=ids.reduce((a,id)=>a+S.sets[id].cards.length,0);
    const go=()=>{ui.selSets=null;removeSets(ids,`${plural(ids.length,'set')} deleted`);render()};
    if(ids.length===1)go();else confirmBox(`Delete ${plural(ids.length,'set')}?`,`That's ${plural(n,'card')} and their progress. You can undo for a few seconds afterwards.`,`Delete ${plural(ids.length,'set')}`,go)},
  shareSet(b){const s=S.sets[b.dataset.id];const code='YUKI1:'+b64(JSON.stringify({n:s.name,c:s.cards.filter(live).map(c=>c.ch?[c.q,'',c.ch,c.ai]:[c.q,c.a])}));
    openModal(`<h2>Share "${esc(s.name)}"</h2><p class="mute small" style="margin:6px 0 12px">Send this code to a friend. They open YukiStudy, go to Cards → Import code, and paste it. They get the cards, not your progress.</p><textarea class="in" rows="5" readonly>${esc(code)}</textarea><div class="row" style="margin-top:12px"><span class="sp"></span><button class="btn" data-act="closeModal">Close</button><button class="btn pri" data-act="copyCode">Copy code</button></div>`,(x,d)=>{d.code=code})},
  copyCode(){copy(M.data.code)},
  importCode(){openModal(`<h2>Import a set</h2><p class="mute small" style="margin:6px 0 12px">Paste a code that starts with YUKI1:</p><textarea class="in" id="icode" rows="5" autofocus></textarea><div class="err" id="ierr"></div><div class="row" style="margin-top:12px"><span class="sp"></span><button class="btn" data-act="closeModal">Cancel</button><button class="btn pri" data-act="doImport">Import</button></div>`)},
  doImport(){const t=$('#icode').value.trim();try{if(!t.startsWith('YUKI1:'))throw 0;const o=JSON.parse(unb64(t.slice(6)));if(!o||!Array.isArray(o.c))throw 0;
    const s=mkSet(String(o.n||'Imported set').slice(0,120),ui.sf&&ui.sf!=='-'?ui.sf:'');for(const x of o.c){if(!Array.isArray(x))continue;const[q,a,ch,ai]=x;if(typeof q!=='string')continue;if(Array.isArray(ch)&&ch.length>1&&ch.every(v=>typeof v==='string'))s.cards.push(mkCard(q,'',ch,Number(ai)||0));else if(typeof a==='string')s.cards.push(mkCard(q,a))}
    changed('set',s.id);closeModal();toast(`Imported ${plural(s.cards.length,'card')}`);location.hash='set-'+s.id}catch(e){err('ierr',"That code didn't work. Make sure you copied all of it.")}},
  // study
  study(b){startStudy(b.dataset.mode,b.dataset.scope,b.dataset.id)},
  reviewDue(){const all=allItems(),t=today();const due=shuffle(all.filter(it=>isDue(it.c,t)));const nw=shuffle(all.filter(it=>isNew(it.c))).slice(0,Math.max(0,30-due.length));const q=priority(due).concat(nw);if(!q.length){toast('Nothing due.');return}
    openStudy({kind:'flash',name:'Review',phase:'run',pool:q,...flashQueue(q,'all',false)})},
  flashGo(){Object.assign(ST,flashQueue(ST.pool,ST.fscope,ST.shuf));if(!ST.q.length){toast('No cards in that group.');return}ST.phase='run';drawStudy()},
  flashAgain(){const m=ST.missed;Object.assign(ST,flashQueue(m,'all',true));ST.phase='run';drawStudy()},
  flip,lockBet(){ST.bet=ST.betv;ST.flipped=true;drawStudy()},
  fgrade(b){fgrade(+b.dataset.q)},
  starCur(){const it=ST.q[ST.i];it.c.star=!it.c.star;changed('set',it.s.id);drawStudy()},
  reveal(){ST.shown=true;drawStudy()},
  rgrade(b){const q=+b.dataset.q;const it=ST.q[ST.i];grade(it,q);ST.cnt[q]++;if(q===0)ST.missed.push(it);ST.i++;ST.shown=false;ST.text='';drawStudy()},
  recallAgain(){const m=ST.missed;Object.assign(ST,{q:shuffle(m),i:0,shown:false,text:'',cnt:[0,0,0,0],missed:[]});drawStudy()},
  treveal(){ST.phase='reveal';drawStudy()},
  tgrade(b){const x=topicOf(ST.tid);if(!x)return;const v=+b.dataset.q;x.t.rec=(x.t.rec||[]).concat({d:today(),v}).slice(-12);if(v<=1&&!x.t.diff)x.t.diff='hard';changed('meta');ST.v=v;ST.phase='done';ST.summary=`Active recall · ${x.t.name}: got ${['almost none','some','most','all'][v]}`;drawStudy()},
  lAns(b){const i=+b.dataset.i;const q=ST.q;if(q.type==='mc')learnAnswer(i===q.ans,i);else learnAnswer((i===1)===q.ans,i===1)},
  lCheck:learnCheck,lNext:learnNext,lOverride:learnOverride,
  lDunno(){learnAnswer(false)},
  stuckOpen(){ST.stuck={end:Date.now()+8*60000,h:0};drawStudy()},
  stuckHint(){ST.stuck.h=Math.min(3,ST.stuck.h+1);drawStudy()},
  stuckClose(){ST.stuck=null;drawStudy()},
  nextRound(){newRound(ST);drawStudy()},
  testGo(){if(testBuild())drawStudy()},
  testSubmit(){const n=ST.a.filter(x=>x==null||x==='').length;if(n&&!ST.sure){ST.sure=true;toast(`${plural(n,'question')} still blank. Press Submit again to hand it in.`);return}testSubmit()},
  testAgain(){if(ST.testId){if(testBuild())drawStudy()}else{ST.phase='setup';ST.sure=false;drawStudy()}},
  testRetry(){ST.a=ST.qs.map(()=>null);ST.ok=[];ST.phase='run';ST.sure=false;ST.t0=Date.now();ST.end=ST.mins?Date.now()+ST.mins*60000:0;drawStudy();$('#study').scrollTop=0},
  tOverride(b){const i=+b.dataset.i;if(ST.ok[i])return;const q=ST.qs[i];Object.assign(q.it.c,ST.prev[i]);const L=logDay();L.c=Math.max(0,(L.c||0)-1);ST.ok[i]=true;grade(q.it,true);const r=S.results.find(x=>x.id===ST.resId);if(r){r.score=ST.ok.filter(Boolean).length;changed('hist')}drawStudy()},
  mPick(b){matchPick(+b.dataset.i)},
  matchAgain(){newMatch(ST);drawStudy()},
  blurtCheck(){if(!ST.text.trim()){toast('Write something first.');return}ST.keys.forEach(x=>x.hit=blurtHit(ST.text,x.k));ST.phase='result';drawStudy()},
  blurtDrill(){const m=ST.keys.filter(x=>!x.hit).map(x=>x.it);const sum=ST.summary;if(sum&&TM.sess&&(TM.state==='run'||TM.state==='pause'))TM.sess.tasks.push({t:sum,done:true});openStudy({kind:'flash',name:'Forgotten terms',phase:'run',pool:m,...flashQueue(m,'all',true)})},
  saveTq(){const v=ui.tq.trim();if(!v){toast('Write a question first.');return}S.tq={text:v.slice(0,300),at:Date.now()};ui.tq='';changed('meta');toast("Saved. It'll be at the top of your diary.");if(ST)drawStudy();else render()},
  tqDone(){S.tq=null;changed('meta');render()},
  // tests
  newTest(){if(!Object.keys(S.sets).length){toast('Make a set of cards first.');return}testModal(null)},
  editTest(b){testModal(S.tests.find(t=>t.id===b.dataset.id))},
  saveTest(){const name=$('#tnm').value.trim();const sets=$$('.tset:checked').map(x=>x.value);const n=Math.round(+$('#tnq').value);const types={mc:$('#tmc').checked,typed:$('#tty').checked,tf:$('#ttf').checked};const mins=+$('#tmn').value;
    if(!name)return err('terr','Give the test a name.');if(!sets.length)return err('terr','Pick at least one set.');if(!(n>=1&&n<=500))return err('terr','Questions must be between 1 and 500.');if(!types.mc&&!types.typed&&!types.tf)return err('terr','Pick at least one question type.');
    if(M.data.id){const t=S.tests.find(x=>x.id===M.data.id);Object.assign(t,{name:name.slice(0,80),sets,n,types,mins})}else S.tests.push({id:uid(),name:name.slice(0,80),sets,n,types,mins,created:Date.now()});changed('meta');closeModal();toast(M&&M.data.id?'Test updated':'Test saved');render()},
  delTest(b){const i=S.tests.findIndex(x=>x.id===b.dataset.id);if(i<0)return;const[t]=S.tests.splice(i,1);changed('meta');render();undoToast(`Test "${t.name.slice(0,40)}" deleted. Its results stay in your history.`,()=>{S.tests.splice(i,0,t);changed('meta')})},
  takeTest(b){const t=S.tests.find(x=>x.id===b.dataset.id);if(!t)return;const pool=t.sets.filter(x=>S.sets[x]).flatMap(x=>items(S.sets[x]));if(!pool.length){toast("This test's sets are empty.");return}
    ST={kind:'test',name:t.name,testId:t.id,pool,ans:answerPool(pool),n:Math.min(t.n,pool.length),types:{...t.types},mins:t.mins,phase:'setup'};if(testBuild())openStudy(ST)},
  // notes
  newNote(b){newNote(b&&b.dataset&&b.dataset.sub||(ui.nsub&&ui.nsub!=='-'?ui.nsub:''))},
  nsub(b){ui.nsub=b.dataset.id;render()},
  delNote(b){const n=S.notes[b.dataset.id];if(!n)return;if(mounted&&mounted.save)mounted.save();clearTimeout(noteT);noteT=null;mounted=null;delete S.notes[n.id];changed('del','n:'+n.id);location.hash='notes';undoToast('Note deleted',()=>{S.notes[n.id]=n;changed('note',n.id)})},
  // maps
  newMap(b){const sub=b&&b.dataset&&b.dataset.sub||'';openModal(`<h2>New mind map</h2><div class="stack" style="margin-top:14px"><div><label class="f" for="mpn">Center idea</label><input class="in" id="mpn" placeholder="e.g. The French Revolution" maxlength="100" autofocus><div class="err" id="mperr"></div></div><div><label class="f" for="mps">Subject</label><select class="in" id="mps">${subjOptions(sub)}</select></div></div><div class="row" style="margin-top:16px"><span class="sp"></span><button class="btn" data-act="closeModal">Cancel</button><button class="btn pri" data-act="saveMap">Create</button></div>`)},
  saveMap(){const n=$('#mpn').value.trim();if(!n)return err('mperr','What goes in the middle?');const m={id:uid(),name:n,subject:$('#mps').value,nodes:[{id:uid(),p:null,x:0,y:0,t:n}],links:[],updated:Date.now()};S.maps[m.id]=m;changed('map',m.id);closeModal();location.hash='map-'+m.id;setTimeout(()=>{if(MP&&MP.m===m){MP.sel=m.nodes[0].id;drawMap()}},120)},
  delMap(b){const m=S.maps[b.dataset.id];if(!m)return;delete S.maps[m.id];changed('del','m:'+m.id);location.hash='maps';undoToast('Mind map deleted',()=>{S.maps[m.id]=m;changed('map',m.id)})},
  mChild(){if(!MP)return;const id=MP.sel||MP.m.nodes.find(n=>!n.p).id;addNode(id)},
  mSibling(){if(!MP)return;const n=mNode(MP.sel);if(!n||!n.p){A.mChild();return}addNode(n.p)},
  mEdit(){if(!MP||!MP.sel){toast('Select an idea first.');return}editNode(MP.sel)},
  mDel(){if(!MP||!MP.sel){toast('Select an idea first.');return}delNode(MP.sel)},
  mLink(){if(!MP)return;if(!MP.sel){toast('Select the first idea, then press Link.');return}MP.link=!MP.link;drawMap()},
  mZoom(b){if(!MP)return;const svg=$('#msvg');zoomAt(+b.dataset.z>0?1.2:1/1.2,svg.clientWidth/2,svg.clientHeight/2)},
  mFit(){fitMap()},
  // planner
  ptab(b){ui.ptab=b.dataset.id;render()},
  tfilter(b){ui.tfilter=b.dataset.id;render()},
  addTask(){const f=ui.tf;const t=f.title.trim();if(!t)return err('kerr','What do you need to do?');if(f.due&&!/^\d{4}-\d{2}-\d{2}$/.test(f.due))return err('kerr','That date looks wrong.');
    S.tasks.push({id:uid(),title:t.slice(0,140),type:f.type,subject:f.subject,due:f.due,pri:f.pri,done:'',sets:[],created:Date.now()});ui.tf={title:'',type:f.type,subject:f.subject,due:'',pri:'med'};changed('plan');render();toast('Added to your planner');const i=$('#kt');if(i)i.focus()},
  taskToggle(b){const k=S.tasks.find(x=>x.id===b.dataset.id);if(!k)return;k.done=k.done?'':today();changed('plan');if(k.done)toast('Done. Nice.');render()},
  editTask(b){taskModal(S.tasks.find(x=>x.id===b.dataset.id))},
  addOnDay(b){taskModal(null,b.dataset.id)},
  saveTask(){const t=$('#mt').value.trim();if(!t)return err('merr','What do you need to do?');const o={title:t.slice(0,140),type:$('#my').value,pri:$('#mp').value,subject:$('#ms').value,due:$('#md').value||'',sets:$$('.mset:checked').map(x=>x.value)};
    const ed=!!M.data.id;if(ed)Object.assign(S.tasks.find(x=>x.id===M.data.id),o);else S.tasks.push({id:uid(),done:'',created:Date.now(),...o});changed('plan');closeModal();toast(ed?'Saved':'Added to your planner');render()},
  delTask(b){const k=S.tasks.find(x=>x.id===b.dataset.id);if(!k)return;const i=S.tasks.indexOf(k);S.tasks.splice(i,1);changed('plan');render();undoToast(`Deleted "${k.title.slice(0,40)}"`,()=>{S.tasks.splice(i,0,k);changed('plan')})},
  calNav(b){const z=+b.dataset.z;if(!z){ui.cal='';ui.calDay=today();render();return}const[y,m]=(ui.cal||today().slice(0,7)).split('-').map(Number);const d=new Date(y,m-1+z,1);ui.cal=`${d.getFullYear()}-${pad(d.getMonth()+1)}`;render()},
  calDay(b){ui.calDay=ui.calDay===b.dataset.id?'':b.dataset.id;render()},
  addGoal(){let v=ui.goalText.trim().replace(/^i\s+can'?t\s+/i,'').replace(/\s+yet\.?$/i,'');if(!v){toast("Write what you can't do yet.");return}
    if(/^(be\s+)?(good|bad)\s+at\b|^(do|understand)\s+(math|maths|science|english|history|chem(istry)?|bio(logy)?|physics)\.?$/i.test(v)||v.split(/\s+/).length<3){toast('Too vague to ever cross out. Make it one specific skill.',4000);return}
    S.cantdo.push({id:uid(),text:v.slice(0,200),added:today(),done:''});ui.goalText='';changed('meta');render()},
  goalPick(b){S.goal=b.dataset.id;changed('meta');render()},
  goalStop(){S.goal=null;changed('meta');render()},
  goalDone(b){const g=S.cantdo.find(x=>x.id===b.dataset.id);if(!g)return;g.done=today();if(S.goal===g.id)S.goal=null;changed('meta');toast('Crossed out. Proof it works.');render()},
  goalDel(b){const i=S.cantdo.findIndex(x=>x.id===b.dataset.id);if(i<0)return;const[g]=S.cantdo.splice(i,1);const was=S.goal===g.id;if(was)S.goal=null;changed('meta');render();undoToast('Line deleted',()=>{S.cantdo.splice(i,0,g);if(was)S.goal=g.id;changed('meta')})},
  // session
  tmMode(b){S.settings.mode=b.dataset.id;changed('meta');render()},
  tmPreset(b){Object.assign(S.settings,{focus:+b.dataset.f,short:+b.dataset.b,long:+b.dataset.l});changed('meta');render()},
  sessStart(){sessStart();tmSave();render()},
  tmToggle(){if(TM.state==='run')tmPause();else tmResume();tmSave();render()},
  tmSkip(){tmSkip();tmSave();render()},
  sessFinish(){tmFinish();tmSave();render()},
  sessStudy,
  sAddTask(){const v=(ui.stask||'').trim();if(!v){toast('Type a task first.');return}TM.sess.tasks.push({t:v.slice(0,140),done:false});ui.stask='';tmSave();render();const i=$('[data-in="sTask"]');if(i)i.focus()},
  sessSave(){const s=TM.sess;S.sessions.push({id:s.id,start:s.start,end:s.end||Date.now(),secs:Math.round(s.secs),subject:s.subject,topic:s.topic,method:s.method,mode:s.mode,tasks:s.tasks,note:s.note.slice(0,1000)});changed('hist');TM.state='idle';TM.sess=null;tmSave();toast('Session saved to your history');render()},
  sessDiscard(){confirmBox('Discard this session?','It won\'t go into your history. Focused minutes stay in your daily totals.','Discard',()=>{TM.state='idle';TM.sess=null;tmSave();render()})},
  delSession(b){const i=S.sessions.findIndex(x=>x.id===b.dataset.id);if(i<0)return;const[x]=S.sessions.splice(i,1);changed('hist');render();undoToast('Session removed from history',()=>{S.sessions.splice(i,0,x);changed('hist')})},
  // mistakes
  msub(b){ui.msub=b.dataset.id;ui.mlim=60;render()},
  moreMist(){ui.mlim=(ui.mlim||60)+60;render()},
  clearMist(b){const r=b.closest('[data-cid]');const s=S.sets[r.dataset.sid];const c=s&&s.cards.find(x=>x.id===r.dataset.cid);if(!c)return;const cm=c.cm;c.mist=false;c.cm=false;changed('set',s.id);render();undoToast('Removed from the notebook',()=>{c.mist=true;c.cm=cm;changed('set',s.id)})}
};
// =================== math: expression engine (no libraries) ===================
const MFN={sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan,arcsin:Math.asin,arccos:Math.acos,arctan:Math.atan,sec:x=>1/Math.cos(x),csc:x=>1/Math.sin(x),cot:x=>1/Math.tan(x),sinh:Math.sinh,cosh:Math.cosh,tanh:Math.tanh,sqrt:Math.sqrt,cbrt:Math.cbrt,abs:Math.abs,ln:Math.log,log:Math.log10,exp:Math.exp,floor:Math.floor,ceil:Math.ceil,round:Math.round,sign:Math.sign,min:Math.min,max:Math.max};
const MCONST={pi:Math.PI,e:Math.E,tau:2*Math.PI};
const MNAMES=Object.keys(MFN).concat(Object.keys(MCONST)).sort((a,b)=>b.length-a.length);
function mTok(src){
  src=String(src).replace(/[−–]/g,'-').replace(/[×·⋅]/g,'*').replace(/÷/g,'/').replace(/π/g,'pi').replace(/√/g,'sqrt ').replace(/≤/g,'<=').replace(/≥/g,'>=').replace(/²/g,'^2').replace(/³/g,'^3').replace(/θ/g,'t');
  const T=[];let i=0;
  while(i<src.length){const ch=src[i];
    if(/\s/.test(ch)){i++;continue}
    if(/[\d.]/.test(ch)){const m=/^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(src.slice(i));if(!m)throw new Error(`I can't read "${ch}" here`);T.push({t:'n',v:parseFloat(m[0])});i+=m[0].length;continue}
    if(/[a-zA-Z]/.test(ch)){const rest=src.slice(i).toLowerCase();const nm=MNAMES.find(n=>rest.startsWith(n));
      if(nm){T.push({t:'id',v:nm});i+=nm.length;continue}
      let v=ch;i++;const m2=/^_(\w+)/.exec(src.slice(i));if(m2){v+=m2[0];i+=m2[0].length}T.push({t:'id',v});continue}
    const two=src.slice(i,i+2);if(two==='<='||two==='>='){T.push({t:'op',v:two});i+=2;continue}
    if('+-*/^(),|!<>=[]{}'.includes(ch)){T.push({t:'op',v:'[{'.includes(ch)?'(':']}'.includes(ch)?')':ch});i++;continue}
    throw new Error(`I don't understand "${ch}"`)}
  return T}
function mParse(src,ufns){const T=mTok(src);let p=0;ufns=ufns||new Set();
  const isOp=v=>T[p]&&T[p].t==='op'&&T[p].v===v;
  const expect=v=>{if(!isOp(v))throw new Error(v===')'?'Missing a closing ")"':v==='|'?'Missing a closing "|"':`Expected "${v}"`);p++};
  const startsPrim=()=>{const t=T[p];return!!t&&(t.t==='n'||t.t==='id'||(t.t==='op'&&t.v==='('))};
  function add(){let l=mul();while(isOp('+')||isOp('-')){const o=T[p++].v;l={k:'b',o,l,r:mul()}}return l}
  function mul(){let l=unary();for(;;){if(isOp('*')||isOp('/')){const o=T[p++].v;l={k:'b',o,l,r:unary()}}else if(startsPrim())l={k:'b',o:'*',l,r:pow()};else break}return l}
  function unary(){if(isOp('-')){p++;return{k:'neg',a:unary()}}if(isOp('+')){p++;return unary()}return pow()}
  function pow(){const b=post();if(isOp('^')){p++;return{k:'b',o:'^',l:b,r:unary()}}return b}
  function post(){let a=prim();while(isOp('!')){p++;a={k:'fact',a}}return a}
  function prim(){const t=T[p++];if(!t)throw new Error('The expression stops too early');
    if(t.t==='n')return{k:'n',v:t.v};
    if(t.t==='op'&&t.v==='('){const a=add();if(isOp(',')){p++;const b=add();expect(')');return{k:'pt',a,b}}expect(')');return a}
    if(t.t==='op'&&t.v==='|'){const a=add();expect('|');return{k:'f',f:'abs',args:[a]}}
    if(t.t==='id'){const v=t.v;
      if(MCONST[v]!=null)return{k:'n',v:MCONST[v]};
      if(MFN[v]){let args;if(isOp('(')){p++;args=[add()];while(isOp(',')){p++;args.push(add())}expect(')')}else{if(!startsPrim()&&!isOp('-'))throw new Error(`${v} needs something after it, like ${v}(x)`);args=[pow()]}return{k:'f',f:v,args}}
      if(ufns.has(v)&&isOp('(')){p++;const a=add();expect(')');return{k:'uf',f:v,a}}
      return{k:'v',v}}
    throw new Error(t.v===')'?'There is an extra ")"':`Unexpected "${t.v}"`)}
  if(!T.length)throw new Error('Empty');
  const r=add();if(p<T.length)throw new Error(T[p].v===')'?'There is an extra ")"':`Unexpected "${T[p].v}"`);return r}
function mPow(b,e){const r=Math.pow(b,e);if(Number.isNaN(r)&&b<0&&e!==0){const q=1/e,rq=Math.round(q);if(Math.abs(q-rq)<1e-9&&rq%2)return-Math.pow(-b,e)}return r}
function mFact(n){if(n<0||n>170||Math.abs(n-Math.round(n))>1e-9)return NaN;let r=1;for(let i=2;i<=Math.round(n);i++)r*=i;return r}
function mVars(n,out=new Set()){if(!n)return out;if(n.k==='v')out.add(n.v);for(const k of ['a','b','l','r'])if(n[k]&&typeof n[k]==='object')mVars(n[k],out);if(n.args)n.args.forEach(a=>mVars(a,out));return out}
function mUfs(n,out=new Set()){if(!n)return out;if(n.k==='uf')out.add(n.f);for(const k of ['a','b','l','r'])if(n[k]&&typeof n[k]==='object')mUfs(n[k],out);if(n.args)n.args.forEach(a=>mUfs(a,out));return out}
function mComp(n){switch(n.k){
  case 'n':{const v=n.v;return()=>v}
  case 'v':{const k=n.v;return e=>e[k]}
  case 'neg':{const a=mComp(n.a);return e=>-a(e)}
  case 'b':{const l=mComp(n.l),r=mComp(n.r);switch(n.o){case '+':return e=>l(e)+r(e);case '-':return e=>l(e)-r(e);case '*':return e=>l(e)*r(e);case '/':return e=>l(e)/r(e);default:return e=>mPow(l(e),r(e))}}
  case 'f':{const fn=MFN[n.f],as=n.args.map(mComp);if(as.length===1){const a=as[0];return e=>fn(a(e))}return e=>fn(...as.map(f=>f(e)))}
  case 'fact':{const a=mComp(n.a);return e=>mFact(a(e))}
  case 'uf':{const a=mComp(n.a),nm=n.f;return e=>e.__f[nm](a(e))}
  case 'pt':throw new Error('A point like (1, 2) has to be on its own line')}}
function mConst(src){try{const n=mParse(src);if(mVars(n).size)return NaN;return mComp(n)({__f:{}})}catch(e){return NaN}}
function splitTop(src,sep){const out=[];let d=0,cur='';for(const ch of src){if('([{'.includes(ch))d++;else if(')]}'.includes(ch))d--;if(ch===sep&&d===0){out.push(cur);cur=''}else cur+=ch}out.push(cur);return out}
function splitRel(src){let d=0;for(let i=0;i<src.length;i++){const ch=src[i];if('([{'.includes(ch))d++;else if(')]}'.includes(ch))d--;else if(d===0&&'<>=≤≥'.includes(ch)){let op=ch,j=i+1;if((ch==='<'||ch==='>')&&src[i+1]==='='){op+='=';j++}if(ch==='≤')op='<=';if(ch==='≥')op='>=';const rest=src.slice(j);if(/[<>=≤≥]/.test(rest.replace(/[([{][^)\]}]*[)\]}]/g,'')))throw new Error('Use only one = or < or > per line');return{lhs:src.slice(0,i),op,rhs:rest}}}return null}
const fmtNum=v=>{if(!Number.isFinite(v))return Number.isNaN(v)?'undefined':v>0?'∞':'−∞';if(Math.abs(v)<1e-10)return'0';const a=Math.abs(v);if(a>=1e7||a<1e-4)return v.toExponential(3).replace('-','−').replace('e','×10^').replace('+','');let s=(+v.toFixed(4)).toString();return s.replace('-','−')};

// analyse every line of a graph together (sliders + functions resolve across lines)
function gAnalyze(ex){
  const A=ex.map(L=>({L,kind:'',err:'',miss:[]}));const ufn=new Set(),vdefs={};
  for(const a of A){const t=a.L.t.trim();if(!t){a.kind='empty';continue}let rel;try{rel=splitRel(t)}catch(e){a.kind='err';a.err=e.message;continue}a.rel=rel;
    if(rel&&rel.op==='='){let m=/^\s*([a-wzA-WZ](?:_\w+)?)\s*\(\s*([a-zA-Z])\s*\)\s*$/.exec(rel.lhs);if(m&&!MFN[m[1]]&&!MCONST[m[1]]){a.kind='fdef';a.name=m[1];a.param=m[2];ufn.add(m[1]);continue}
      m=/^\s*([a-wzA-WZ](?:_\w+)?)\s*$/.exec(rel.lhs);if(m&&!MCONST[m[1]]&&!MFN[m[1]]){a.kind='var';a.name=m[1];vdefs[m[1]]=a}}}
  const vals={};const F={};const env=()=>Object.assign(Object.create(null),vals,{__f:F});
  // functions
  for(const a of A)if(a.kind==='fdef'){try{const n=mParse(a.rel.rhs,ufn);a.node=n;const body=mComp(n),pm=a.param;a.fn=null;F[a.name]=v=>{const e=env();e[pm]=v;return body(e)};a.fvars=mVars(n);a.fvars.delete(pm)}catch(e){a.kind='err';a.err=e.message;ufn.delete(a.name)}}
  // variables in dependency order
  for(const a of A)if(a.kind==='var'){try{a.node=mParse(a.rel.rhs,ufn);a.deps=mVars(a.node);a.slider=/^\s*-?\s*\d*\.?\d+\s*$/.test(a.rel.rhs)}catch(e){a.kind='err';a.err=e.message}}
  for(let pass=0;pass<12;pass++){let prog=false;for(const a of A)if(a.kind==='var'&&!(a.name in vals)){const deps=[...a.deps];if(deps.includes('x')||deps.includes('y')){a.kind='err';a.err=`${a.name} can't depend on x or y. Use y = … to graph it.`;continue}if(deps.every(d=>d in vals)){try{vals[a.name]=mComp(a.node)(env());prog=true}catch(e){a.kind='err';a.err=e.message}}}if(!prog)break}
  for(const a of A)if(a.kind==='var'&&!(a.name in vals)){a.kind='err';a.miss=[...a.deps].filter(d=>!(d in vals)&&!vdefs[d]);a.err=a.miss.length?`${a.miss.join(', ')} ${a.miss.length>1?'are':'is'} not defined`:'These definitions depend on each other in a loop'}
  const known=v=>v in vals;
  for(const a of A){if(a.kind==='err'||a.kind==='var'||a.kind==='empty')continue;
    if(a.kind==='fdef'){const miss=[...a.fvars].filter(v=>!known(v)&&v!=='x'&&v!=='y');if(miss.length){a.kind='err';a.miss=miss;a.err=`${miss.join(', ')} ${miss.length>1?'are':'is'} not defined`;continue}
      if(a.param==='x'&&!a.fvars.has('y')){const f=F[a.name];a.plot='yfx';a.f=x=>f(x)}continue}
    const t=a.L.t.trim(),rel=a.rel;
    try{
      if(!rel){
        if(/^\(/.test(t)&&splitTop(t,',').length>=2&&splitTop(t,',').every(p=>/^\s*\(/.test(p))){const pts=splitTop(t,',').map(s=>mParse(s,ufn));if(!pts.every(p=>p.k==='pt'))throw new Error('Points look like (1, 2)');const miss=[...new Set(pts.flatMap(p=>[...mVars(p)]))].filter(v=>!known(v));if(miss.length){a.miss=miss;throw new Error(`${miss.join(', ')} not defined`)}const e=env();a.plot='pts';a.pts=pts.map(p=>[mComp(p.a)(e),mComp(p.b)(e)]);continue}
        const n=mParse(t,ufn);if(n.k==='pt'){const e=env();const miss=[...mVars(n)].filter(v=>!known(v));if(miss.length){a.miss=miss;throw new Error(`${miss.join(', ')} not defined`)}a.plot='pts';a.pts=[[mComp(n.a)(e),mComp(n.b)(e)]];continue}
        const vs=mVars(n);const miss=[...vs].filter(v=>v!=='x'&&v!=='y'&&!known(v));if(miss.length){a.miss=miss;throw new Error(`${miss.join(', ')} ${miss.length>1?'are':'is'} not defined`)}
        if(vs.has('y')){throw new Error('Add "y =" or "x =" to graph this, or "= 0" for an equation')}
        const f=mComp(n);if(vs.has('x')){const e=env();a.plot='yfx';a.f=x=>{e.x=x;return f(e)}}else{a.kind='val';a.val=f(env())}continue}
      const ln=mParse(rel.lhs,ufn),rn=mParse(rel.rhs,ufn);const lv=mVars(ln),rv=mVars(rn);const all=new Set([...lv,...rv]);const miss=[...all].filter(v=>v!=='x'&&v!=='y'&&!known(v));if(miss.length){a.miss=miss;throw new Error(`${miss.join(', ')} ${miss.length>1?'are':'is'} not defined`)}
      const lf=mComp(ln),rf=mComp(rn);const e=env();
      if(rel.op==='='){
        if(ln.k==='v'&&ln.v==='y'&&!rv.has('y')){a.plot='yfx';a.f=x=>{e.x=x;return rf(e)}}
        else if(rn.k==='v'&&rn.v==='y'&&!lv.has('y')){a.plot='yfx';a.f=x=>{e.x=x;return lf(e)}}
        else if(ln.k==='v'&&ln.v==='x'&&!rv.has('x')){a.plot='xgy';a.f=y=>{e.y=y;return rf(e)}}
        else if(rn.k==='v'&&rn.v==='x'&&!lv.has('x')){a.plot='xgy';a.f=y=>{e.y=y;return lf(e)}}
        else if(!all.has('x')&&!all.has('y')){a.kind='val';a.val=lf(e)-rf(e);a.eqchk=true}
        else{a.plot='imp';a.F=(x,y)=>{e.x=x;e.y=y;return lf(e)-rf(e)}}}
      else{const op=rel.op;a.plot='ineq';a.strict=op==='<'||op==='>';const g=op[0]==='>';a.F=(x,y)=>{e.x=x;e.y=y;return lf(e)-rf(e)};a.ok=v=>g?(a.strict?v>0:v>=0):(a.strict?v<0:v<=0)}
    }catch(err){a.kind='err';a.err=err.message}}
  for(const a of A)if(a.plot)a.kind='plot';
  return{A,vals}}

// =================== math: grapher view ===================
const GCOL=['#ff3d9a','#3db8ff','#ffb547','#36e0c0','#a46bff','#ff6a4a','#8be35a','#e8e8f0'];
const GEX={
  'Line with sliders':['y = m x + b','m = 2','b = -1'],
  'Parabola (vertex form)':['y = a(x - h)^2 + k','a = 1','h = 2','k = -3'],
  'Circle':['(x - h)^2 + (y - k)^2 = r^2','h = 0','k = 0','r = 3'],
  'Sine wave':['y = a sin(b(x - c)) + d','a = 2','b = 1','c = 0','d = 0'],
  'Inequality':['y > x^2 - 4','y <= 2x + 1'],
  'Two lines crossing':['y = 2x + 1','y = -x + 4'],
  'Points and a function':['f(x) = x^3 - 3x','(0, 0), (1, -2), (-1, 2)','y = f(x)'],
  'Exponential growth':['y = P(1 + r)^x','P = 100','r = 0.05']};
function gNew(name,lines){const g={id:uid(),name:name||'Untitled graph',ex:(lines&&lines.length?lines:['']).map((t,i)=>({id:uid(),t,c:GCOL[i%GCOL.length],h:false})),view:{cx:0,cy:0,ppu:40},updated:Date.now()};S.graphs.push(g);ui.gid=g.id;changed('math');return g}
function gCur(){let g=S.graphs.find(x=>x.id===ui.gid);if(!g){g=S.graphs[S.graphs.length-1];if(g)ui.gid=g.id}return g||null}
let GV=null; // live grapher state
function gSave(){const g=gCur();if(!g)return;g.updated=Date.now();clearTimeout(ui.gT);ui.gT=setTimeout(()=>changed('math'),500)}
function gResults(){if(!GV)return;const R=GV.res;for(const a of R.A){const row=$(`.gx[data-gx="${a.L.id}"]`);if(!row)continue;const out=$('.gres',row);let h='';
  if(a.kind==='err')h=`<span class="gerr">${esc(a.err)}</span>${a.miss&&a.miss.length?a.miss.filter(v=>/^[a-wzA-WZ](_\w+)?$/.test(v)).map(v=>`<button class="btn sm" data-act="gSlider" data-v="${esc(v)}">+ slider ${esc(v)}</button>`).join(''):''}`;
  else if(a.kind==='val')h=a.eqchk?`<span class="gval">${Math.abs(a.val)<1e-9?'true':'false'}</span>`:`<span class="gval">= ${esc(fmtNum(a.val))}</span>`;
  else if(a.kind==='var'&&!a.slider)h=`<span class="gval">= ${esc(fmtNum(R.vals[a.name]))}</span>`;
  else if(a.kind==='var'&&a.slider){const L=a.L,v=R.vals[a.name];const mn=L.min??Math.min(-10,Math.floor(v)),mx=L.max??Math.max(10,Math.ceil(v)),st=L.step??(Number.isInteger(v)&&mn%1===0&&mx%1===0&&mx-mn>=4?1:0.1);
    h=`<div class="gsl"><input class="gmm" data-gmin value="${mn}" aria-label="Slider minimum" inputmode="decimal"><input type="range" data-grange min="${mn}" max="${mx}" step="${st}" value="${v}" aria-label="${esc(a.name)} value"><input class="gmm" data-gmax value="${mx}" aria-label="Slider maximum" inputmode="decimal"></div>`}
  else if(a.plot==='pts'&&a.pts.length<=4)h=`<span class="gval">${a.pts.map(p=>`(${fmtNum(p[0])}, ${fmtNum(p[1])})`).join('  ')}</span>`;
  if(out.dataset.h!==h){out.innerHTML=h;out.dataset.h=h}
  row.classList.toggle('bad',a.kind==='err');row.classList.toggle('sel',GV.sel===a.L.id)}}
function vGraph(){const g=gCur()||gNew('My graph');
  return`<div class="gtop row"><select class="in" style="width:auto;min-width:160px;min-height:38px" data-in="gPick" aria-label="Saved graphs">${S.graphs.map(x=>`<option value="${x.id}"${x.id===g.id?' selected':''}>${esc(x.name)}</option>`).join('')}</select><button class="btn sm" data-act="gNewBtn">${icon('plus')}New</button><button class="btn sm ghost" data-act="gRename">Rename</button><button class="btn sm ghost danger" data-act="gDelGraph">Delete</button><select class="in" style="width:auto;min-height:38px" data-in="gExample" aria-label="Load an example"><option value="">Examples…</option>${Object.keys(GEX).map(k=>`<option>${esc(k)}</option>`).join('')}</select><span class="sp"></span><a class="btn sm ghost" href="https://www.desmos.com/calculator" target="_blank" rel="noopener">Open real Desmos ↗</a></div>
  <div class="glay"><div class="glist card"><div id="gxl">${gListHtml(g)}</div><button class="btn sm" style="margin-top:10px;width:100%" data-act="gAdd">${icon('plus')}Add expression</button>
  <details class="ghelp"><summary>What can I type?</summary><ul><li><code>y = 2x + 1</code>, <code>x^2</code>, <code>sin(x)</code>: graph a function</li><li><code>a = 3</code>: makes a slider you can drag</li><li><code>x^2 + y^2 = 25</code>: circles and any equation in x and y</li><li><code>y &gt; x^2</code>, <code>y &lt;= 3</code>: shaded inequalities</li><li><code>(2, 3)</code> or <code>(1,2), (3,4)</code>: points</li><li><code>f(x) = x^2</code> then <code>f(3)</code> or <code>y = f(x) + 1</code></li><li><code>5 * 12 / 4</code>, <code>sqrt(2)</code>: works as a calculator</li><li>Functions: sin cos tan asin acos atan sqrt cbrt abs ln log exp floor ceil round min max, <code>|x|</code>, <code>n!</code>, <code>pi</code>, <code>e</code></li><li>Click a curve to see its intercepts, max/min and where it crosses other curves.</li></ul></details></div>
  <div class="gcanvas" id="gwrap"><canvas id="gc"></canvas><canvas id="go"></canvas><div class="gzoom"><button class="iconb" data-act="gZoom" data-z="1" aria-label="Zoom in" title="Zoom in">${icon('plus')}</button><button class="iconb" data-act="gZoom" data-z="-1" aria-label="Zoom out" title="Zoom out"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 12h14"/></svg></button><button class="iconb" data-act="gHome" aria-label="Reset view" title="Reset view"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11l8-7 8 7M6 9.5V20h12V9.5"/></svg></button></div><div class="gtip" id="gtip" hidden></div></div></div>`}
function gListHtml(g){return g.ex.map((L,i)=>`<div class="gx" data-gx="${L.id}"><button class="gcol${L.h?' off':''}" data-act="gHide" style="--c:${esc(L.c)}" aria-label="${L.h?'Show':'Hide'} expression ${i+1}" title="${L.h?'Show':'Hide'}"><span>${i+1}</span></button><div class="gmain"><input class="gin" data-gin value="${esc(L.t)}" placeholder="${i===0&&g.ex.length===1?'Type here, e.g. y = x^2':''}" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="Expression ${i+1}"><div class="gres"></div></div><button class="iconb" data-act="gDelEx" aria-label="Delete expression ${i+1}" title="Delete">${icon('x')}</button></div>`).join('')}
function gRelist(focusId,caret){const g=gCur();const box=$('#gxl');if(!g||!box)return;box.innerHTML=gListHtml(g);gUpdate();if(focusId){const i=$(`.gx[data-gx="${focusId}"] .gin`);if(i){i.focus();const c=caret==null?i.value.length:caret;try{i.setSelectionRange(c,c)}catch(e){}}}}
function gUpdate(){if(!GV)return;const g=gCur();GV.res=gAnalyze(g.ex);GV.pois=null;gResults();gDrawSoon()}
function mountGraph(){const g=gCur();const cv=$('#gc'),ov=$('#go'),wrap=$('#gwrap');if(!g||!cv)return;GV={g,cv,ov,wrap,ctx:cv.getContext('2d'),octx:ov.getContext('2d'),sel:ui.gselG===g.id?ui.gsel:null,raf:0,hover:null,res:null};
  const ro=new ResizeObserver(()=>gDrawSoon());ro.observe(wrap);GV.ro=ro;gUpdate();
  const P=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
  const ptrs=new Map();let drag=null,pinch=null;
  ov.addEventListener('pointerdown',e=>{ov.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,P(e));if(ptrs.size===2){const[a,b]=[...ptrs.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),ppu:g.view.ppu};drag=null}else{drag={...P(e),cx:g.view.cx,cy:g.view.cy,moved:false}}});
  ov.addEventListener('pointermove',e=>{const p=P(e);if(ptrs.has(e.pointerId))ptrs.set(e.pointerId,p);
    if(pinch&&ptrs.size===2){const[a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);gZoomAt(pinch.ppu*d/pinch.d/g.view.ppu,(a.x+b.x)/2,(a.y+b.y)/2);return}
    if(drag){const dx=p.x-drag.x,dy=p.y-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<4)return;drag.moved=true;g.view.cx=drag.cx-dx/g.view.ppu;g.view.cy=drag.cy+dy/g.view.ppu;GV.hover=null;gDrawSoon();return}
    GV.hover=p;gDrawOverlay()});
  const up=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=null;if(drag){if(drag.moved)gSave();else gPick(P(e));drag=null}};
  ov.addEventListener('pointerup',up);ov.addEventListener('pointercancel',up);
  ov.addEventListener('pointerleave',()=>{if(!drag){GV.hover=null;gDrawOverlay()}});
  ov.addEventListener('wheel',e=>{e.preventDefault();const p=P(e);gZoomAt(Math.exp(-e.deltaY*.0015),p.x,p.y)},{passive:false})}
function gZoomAt(f,px,py){const g=GV.g,v=g.view,W=GV.cv.clientWidth,H=GV.cv.clientHeight;const x=v.cx+(px-W/2)/v.ppu,y=v.cy-(py-H/2)/v.ppu;v.ppu=Math.max(1e-3,Math.min(1e6,v.ppu*f));v.cx=x-(px-W/2)/v.ppu;v.cy=y+(py-H/2)/v.ppu;GV.pois=null;gDrawSoon();gSave()}
function gDrawSoon(){if(!GV||GV.raf)return;GV.raf=requestAnimationFrame(()=>{GV.raf=0;gDraw()})}
function gGrid(ctx,W,H,v){const sx=x=>W/2+(x-v.cx)*v.ppu,sy=y=>H/2-(y-v.cy)*v.ppu;
  const raw=62/v.ppu,p10=Math.pow(10,Math.floor(Math.log10(raw)));let m=1;for(const k of [1,2,5,10])if(k*p10>=raw){m=k;break}const maj=m*p10,minr=maj/(m===2?4:5);
  const x0=v.cx-W/2/v.ppu,x1=v.cx+W/2/v.ppu,y0=v.cy-H/2/v.ppu,y1=v.cy+H/2/v.ppu;
  ctx.lineWidth=1;ctx.strokeStyle='rgba(255,255,255,.045)';ctx.beginPath();
  for(let x=Math.ceil(x0/minr)*minr;x<=x1;x+=minr){const X=Math.round(sx(x))+.5;ctx.moveTo(X,0);ctx.lineTo(X,H)}for(let y=Math.ceil(y0/minr)*minr;y<=y1;y+=minr){const Y=Math.round(sy(y))+.5;ctx.moveTo(0,Y);ctx.lineTo(W,Y)}ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.11)';ctx.beginPath();
  for(let x=Math.ceil(x0/maj)*maj;x<=x1;x+=maj){const X=Math.round(sx(x))+.5;ctx.moveTo(X,0);ctx.lineTo(X,H)}for(let y=Math.ceil(y0/maj)*maj;y<=y1;y+=maj){const Y=Math.round(sy(y))+.5;ctx.moveTo(0,Y);ctx.lineTo(W,Y)}ctx.stroke();
  const AX=Math.round(sx(0))+.5,AY=Math.round(sy(0))+.5;ctx.strokeStyle='rgba(242,242,248,.55)';ctx.lineWidth=1.3;ctx.beginPath();if(AX>0&&AX<W){ctx.moveTo(AX,0);ctx.lineTo(AX,H)}if(AY>0&&AY<H){ctx.moveTo(0,AY);ctx.lineTo(W,AY)}ctx.stroke();
  ctx.font='11.5px Inter,system-ui,sans-serif';ctx.fillStyle='rgba(200,200,215,.75)';const lab=n=>{const d=Math.max(0,-Math.floor(Math.log10(maj))+ (m===2||m===5?0:0));let s=Math.abs(n)<maj/1e6?'0':(+n.toFixed(Math.min(10,d+1))).toString();return s.replace('-','−')};
  const ly=Math.min(H-6,Math.max(14,AY+15)),lx=Math.min(W-6,Math.max(6,AX-6));
  ctx.textAlign='center';for(let x=Math.ceil(x0/maj)*maj;x<=x1;x+=maj){if(Math.abs(x)<maj/2)continue;ctx.fillText(lab(x),sx(x),ly)}
  ctx.textAlign=AX-6<30?'left':'right';for(let y=Math.ceil(y0/maj)*maj;y<=y1;y+=maj){if(Math.abs(y)<maj/2)continue;const tx=AX-6<30?Math.max(6,AX+6):lx;ctx.fillText(lab(y),tx,sy(y)+4)}
  if(AX>0&&AX<W&&AY>0&&AY<H){ctx.textAlign='right';ctx.fillText('0',AX-5,AY+15)}}
function gDraw(){if(!GV||!GV.cv.isConnected)return;const{cv,ov,ctx,g}=GV;const W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;const d=Math.min(2,devicePixelRatio||1);
  for(const c of [cv,ov]){if(c.width!==Math.round(W*d)||c.height!==Math.round(H*d)){c.width=Math.round(W*d);c.height=Math.round(H*d)}}
  ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,W,H);const v=g.view;gGrid(ctx,W,H,v);
  const sx=x=>W/2+(x-v.cx)*v.ppu,sy=y=>H/2-(y-v.cy)*v.ppu,wx=X=>v.cx+(X-W/2)/v.ppu,wy=Y=>v.cy-(Y-H/2)/v.ppu;
  const R=GV.res;if(!R)return;
  for(const a of R.A){if(a.kind!=='plot'||a.L.h)continue;const col=a.L.c||GCOL[0];const sel=GV.sel===a.L.id;
    ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=sel?3.4:2.4;ctx.lineJoin='round';ctx.lineCap='round';ctx.shadowColor=col;ctx.shadowBlur=sel?10:5;
    if(a.plot==='yfx'||a.plot==='xgy'){const along=a.plot==='yfx'?W:H;ctx.beginPath();let pen=false,prev=null;
      for(let i=-1;i<=along+1;i+=.5){let X,Y;try{if(a.plot==='yfx'){const x=wx(i),y=a.f(x);X=i;Y=sy(y)}else{const y=wy(i),x=a.f(y);Y=i;X=sx(x)}}catch(e){X=NaN}
        const ok=Number.isFinite(X)&&Number.isFinite(Y)&&Math.abs(X)<1e6&&Math.abs(Y)<1e6;
        if(!ok){pen=false;prev=null;continue}
        const jump=prev&&(a.plot==='yfx'?Math.abs(Y-prev):Math.abs(X-prev))>(a.plot==='yfx'?H:W)*1.5;
        if(!pen||jump){ctx.moveTo(X,Y);pen=true}else ctx.lineTo(X,Y);prev=a.plot==='yfx'?Y:X}
      ctx.stroke()}
    else if(a.plot==='imp'||a.plot==='ineq'){const c=a.plot==='ineq'?6:4;const nx=Math.ceil(W/c)+1,ny=Math.ceil(H/c)+1;const Fv=new Float64Array(nx*ny);
      for(let j=0;j<ny;j++){const y=wy(j*c);for(let i=0;i<nx;i++){let f;try{f=a.F(wx(i*c),y)}catch(e){f=NaN}Fv[j*nx+i]=f}}
      if(a.plot==='ineq'){ctx.save();ctx.shadowBlur=0;ctx.globalAlpha=.16;for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const f=(Fv[j*nx+i]+Fv[(j+1)*nx+i+1])/2;if(Number.isFinite(f)&&a.ok(f))ctx.fillRect(i*c,j*c,c,c)}ctx.restore();if(a.strict)ctx.setLineDash([7,6])}
      ctx.beginPath();const mx=Math.max(1,(W+H)/v.ppu);
      for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const f00=Fv[j*nx+i],f10=Fv[j*nx+i+1],f01=Fv[(j+1)*nx+i],f11=Fv[(j+1)*nx+i+1];if(![f00,f10,f01,f11].every(Number.isFinite))continue;
        const s=(f00>0?1:0)|(f10>0?2:0)|(f11>0?4:0)|(f01>0?8:0);if(s===0||s===15)continue;if(Math.max(Math.abs(f00),Math.abs(f10),Math.abs(f01),Math.abs(f11))>mx*50)continue;
        const X=i*c,Y=j*c,t=(a,b)=>a/(a-b);const e=[];
        if((f00>0)!==(f10>0))e.push([X+c*t(f00,f10),Y]);if((f10>0)!==(f11>0))e.push([X+c,Y+c*t(f10,f11)]);if((f01>0)!==(f11>0))e.push([X+c*t(f01,f11),Y+c]);if((f00>0)!==(f01>0))e.push([X,Y+c*t(f00,f01)]);
        if(e.length===2){ctx.moveTo(e[0][0],e[0][1]);ctx.lineTo(e[1][0],e[1][1])}else if(e.length===4){ctx.moveTo(e[0][0],e[0][1]);ctx.lineTo(e[1][0],e[1][1]);ctx.moveTo(e[2][0],e[2][1]);ctx.lineTo(e[3][0],e[3][1])}}
      ctx.stroke();ctx.setLineDash([])}
    else if(a.plot==='pts'){ctx.font='12px Inter,system-ui,sans-serif';for(const[x,y]of a.pts){const X=sx(x),Y=sy(y);if(!Number.isFinite(X)||!Number.isFinite(Y))continue;ctx.beginPath();ctx.arc(X,Y,5.5,0,Math.PI*2);ctx.fill();if(a.pts.length<=6){ctx.save();ctx.shadowBlur=0;ctx.fillStyle='rgba(242,242,248,.9)';ctx.textAlign='left';ctx.fillText(`(${fmtNum(x)}, ${fmtNum(y)})`,X+9,Y-8);ctx.restore()}}}}
  ctx.shadowBlur=0;gDrawOverlay()}
function gPOIs(){if(!GV||GV.pois)return GV&&GV.pois;const g=GV.g,v=g.view,W=GV.cv.clientWidth;const out=[];const a=GV.res.A.find(x=>x.L.id===GV.sel&&x.kind==='plot'&&x.plot==='yfx'&&!x.L.h);if(!a){GV.pois=out;return out}
  const x0=v.cx-W/2/v.ppu,x1=v.cx+W/2/v.ppu,N=Math.max(200,Math.round(W)),dx=(x1-x0)/N;const f=x=>{try{return a.f(x)}catch(e){return NaN}};
  const bis=(F,lo,hi)=>{let flo=F(lo);for(let k=0;k<60;k++){const m=(lo+hi)/2,fm=F(m);if(!Number.isFinite(fm))return null;if((fm>0)===(flo>0)){lo=m;flo=fm}else hi=m}return(lo+hi)/2};
  const ys=[];for(let i=0;i<=N;i++)ys.push(f(x0+i*dx));
  for(let i=0;i<N;i++){const A0=ys[i],A1=ys[i+1];if(!Number.isFinite(A0)||!Number.isFinite(A1))continue;
    if(A0===0)out.push({x:x0+i*dx,y:0,t:'x-intercept'});else if((A0>0)!==(A1>0)&&Math.abs(A1-A0)<Math.abs(dx)*1e4+1e3){const r=bis(f,x0+i*dx,x0+(i+1)*dx);if(r!=null&&Math.abs(f(r))<1e-6*(1+Math.abs(A0)+Math.abs(A1)))out.push({x:r,y:0,t:'x-intercept'})}}
  for(let i=1;i<N;i++){const p=ys[i-1],c=ys[i],n=ys[i+1];if(![p,c,n].every(Number.isFinite))continue;if((c>p&&c>=n)||(c<p&&c<=n)){const mx=c>p;let lo=x0+(i-1)*dx,hi=x0+(i+1)*dx;for(let k=0;k<60;k++){const m1=lo+(hi-lo)/3,m2=hi-(hi-lo)/3;if((f(m1)<f(m2))===mx)lo=m1;else hi=m2}const xm=(lo+hi)/2,ym=f(xm);if(Number.isFinite(ym)&&Math.abs(ym-c)<Math.abs(n-p)+Math.abs(dx)*10+1e-9)out.push({x:xm,y:ym,t:mx?'maximum':'minimum'})}}
  if(0>=x0&&0<=x1){const y=f(0);if(Number.isFinite(y))out.push({x:0,y,t:'y-intercept'})}
  for(const b of GV.res.A){if(b===a||b.kind!=='plot'||b.plot!=='yfx'||b.L.h)continue;const h=x=>{try{return a.f(x)-b.f(x)}catch(e){return NaN}};let prev=h(x0);for(let i=1;i<=N;i++){const x=x0+i*dx,c=h(x);if(Number.isFinite(prev)&&Number.isFinite(c)&&(prev>0)!==(c>0)&&Math.abs(c-prev)<1e4){const r=bis(h,x-dx,x);if(r!=null&&Math.abs(h(r))<1e-6*(1+Math.abs(a.f(r))))out.push({x:r,y:a.f(r),t:'intersection'})}else if(c===0)out.push({x,y:a.f(x),t:'intersection'});prev=c}}
  const uniq=[];for(const p of out)if(!uniq.some(q=>Math.abs(q.x-p.x)<dx*1.5&&Math.abs(q.y-p.y)<Math.abs(dx)*50+1e-9&&(q.t===p.t||p.t==='x-intercept'||q.t==='x-intercept')))uniq.push(p);
  GV.pois=uniq.slice(0,60);return GV.pois}
function gDrawOverlay(){if(!GV)return;const{ov,octx:c,g}=GV;const W=ov.clientWidth,H=ov.clientHeight;const d=Math.min(2,devicePixelRatio||1);c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H);const v=g.view;
  const sx=x=>W/2+(x-v.cx)*v.ppu,sy=y=>H/2-(y-v.cy)*v.ppu,wx=X=>v.cx+(X-W/2)/v.ppu;const tip=$('#gtip');let label=null;
  const pois=gPOIs()||[];const a=GV.res&&GV.res.A.find(x=>x.L.id===GV.sel);const hp=GV.hover;
  for(const p of pois){const X=sx(p.x),Y=sy(p.y);c.beginPath();c.arc(X,Y,4.5,0,Math.PI*2);c.fillStyle='#16161f';c.fill();c.lineWidth=2;c.strokeStyle='rgba(220,220,235,.9)';c.stroke();if(hp&&Math.hypot(hp.x-X,hp.y-Y)<12)label={X,Y,t:`${p.t}: (${fmtNum(p.x)}, ${fmtNum(p.y)})`}}
  if(!label&&hp&&GV.res){let best=null;for(const b of GV.res.A){if(b.kind!=='plot'||b.L.h||(b.plot!=='yfx'))continue;let y;try{y=b.f(wx(hp.x))}catch(e){continue}const Y=sy(y);if(!Number.isFinite(Y))continue;const dd=Math.abs(Y-hp.y);if(dd<16&&(!best||dd<best.d))best={d:dd,b,x:wx(hp.x),y}}
    if(best){const X=hp.x,Y=sy(best.y);c.beginPath();c.arc(X,Y,6,0,Math.PI*2);c.fillStyle=best.b.L.c;c.shadowColor=best.b.L.c;c.shadowBlur=12;c.fill();c.shadowBlur=0;label={X,Y,t:`(${fmtNum(+best.x.toPrecision(6))}, ${fmtNum(+best.y.toPrecision(6))})`}}}
  if(tip){if(label){tip.hidden=false;tip.textContent=label.t;const tw=tip.offsetWidth;tip.style.left=Math.max(6,Math.min(W-tw-6,label.X+12))+'px';tip.style.top=Math.max(6,label.Y-38)+'px'}else tip.hidden=true}}
function gPick(p){if(!GV||!GV.res)return;const g=GV.g,v=g.view,W=GV.cv.clientWidth,H=GV.cv.clientHeight;const wx=X=>v.cx+(X-W/2)/v.ppu,sy=y=>H/2-(y-v.cy)*v.ppu;let best=null;
  for(const b of GV.res.A){if(b.kind!=='plot'||b.L.h||b.plot!=='yfx')continue;let y;try{y=b.f(wx(p.x))}catch(e){continue}const d=Math.abs(sy(y)-p.y);if(Number.isFinite(d)&&d<18&&(!best||d<best.d))best={d,b}}
  GV.sel=best?best.b.L.id:null;ui.gsel=GV.sel;ui.gselG=GV.g.id;GV.pois=null;gResults();gDraw();if(best&&!(gPOIs()||[]).length)toast('No intercepts, turning points or crossings in view. Zoom out to find more.',3000)}

// =================== math: practice generator ===================
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const rnz=(a,b)=>{let v=0;while(!v)v=ri(a,b);return v};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a||1};
const N=n=>n<0?'−'+Math.abs(n):String(n);
const NP=n=>n<0?`(${N(n)})`:String(n);
const fr=(n,d)=>{if(d<0){n=-n;d=-d}const g=gcd(n,d);n/=g;d/=g;return d===1?N(n):`${n<0?'−':''}<span class="frac"><span>${Math.abs(n)}</span><span>${d}</span></span>`};
const frT=(n,d)=>{if(d<0){n=-n;d=-d}const g=gcd(n,d);n/=g;d/=g;return d===1?N(n):`${N(n)}/${d}`};
const term=(a,v,first)=>{if(!a)return'';const s=a<0?(first?'−':' − '):(first?'':' + ');const m=Math.abs(a);return s+(v?(m===1?'':m)+v:m)};
const poly=(...ts)=>{let o='',f=true;for(const[a,v]of ts){if(!a)continue;o+=term(a,v,f);f=false}return o||'0'};
const SK=[
  {k:'int',n:'Integers',d:'Negatives with + − × ÷'},
  {k:'ooo',n:'Order of operations',d:'Parentheses, exponents, then × ÷, then + −'},
  {k:'frac',n:'Fractions',d:'Add, subtract, multiply, divide'},
  {k:'pct',n:'Percents',d:'Percent of, what percent, percent change'},
  {k:'exp',n:'Exponents & roots',d:'Powers, square roots, exponent rules'},
  {k:'lin',n:'Linear equations',d:'Solve for x, one to three steps'},
  {k:'slope',n:'Slope & lines',d:'Slope from two points, y-intercept'},
  {k:'sys',n:'Systems of equations',d:'Two equations, two unknowns'},
  {k:'quad',n:'Quadratics',d:'Solve by factoring'},
  {k:'pyth',n:'Pythagorean theorem',d:'Missing side of a right triangle'},
  {k:'func',n:'Functions',d:'Evaluate f(x), compose f(g(x))'}];
const GEN={
  int(L){if(L===1){const a=ri(-15,15),b=ri(-15,15),o=pick(['+','−']);const ans=o==='+'?a+b:a-b;return{q:`${N(a)} ${o} ${NP(b)}`,ans:[ans],steps:[o==='−'&&b<0?`Subtracting a negative is adding: ${N(a)} − ${NP(b)} = ${N(a)} + ${Math.abs(b)}`:o==='+'&&b<0?`Adding a negative is subtracting: ${N(a)} + ${NP(b)} = ${N(a)} − ${Math.abs(b)}`:'Combine the numbers',`= <b>${N(ans)}</b>`]}}
    if(L===2){if(Math.random()<.5){const a=rnz(-12,12),b=rnz(-12,12);return{q:`${N(a)} × ${NP(b)}`,ans:[a*b],steps:[`${(a<0)===(b<0)?'Same signs → the answer is positive':'Different signs → the answer is negative'}`,`${Math.abs(a)} × ${Math.abs(b)} = ${Math.abs(a*b)}`,`= <b>${N(a*b)}</b>`]}}const b=rnz(-12,12),q=rnz(-12,12),a=b*q;return{q:`${N(a)} ÷ ${NP(b)}`,ans:[q],steps:[`${(a<0)===(b<0)?'Same signs → positive':'Different signs → negative'}`,`${Math.abs(a)} ÷ ${Math.abs(b)} = ${Math.abs(q)}`,`= <b>${N(q)}</b>`]}}
    const a=rnz(-9,9),b=rnz(-9,9),c=ri(-20,20);const ans=a*b-c;return{q:`${N(a)} × ${NP(b)} − ${NP(c)}`,ans:[ans],steps:[`Multiply first: ${N(a)} × ${NP(b)} = ${N(a*b)}`,`Then subtract: ${N(a*b)} − ${NP(c)} = <b>${N(ans)}</b>`]}},
  ooo(L){if(L===1){const a=ri(1,20),b=ri(2,9),c=ri(2,9);return{q:`${a} + ${b} × ${c}`,ans:[a+b*c],steps:[`Multiply before adding: ${b} × ${c} = ${b*c}`,`${a} + ${b*c} = <b>${a+b*c}</b>`]}}
    if(L===2){const a=ri(1,12),b=ri(1,12),c=ri(2,6),d=ri(1,30);const s=a+b;return{q:`(${a} + ${b}) × ${c} − ${d}`,ans:[s*c-d],steps:[`Parentheses first: ${a} + ${b} = ${s}`,`Multiply: ${s} × ${c} = ${s*c}`,`Subtract: ${s*c} − ${d} = <b>${N(s*c-d)}</b>`]}}
    let k,a,d;for(;;){k=rnz(-5,5);a=ri(2,9);const p=a*k*k;const ds=[2,3,4,5,6,8,9,10].filter(x=>p%x===0);if(ds.length){d=pick(ds);break}}const b=ri(1,10),c=b-k,e=ri(1,15);const pw=k*k,ans=a*pw/d+e;
    return{q:`${a} × (${b} − ${NP(c)})<sup>2</sup> ÷ ${d} + ${e}`,ans:[ans],steps:[`Parentheses: ${b} − ${NP(c)} = ${N(k)}`,`Exponent: ${NP(k)}<sup>2</sup> = ${pw}`,`Left to right, × then ÷: ${a} × ${pw} = ${a*pw}, then ${a*pw} ÷ ${d} = ${a*pw/d}`,`Add: ${a*pw/d} + ${e} = <b>${ans}</b>`]}},
  frac(L){if(L===1){const d=ri(3,12),n1=ri(1,d-1),n2=ri(1,d-1),o=pick(['+','−']);const n=o==='+'?n1+n2:n1-n2;return{q:`${fr(n1,d)} ${o} ${fr(n2,d)}`,ans:[n/d],show:[frT(n,d)],tol:.005,steps:[`Same bottom, so ${o==='+'?'add':'subtract'} the tops: ${n1} ${o} ${n2} = ${N(n)}`,`${N(n)}/${d}${gcd(n,d)>1?`, simplified to ${frT(n,d)}`:''} → <b>${fr(n,d)}</b>`]}}
    if(L===2){let d1=ri(2,9),d2=ri(2,9);while(d2===d1)d2=ri(2,9);const n1=ri(1,d1-1),n2=ri(1,d2-1),o=pick(['+','−']);const l=d1*d2/gcd(d1,d2);const m1=l/d1,m2=l/d2;const n=o==='+'?n1*m1+n2*m2:n1*m1-n2*m2;
      return{q:`${fr(n1,d1)} ${o} ${fr(n2,d2)}`,ans:[n/l],show:[frT(n,l)],tol:.005,steps:[`Common denominator: the smallest number both ${d1} and ${d2} go into is ${l}`,`${n1}/${d1} = ${n1*m1}/${l} and ${n2}/${d2} = ${n2*m2}/${l}`,`${n1*m1} ${o} ${n2*m2} = ${N(n)}, so ${N(n)}/${l}${gcd(n,l)>1?` = ${frT(n,l)}`:''} → <b>${fr(n,l)}</b>`]}}
    const n1=rnz(-9,9),d1=ri(2,9),n2=rnz(1,9),d2=ri(2,9),o=pick(['×','÷']);if(o==='×')return{q:`${fr(n1,d1)} × ${fr(n2,d2)}`,ans:[n1*n2/(d1*d2)],show:[frT(n1*n2,d1*d2)],tol:.005,steps:[`Multiply tops: ${N(n1)} × ${n2} = ${N(n1*n2)}. Multiply bottoms: ${d1} × ${d2} = ${d1*d2}`,`${N(n1*n2)}/${d1*d2} → <b>${fr(n1*n2,d1*d2)}</b>`]};
    return{q:`${fr(n1,d1)} ÷ ${fr(n2,d2)}`,ans:[(n1*d2)/(d1*n2)],show:[frT(n1*d2,d1*n2)],tol:.005,steps:[`Dividing by a fraction = multiplying by its flip: ${n1}/${d1} × ${d2}/${n2}`,`Tops: ${N(n1)} × ${d2} = ${N(n1*d2)}. Bottoms: ${d1} × ${n2} = ${d1*n2}`,`→ <b>${fr(n1*d2,d1*n2)}</b>`]}},
  pct(L){if(L===1){const p=pick([5,10,15,20,25,30,40,50,60,75]),n=pick([20,40,60,80,120,160,200,240,300,400]);const a=p*n/100;return{q:`What is ${p}% of ${n}?`,ans:[a],steps:[`${p}% means ${p}/100 = ${p/100}`,`${p/100} × ${n} = <b>${a}</b>`]}}
    if(L===2){const w=pick([20,25,40,50,80,200,400]),p=pick([5,10,20,25,40,60,75,80]);const part=w*p/100;return{q:`${part} is what percent of ${w}?`,ans:[p],unit:'%',steps:[`part ÷ whole: ${part} ÷ ${w} = ${part/w}`,`× 100 to make it a percent: <b>${p}%</b>`]}}
    const a=pick([40,50,80,120,200,250,400]),c=pick([-50,-25,-20,-10,10,15,20,25,50]);const b=a*(1+c/100);return{q:`A price goes from $${a} to $${b}. What is the percent change? <span class="dim">(use a minus sign for a decrease)</span>`,ans:[c],unit:'%',steps:[`Change = new − old = ${b} − ${a} = ${N(b-a)}`,`÷ old price: ${N(b-a)} ÷ ${a} = ${(b-a)/a}`,`× 100 = <b>${N(c)}%</b> (${c<0?'a decrease':'an increase'})`]}},
  exp(L){if(L===1){const b=ri(2,6),n=b>4?2:ri(2,4);return{q:`${b}<sup>${n}</sup>`,ans:[b**n],steps:[`${b}<sup>${n}</sup> means ${Array(n).fill(b).join(' × ')}`,`= <b>${b**n}</b>`]}}
    if(L===2){const t=pick(['neg','sq','cb']);if(t==='neg'){const b=ri(2,5),n=ri(2,4);const v=(-b)**n;return{q:`(−${b})<sup>${n}</sup>`,ans:[v],steps:[`${n} negatives multiplied: ${n%2?'odd count → negative':'even count → positive'}`,`${b}<sup>${n}</sup> = ${b**n}, so <b>${N(v)}</b>`]}}if(t==='sq'){const r=ri(2,15);return{q:`√${r*r}`,ans:[r],steps:[`Which number times itself is ${r*r}? ${r} × ${r} = ${r*r}`,`<b>${r}</b>`]}}const r=ri(2,6);return{q:`∛${r**3}`,ans:[r],steps:[`Which number cubed is ${r**3}? ${r} × ${r} × ${r} = ${r**3}`,`<b>${r}</b>`]}}
    const b=pick([2,3,5,'x']),a=ri(2,9),c=ri(2,9),t=pick(['mul','pow','div']);if(t==='mul')return{q:`${b}<sup>${a}</sup> · ${b}<sup>${c}</sup> = ${b}<sup>?</sup>`,ans:[a+c],steps:['Same base, multiplying → add the exponents',`${a} + ${c} = <b>${a+c}</b>`]};if(t==='pow')return{q:`(${b}<sup>${a}</sup>)<sup>${c}</sup> = ${b}<sup>?</sup>`,ans:[a*c],steps:['Power of a power → multiply the exponents',`${a} × ${c} = <b>${a*c}</b>`]};const hi=a+c;return{q:`${b}<sup>${hi}</sup> ÷ ${b}<sup>${c}</sup> = ${b}<sup>?</sup>`,ans:[a],steps:['Same base, dividing → subtract the exponents',`${hi} − ${c} = <b>${a}</b>`]}},
  lin(L){const x=rnz(-10,10);if(L===1){const a=rnz(-9,9),b=ri(-15,15),c=a*x+b;return{q:`Solve: ${poly([a,'x'],[b,''])} = ${N(c)}`,ask:['x ='],ans:[x],steps:[b?`${b>0?'Subtract':'Add'} ${Math.abs(b)} on both sides: ${poly([a,'x'])} = ${N(c-b)}`:'Nothing to move first',a!==1?`Divide both sides by ${N(a)}: x = ${N(c-b)} ÷ ${NP(a)}`:'x is already alone',`x = <b>${N(x)}</b>`]}}
    if(L===2){let a=rnz(-9,9),c=rnz(-9,9);while(c===a)c=rnz(-9,9);const b=ri(-15,15),d=a*x+b-c*x;return{q:`Solve: ${poly([a,'x'],[b,''])} = ${poly([c,'x'],[d,''])}`,ask:['x ='],ans:[x],steps:[`${c>0?'Subtract':'Add'} ${Math.abs(c)===1?'':Math.abs(c)}x on both sides: ${poly([a-c,'x'],[b,''])} = ${N(d)}`,`${b>=0?'Subtract':'Add'} ${Math.abs(b)}: ${poly([a-c,'x'])} = ${N(d-b)}`,`Divide by ${N(a-c)}: x = <b>${N(x)}</b>`]}}
    let a=rnz(-6,6),c=rnz(-6,6);while(c===a)c=rnz(-6,6);const b=rnz(-8,8),d=rnz(-8,8),e=a*(x+b)-c*(x+d);return{q:`Solve: ${N(a)}(${poly([1,'x'],[b,''])}) = ${N(c)}(${poly([1,'x'],[d,''])})${e?(e<0?' − ':' + ')+Math.abs(e):''}`,ask:['x ='],ans:[x],steps:[`Distribute: ${poly([a,'x'],[a*b,''])} = ${poly([c,'x'],[c*d+e,''])}`,`Get x on one side: ${poly([a-c,'x'])} = ${N(c*d+e-a*b)}`,`Divide by ${N(a-c)}: x = <b>${N(x)}</b>`]}},
  slope(L){const x1=ri(-6,6),y1=ri(-8,8);if(L===2){const dy=rnz(-9,9),dx=rnz(-9,9);const x2=x1+dx,y2=y1+dy;return{q:`Find the slope of the line through (${N(x1)}, ${N(y1)}) and (${N(x2)}, ${N(y2)}).`,ask:['m ='],ans:[dy/dx],show:[frT(dy,dx)],tol:.005,steps:['Slope = rise ÷ run = (y₂ − y₁) ÷ (x₂ − x₁)',`(${N(y2)} − ${NP(y1)}) ÷ (${N(x2)} − ${NP(x1)}) = ${N(dy)} ÷ ${N(dx)}`,`= <b>${fr(dy,dx)}</b>`]}}
    const m=rnz(-5,5),dx=rnz(-5,5),x2=x1+dx,y2=y1+m*dx;if(L===1)return{q:`Find the slope of the line through (${N(x1)}, ${N(y1)}) and (${N(x2)}, ${N(y2)}).`,ask:['m ='],ans:[m],steps:['Slope = (y₂ − y₁) ÷ (x₂ − x₁)',`(${N(y2)} − ${NP(y1)}) ÷ (${N(x2)} − ${NP(x1)}) = ${N(y2-y1)} ÷ ${N(dx)}`,`= <b>${N(m)}</b>`]};
    const b=y1-m*x1;return{q:`A line goes through (${N(x1)}, ${N(y1)}) and (${N(x2)}, ${N(y2)}). What is its y-intercept b in y = mx + b?`,ask:['b ='],ans:[b],steps:[`Slope first: m = ${N(y2-y1)} ÷ ${N(dx)} = ${N(m)}`,`Plug a point into y = mx + b: ${N(y1)} = ${N(m)} × ${NP(x1)} + b`,`${N(y1)} = ${N(m*x1)} + b → b = ${N(y1)} − ${NP(m*x1)} = <b>${N(b)}</b>`]}},
  sys(L){const x=ri(-8,8),y=ri(-8,8);if(L===1){return{q:`Solve:<br>x + y = ${N(x+y)}<br>x − y = ${N(x-y)}`,ask:['x =','y ='],ans:[x,y],steps:[`Add the equations (the y's cancel): 2x = ${N(2*x)}`,`x = ${N(x)}`,`Put it back in: ${N(x)} + y = ${N(x+y)} → y = <b>${N(y)}</b>, x = <b>${N(x)}</b>`]}}
    const R=L===2?5:9;let a,b,c,d;do{a=rnz(-R,R);b=rnz(-R,R);c=rnz(-R,R);d=rnz(-R,R)}while(a*d-b*c===0);const e=a*x+b*y,f=c*x+d*y,D=a*d-b*c;
    return{q:`Solve:<br>${poly([a,'x'],[b,'y'])} = ${N(e)}<br>${poly([c,'x'],[d,'y'])} = ${N(f)}`,ask:['x =','y ='],ans:[x,y],steps:[`Elimination shortcut (Cramer's rule): D = (${N(a)})(${N(d)}) − (${N(b)})(${N(c)}) = ${N(D)}`,`x = [(${N(e)})(${N(d)}) − (${N(b)})(${N(f)})] ÷ D = ${N(e*d-b*f)} ÷ ${N(D)} = <b>${N(x)}</b>`,`y = [(${N(a)})(${N(f)}) − (${N(e)})(${N(c)})] ÷ D = ${N(a*f-e*c)} ÷ ${N(D)} = <b>${N(y)}</b>`,`Check in the first equation: ${N(a)}(${N(x)}) + ${NP(b)}(${N(y)}) = ${N(e)} ✓`]}},
  quad(L){const R=L===1?6:10;const r1=ri(-R,R),r2=ri(-R,R),A=L===3?pick([2,3,-2]):1;const b=-(r1+r2),c=r1*r2;const fac=`(x ${r1<0?'+ '+(-r1):'− '+r1})(x ${r2<0?'+ '+(-r2):'− '+r2})`.replace('− 0)',')').replace('+ 0)',')');
    return{q:`Solve: ${poly([A,'x<sup>2</sup>'],[A*b,'x'],[A*c,''])} = 0`,ask:['x₁ =','x₂ ='],ans:[r1,r2],any:true,steps:[...(A!==1?[`Divide everything by ${N(A)}: ${poly([1,'x<sup>2</sup>'],[b,'x'],[c,''])} = 0`]:[]),`Find two numbers that multiply to ${N(c)} and add to ${N(b)}: ${N(-r1)} and ${N(-r2)}`,`Factor: ${fac} = 0`,`Each factor can be 0: x = <b>${N(r1)}</b> or x = <b>${N(r2)}</b>`]}},
  pyth(L){const T=pick([[3,4,5],[5,12,13],[8,15,17],[7,24,25]]),k=ri(1,L===1?3:4);const[a,b,c]=T.map(v=>v*k);
    if(L===1)return{q:`A right triangle has legs ${a} and ${b}. How long is the hypotenuse?`,ask:['c ='],ans:[c],steps:['a² + b² = c²',`${a}² + ${b}² = ${a*a} + ${b*b} = ${c*c}`,`c = √${c*c} = <b>${c}</b>`]};
    if(L===2)return{q:`A right triangle has hypotenuse ${c} and one leg ${a}. How long is the other leg?`,ask:['b ='],ans:[b],steps:['a² + b² = c², so b² = c² − a²',`b² = ${c*c} − ${a*a} = ${b*b}`,`b = √${b*b} = <b>${b}</b>`]};
    const p=ri(2,12),q=ri(2,12),h=Math.sqrt(p*p+q*q);return{q:`A right triangle has legs ${p} and ${q}. Find the hypotenuse to 2 decimal places.`,ask:['c ='],ans:[+h.toFixed(2)],tol:.011,steps:['a² + b² = c²',`${p}² + ${q}² = ${p*p+q*q}`,`c = √${p*p+q*q} ≈ <b>${h.toFixed(2)}</b>`]}},
  func(L){const sj=v=>v.map((x,i)=>i===0?N(x):(x<0?' − ':' + ')+Math.abs(x)).join('');
    const sub=(ts,k)=>{const P=`(${N(k)})`;let o='';for(const[c,pw]of ts){if(!c)continue;const m=Math.abs(c);const body=pw===2?P+'<sup>2</sup>':pw===1?P:'';const cs=(m===1&&body?'':String(m))+(m!==1&&body?'·':'')+body;o+=o?(c<0?' − ':' + ')+cs:(c<0?'−':'')+cs}return o||'0'};
    if(L===1){const m=rnz(-6,6),b=ri(-10,10),k=ri(-6,6);return{q:`f(x) = ${poly([m,'x'],[b,''])}. Find f(${N(k)}).`,ans:[m*k+b],steps:[`Replace x with ${N(k)}: f(${N(k)}) = ${sub([[m,1],[b,0]],k)}`,`= ${sj([m*k,b].filter((v,i)=>i===0||v))} = <b>${N(m*k+b)}</b>`]}}
    const a=rnz(-3,3),b=ri(-6,6),c=ri(-9,9);const f=x=>a*x*x+b*x+c;const fs=poly([a,'x<sup>2</sup>'],[b,'x'],[c,'']);
    if(L===2){const k=rnz(-4,-1);return{q:`f(x) = ${fs}. Find f(${N(k)}).`,ans:[f(k)],steps:[`Replace x with ${N(k)} and keep the parentheses: ${sub([[a,2],[b,1],[c,0]],k)}`,`(${N(k)})<sup>2</sup> = ${k*k}, because a negative squared is positive`,`${sj([a*k*k,b*k,c].filter((v,i)=>i===0||v))} = <b>${N(f(k))}</b>`]}}
    const m=rnz(-3,3),n=ri(-4,4),k=ri(-3,3);const g=m*k+n;return{q:`f(x) = ${fs} and g(x) = ${poly([m,'x'],[n,''])}. Find f(g(${N(k)})).`,ans:[f(g)],steps:['Work from the inside out',`g(${N(k)}) = ${sub([[m,1],[n,0]],k)} = ${N(g)}`,`f(${N(g)}) = ${sub([[a,2],[b,1],[c,0]],g)} = ${sj([a*g*g,b*g,c].filter((v,i)=>i===0||v))} = <b>${N(f(g))}</b>`]}}};
function mStat(k){return(S.mstats[k]=S.mstats[k]||{n:0,r:0,h:''})}
function mStrength(k){const s=S.mstats[k];if(!s||s.h.length<3)return{lab:'Not tried',cls:'',a:null};const h=s.h.slice(-10);const a=[...h].filter(x=>x==='1').length/h.length;return{lab:a>=.85?'Strong':a>=.6?'Getting there':'Needs work',cls:a>=.85?'ok':a>=.6?'mid':'bad',a}}
function mRound(skills,L){const qs=[];for(let i=0;i<10;i++){const k=skills[i%skills.length];let p;for(let t=0;t<20;t++){p=GEN[k](L);if(!qs.some(q=>q.q===p.q))break}p.k=k;qs.push(p)}return shuffle(qs)}
function mStart(skills,L,name){openStudy({kind:'math',name,skills,L,qs:mRound(skills,L),i:0,done:false,res:null,given:[],right:0,phase:'run',miss:[]})}
function mCheck(){const q=ST.qs[ST.i];const n=q.ans.length;const inp=$$('#study [data-mans]');const raw=inp.map(e=>e.value.trim());if(raw.some(v=>!v)){toast(n>1?'Fill in every box, or tap "Show steps".':'Type an answer, or tap "Show steps".');return}
  const vals=raw.map(v=>mConst(v.replace(/%$/,'').replace(/^[a-z₁₂]+\s*=\s*/i,'').replace(/,/g,'')));if(vals.some(v=>!Number.isFinite(v))){toast("I can't read that as a number. Use digits, a fraction like 3/4, or a decimal.",3500);return}
  const tol=q.tol||1e-6,eq=(u,a)=>Math.abs(u-a)<=Math.max(tol,1e-9*Math.abs(a));let ok;
  if(q.any){const left=q.ans.slice();ok=vals.every(v=>{const i=left.findIndex(a=>eq(v,a));if(i<0)return false;left.splice(i,1);return true})}else ok=vals.every((v,i)=>eq(v,q.ans[i]));
  mGrade(ok,raw)}
function mGrade(ok,raw){const q=ST.qs[ST.i];ST.done=true;ST.res=ok;ST.given=raw||[];if(ok)ST.right++;else ST.miss.push(q);const s=mStat(q.k);s.n++;if(ok)s.r++;s.h=(s.h+(ok?'1':'0')).slice(-20);const L=logDay();L.c=(L.c||0)+1;if(ok)L.r=(L.r||0)+1;changed('math');changed('meta');comboHit(ok);dayCheck();drawStudy()}
function mNext(){ST.i++;ST.done=false;ST.res=null;ST.given=[];if(ST.i>=ST.qs.length)ST.phase='end';drawStudy()}
function dMath(){
  if(ST.phase==='end'){const n=ST.qs.length,ok=ST.right,p=ok/n;ST.summary=`Math · ${ST.name}: ${ok}/${n}`;const lv=['','Easy','Medium','Hard'][ST.L];
    const adv=p>=.9?['Too easy.',ST.L<3?`${ok} of ${n} on ${lv}. Move up a level.`:`${ok} of ${n} on Hard. You've got this skill.`]:p>=.6?['Right level.',`${ok} of ${n} is the sweet spot. Keep practising on ${lv}.`]:['Step back.',ST.L>1?`${ok} of ${n}. Drop to ${['','Easy','Medium'][ST.L-1]} and read the steps on the ones you missed.`:`${ok} of ${n}. Read the steps on the ones you missed below, then try another round.`];
    return head('Math · '+ST.name)+`<div class="card" style="text-align:center"><p class="mute small" style="font-weight:600">${lv}</p><div class="big">${ok}/${n}</div><p class="mute">right</p><div class="advice" style="text-align:left"><b class="disp" style="font-size:19px">${adv[0]}</b><p style="margin-top:4px">${adv[1]}</p></div></div>
    ${ST.miss.length?`<div class="card" style="margin-top:16px"><h3>What you missed</h3>${ST.miss.map(q=>`<div style="padding:12px 0;border-top:1px solid var(--line)"><div class="mq" style="font-size:18px">${q.q}</div><ol class="msteps">${q.steps.map(s=>`<li>${s}</li>`).join('')}</ol></div>`).join('')}</div>`:''}
    <div class="row" style="margin-top:16px"><span class="sp"></span><button class="btn" data-act="closeStudy">Done</button><button class="btn pri" data-act="mAgain" data-focus>Next round</button></div>`}
  const q=ST.qs[ST.i],sk=SK.find(s=>s.k===q.k);const asks=q.ask||(q.ans.length>1?q.ans.map((_,i)=>`Answer ${i+1}`):['Answer']);
  const dotsH=`<div class="dots" aria-hidden="true">${ST.qs.map((x,i)=>`<i class="${i<ST.i||(i===ST.i&&ST.done)?(ST.miss.includes(x)?'bad':'ok'):''}${i===ST.i?' cur':''}"></i>`).join('')}</div>`;
  const shown=(q.show||q.ans.map(a=>N(a))).map((s,i)=>`${q.ask?q.ask[i]+' ':''}${s}${q.unit||''}`).join(', ');
  return head('Math · '+ST.name,`<span class="small mute">${ST.i+1} / ${ST.qs.length}</span>`)+`<div style="margin-bottom:16px">${dotsH}</div>
  <div class="qcard"><p class="lab">${esc(sk.n.toUpperCase())}</p><div class="mq">${q.q}</div></div>
  <div class="mans">${asks.map((l,i)=>`<label><span>${esc(l)}</span><input class="in" data-mans data-i="${i}" inputmode="text" autocomplete="off" spellcheck="false" value="${esc(ST.given[i]||'')}"${ST.done?' disabled':i===0?' data-focus':''} placeholder="${q.unit?'number':q.tol&&q.tol<.01?'e.g. 3/4 or 0.75':''}">${q.unit?`<span class="mute">${q.unit}</span>`:''}</label>`).join('')}</div>
  ${ST.done?`<div class="fb ${ST.res?'ok':'bad'}"><b class="disp" style="font-size:19px">${ST.res?'Correct.':'Not quite.'}</b>${ST.res?'':`<div class="ans"><span class="mute small">Answer:</span> ${shown}</div>`}<ol class="msteps">${q.steps.map(s=>`<li>${s}</li>`).join('')}</ol></div><div class="row" style="margin-top:14px"><span class="sp"></span><button class="btn pri" data-act="mNext" data-focus>Continue <span class="kbd">Enter</span></button></div>`
  :`<div class="row" style="margin-top:14px"><button class="btn pri" data-act="mCheck">Check</button><button class="btn ghost" data-act="mSteps" title="Counts as a miss, so the skill tracker stays honest">Show steps</button><span class="sp"></span><span class="tiny dim">Fractions like 3/4 are fine</span></div>`}`}
function vMathPractice(){const L=ui.mlv||1;
  const weak=SK.map(s=>({s,st:mStrength(s.k)})).filter(x=>x.st.a!=null).sort((a,b)=>a.st.a-b.st.a).slice(0,4);
  return`<div class="row" style="margin-bottom:16px"><span class="small mute">Level</span><div class="seg">${['Easy','Medium','Hard'].map((n,i)=>`<button aria-pressed="${L===i+1}" data-act="mLevel" data-id="${i+1}">${n}</button>`).join('')}</div><span class="sp"></span>${weak.length?`<button class="btn pri" data-act="mMixed">Mixed round: weakest skills</button>`:''}</div>
  <div class="grid">${SK.map(s=>{const st=mStrength(s.k),m=S.mstats[s.k];return`<button class="tile" data-act="mSkill" data-id="${s.k}"><span class="tname">${esc(s.n)}</span><span class="small mute">${esc(s.d)}</span><span class="row" style="gap:6px;margin-top:auto"><span class="badge ${st.cls}">${st.lab}</span>${m&&m.n?`<span class="tiny dim">${m.r}/${m.n} right all-time</span>`:''}</span></button>`}).join('')}</div>
  <p class="small dim" style="margin-top:16px">Every round makes 10 new questions, so you never run out. Each answer counts toward your daily answers and accuracy in Stats.</p>`}
const FORM=[
 ['Algebra',[['Slope','m = (y₂ − y₁) ÷ (x₂ − x₁)','Rise over run between two points.'],['Slope-intercept form','y = mx + b','m is the slope, b is where the line crosses the y-axis.',['y = m x + b','m = 2','b = 1']],['Point-slope form','y − y₁ = m(x − x₁)','A line with slope m through (x₁, y₁).'],['Quadratic formula','x = (−b ± √(b² − 4ac)) ÷ 2a','Solves ax² + bx + c = 0. b² − 4ac < 0 means no real solutions.'],['Vertex form','y = a(x − h)² + k','Vertex at (h, k). a > 0 opens up, a < 0 opens down.',['y = a(x - h)^2 + k','a = 1','h = 2','k = -1']],['Exponent rules','aᵐ · aⁿ = aᵐ⁺ⁿ · aᵐ ÷ aⁿ = aᵐ⁻ⁿ · (aᵐ)ⁿ = aᵐⁿ · a⁰ = 1 · a⁻ⁿ = 1 ÷ aⁿ',''],['Difference of squares','a² − b² = (a + b)(a − b)','']]],
 ['Geometry',[['Pythagorean theorem','a² + b² = c²','c is the side across from the right angle.'],['Distance','d = √((x₂ − x₁)² + (y₂ − y₁)²)',''],['Midpoint','((x₁ + x₂) ÷ 2, (y₁ + y₂) ÷ 2)',''],['Area','rectangle lw · triangle ½bh · circle πr² · trapezoid ½(b₁ + b₂)h',''],['Circumference','C = 2πr = πd',''],['Volume','prism Bh · cylinder πr²h · cone ⅓πr²h · sphere ⁴⁄₃πr³','B is the area of the base.'],['Circle equation','(x − h)² + (y − k)² = r²','Center (h, k), radius r.',['(x - h)^2 + (y - k)^2 = r^2','h = 1','k = -1','r = 3']]]],
 ['Trigonometry',[['SOH CAH TOA','sin = opp ÷ hyp · cos = adj ÷ hyp · tan = opp ÷ adj','For right triangles.'],['Pythagorean identity','sin²θ + cos²θ = 1',''],['Law of sines','a ÷ sin A = b ÷ sin B = c ÷ sin C',''],['Law of cosines','c² = a² + b² − 2ab cos C',''],['Sine wave','y = a sin(b(x − c)) + d','a = amplitude, period = 2π ÷ b, c = shift right, d = shift up.',['y = a sin(b(x - c)) + d','a = 2','b = 1','c = 0','d = 0']]]],
 ['Stats & money',[['Mean','sum of values ÷ number of values',''],['Median','the middle value once sorted (average the two middle ones if even)',''],['Range','largest − smallest',''],['Percent change','(new − old) ÷ old × 100','Negative means a decrease.'],['Simple interest','I = Prt','P principal, r rate per year as a decimal, t years.'],['Compound interest','A = P(1 + r ÷ n)ⁿᵗ','n = times per year.',['y = P(1 + r)^x','P = 100','r = 0.05']]]]];
function vFormulas(){const q=(ui.fq||'').toLowerCase().trim();
  const secs=FORM.map(([sec,rows])=>{const R=rows.filter(r=>!q||(r[0]+' '+r[1]+' '+r[2]+' '+sec).toLowerCase().includes(q));return R.length?`<div class="card"><h3>${esc(sec)}</h3>${R.map(([n,f,note,g])=>`<div class="frow"><div><b>${esc(n)}</b><div class="fml">${esc(f)}</div>${note?`<div class="tiny mute">${esc(note)}</div>`:''}</div>${g?`<button class="btn sm" data-act="mGraphIt" data-id="${esc(n)}">Graph it</button>`:''}</div>`).join('')}</div>`:''}).join('');
  return`<input class="in" style="max-width:380px;margin-bottom:14px" data-in="fq" placeholder="Search formulas" value="${esc(ui.fq||'')}"><div class="two">${secs||'<p class="mute">No formula matches that.</p>'}</div>`}
function vMath(){const t=ui.mtab||'graph';
  return`<div class="ph"><div><h1>Math</h1><p class="mute">A graphing calculator, endless practice with worked steps, and a formula sheet.</p></div><span class="sp"></span><div class="seg" role="tablist">${[['graph','Graph'],['practice','Practice'],['formulas','Formulas']].map(([k,n])=>`<button role="tab" aria-pressed="${t===k}" data-act="mTab" data-id="${k}">${n}</button>`).join('')}</div></div>
  ${t==='graph'?vGraph():t==='practice'?vMathPractice():vFormulas()}`}
// math inputs + keys
document.addEventListener('input',e=>{const el=e.target;const row=el.closest&&el.closest('.gx');
  if(el.dataset.gin!==undefined&&row){const g=gCur();const L=g&&g.ex.find(x=>x.id===row.dataset.gx);if(!L)return;const wasSlider=GV&&GV.res&&GV.res.A.some(a=>a.L===L&&a.kind==='var'&&a.slider);L.t=el.value.slice(0,400);gUpdate();gSave();return}
  if(el.dataset.grange!==undefined&&row){const g=gCur();const L=g.ex.find(x=>x.id===row.dataset.gx);const m=/^\s*([a-zA-Z](?:_\w+)?)\s*=/.exec(L.t);if(m){L.t=`${m[1]} = ${(+el.value).toString()}`;const inp=$('.gin',row);if(inp)inp.value=L.t;const R=gAnalyze(g.ex);GV.res=R;GV.pois=null;for(const a of R.A){if(a===R.A.find(x=>x.L===L))continue}gDrawSoon();$$('.gx').forEach(r=>{if(r!==row){const a=R.A.find(x=>x.L.id===r.dataset.gx);if(a&&a.kind==='val'){const o=$('.gres',r);const h=`<span class="gval">${a.eqchk?(Math.abs(a.val)<1e-9?'true':'false'):'= '+esc(fmtNum(a.val))}</span>`;o.innerHTML=h;o.dataset.h=h}}});gSave()}return}
  if((el.dataset.gmin!==undefined||el.dataset.gmax!==undefined)&&row){const g=gCur();const L=g.ex.find(x=>x.id===row.dataset.gx);const v=mConst(el.value);if(Number.isFinite(v)){if(el.dataset.gmin!==undefined)L.min=v;else L.max=v;const r=$('[data-grange]',row);if(r){r.min=L.min??r.min;r.max=L.max??r.max}gSave()}return}
  if(el.dataset.in==='fq'){ui.fq=el.value;renderKeep()}});
document.addEventListener('change',e=>{const el=e.target;if(el.dataset.in==='gPick'){ui.gid=el.value;GV=null;render()}else if(el.dataset.in==='gExample'&&el.value){const nm=el.value;gNew(nm,GEX[nm]);GV=null;render();toast(`Loaded "${nm}". Drag the sliders.`)}});
document.addEventListener('keydown',e=>{const el=e.target;if(el.dataset&&el.dataset.gin!==undefined){const row=el.closest('.gx'),g=gCur();const i=g.ex.findIndex(x=>x.id===row.dataset.gx);
  if(e.key==='Enter'){e.preventDefault();const n={id:uid(),t:'',c:GCOL[g.ex.length%GCOL.length],h:false};g.ex.splice(i+1,0,n);gSave();gRelist(n.id)}
  else if(e.key==='ArrowDown'&&i<g.ex.length-1){e.preventDefault();gRelist(g.ex[i+1].id)}else if(e.key==='ArrowUp'&&i>0){e.preventDefault();gRelist(g.ex[i-1].id)}
  else if(e.key==='Backspace'&&!el.value&&g.ex.length>1){e.preventDefault();g.ex.splice(i,1);gSave();gRelist(g.ex[Math.max(0,i-1)].id)}}
  else if(ST&&ST.kind==='math'&&ST.phase==='run'&&e.key==='Enter'){if(el.tagName==='BUTTON')return;e.preventDefault();if(ST.done)mNext();else if(el.dataset&&el.dataset.mans!==undefined){const all=$$('#study [data-mans]');const j=all.indexOf(el);if(j<all.length-1&&!all[j+1].value)all[j+1].focus();else mCheck()}}},true);
Object.assign(A,{
  mTab(b){ui.mtab=b.dataset.id;GV=null;render()},
  gNewBtn(){gNew('Graph '+(S.graphs.length+1));GV=null;render();setTimeout(()=>{const i=$('.gin');if(i)i.focus()},50)},
  gRename(){const g=gCur();openModal(`<h2>Rename graph</h2><input class="in" id="grn" style="margin-top:12px" value="${esc(g.name)}" maxlength="60" autofocus><div class="row" style="margin-top:14px"><span class="sp"></span><button class="btn" data-act="closeModal">Cancel</button><button class="btn pri" data-act="gRenameSave">Save</button></div>`)},
  gRenameSave(){const v=$('#grn').value.trim();if(!v)return;gCur().name=v.slice(0,60);changed('math');closeModal();render()},
  gDelGraph(){const g=gCur();const i=S.graphs.indexOf(g);S.graphs.splice(i,1);ui.gid=(S.graphs[Math.max(0,i-1)]||{}).id;changed('math');GV=null;render();undoToast(`Deleted "${g.name}"`,()=>{S.graphs.splice(i,0,g);ui.gid=g.id;changed('math');GV=null})},
  gAdd(){const g=gCur();const n={id:uid(),t:'',c:GCOL[g.ex.length%GCOL.length],h:false};g.ex.push(n);gSave();gRelist(n.id)},
  gDelEx(b){const g=gCur();const row=b.closest('.gx');const i=g.ex.findIndex(x=>x.id===row.dataset.gx);const[L]=g.ex.splice(i,1);if(!g.ex.length)g.ex.push({id:uid(),t:'',c:GCOL[0],h:false});gSave();gRelist();if(L.t.trim())undoToast('Expression deleted',()=>{g.ex.splice(i,0,L);gSave();GV=null})},
  gHide(b){const g=gCur();const row=b.closest('.gx');const L=g.ex.find(x=>x.id===row.dataset.gx);L.h=!L.h;gSave();b.classList.toggle('off',L.h);GV.pois=null;gDraw()},
  gSlider(b){const g=gCur();const v=b.dataset.v;if(g.ex.some(x=>new RegExp('^\\s*'+v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\s*=').test(x.t)))return;g.ex.push({id:uid(),t:`${v} = 1`,c:GCOL[g.ex.length%GCOL.length],h:false});gSave();gRelist()},
  gZoom(b){if(!GV)return;gZoomAt(+b.dataset.z>0?1.4:1/1.4,GV.cv.clientWidth/2,GV.cv.clientHeight/2)},
  gHome(){const g=gCur();g.view={cx:0,cy:0,ppu:40};GV.pois=null;gDraw();gSave()},
  mLevel(b){ui.mlv=+b.dataset.id;render()},
  mSkill(b){const s=SK.find(x=>x.k===b.dataset.id);mStart([s.k],ui.mlv||1,s.n)},
  mMixed(){const weak=SK.map(s=>({s,st:mStrength(s.k)})).filter(x=>x.st.a!=null).sort((a,b)=>a.st.a-b.st.a).slice(0,4).map(x=>x.s.k);mStart(weak,ui.mlv||1,'Weakest skills')},
  mCheck,mNext,
  mSteps(){mGrade(false,[])},
  mAgain(){ST.qs=mRound(ST.skills,ST.L);Object.assign(ST,{i:0,done:false,res:null,given:[],right:0,phase:'run',miss:[]});drawStudy()},
  mGraphIt(b){let row=null;for(const[,rows]of FORM)for(const r of rows)if(r[0]===b.dataset.id)row=r;if(!row||!row[3])return;gNew(row[0],row[3]);ui.mtab='graph';GV=null;render();toast(`Graphing ${row[0]}. Drag the sliders to see what each letter does.`,4000)}});

// =================== streaks: daily questions, freezes, combos ===================
const GOAL=10,MILES=[3,7,14,30,50,75,100,150,200,365,500,730,1000];
const STK=()=>{const s=S.streak=S.streak&&typeof S.streak==='object'?S.streak:{};if(!Array.isArray(s.frozen))s.frozen=[];s.freezes=Math.max(0,Math.min(2,s.freezes|0));s.best=s.best|0;s.bestCombo=s.bestCombo|0;return s};
const FLAME=(cls='')=>`<svg class="flame ${cls}" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="flg${cls}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3db8ff"/><stop offset=".55" stop-color="#ff3d9a"/><stop offset="1" stop-color="#ffd1e5"/></linearGradient></defs><path fill="url(#flg${cls})" d="M12 22c-4.4 0-7.5-3-7.5-7.2 0-3.3 2-5.6 3.6-7.3.3 1.6 1 2.8 2.2 3.5C10.2 7.6 11.6 4.4 14.6 2c-.4 2.9.7 4.8 2.3 6.6 1.5 1.7 2.6 3.6 2.6 6.2C19.5 19 16.4 22 12 22z"/><path fill="#fff" opacity=".85" d="M12 20.3c-1.9 0-3.3-1.3-3.3-3.1 0-1.6 1.1-2.6 2-3.5.1.9.6 1.5 1.2 1.8.1-1.6.7-2.9 1.9-3.9-.1 1.4.4 2.3 1.1 3.1.6.7 1.1 1.5 1.1 2.6 0 1.8-1.5 3-4 3z"/></svg>`;
const SNOW='<svg class="snow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 2 3-2M9 20l3-2 3 2"/></svg>';
const answered=d=>{const L=S.log[d];return L?(L.c||0):0};
const dayDone=d=>answered(d)>=GOAL||STK().frozen.includes(d);
function streakNow(){let n=0,d=today();if(!dayDone(d))d=addDays(d,-1);while(dayDone(d)&&n<5000){n++;d=addDays(d,-1)}return n}
function streak(){return streakNow()}
function applyFreezes(){const st=STK();if(!st.freezes)return;const t=today();let d=addDays(t,-1);const gap=[];
  while(!dayDone(d)&&gap.length<=st.freezes){gap.push(d);d=addDays(d,-1)}
  if(!gap.length||gap.length>st.freezes||!dayDone(d))return;
  st.frozen.push(...gap);st.frozen=st.frozen.slice(-400);st.freezes-=gap.length;changed('meta');
  setTimeout(()=>toast(`Streak saved: a freeze covered ${gap.length===1?'yesterday':plural(gap.length,'missed day')}.`,5000),1400)}
let lastDoneCheck='';
function dayCheck(){const t=today(),st=STK();if(st.doneDay===t||answered(t)<GOAL)return;st.doneDay=t;const n=streakNow();let earned=false;
  if(n>st.best)st.best=n;
  if(n>0&&n%7===0&&st.lastEarn!==t&&st.freezes<2){st.freezes++;st.lastEarn=t;earned=true}
  changed('meta');
  const mile=MILES.includes(n);
  if(mile||earned||n===1)celebrate(n,mile,earned);else toast(`Day ${n} done. Streak kept.`,3500);
  setStreakPill()}
function comboHit(ok){if(ok){ui.combo=(ui.combo||0)+1;const st=STK();if(ui.combo>st.bestCombo){st.bestCombo=ui.combo}if([10,25,50,100].includes(ui.combo))toast(`${ui.combo} in a row${ui.combo>=st.bestCombo?', your best yet':''}.`,2600)}else ui.combo=0}
function comboPill(){const c=ui.combo||0;return c>=3?`<span class="combo${[5,10,25,50,100].includes(c)?' pop':''}" title="${c} correct in a row">${FLAME('c')}×${c}</span>`:''}
function weekDots(){const t=today(),d0=pd(t);const out=[];for(let i=6;i>=0;i--){const d=addDays(t,-i);const st=STK();const cls=st.frozen.includes(d)?'fz':answered(d)>=GOAL?'on':d===t?'now':answered(d)?'part':'';out.push(`<span class="wd2 ${cls}" title="${pd(d).toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'})}: ${st.frozen.includes(d)?'saved by a freeze':answered(d)+' answers'}"><i>${cls==='fz'?SNOW:cls==='on'?icon('check'):''}</i><small>${pd(d).toLocaleDateString(undefined,{weekday:'narrow'})}</small></span>`)}return`<div class="week">${out.join('')}</div>`}
function streakCard(){const st=STK(),n=streakNow(),t=today(),c=answered(t),L=S.log[t]||{},done=c>=GOAL;const acc=c&&L.r!=null?Math.round(L.r/c*100):null;
  return`<div class="card scard${done?' done':''}"><div class="row" style="align-items:center;gap:14px"><div class="sflame">${FLAME(done?'lit':'dim')}</div><div style="flex:1"><div class="snum">${n}<span>day streak</span></div><p class="small mute">${done?`Today is done${acc!=null?` · ${acc}% right`:''}. Come back tomorrow.`:`${c}/${GOAL} questions today${n&&!dayDone(t)?' to keep it going':''}.`}</p></div></div>
  <div class="sbar"><i style="width:${Math.min(100,c/GOAL*100)}%"></i></div>
  ${weekDots()}
  <div class="row" style="margin-top:14px">${done?`<button class="btn" data-act="daily">More questions</button>`:`<button class="btn pri" data-act="daily">${FLAME('b')}Daily questions</button>`}<span class="sp"></span><span class="freezes" title="Streak freezes save your streak on a day you miss. You earn one every 7 days in a row (max 2).">${[0,1].map(i=>`<i class="${i<st.freezes?'have':''}">${SNOW}</i>`).join('')}</span></div></div>`}
function setStreakPill(){const el=$('#stkpill');if(!el)return;const n=streakNow(),done=dayDone(today());{const k=STK();if(n>(k.best||0)){k.best=n;changed('meta')}}el.innerHTML=`${FLAME(done?'lit':'dim')}<b>${n}</b><span>${done?'day streak':`${answered(today())}/${GOAL} today`}</span>`;el.classList.toggle('done',done);el.title=done?`${n}-day streak. Today is done.`:`${n}-day streak. ${GOAL-answered(today())} more answers today to keep it.`}
function heatmap(){const t=today(),end=pd(t);const start=new Date(end);start.setDate(end.getDate()-7*15-end.getDay());const cells=[];
  for(let d=new Date(start);d<=end;d.setDate(d.getDate()+1)){const s=dstr(d),c=answered(s);const fz=STK().frozen.includes(s);const lv=fz?'fz':c>=GOAL*3?'l4':c>=GOAL*2?'l3':c>=GOAL?'l2':c?'l1':'';cells.push(`<i class="${lv}" title="${fmtDate(s)}: ${fz?'freeze used':c+' answers'}"></i>`)}
  return`<div class="heat">${cells.join('')}</div><div class="row tiny mute" style="margin-top:8px;gap:6px">Less<i class="hk"></i><i class="hk l1"></i><i class="hk l2"></i><i class="hk l3"></i><i class="hk l4"></i>More <span style="margin-left:10px" class="row"><i class="hk fz"></i>freeze</span></div>`}
// celebration
let CEL=null;
function celebrate(n,mile,earned){if(CEL)CEL.remove();const el=document.createElement('div');el.className='celebrate';el.setAttribute('role','dialog');el.setAttribute('aria-label',`${n}-day streak`);
  const title=n===1?'Streak started':mile?`${n}-day streak`:`Day ${n}`;const sub=earned?'You earned a streak freeze. It saves your streak if you miss a day.':n===1?'Answer 10 questions a day to keep it going.':mile?`${GOAL} questions a day, ${n} days in a row.`:'Streak kept.';
  el.innerHTML=`<canvas></canvas><div class="celin">${FLAME('big')}<div class="cnum">${n}</div><h2>${esc(title)}</h2><p class="mute">${esc(sub)}</p>${earned?`<div class="cfz">${SNOW}<span>+1 freeze</span></div>`:''}<button class="btn pri" data-act="celClose">Nice</button></div>`;
  document.body.append(el);CEL=el;el.addEventListener('click',e=>{if(e.target===el||e.target.tagName==='CANVAS')celClose()});
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)burst(el.querySelector('canvas'));
  setTimeout(()=>{const b=el.querySelector('.btn');if(b)b.focus()},50);clearTimeout(el._t);el._t=setTimeout(celClose,6000)}
function celClose(){if(!CEL)return;const el=CEL;CEL=null;el.classList.add('out');setTimeout(()=>el.remove(),300)}
function burst(cv){const d=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;cv.width=W*d;cv.height=H*d;const c=cv.getContext('2d');c.scale(d,d);
  const P=[];for(let i=0;i<110;i++){const a=Math.random()*Math.PI*2,v=3+Math.random()*7;P.push({x:W/2,y:H/2-40,vx:Math.cos(a)*v,vy:Math.sin(a)*v-3,s:3+Math.random()*4,col:Math.random()<.5?'#ff3d9a':Math.random()<.6?'#3db8ff':'#ffd1e5',r:Math.random()*6,vr:(Math.random()-.5)*.3,life:1})}
  const t0=performance.now();const step=t=>{if(!cv.isConnected)return;const k=(t-t0)/1000;c.clearRect(0,0,W,H);let alive=0;for(const p of P){p.vy+=.16;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;p.life=Math.max(0,1-k/2.2);if(p.life<=0)continue;alive++;c.save();c.globalAlpha=p.life;c.translate(p.x,p.y);c.rotate(p.r);c.fillStyle=p.col;c.shadowColor=p.col;c.shadowBlur=8;c.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);c.restore()}if(alive)requestAnimationFrame(step)};requestAnimationFrame(step)}
// daily questions mode
function dailyQueue(){const all=allItems(),t=today(),used=new Set(),Q=[];const tried0=SK.some(s=>S.mstats[s.k]&&S.mstats[s.k].n);const CAP=tried0?8:GOAL;const add=it=>{if(Q.length<CAP&&!used.has(it.c.id)){used.add(it.c.id);Q.push({k:'card',it})}};
  shuffle(all.filter(it=>it.c.mist)).forEach(add);shuffle(all.filter(it=>isDue(it.c,t))).forEach(add);shuffle(all.filter(it=>it.c.diff==='hard')).forEach(add);shuffle(all.filter(it=>isNew(it.c))).slice(0,20).forEach(add);if(Q.length<CAP)shuffle(all).slice(0,60).forEach(add);
  const tried=SK.filter(s=>S.mstats[s.k]&&S.mstats[s.k].n);const mathN=GOAL-Q.length;
  const pool=(tried.length?tried.map(s=>({s,st:mStrength(s.k)})).sort((a,b)=>(a.st.a??0)-(b.st.a??0)).slice(0,3).map(x=>x.s):SK.slice(0,6));
  for(let i=0;i<mathN;i++){const s=pool[i%pool.length];const L=S.mstats[s.k]&&mStrength(s.k).a>=.85?2:1;const p=GEN[s.k](L);p.k=s.k;Q.push({k:'math',p})}
  return shuffle(Q).slice(0,Math.max(GOAL,Q.length))}
A.daily=()=>{const Q=dailyQueue();if(!Q.length){toast('Add some cards first.');return}const ans=answerPool(allItems());for(const e of Q)if(e.k==='card')e.q=makeQ(e.it,ans);openStudy({kind:'daily',name:'Daily questions',Q,ans,i:0,done:false,res:null,right:0,phase:'run',miss:[],typed:'',given:[]});dailyPrep()};
A.celClose=celClose;
function dailyPrep(){const e=ST.Q[ST.i];if(e&&e.k==='card'&&!e.q)e.q=makeQ(e.it,ST.ans)}
function dDaily(){
  if(ST.phase==='end'){const n=ST.Q.length,st=STK(),s=streakNow(),done=dayDone(today());ST.summary=`Daily questions: ${ST.right}/${n}`;
    return head('Daily questions')+`<div class="card" style="text-align:center"><div class="sflame" style="margin:0 auto">${FLAME(done?'lit':'dim')}</div><div class="big" style="margin-top:6px">${ST.right}/${n}</div><p class="mute">right · ${done?`streak: ${plural(s,'day')}`:`${GOAL-answered(today())} more answers to finish today`}</p>${weekDots()}</div>
    ${ST.miss.length?`<div class="card" style="margin-top:16px"><h3>Missed</h3>${ST.miss.map(e=>e.k==='card'?`<div style="padding:10px 0;border-top:1px solid var(--line)"><div style="font-weight:600">${esc(e.it.c.q)}</div><div class="small"><span class="mute">Answer:</span> ${esc(e.it.c.a)}</div></div>`:`<div style="padding:10px 0;border-top:1px solid var(--line)"><div class="mq" style="font-size:17px">${e.p.q}</div><ol class="msteps">${e.p.steps.map(x=>`<li>${x}</li>`).join('')}</ol></div>`).join('')}</div>`:''}
    <div class="row" style="margin-top:16px"><span class="sp"></span><button class="btn" data-act="closeStudy">Done</button><button class="btn pri" data-act="daily" data-focus>${done?'10 more':'Keep going'}</button></div>`}
  const e=ST.Q[ST.i],n=ST.Q.length;const dots=`<div class="dots" aria-hidden="true">${ST.Q.map((x,i)=>`<i class="${i<ST.i||(i===ST.i&&ST.done)?(ST.miss.includes(x)?'bad':'ok'):''}${i===ST.i?' cur':''}"></i>`).join('')}</div>`;
  const top=head('Daily questions',`<span class="small mute">${ST.i+1} / ${n}</span>`)+`<div style="margin-bottom:16px">${dots}</div>`;
  const next=`<div class="row" style="margin-top:14px"><span class="sp"></span><button class="btn pri" data-act="dNext" data-focus>Continue <span class="kbd">Enter</span></button></div>`;
  if(e.k==='math'){const q=e.p,sk=SK.find(s=>s.k===q.k);const asks=q.ask||(q.ans.length>1?q.ans.map((_,i)=>`Answer ${i+1}`):['Answer']);const shown=(q.show||q.ans.map(a=>N(a))).map((s,i)=>`${q.ask?q.ask[i]+' ':''}${s}${q.unit||''}`).join(', ');
    return top+`<div class="qcard"><p class="lab">MATH · ${esc(sk.n.toUpperCase())}</p><div class="mq">${q.q}</div></div><div class="mans">${asks.map((l,i)=>`<label><span>${esc(l)}</span><input class="in" data-mans data-i="${i}" autocomplete="off" spellcheck="false" value="${esc(ST.given[i]||'')}"${ST.done?' disabled':i===0?' data-focus':''}>${q.unit?`<span class="mute">${q.unit}</span>`:''}</label>`).join('')}</div>
    ${ST.done?`<div class="fb ${ST.res?'ok':'bad'}"><b class="disp" style="font-size:19px">${ST.res?'Correct.':'Not quite.'}</b>${ST.res?'':`<div class="ans"><span class="mute small">Answer:</span> ${shown}</div>`}<ol class="msteps">${q.steps.map(s=>`<li>${s}</li>`).join('')}</ol></div>${next}`:`<div class="row" style="margin-top:14px"><button class="btn pri" data-act="dCheckM">Check</button><button class="btn ghost" data-act="dDunno">Show steps</button></div>`}`}
  const q=e.q,c=e.it.c;let body='';
  if(q.type==='mc')body=q.opts.map((o,i)=>{let cl='';if(ST.done){if(i===q.ans)cl=' ok';else if(i===ST.pick)cl=' bad'}return`<button class="opt${cl}" data-act="dAns" data-i="${i}"${ST.done?' disabled':''}><span class="k">${i+1}</span><span>${esc(o)}</span></button>`}).join('');
  else body=`<div style="margin-top:14px"><input class="in" style="font-size:18px;min-height:52px" data-in="dTyped" placeholder="Type the answer" value="${esc(ST.typed)}"${ST.done?' disabled':' data-focus'} autocomplete="off" spellcheck="false"></div>${ST.done?'':`<div class="row" style="margin-top:12px"><button class="btn pri" data-act="dCheckT">Check</button><button class="btn ghost" data-act="dDunno">Don't know</button></div>`}`;
  const fb=ST.done?(ST.res?`<div class="fb ok"><b class="disp" style="font-size:19px">Got it.</b></div>`:`<div class="fb bad"><b class="disp" style="font-size:19px">Not quite.</b><div class="ans"><span class="mute small">Correct answer:</span> ${esc(c.ch?`${String.fromCharCode(65+c.ai)}) ${c.a}`:c.a)}</div>${q.type==='typed'&&ST.typed?`<button class="btn sm" style="margin-top:8px" data-act="dOverride">I was right, count it</button>`:''}</div>`)+next:'';
  return top+`<div class="qcard"><p class="lab">${esc(e.it.s.name.toUpperCase())}</p><div class="qtext">${esc(q.prompt)}</div></div>${body}${fb}`}
function dDone(ok,extra){const e=ST.Q[ST.i];ST.done=true;ST.res=ok;Object.assign(ST,extra||{});if(ok)ST.right++;else ST.miss.push(e);
  if(e.k==='card'){e.prev={...e.it.c};grade(e.it,ok)}else{const s=mStat(e.p.k);s.n++;if(ok)s.r++;s.h=(s.h+(ok?'1':'0')).slice(-20);const L=logDay();L.c=(L.c||0)+1;if(ok)L.r=(L.r||0)+1;changed('math');changed('meta');comboHit(ok);dayCheck()}
  drawStudy()}
Object.assign(A,{
  dAns(b){const i=+b.dataset.i;if(ST.done)return;dDone(i===ST.Q[ST.i].q.ans,{pick:i})},
  dCheckT(){const v=(ST.typed||'').trim();if(!v){toast('Type an answer, or tap "Don\'t know".');return}dDone(typedOk(v,ST.Q[ST.i].q.ans))},
  dCheckM(){const q=ST.Q[ST.i].p;const raw=$$('#study [data-mans]').map(x=>x.value.trim());if(raw.some(v=>!v)){toast('Fill in the answer, or tap "Show steps".');return}
    const vals=raw.map(v=>mConst(v.replace(/%$/,'').replace(/^[a-z₁₂]+\s*=\s*/i,'').replace(/,/g,'')));if(vals.some(v=>!Number.isFinite(v))){toast("I can't read that as a number.");return}
    const tol=q.tol||1e-6,eq=(u,a)=>Math.abs(u-a)<=Math.max(tol,1e-9*Math.abs(a));let ok;if(q.any){const left=q.ans.slice();ok=vals.every(v=>{const i=left.findIndex(a=>eq(v,a));if(i<0)return false;left.splice(i,1);return true})}else ok=vals.every((v,i)=>eq(v,q.ans[i]));dDone(ok,{given:raw})},
  dDunno(){dDone(false)},
  dOverride(){const e=ST.Q[ST.i];if(ST.res||e.k!=='card')return;Object.assign(e.it.c,e.prev);const L=logDay();L.c=Math.max(0,(L.c||0)-1);ST.miss=ST.miss.filter(x=>x!==e);ST.right++;ST.res=true;grade(e.it,true);drawStudy()},
  dNext(){ST.i++;ST.done=false;ST.res=null;ST.typed='';ST.given=[];ST.pick=null;if(ST.i>=ST.Q.length)ST.phase='end';else dailyPrep();drawStudy()}});
document.addEventListener('input',e=>{if(e.target.dataset&&e.target.dataset.in==='dTyped'&&ST)ST.typed=e.target.value});
document.addEventListener('keydown',e=>{if(!ST||ST.kind!=='daily'||ST.phase!=='run'||M)return;const el=e.target,typing=el.tagName==='INPUT'||el.tagName==='TEXTAREA';const en=ST.Q[ST.i];
  if(e.key==='Enter'){if(el.tagName==='BUTTON')return;e.preventDefault();e.stopPropagation();if(ST.done)A.dNext();else if(en.k==='math')A.dCheckM();else if(en.q.type==='typed')A.dCheckT()}
  else if(!typing&&!ST.done&&en.k==='card'&&en.q.type==='mc'&&/^[1-8]$/.test(e.key)&&+e.key<=en.q.opts.length)A.dAns({dataset:{i:String(+e.key-1)}})},true);

// ---- backup & restore ----
A.backup=()=>{const k=bkCounts(S);
  openModal(`<h2>Backup &amp; restore</h2><p class="mute" style="margin:8px 0 16px">One backup holds everything: ${plural(k.s,'set')}, ${plural(k.c,'card')}, ${plural(k.n,'note')}, plus mind maps, tests, planner, streak and stats.</p>
  <div class="bkrow"><div><b>Save a backup</b><p class="small mute">${OFFCLAUDE?'Downloads one file. Keep it in Google Drive or email it to yourself.':'Copies everything as text. Paste it into a note or a doc, or into the Restore box of another YukiStudy.'}</p></div>${OFFCLAUDE?'<button class="btn pri" data-act="bkDown">Download backup</button>':'<button class="btn pri" data-act="bkCopy">Copy backup</button>'}</div>
  <div class="bkrow"><div><b>Restore a backup</b><p class="small mute">Pick a backup file, or paste backup text below. It replaces what's here.</p></div><label class="btn">Choose file<input type="file" accept=".json,.txt,application/json,text/plain" data-in="bkFile" hidden></label></div>
  <details class="bkpaste"><summary>Paste backup text instead</summary><textarea class="in" id="bkText" rows="4" placeholder="Paste the copied backup here"></textarea><div class="row" style="margin-top:8px"><span class="sp"></span><button class="btn" data-act="bkPaste">Restore from text</button></div></details>
  <div id="bkOut"></div>
  <div class="row" style="margin-top:16px"><span class="sp"></span><button class="btn" data-act="closeModal">Close</button></div>`)};
A.bkDown=()=>{try{const url=URL.createObjectURL(new Blob([bkText()],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=`yukistudy-backup-${today()}.json`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);S.settings.lastBackup=Date.now();changed('meta');toast('Backup downloaded',2500)}catch(e){A.bkShow()}};
A.bkCopy=async()=>{try{await navigator.clipboard.writeText(bkText());S.settings.lastBackup=Date.now();changed('meta');toast('Backup copied. Paste it somewhere safe.',3500)}catch(e){A.bkShow()}};
A.bkShow=()=>{const o=$('#bkOut');if(!o)return;o.innerHTML=`<p class="small mute" style="margin-top:14px">Your browser blocked that. Select all of this text and copy it:</p><textarea class="in" rows="4" readonly>${esc(bkText())}</textarea>`;const t=o.querySelector('textarea');t.focus();t.select()};
A.bkPaste=()=>{const t=$('#bkText');if(!t||!t.value.trim()){toast('Paste a backup first.');return}bkRestore(t.value)};
document.addEventListener('change',e=>{const el=e.target;if(!el.matches||!el.matches('[data-in=bkFile]'))return;const f=el.files&&el.files[0];if(!f)return;if(f.size>200e6){toast('That file is too big to be a backup.');return}f.text().then(bkRestore,()=>toast("Couldn't read that file."));el.value=''});
if(OFFCLAUDE&&navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
document.addEventListener('mousedown',e=>{if(e.target.closest('.tb button'))e.preventDefault()});
document.addEventListener('click',e=>{const tb=e.target.closest('.tb button');if(tb){noteCmd(tb.dataset.cmd);return}
  const si=e.target.closest('#sres .si');if(si&&M){e.preventDefault();M.data.sel=+si.dataset.i;searchGo();return}
  const b=e.target.closest('[data-act]');if(!b||b.disabled)return;const f=A[b.dataset.act];if(!f)return;e.preventDefault();f(b,e)});
document.addEventListener('input',e=>{const el=e.target,k=el.dataset&&el.dataset.in;if(!k)return;const v=el.type==='checkbox'?el.checked:el.value;
  const s=curSet(),sb=curSubj(),r=route();
  switch(k){
    case 'search':ui.search=v;renderKeep();break;
    case 'ns':ui.ns=v;renderKeep();break;
    case 'setName':if(s){s.name=v.slice(0,120);s.updated=Date.now();changed('set',s.id);document.title=`${v} · YukiStudy`}break;
    case 'setSubject':if(s){s.folder=v;s.topic='';changed('set',s.id);render()}break;
    case 'setTopic':if(s){s.topic=v;changed('set',s.id)}break;
    case 'cq':case 'ca':{const c=cardOf(el);if(c){c[k==='cq'?'q':'a']=v;changed('set',s.id)}break}
    case 'cch':{const c=cardOf(el);if(c&&c.ch){c.ch[+el.dataset.i]=v;if(+el.dataset.i===c.ai)c.a=v;changed('set',s.id)}break}
    case 'cai':{const c=cardOf(el);if(c&&c.ch){c.ai=+v;c.a=c.ch[c.ai];changed('set',s.id)}break}
    case 'chName':{const ch=chapOf(el);if(ch&&v.trim()){ch.name=v.slice(0,80);changed('meta')}break}
    case 'tName':{const x=topicEl(el);if(x&&v.trim()){x.t.name=v.slice(0,100);changed('meta')}break}
    case 'tDone':{const x=topicEl(el);if(x){x.t.done=v?today():'';changed('meta');render()}break}
    case 'newTopic':ui.nt[el.dataset.ch]=v;break;
    case 'newChapter':ui.nch=v;break;
    case 'tq':ui.tq=v;break;
    case 'goalText':ui.goalText=v;break;
    case 'mFool':{const row=el.closest('[data-cid]');const ss=S.sets[row.dataset.sid];const c=ss&&ss.cards.find(x=>x.id===row.dataset.cid);if(c){c.fool=v.slice(0,400);changed('set',ss.id)}break}
    case 'noteTitle':{const n=S.notes[r.id];if(n){n.title=v.slice(0,140);n.updated=Date.now();changed('note',n.id);document.title=`${v||'Untitled note'} · YukiStudy`}break}
    case 'noteSubject':{const n=S.notes[r.id];if(n){if(mounted&&mounted.save)mounted.save();n.subject=v;n.topic='';changed('note',n.id);render()}break}
    case 'noteTopic':{const n=S.notes[r.id];if(n){n.topic=v;changed('note',n.id)}break}
    case 'mapName':{const m=S.maps[r.id];if(m&&v.trim()){m.name=v.slice(0,100);m.updated=Date.now();changed('map',m.id)}break}
    case 'mapSubject':{const m=S.maps[r.id];if(m){m.subject=v;changed('map',m.id)}break}
    case 'kfTitle':ui.tf.title=v;break;case 'kfType':ui.tf.type=v;break;case 'kfSubject':ui.tf.subject=v;break;case 'kfDue':ui.tf.due=v;break;case 'kfPri':ui.tf.pri=v;break;
    case 'kDone':{const id=el.closest('[data-kid]').dataset.kid;const t=S.tasks.find(x=>x.id===id);if(t){t.done=v?today():'';changed('plan');setTimeout(render,180)}break}
    case 'dailyGoal':{const n=Math.round(+v);if(n>=5&&n<=720){S.settings.dailyGoal=n;changed('meta')}break}
    case 'ssSubject':ui.sess.subject=v;ui.sess.topic='';render();break;
    case 'ssTopic':ui.sess.topic=v;render();break;
    case 'ssMethod':ui.sess.method=v;break;
    case 'ssTarget':ui.sess.target=Math.max(0,Math.min(600,Math.round(+v)||0));break;
    case 'setFocus':case 'setShort':case 'setLong':case 'setEvery':{const key={setFocus:'focus',setShort:'short',setLong:'long',setEvery:'every'}[k];const n=Math.round(+v);if(Number.isFinite(n)&&n>0){S.settings[key]=n;changed('meta')}break}
    case 'sound':S.settings.sound=v;changed('meta');if(v)ensureAudio();break;
    case 'sTask':ui.stask=v;break;
    case 'sTaskDone':if(TM.sess){TM.sess.tasks[+el.dataset.i].done=v;tmSave()}break;
    case 'sNote':if(TM.sess){TM.sess.note=v;clearTimeout(ui.snT);ui.snT=setTimeout(tmSave,600)}break;
    case 'bet':ST.betv=+v;$('#betv').textContent=v;break;
    case 'betOn':S.settings.bet=v;changed('meta');break;
    case 'fscope':ST.fscope=v;break;
    case 'fshuf':ST.shuf=v;break;
    case 'rtext':ST.text=v;break;
    case 'typed':ST.typed=v;break;
    case 'fool':ST.fool=v;break;
    case 'tn':ST.n=+v;break;
    case 'tt':ST.types[el.dataset.k]=v;break;
    case 'tmins':ST.mins=+v;break;
    case 'tans':ST.a[+el.dataset.i]=v;ST.sure=false;break;
    case 'blurt':{ST.text=v;const w=$('#bwc');if(w)w.textContent=`${v.trim()?v.trim().split(/\s+/).length:0} words`;break}
  }});
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.in;if(['setFocus','setShort','setLong','setEvery','dailyGoal'].includes(k)){clampSet();changed('meta');render()}});
document.addEventListener('keydown',e=>{
  if(CEL&&(e.key==='Escape'||e.key==='Enter')){e.preventDefault();celClose();return}if(ui.selSets&&e.key==='Escape'&&!document.querySelector('.modal')){ui.selSets=null;render();return}
  if(M&&M.data.search){if(e.key==='ArrowDown'){e.preventDefault();searchMove(1)}else if(e.key==='ArrowUp'){e.preventDefault();searchMove(-1)}else if(e.key==='Enter'){e.preventDefault();searchGo()}else if(e.key==='Escape')closeModal();return}
  if(M){if(e.key==='Escape')closeModal();else if(e.key==='Enter'&&e.target.tagName==='INPUT'&&e.target.type!=='checkbox'){const p=$('.btn.pri',M.el);if(p&&!p.disabled){e.preventDefault();p.click()}}return}
  const tg=e.target,typing=(tg.tagName==='TEXTAREA'||(tg.tagName==='INPUT'&&!['range','checkbox','radio'].includes(tg.type))||tg.tagName==='SELECT'||tg.isContentEditable);
  if(!ST&&(((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')||(e.key==='/'&&!typing))){e.preventDefault();openSearch();return}
  if(!ST){
    if(e.key==='Enter'&&tg.dataset&&!e.shiftKey){const map={tq:'saveTq',goalText:'addGoal',newTopic:'addTopic',newChapter:'addChapter',kfTitle:'addTask',sTask:'sAddTask'};const a=map[tg.dataset.in];if(a){e.preventDefault();A[a](tg);return}}
    if(route().v==='map'&&MP&&!typing&&!$('#medit')){
      if(e.key==='Tab'){e.preventDefault();A.mChild()}else if(e.key==='Enter'){e.preventDefault();A.mSibling()}else if(e.key==='F2'){e.preventDefault();A.mEdit()}else if((e.key==='Delete'||e.key==='Backspace')&&MP.sel){e.preventDefault();A.mDel()}else if(e.key==='Escape'){MP.sel=null;MP.link=false;drawMap()}}
    return}
  if(e.key==='Escape'){if(ST.stuck){ST.stuck=null;drawStudy()}else closeStudy();return}
  if(tg.dataset&&tg.dataset.in==='tq'&&e.key==='Enter'){e.preventDefault();A.saveTq();return}
  if((ST.kind==='recall'||ST.kind==='trecall')&&e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();if(ST.kind==='recall'&&!ST.shown)A.reveal();else if(ST.kind==='trecall'&&ST.phase==='write')A.treveal();return}
  if(ST.kind==='flash'&&ST.phase==='run'&&!typing){
    if(e.key===' '||e.key==='Enter'){if(tg.tagName==='BUTTON')return;e.preventDefault();if(S.settings.bet&&ST.bet==null&&!ST.flipped)A.lockBet();else flip()}
    else if(ST.flipped&&/^[1-4]$/.test(e.key))fgrade(+e.key-1)}
  else if(ST.kind==='recall'&&!typing&&ST.i<ST.q.length){if(!ST.shown&&e.key===' '){e.preventDefault();A.reveal()}else if(ST.shown&&/^[1-4]$/.test(e.key))A.rgrade({dataset:{q:String(+e.key-1)}})}
  else if(ST.kind==='trecall'&&ST.phase==='reveal'&&!typing&&/^[1-4]$/.test(e.key))A.tgrade({dataset:{q:String(+e.key-1)}});
  else if(ST.kind==='learn'&&ST.phase==='run'){const q=ST.q;
    if(ST.done){if(e.key==='Enter'&&(!typing||tg.dataset.in==='fool')){e.preventDefault();learnNext()}}
    else if(q.type==='typed'&&e.key==='Enter'&&tg.dataset.in==='typed'){e.preventDefault();learnCheck()}
    else if(!typing&&q.type==='mc'&&/^[1-8]$/.test(e.key)&&+e.key<=q.opts.length){const i=+e.key-1;learnAnswer(i===q.ans,i)}
    else if(!typing&&q.type==='tf'&&(e.key==='1'||e.key==='2'))learnAnswer((e.key==='1')===q.ans,e.key==='1')}
  else if(e.key==='Enter'&&!typing&&tg.tagName!=='BUTTON'){const f=$('#study [data-focus]');if(f&&f.tagName==='BUTTON'){e.preventDefault();f.click()}}});
window.addEventListener('hashchange',()=>{if(mounted&&mounted.save&&noteT){clearTimeout(noteT);noteT=null;mounted.save()}if(ST)closeStudy();closeModal();ui.limit=100;render();window.scrollTo(0,0)});
window.addEventListener('pagehide',()=>{if(mounted&&mounted.save&&noteT)mounted.save();tmAccrue();tmLog();tmSave();saveLocal()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){tmSave();saveLocal()}});
window.addEventListener('resize',()=>{if(MP&&route().v==='map')drawMap()});


// =================== sakura petals ===================
const PET={raf:0,ps:[],cv:null,cx:null,w:0,h:0,last:0};
function petSize(){const cv=PET.cv,d=Math.min(2,window.devicePixelRatio||1);PET.w=innerWidth;PET.h=innerHeight;cv.width=PET.w*d;cv.height=PET.h*d;PET.cx.setTransform(d,0,0,d,0,0);
  const want=Math.round(Math.min(26,Math.max(10,PET.w/60)));while(PET.ps.length<want)PET.ps.push(newPetal(true));PET.ps.length=want}
function newPetal(any){const z=.55+Math.random()*.65;return{x:Math.random()*PET.w,y:any?Math.random()*PET.h:-20-Math.random()*60,s:(7+Math.random()*6)*z,vy:(.22+Math.random()*.3)*z,vx:.12+Math.random()*.25,sw:Math.random()*Math.PI*2,sws:.006+Math.random()*.01,r:Math.random()*Math.PI*2,vr:(Math.random()-.5)*.016,fl:Math.random()*Math.PI*2,fls:.012+Math.random()*.02,a:.45+Math.random()*.4,hue:Math.random()<.25}}
function drawPetal(p){const c=PET.cx,s=p.s,squash=.35+.65*Math.abs(Math.cos(p.fl));c.save();c.translate(p.x,p.y);c.rotate(p.r);c.scale(squash,1);c.globalAlpha=p.a;
  const g=c.createLinearGradient(0,-s,0,s);g.addColorStop(0,p.hue?'#fff0f6':'#ffd1e5');g.addColorStop(1,p.hue?'#ff9cc8':'#ff5fa8');c.fillStyle=g;c.shadowColor='rgba(255,61,154,.55)';c.shadowBlur=6;
  c.beginPath();c.moveTo(0,s);c.bezierCurveTo(-s*.95,s*.35,-s*.75,-s*.75,-s*.18,-s*.95);c.lineTo(0,-s*.68);c.lineTo(s*.18,-s*.95);c.bezierCurveTo(s*.75,-s*.75,s*.95,s*.35,0,s);c.fill();c.restore()}
function petLoop(t){if(!S.settings.petals){PET.raf=0;return}const dt=Math.min(3,PET.last?(t-PET.last)/16.7:1);PET.last=t;const c=PET.cx;c.clearRect(0,0,PET.w,PET.h);
  for(const p of PET.ps){p.sw+=p.sws*dt;p.fl+=p.fls*dt;p.r+=p.vr*dt;p.y+=p.vy*dt*1.6;p.x+=(p.vx+Math.sin(p.sw)*.45)*dt;
    if(p.y>PET.h+20||p.x>PET.w+30){Object.assign(p,newPetal(false));if(Math.random()<.4){p.x=-20;p.y=Math.random()*PET.h*.6}}drawPetal(p)}
  PET.raf=requestAnimationFrame(petLoop)}
function petalsApply(){const cv=$('#petals'),b=$('#ptog');if(b)b.setAttribute('aria-pressed',String(!!S.settings.petals));if(!cv)return;
  if(!PET.cv){PET.cv=cv;PET.cx=cv.getContext('2d');addEventListener('resize',()=>{if(S.settings.petals)petSize()})}
  if(S.settings.petals&&!document.hidden){cv.classList.add('on');petSize();if(!PET.raf){PET.last=0;PET.raf=requestAnimationFrame(petLoop)}}
  else{cv.classList.remove('on');if(PET.raf){cancelAnimationFrame(PET.raf);PET.raf=0}}}
document.addEventListener('visibilitychange',petalsApply);

// =================== ticker ===================
let lastTmSave=0;
function tick(){
  const activeT=TM.state==='run'||TM.state==='pause';
  if(!activeT&&!ST){const slot=$('#pillslot');if(slot&&slot.innerHTML)slot.innerHTML='';return}
  if(TM.state==='run'&&Date.now()-lastTmSave>15000){lastTmSave=Date.now();tmSave()}
  if(TM.state==='run'){tmAccrue();
    if(TM.phase==='free'){TM.elapsed=(Date.now()-TM.fstart)/1000;if(TM.len&&!TM.hit&&TM.elapsed>=TM.len){TM.hit=true;beep();toast('Target reached. Keep going or finish the session.',5000)}}
    else{TM.left=Math.max(0,Math.ceil((TM.end-Date.now())/1000));
      if(TM.left<=0){tmLog();beep();if(TM.phase==='focus'){TM.cycle++;const lg=TM.cycle%S.settings.every===0;phaseStart(lg?'long':'short',true);toast(`Focus block done. ${lg?'Long':'Short'} break: no screens.`,5000)}else{phaseStart('focus',false);toast("Break's over. Press Resume when you're back.",6000)}if(route().v==='session'&&!ST)render()}}
    if(TM.acc>=60)tmLog()}
  const active=TM.state==='run'||TM.state==='pause';
  if(active){const free=TM.phase==='free';const shown=free?TM.elapsed:TM.left;const prog=free?(TM.len?Math.min(1,TM.elapsed/TM.len):(TM.elapsed%3600)/3600):(TM.len?1-TM.left/TM.len:0);
    const c=$('#tclock');if(c)c.textContent=mmss(shown);const fg=$('#sringfg');if(fg)fg.setAttribute('stroke-dashoffset',(678.6*(1-prog)).toFixed(1));
    const sub=$('#tsub');if(sub)sub.textContent=free?(TM.len?`target ${fmtDur(TM.len)}`:'counting up'):`of ${fmtDur(TM.len)}`;
    const tf=$('#tfocus');if(tf&&TM.sess)tf.textContent=fmtDur(TM.sess.secs);
    const lbl=(TM.state==='pause'?'Paused · ':'')+(TM.phase==='focus'?'Focus ':TM.phase==='free'?'':'Break ')+mmss(shown);
    const slot=$('#pillslot');if(slot){const want=route().v!=='session';if(want){let p=$('#tpill');if(!p){slot.innerHTML='<a class="pill" id="tpill" href="#session"></a>';p=$('#tpill')}p.textContent=lbl}else slot.innerHTML=''}
    const sp=$('#spill');if(sp)sp.textContent=lbl}
  else{const slot=$('#pillslot');if(slot&&slot.innerHTML)slot.innerHTML=''}
  if(ST){
    if(ST.kind==='match'&&ST.phase==='run'){const m=$('#mtime');if(m)m.textContent=((Date.now()-ST.start)/1000+ST.pen).toFixed(1)+'s'}
    if(ST.kind==='learn'&&ST.stuck){const s=$('#sclk');if(s)s.textContent=mmss((ST.stuck.end-Date.now())/1000)}
    if(ST.kind==='test'&&ST.phase==='run'&&ST.mins){const l=(ST.end-Date.now())/1000;const el=$('#tleft');if(el)el.textContent=mmss(l);if(l<=0){toast("Time's up. Test handed in.");testSubmit()}}}}
setInterval(tick,250);
boot();
}
