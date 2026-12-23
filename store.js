// تخزين على الموبايل نفسه (IndexedDB) + مزامنة اختيارية مع Google Sheet
// base = اللي اتأكد، out = تسجيلات مستنية تتبعت، view = الاتنين مع بعض
{
const req=r=>new Promise((a,b)=>{r.onsuccess=()=>a(r.result);r.onerror=()=>b(r.error)});
const done=t=>new Promise((a,b)=>{t.oncomplete=()=>a();t.onerror=t.onabort=()=>b(t.error||{code:'store'})});
const uid=()=>'o'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);
const isO=x=>x&&typeof x==='object'&&!Array.isArray(x);
const merge=(a,b)=>{const o={...a};for(const k in b)o[k]=isO(b[k])&&isO(o[k])?merge(o[k],b[k]):b[k];return o};
const play=(m,o)=>{if(o.op==='set')m.set(o.path,o.data);else if(o.op==='delete')m.delete(o.path);else if(m.has(o.path))m.set(o.path,merge(m.get(o.path),o.data));else if(o.path.startsWith('log/'))m.set(o.path,merge({orders:{},pays:{}},o.data))};
let D,base=new Map,out=[],view=new Map,meta={},subs=[],loaded;
const S=window.Store={status:{state:'local',pending:0,at:0,err:''},onstatus:null};
const say=o=>{Object.assign(S.status,o,{pending:meta.url?out.length:0});S.onstatus?.(S.status)};
const fire=()=>{view=new Map(base);for(const o of out)play(view,o);for(const f of subs)f()};
const open=()=>loaded||=(async()=>{const r=indexedDB.open('drinks',1);r.onupgradeneeded=()=>{r.result.createObjectStore('docs');r.result.createObjectStore('out',{keyPath:'id'});r.result.createObjectStore('meta')};D=await req(r);
 const t=D.transaction(['docs','out','meta']);const[k,v,o,mk,mv]=await Promise.all([req(t.objectStore('docs').getAllKeys()),req(t.objectStore('docs').getAll()),req(t.objectStore('out').getAll()),req(t.objectStore('meta').getAllKeys()),req(t.objectStore('meta').getAll())]);
 base=new Map(k.map((x,i)=>[x,v[i]]));out=o.sort((a,b)=>a.n-b.n);meta=Object.fromEntries(mk.map((x,i)=>[x,mv[i]]));fire();navigator.storage?.persist?.().catch(()=>{});say({state:meta.url?'wait':'local'});if(meta.url)sync()})();
const setMeta=async o=>{Object.assign(meta,o);const t=D.transaction('meta','readwrite');for(const k in o)t.objectStore('meta').put(o[k],k);await done(t)};
let n=Date.now(),timer;
const put=async(op,path,data)=>{await open();const o={id:uid(),n:n=Math.max(n+1,Date.now()),op,path,data:data===undefined?null:JSON.parse(JSON.stringify(data))};
 const t=D.transaction(['docs','out'],'readwrite');
 if(meta.url){out.push(o);t.objectStore('out').put(o)}else{play(base,o);base.has(path)?t.objectStore('docs').put(base.get(path),path):t.objectStore('docs').delete(path)}
 await done(t);fire();say({});if(meta.url){clearTimeout(timer);timer=setTimeout(sync,700)}};
S.db={doc:path=>({set:d=>put('set',path,d),update:d=>put('update',path,d),delete:()=>put('delete',path)}),
 collection:c=>({orderBy(){return this},limit(){return this},onSnapshot(f){const go=()=>f({docs:[...view].filter(([k])=>k.startsWith(c+'/')).map(([k,v])=>({id:k.slice(c.length+1),data:()=>v})),metadata:{fromCache:false}});open().then(()=>{subs.push(go);go()});return()=>{subs=subs.filter(x=>x!==go)}}})};
const call=async(url,body)=>{const c=new AbortController,t=setTimeout(()=>c.abort(),40000);try{const r=await fetch(url,{method:'POST',body:JSON.stringify(body),signal:c.signal});const x=await r.text();let j;try{j=JSON.parse(x)}catch{throw{code:'html'}}if(!j.ok)throw{code:j.error||'server'};return j}catch(e){throw e?.code&&typeof e.code==='string'?e:{code:'net'}}finally{clearTimeout(t)}};
let busy=false,again=false;
async function sync(){if(!meta.url)return;if(busy){again=true;return}busy=true;say({state:'sync'});
 try{for(;;){const url=meta.url,batch=out.slice(0,100),j=await call(url,{key:meta.key,since:meta.since||0,ops:batch.map(({id,op,path,data})=>({id,op,path,data}))});if(url!==meta.url)break;
   const t=D.transaction(['docs','out','meta'],'readwrite'),touched=new Set,mine=new Set;
   for(const o of j.ops){play(base,o);touched.add(o.path);mine.add(o.id)}
   for(const p of touched)base.has(p)?t.objectStore('docs').put(base.get(p),p):t.objectStore('docs').delete(p);
   for(const o of out)if(mine.has(o.id))t.objectStore('out').delete(o.id);out=out.filter(o=>!mine.has(o.id));
   if(j.ops.length){meta.since=j.ops.at(-1).s;t.objectStore('meta').put(meta.since,'since')}
   await done(t);if(j.ops.length)fire();if(!j.more&&!out.length)break;if(!j.ops.length)break}
  say({state:'ok',at:Date.now(),err:''})}
 catch(e){say({state:'wait',err:e?.code||'net'})}
 busy=false;if(again){again=false;sync()}}
