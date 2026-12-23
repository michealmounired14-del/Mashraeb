// يفهم جملة زي «أحمد خد اتنين شاي وبسكوت ودفع، ومنى خدت قهوة وما دفعتش» من غير نت
{
const N=s=>String(s).replace(/[ً-ْٰـ]/g,'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').toLowerCase();
const W=s=>new Set(s.split(' '));
const lev=(a,b)=>{if(Math.abs(a.length-b.length)>2)return 9;let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=c}return p[b.length]};
const NUM={'واحد':1,'واحده':1,'اتنين':2,'اثنين':2,'تنين':2,'جوز':2,'تلاته':3,'ثلاثه':3,'تلات':3,'تلت':3,'اربعه':4,'اربع':4,'خمسه':5,'خمس':5,'سته':6,'ست':6,'سبعه':7,'سبع':7,'تمانيه':8,'ثمانيه':8,'تمن':8,'تسعه':9,'تسع':9,'عشره':10,'عشر':10,'حداشر':11,'اتناشر':12,'خمستاشر':15};
const TEN={'عشرين':20,'تلاتين':30,'ثلاثين':30,'اربعين':40,'خمسين':50,'ستين':60,'سبعين':70,'تمانين':80,'ثمانين':80,'تسعين':90};
const FILL=W('و يا كمان برضه بس من جنيه جنيهات ج الاستاذ استاذ مستر هو هي خلاص ده دي بتاع معاه معاها سجل سجلي سجله اكتب ضيف حط ان انه انها النهارده دلوقتي تاني منهم بقي طيب طب عند'),
 VERB=W('خد خدت اخد اخدت ياخد تاخد خدوا اخدوا طلب طلبت طلبوا عايز عايزه عاوز عاوزه عايزين عاوزين شرب شربت شربوا هات هاتي جاب جابت'),
 BOX=W('كوبايه كبايه كوب فنجان ازازه كيس علبه باكو'),BOX2=W('كوبايتين كبايتين كوبين فنجانين ازازتين كيسين علبتين باكوين'),
 ALL=W('كلهم الكل كله كلنا الاتنين التلاته الاربعه'),CRED=W('الحساب حسابه حسابها النوته نوته'),
 WNAME=W('وليد وايل وسام وفاء وفا ورده وجدي وحيد ولاء وسيم وديع وجيه وهيب وايلي وردان وهبه'),LNAME=W('ليلي لمياء لميا لوي لينا ليدي لوقا لؤلؤ لورا لطفي لبيب لبني');
const NOTE=['علي الريحه','ع الريحه','عالريحه','سكر بره','سكر زياده','سكر خفيف','سكر قليل','من غير سكر','بدون سكر','نص سكر','ساده','مظبوط','مظبوطه','مضبوط','زياده','خفيف','خفيفه','تقيل','تقيله','سخن','ساقع','ساقعه'].map(x=>x.split(' ')).sort((a,b)=>b.length-a.length);
const PAID=/^(دفع|حاسب|سدد)(ت|وا|و|ه|ها)?$/,NOT=/^(ما|م)?(دفع|حاسب|سدد)(ت|و|وا)?ش$/;
const milk=s=>s.replace(/\s/g,'').replace(/(ب(ال)?)?(لبن|حليب)/g,'بلبن');
const ALIAS={'ميه':'مياه','مايه':'مياه','مويه':'مياه','اهوه':'قهوه'};