S.call=call;S.ready=open;
S.rekey=async key=>{await setMeta({key});await sync()};
S.wipe=async()=>{await open();const t=D.transaction(['docs','out','meta'],'readwrite');for(const k of['docs','out','meta'])t.objectStore(k).clear();await done(t);base=new Map;out=[];meta={};fire()};
S.sync=sync;S.meta=()=>meta;S.setMeta=async o=>{await open();await setMeta(o)};S.empty=()=>!view.size;
// الربط: اللي متسجل هنا قبل الربط بيتبعت هو كمان
S.link=async(url,key)=>{await open();await call(url,{key,since:0,ops:[],ping:true});
 const ops=[...view].map(([path,data],i)=>({id:uid(),n:(n=Math.max(n+1,Date.now())),op:'set',path,data}));
 const t=D.transaction(['docs','out','meta'],'readwrite');t.objectStore('docs').clear();t.objectStore('out').clear();for(const o of ops)t.objectStore('out').put(o);Object.assign(meta,{url,key,since:0});for(const k of['url','key','since'])t.objectStore('meta').put(meta[k],k);await done(t);base=new Map;out=ops;fire();await sync()};
S.unlink=async()=>{const t=D.transaction(['docs','out','meta'],'readwrite');base=new Map(view);out=[];t.objectStore('docs').clear();for(const[k,v]of base)t.objectStore('docs').put(v,k);t.objectStore('out').clear();for(const k of['url','key','since']){t.objectStore('meta').delete(k);delete meta[k]}await done(t);fire();say({state:'local',err:''})};
S.dump=()=>JSON.stringify({app:'drinks',v:1,at:Date.now(),docs:Object.fromEntries(view)});
S.load=async s=>{const j=JSON.parse(s);if(j?.app!=='drinks'||!isO(j.docs))throw{code:'file'};for(const[p,d]of Object.entries(j.docs))if(/^(products|people|log|staff|shifts)\/[\w.~:@+-]+$/.test(p)&&isO(d))await put('set',p,d)};
addEventListener('online',()=>sync());addEventListener('offline',()=>say({}));document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
setInterval(()=>{if(!document.hidden&&navigator.onLine)sync()},20000);

// المايك: خدمة الصوت في المتصفح (محتاجة نت). من غير نت: مايك الكيبورد أو الكتابة
const R=window.SpeechRecognition||window.webkitSpeechRecognition;let rec,fin,H={};
const mic=R&&{start:()=>new Promise((ok,no)=>{let text='',code=null,up=false,by='viewer_stopped';rec=new R;rec.lang='ar-EG';rec.interimResults=true;rec.continuous=false;H.s({state:'starting'});
  rec.onstart=()=>{up=true;H.s({state:'listening'});ok()};rec.onresult=e=>{text=[...e.results].map(r=>r[0].transcript).join(' ');H.p({text})};
  rec.onerror=e=>{if(e.error!=='no-speech'&&e.error!=='aborted')code=e.error==='not-allowed'||e.error==='service-not-allowed'?'not_granted':'unavailable'};
  rec.onend=()=>{rec=null;if(text){H.p({text:''});H.f({text})}if(code)no({code});else if(!up)no({code:'stopped'});H.s({state:'idle',reason:code||(fin?'stopped':by)});fin?.();fin=null;if(code&&up)H.lost?.()};
  try{rec.start()}catch{rec=null;H.s({state:'idle',reason:'x'});no({code:'x'})}}),
 stop:()=>rec?new Promise(r=>{fin=r;rec.stop()}):Promise.resolve(),onPartial:f=>{H.p=f},onFinal:f=>{H.f=f},onState:f=>{H.s=f},onLost:f=>{H.lost=f}};
window.claude={use:async k=>k==='db'?S.db:k==='user'?{isOwner:async()=>true}:k==='sample'?true:k==='dictation'?mic||null:null};
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
}