window.parseSay=(txt,its,ppl)=>{
 const T=String(txt).replace(/[^\p{L}\p{N}\p{M}.\s]/gu,' | ').replace(/\.(?!\d)/g,' | ').split(/\s+/).filter(Boolean).map(r=>({r,n:N(r)}));
 const items=its.map(([,p],k)=>({k,key:milk(N(p.name).replace(/\s+/g,' '))})),
  people=ppl.map(([,p],k)=>({k,t:N(p.name).split(/\s+/)}));
 const w=(i)=>T[i]?.n, conj=i=>{const n=w(i);return n&&n.length>2&&n[0]==='و'&&!WNAME.has(n)&&!(n in NUM)?n.slice(1):null};
 const both=i=>{const a=[w(i)],c=conj(i);if(c)a.push(c);return a.filter(Boolean)};
 const has=(i,set)=>both(i).some(x=>set.has(x));
 const num=(i,money)=>{for(const n of both(i)){let v=/^\d+(\.\d+)?$/.test(n)?+n:NUM[n]??TEN[n]??(money&&n==='ميه'?100:n==='ميتين'?200:null);if(v==null)continue;let l=1;
   for(;;){const c=conj(i+l)||(w(i+l)==='و'?w(i+l+1):null),s=conj(i+l)?1:2;if(!c)break;if(c in TEN&&(v<10||v%100===0)){v+=TEN[c];l+=s}else if(v>=100&&v%100===0&&c in NUM){v+=NUM[c];l+=s}else if(money&&c==='نص'){v+=.5;l+=s}else break}return{v,l}}return null};
 const item=i=>{if(num(i)||has(i,BOX)||has(i,BOX2))return null;let best=null;for(let L=3;L>=1;L--){if(i+L>T.length)continue;let bad=false;for(let j=i+1;j<i+L;j++)if(w(j)==='|'||w(j)==='و'||conj(j))bad=true;if(bad)continue;
   const rest=T.slice(i+1,i+L).map(t=>t.n).join('');
   for(const h0 of both(i))for(const h of new Set([h0,h0.replace(/^ال/,''),h0.replace(/^ب(?=.{3})/,'')])){const h1=L===1&&ALIAS[h]||h;
    for(const x of items){const one=(k,q)=>{const d=k===x.key?0:x.key.length>=5&&k.length>=4?lev(k,x.key):9,lim=x.key.length>=8?2:1;if(d<=lim&&(!best||L>best.L||(L===best.L&&d<best.d)))best={k:x.k,L,d,q}};
     one(milk(h1+rest),1);if(/ين$/.test(h)){const b=h.slice(0,-2);const y=[b,b.replace(/ت$/,'ه')];for(const z of y)if(milk(z+rest)===x.key)best=best&&best.L>L?best:{k:x.k,L,d:0,q:2}}}}
   if(best)break}return best};
 const person=i=>{let best={l:0,m:[]};const a=[[w(i),0]],c=conj(i);if(c)a.push([c,0]);for(const[x]of[...a])if(x?.[0]==='ل'&&x.length>3&&!LNAME.has(x))a.push([x.slice(1),1]);if(['ل','لـ'].includes(w(i))){const p=person(i+1);return p&&{...p,l:p.l+1,to:1}}
  for(const[h,to]of a)for(const p of people){if(p.t[0]!==h)continue;let l=1;while(l<p.t.length&&p.t[l]===w(i+l))l++;const full=l===p.t.length;if(!full)l=1;const o={k:p.k,full};if(l>best.l)best={l,m:[o],to};else if(l===best.l)best.m.push(o)}
  if(!best.l)return null;const f=best.m.filter(x=>x.full);if(f.length)best.m=f;return best};
 const note=i=>{for(const p of NOTE)for(const h of both(i))if(p[0]===h&&p.every((x,j)=>!j||w(i+j)===x))return{l:p.length,t:T.slice(i,i+p.length).map((t,j)=>j?t.r:(h!==t.n?t.r.slice(1):t.r)).join(' ')};return null};
 const cls=i=>{const n=w(i);if(n===undefined)return{c:'end',l:0};if(n==='|')return{c:'fill',l:1};
  if(both(i).some(x=>['علي','ع'].includes(x))&&CRED.has(w(i+1)))return{c:'no',l:2};if(both(i).includes('عالحساب'))return{c:'no',l:1};
  if(both(i).some(x=>['كل','اللي','الي'].includes(x))){let j=i;if(both(i).includes('كل'))j++;if(['اللي','الي'].includes(w(j)===undefined?'':both(j).pop())&&/^(علي|ليا)(ه|ها|هم)$/.test(w(j+1)||''))return{c:'settle',l:j+2-i}}
  if(both(i).some(x=>/^(صف[ايه]?|صفي|صفت|قفل|قفلت)$/.test(x))&&/^حساب/.test(w(i+1)||''))return{c:'settle',l:w(i+2)==='كله'?3:2};
  const n2=note(i);if(n2?.l>1)return{c:'note',...n2};
  const p=person(i);if(p)return{c:'who',...p};
  if(both(i).some(x=>['ما','مش','لسه'].includes(x))){let j=i+1;while(['ما','مش','لسه'].includes(w(j)))j++;if(NOT.test(w(j)||'')||/^(دافع|مدفوع|دفع|حاسب)/.test(w(j)||''))return{c:'no',l:j+1-i};return both(i).includes('لسه')?{c:'no',l:1}:{c:'fill',l:1}}
  if(both(i).some(x=>NOT.test(x)))return{c:'no',l:1};
  const pd=both(i).find(x=>PAID.test(x));if(pd)return{c:'paid',l:1,all:/(وا|و)$/.test(pd),v:1};if(both(i).some(x=>['كاش','نقدي','مدفوع','مدفوعه','دافع','دافعه'].includes(x)))return{c:'paid',l:1};
  if(both(i).some(x=>/^(اتسلم|اتسلمت|استلم|استلمت)$/.test(x)))return{c:'done',l:1};
  const m=item(i);if(m)return{c:'item',l:m.L,...m};
  const t=note(i);if(t)return{c:'note',...t};
  if(has(i,ALL))return{c:'all',l:1};
  const q=num(i);if(q)return{c:'num',...q};
  if(has(i,BOX2))return{c:'num',v:2,l:1};if(has(i,BOX))return{c:'box',l:1};
  if(has(i,VERB))return{c:'verb',l:1};if(has(i,FILL))return{c:'fill',l:1};
  return{c:'x',l:1}};
 const out=[];let cur=null,verb=false,q=null,pend=null,buf=[],first=false,all=false,prev='',seen=null;
 const mk=(who,maybe,name)=>{cur={who,name,maybe,items:[],unknown:[],note:'',paid:null,amount:null,settle:false,delivered:false,verb};verb=false;out.push(cur);if(pend){Object.assign(cur,pend);pend=null}if(buf.length){cur.items=buf;buf=[]}};
 const add=(k,n)=>{const a=first||!cur?(first=true,buf):cur.items,e=a.find(x=>x.id==='i'+k);e?e.q+=n:a.push({id:'i'+k,q:n});seen=a.find(x=>x.id==='i'+k)};
 const pay=(o,a)=>{if(a&&out.length)for(const x of out)Object.assign(x,o);else if(cur)Object.assign(cur,o);else pend=o};
 for(let i=0;i<T.length;){const a=cls(i);let nx=i+a.l;
  if(a.c==='who'){let j=nx;const P=a,part=!P.m.some(x=>x.full);
   if(part)while(cls(j).c==='x'&&!conj(j)&&j-nx<2)j++;
   const same=P.m.length===1&&cur?.who==='c'+P.m[0].k&&j===nx;
   if(!same){const full=T.slice(i,j).map(t=>t.r).join(' ').replace(/^ل(?=.{3})/,P.to?'':'ل');if(j>nx)mk(null,[],full.replace(/^و(?=.{3})/,conj(i)?'':'و'));else mk(P.m.length===1?'c'+P.m[0].k:null,P.m.length>1?P.m.map(x=>'c'+x.k):[],T.slice(i,nx).map(t=>t.r).join(' ').replace(/^و(?=.{3})/,conj(i)?'':'و'))}
   nx=j;if(cur.paid&&cur.amount==null){const m=num(nx,1);if(m&&!['item','box'].includes(cls(nx+m.l).c)){cur.amount=m.v;nx+=m.l}}}
  else if(a.c==='paid'){const o={paid:true};let j=nx;while(['له','ليه','مبلغ','حوالي','بس','كاش'].includes(w(j)))j++;const m=num(j,1);
   if(m&&!['item','box'].includes(cls(j+m.l).c)){o.amount=m.v;nx=j+m.l}
   else if(/^حساب(ه|ها)?$/.test(w(j)||'')){o.settle=true;nx=j+1+(w(j+1)==='كله'?1:0)}
   else if(/^(تمن|حق)$/.test(w(j)||'')){nx=j+1;if(cls(nx).c==='item')nx+=cls(nx).l}
   else if(['كله','الكل'].includes(w(j))){if(!(cur?.items.length))o.settle=true;nx=j+1}
   pay(o,a.all||all);all=false}
  else if(a.c==='no'){pay({paid:false,amount:null},all||/وش$/.test(T[nx-1].n));all=false}
  else if(a.c==='settle')pay({paid:true,settle:true,amount:null},all);
  else if(a.c==='done'){if(cur)cur.delivered=true}
  else if(a.c==='note'){if(cur)cur.note+=(cur.note?'، ':'')+a.t}
  else if(a.c==='verb'){if(cur&&!first){cur.verb=true;if(/(وا|ين)$/.test(T[i].n)){const g=[];for(let k=out.length-1;k>=0&&!out[k].items.length&&!out[k].unknown.length&&out[k].paid===null;k--)g.push(out[k]);if(g.length>1)cur.group=g}}else verb=true}
  else if(a.c==='all')all=true;
  else if(a.c==='num'){let j=nx;while(cls(j).c==='box')j++;const c=cls(j).c;if(/^جنيه/.test(w(nx)||'')){if(cur)cur.unknown.push(a.v+' جنيه')}else if(c==='item'||(c==='x'&&!conj(j))){q=a.v;nx=j}else if(seen&&prev==='item')seen.q=a.v}
  else if(a.c==='item'){add(a.k,(q||1)*a.q);q=null}
  else if(a.c==='x'){let j=nx;while(cls(j).c==='x'&&!conj(j)&&j-i<3)j++;const f=cls(j),adj=!conj(j)&&w(j)!=='|'&&w(j)!=='و',joined=conj(i)||['و','|'].includes(w(i-1)),
    to=/^و?ل.{3}/.test(T[i].n)&&!LNAME.has(T[i].n);
   let raw=T.slice(i,j).map(t=>t.r).join(' ');if(conj(i))raw=raw.slice(1);
   const isName=q==null&&((adj&&['verb','paid','no'].includes(f.c))||!cur&&!buf.length||(first&&to)||(!cur&&verb)||(adj&&['item','num','box'].includes(f.c)&&(joined||!cur.verb&&cur.items.length>0||prev==='item')));
   if(isName)mk(null,[],to&&(first||verb)?raw.replace(/^ل/,''):raw);
   else if(prev==='item'&&!joined&&cur)cur.note+=(cur.note?'، ':'')+raw;
   else if(cur)cur.unknown.push((q>1?q+' ':'')+raw);else{mk(null,[],'');cur.unknown.push(raw)}
   q=null;nx=j}
  if(a.c!=='fill')prev=a.c;i=Math.max(nx,i+1)}
 if(buf.length){if(cur&&!cur.items.length)cur.items=buf;else if(cur)for(const b of buf)cur.items.push(b);else{mk(null,[],'')}}
 if(pend)mk(null,[],'');
 // «كريم ومنى خدوا شاي»: نفس الحاجة لكل واحد، والعدد بيتقسم عليهم
 for(const e of out.filter(x=>x.group)){const g=e.group,n=g.length;delete e.group;const its2=[];for(const i of e.items){if(i.q===1)its2.push(i);else if(i.q%n===0)its2.push({id:i.id,q:i.q/n});else e.unknown.push(i.q+' '+its[+i.id.slice(1)][1].name+' (مش واضح يتقسموا إزاي)')}
  for(const x of g)Object.assign(x,{items:its2.map(i=>({...i})),note:e.note,paid:x.paid??e.paid,settle:e.settle,delivered:e.delivered})}
 return out};
}
