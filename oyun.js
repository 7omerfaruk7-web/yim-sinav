'use strict';
/* Oyunlar: Ayarlar > Oyunlar "Kapalı" iken buradaki hiçbir ekran kullanılmaz. */
const oyunAcik=()=>D.ayar.oyun!==false;
const OD=()=>{const o=D.oy||(D.oy={});for(const a of 'kha')o[a]||(o[a]={});o.r||(o.r={s:0,n:D.kar.n,f:0,t:0,c:0,y:[]});return o};
const okK=kn=>{const o=OD();return o.k[kn]||(o.k[kn]={o:{},y:[]})},okH=kn=>{const o=OD();return o.h[kn]||(o.h[kn]={r:[],o:{},y:[]})};
const gorev=(a,n=1)=>{const o=OD(),t=bugun();if(!o.g||o.g.t!==t)o.g={t,d:0,h:0,o:0,s:0,k:0};if(n)o.g[a]+=n;return o.g};
const kar=L=>{const a=[...L];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},sec1=L=>L[Math.floor(Math.random()*L.length)];
const OAD={K:'Kutuya at',T:'Terazi',V:'Tren',B:'Balık tut',C:'Cetvel',S:'Asansör',Y:'Yol ayrımı',O:'Yarım kalan olay'};
const OIP={K:'Kâğıdı doğru kutuya sürükle ya da kutuya dokun',T:'Ağır basana dokun',V:'Vagonları sırayla dizmek için dokun',B:'Doğru olanların hepsine dokun, sonra ağı çek',C:'Cetveli doğru sayıya getir',S:'Doğru kata dokun',Y:'Doğru yola dokun',O:'Sen olsan ne derdin?'};
const TIK='<svg class="otk" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4.500 4.500L19 7"/></svg>',CAR='<svg class="otk" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';
/* ---------- sürükleme ---------- */
function surukle(e,hedef,birak){let b=null;e.style.touchAction='none';
  const bul=(x,y)=>hedef().find(h=>{const r=h.getBoundingClientRect();return x>=r.left-8&&x<=r.right+8&&y>=r.top-8&&y<=r.bottom+8});
  const bit=ev2=>{if(!b||ev2.pointerId!==b.id)return;const q=b;b=null;e.classList.remove('tas');e.style.transform='';hedef().forEach(h=>h.classList.remove('uz2'));if(!q.m)return;e.dataset.cek='1';setTimeout(()=>delete e.dataset.cek,60);const h=ev2.type==='pointerup'&&bul(ev2.clientX,ev2.clientY);if(h)birak(h)};
  e.addEventListener('pointerdown',v=>{if(b||e.dataset.kilit)return;b={x:v.clientX,y:v.clientY,id:v.pointerId};try{e.setPointerCapture(v.pointerId)}catch(_){}});
  e.addEventListener('pointermove',v=>{if(!b||v.pointerId!==b.id)return;const dx=v.clientX-b.x,dy=v.clientY-b.y;if(!b.m&&Math.hypot(dx,dy)<7)return;b.m=1;e.classList.add('tas');e.style.transform=`translate(${dx}px,${dy}px) rotate(-3deg)`;const h=bul(v.clientX,v.clientY);hedef().forEach(x=>x.classList.toggle('uz2',x===h))});
  e.addEventListener('pointerup',bit);e.addEventListener('pointercancel',bit)}
/* ---------- oyunlar: her biri panele çizer, bir kez son(doğru mu) der ---------- */
const OYNA={
K(p,q,son){const S=kar(q.d),hf=(S.length>2?7.6:12)/D.ayar.p,uz=S.some(x=>x.length>hf*2.2||x.split(' ').some(w=>w.length>hf));
  p.innerHTML=`<div class="okg"><div class="kgd"><i>Kâğıt</i><b>${esc(q.p)}</b></div></div><div class="ktl${uz?' alt1':''}" style="--n:${S.length}">${S.map((x,i)=>`<button class="ktu" style="--k:${['#8fc7e0','#e6c46c','#c3a4cf'][i]}"><span>${esc(x)}</span></button>`).join('')}</div>`;
  const k=$('.kgd',p),B=[...p.querySelectorAll('.ktu')];let bt=0;const at=b=>{if(bt)return;bt=1;k.dataset.kilit=1;const d=S[B.indexOf(b)]===q.d[0];
    B.forEach((x,i)=>{x.disabled=true;if(S[i]===q.d[0])x.classList.add('dg1');else if(x===b)x.classList.add('yn1')});k.classList.add('git');son(d)};
  B.forEach(b=>b.onclick=()=>at(b));surukle(k,()=>B,at)},
T(p,q,son){const S=kar([0,1]),A=S.map(i=>q.d[i]),c=e=>sg(terazi(160,62,1.25,e),320,130);
  p.innerHTML=`<div class="tzs">${c(0)}</div><div class="tzi">${A.map((x,i)=>`<button data-i="${i}"><b>${esc(x[0])}</b><em hidden>${esc(x[1])}</em></button>`).join('')}</div><button class="tze" data-i="2">İkisi eşit</button>`;
  const B=[...p.querySelectorAll('button')];B.forEach(b=>b.onclick=()=>{const g=S.indexOf(0),i=+b.dataset.i;B.forEach(x=>{x.disabled=true;if(+x.dataset.i===g)x.classList.add('dg1');else if(x===b)x.classList.add('yn1')});
    p.querySelectorAll('em').forEach(x=>x.hidden=false);$('.tzs',p).innerHTML=c(g?13:-13);$('.tzs',p).classList.add('sal');son(i===g)})},
V(p,q,son){const n=q.d.length;let S=kar(q.d);if(S.every((x,i)=>x===q.d[i]))S=[...S.slice(1),S[0]];const yr2=Array(n).fill(null);let bt=0;
  p.innerHTML=`<div class="trn"><div class="lok">${sg(`${dk(22,34,92,34,'#a13a45',6)}${dk(20,10,42,40,'#c05058',5)}${dk(28,17,24,16,'#cdeaf6',3)}${dk(88,12,14,24,'#26333a',2)}${dk(84,8,22,7,'#26333a',3)}<path d="M114 52l18 16h-18z" fill="#e6c46c"/><circle cx="40" cy="70" r="10" fill="#26333a"/><circle cx="68" cy="70" r="10" fill="#26333a"/><circle cx="96" cy="70" r="10" fill="#26333a"/><circle cx="106" cy="2" r="6" fill="#dfe6e6" opacity=".6"/><circle cx="120" cy="-5" r="9" fill="#dfe6e6" opacity=".4"/>`,140,82)}</div>${q.d.map((_,i)=>`<button class="vg" data-y="${i}"><i>${i+1}</i><span></span></button>`).join('')}</div><div class="yuk">${S.map((x,i)=>`<button data-s="${i}">${esc(x)}</button>`).join('')}</div><button class="osb" disabled>Treni yola çıkar</button>`;
  const V=[...p.querySelectorAll('.vg')],Y2=[...p.querySelectorAll('.yuk button')],t=$('.osb',p);
  const cz=()=>{V.forEach((v,i)=>{v.classList.toggle('dl1',yr2[i]!=null);$('span',v).textContent=yr2[i]==null?'':S[yr2[i]]});Y2.forEach((b,i)=>b.hidden=yr2.includes(i));t.disabled=yr2.includes(null);$('.yuk',p).hidden=!yr2.includes(null)};
  const koy=(s,y)=>{if(bt||y<0)return;yr2[y]=s;cz()};
  Y2.forEach((b,i)=>{b.onclick=()=>{if(!b.dataset.cek)koy(i,yr2.indexOf(null))};surukle(b,()=>V,v=>koy(i,V.indexOf(v)))});
  V.forEach((v,i)=>v.onclick=()=>{if(!bt&&yr2[i]!=null){yr2[i]=null;cz()}});
  t.onclick=()=>{bt=1;const ok=yr2.every((s,i)=>S[s]===q.d[i]);V.forEach((v,i)=>{const d=S[yr2[i]]===q.d[i];v.classList.add(d?'dg1':'yn1');if(!d)$('span',v).innerHTML=`<s>${esc(S[yr2[i]])}</s> ${esc(q.d[i])}`});t.hidden=true;if(ok)$('.trn',p).classList.add('kalk');son(ok)}},
B(p,q,son){const S=kar([...q.d,...q.y]),W=new Set();
  p.classList.add('deniz');p.innerHTML=`<div class="tkn">${sg(`<path d="M0 62q20-7 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0v40H0z" fill="#28566b"/><path d="M90 50h120l-18 24h-84z" fill="#8a5a3a"/><path d="M86 48h128v6H86z" fill="#c99a62"/>${kisi(150,8,.72,'#a13a45','#4a3a30','<path d="M-22 2Q0-22 22 2z" fill="#e6c46c"/>')}<path d="M166 30L236 6v62" stroke="#f4ecda" stroke-width="2.500" fill="none"/><path d="M226 66h20l-4 12h-12z" fill="none" stroke="#f4ecda" stroke-width="2"/>`,320,80)}</div><div class="blk">${S.map((x,i)=>`<button data-i="${i}" aria-pressed="false" style="--k:${['#e6c46c','#8fc7e0','#84c491','#d99aa6','#c3a4cf','#e39a63'][i%6]}"><span>${esc(x)}</span></button>`).join('')}</div><button class="osb" disabled>Ağı çek</button>`;
  const B=[...p.querySelectorAll('.blk button')],t=$('.osb',p);B.forEach((b,i)=>b.onclick=()=>{W.has(i)?W.delete(i):W.add(i);b.setAttribute('aria-pressed',W.has(i));t.disabled=!W.size;t.textContent=W.size?`Ağı çek (${W.size} balık)`:'Ağı çek'});
  t.onclick=()=>{let ok=true;B.forEach((b,i)=>{b.disabled=true;const d=q.d.includes(S[i]);if(d!==W.has(i))ok=false;b.classList.add(d?'dg1':W.has(i)?'yn1':'sil');if(d&&!W.has(i))b.classList.add('kac')});t.hidden=true;son(ok)}},
C(p,q,son){const [v,u,a,b,ad]=q.d,A=x=>(x-a)/(b-a)*100;let x=a+Math.round((b-a)/ad/2)*ad;if(x===v)x=a;const bt=10;
  p.innerHTML=`<div class="cvb"><b></b> ${esc(u)}</div><div class="cvt"><input type="range" min="${a}" max="${b}" step="${ad}" value="${x}" aria-label="Sayı"><div class="cvc"></div><div class="cvn"><span>${N(a)}</span><span>${N(b)}</span></div></div><div class="cvd"><button aria-label="Azalt">−</button><button class="osb">Tamam</button><button aria-label="Artır">+</button></div>`;
  const r=$('input',p),yaz=()=>{x=+r.value;$('.cvb b',p).textContent=u==='yılı'||x>1900&&x<2100&&/^yıl$/.test(u)&&a>1000?x:N(x);r.style.setProperty('--d',A(x)+'%')};yaz();r.oninput=yaz;
  const [e,t,f]=$('.cvd',p).children;let sy=0;const bas=(el2,y)=>{el2.onclick=()=>{r.value=x+y*ad;yaz()};const dur=()=>{clearTimeout(sy)};el2.onpointerdown=()=>{dur();const g=()=>{if(!el2.isConnected||r.disabled)return;r.value=x+y*ad;yaz();sy=setTimeout(g,70)};sy=setTimeout(g,420)};el2.onpointerup=el2.onpointercancel=el2.onpointerleave=dur};bas(e,-1);bas(f,1);
  t.onclick=()=>{r.disabled=true;$('.cvd',p).hidden=true;const ok=x===v;$('.cvc',p).innerHTML=`<i style="left:${A(v)}%"></i>`;$('.cvb',p).classList.add(ok?'dg1':'yn1');son(ok)}},
S(p,q,son){const n=q.d.length;p.innerHTML=`<div class="asn"><div class="asb"><div class="asc">${sg(`${dk(3,3,44,54,'#e6c46c',5)}${dk(8,8,34,44,'#fff3c4',3)}${kisi(25,17,.56)}`,50,60)}</div></div><div class="ask">${q.d.map((x,i)=>`<button data-i="${i}"><i>${i+1}</i><span>${esc(x)}</span></button>`).reverse().join('')}</div></div>`;
  const c=$('.asc',p),B=[...p.querySelectorAll('.ask button')],yr2=b=>{c.style.top=b.offsetTop+b.offsetHeight/2-c.offsetHeight/2+'px'};yr2(B[n-1]);
  B.forEach(b=>b.onclick=()=>{const i=+b.dataset.i;B.forEach(x=>{x.disabled=true;if(+x.dataset.i===q.c)x.classList.add('dg1');else if(x===b)x.classList.add('yn1')});yr2(b);son(i===q.c)})},
Y(p,q,son){const S=kar(q.d);p.innerHTML=`<div class="yla${S.some(x=>x.split(/[\s-]/).some(w=>w.length*D.ayar.p>14))?' alt1':''}">${S.map((x,i)=>`<button data-i="${i}"><span>${esc(x)}</span></button>`).join('')}</div><div class="yly">${sg(`<path d="M160 150V112Q160 84 120 70T70 0M160 112Q160 84 200 70T250 0" stroke="#55603a" stroke-width="30" fill="none" stroke-linecap="round"/><path d="M160 150V112Q160 84 120 70T70 0M160 112Q160 84 200 70T250 0" stroke="#f4ecda" stroke-width="2.500" stroke-dasharray="3 11" fill="none" stroke-linecap="round"/>${agac(34,66,.72)}${agac(288,66,.72)}`,320,150)}<div class="ylk">${sg(kisi(30,16,1),60,80)}</div></div>`;
  const B=[...p.querySelectorAll('.yla button')];B.forEach((b,i)=>b.onclick=()=>{const g=S.indexOf(q.d[0]);B.forEach((x,j)=>{x.disabled=true;if(j===g)x.classList.add('dg1');else if(j===i)x.classList.add('yn1')});$('.ylk',p).classList.add(i?'sag':'sol');son(i===g)})},
O(p,q,son,kn){const S=kar(q.d);p.innerHTML=`<div class="ols">${sg(RES[kn](),320,200)}</div><div class="olk">${S.map(x=>`<button>${esc(x)}</button>`).join('')}</div>`;
  const B=[...p.querySelectorAll('.olk button')];B.forEach((b,i)=>b.onclick=()=>{const g=S.indexOf(q.d[0]);B.forEach((x,j)=>{x.disabled=true;if(j===g)x.classList.add('dg1');else if(j===i)x.classList.add('yn1')});son(i===g)})}
};
// dar kutuda uzun sözcük ortadan bölünmesin diye yazı küçülür
const bolunen=e=>{const d=e.firstChild;if(!d||d.nodeType!==3)return false;for(const m of d.data.matchAll(/[^\s\-–/]+/g)){const r=document.createRange();r.setStart(d,m.index);r.setEnd(d,m.index+m[0].length);if(r.getClientRects().length>1)return true}return false};
const sigdir=k=>{const L=[...k.querySelectorAll('span,b')];for(let f=.95;f>.6&&L.some(bolunen);f-=.05)k.style.fontSize=f.toFixed(2)+'em'};
const PZ={K:'#203236',T:'#22384a',V:'#2f3a46',B:'#28566b',C:'#3a3450',S:'#2c3a48',Y:'#22362c',O:'#3b3530'};
const dogrusu=q=>({T:()=>q.d.map(x=>x[0]+': '+x[1]).join(' · '),V:()=>q.d.join(' → '),B:()=>q.d.join(', '),C:()=>N(q.d[0]).replace('.',q.d[2]>1000?'':'.')+' '+q.d[1],S:()=>q.d[q.c]}[q.t]||(()=>q.d[0]))();
/* ortak oyun ekranı. o: {b başlık, kn, q, et etiket, once, gec:[yazı,fn], bitti(doğru)->{h,d:[[yazı,fn,ikinci]]}} */
function oyunKur(o){const q=o.q;ust(o.b);
  const k=el(`<div class="kay an oyk" style="${kr(o.kn)}"><div class="oet"><span>${esc(o.et)}</span><span>${OAD[q.t]}</span></div>${o.once||''}<h2 class="osr">${esc(q.s)}</h2>${q.a?`<p class="oal">${q.a}</p>`:''}<p class="oip">${OIP[q.t]}</p><div class="op" style="--pz:${PZ[q.t]}"></div></div>`),al=el('<div class="oalt"></div>');app.append(k,al);
  const dg=L=>{al.innerHTML='';L.forEach(([t,f,i])=>{const b=el(`<button class="dg ${i?'iki':''}">${esc(t)}</button>`);b.onclick=f;al.append(b)})};
  const gc=el(`<button class="ogc">${esc(o.gec[0])}</button>`);gc.onclick=o.gec[1];al.append(gc);let bt=0;const sg2=()=>k.querySelectorAll('.yla,.tzi').forEach(sigdir);
  OYNA[q.t]($('.op',k),q,ok=>{if(bt)return;bt=1;const r=o.bitti(ok);
    const s=el(`<div class="osn ${ok?'dgr':'yns'}" role="status"><h3>${ok?TIK+'Doğru':'Bu sefer olmadı'}</h3>${ok?'':`<p>Doğrusu: <b>${esc(dogrusu(q))}</b></p>`}<p>${im(q.n)}</p>${ok?'':'<p class="ssn">Bu soru sonra yeniden gelir.</p>'}</div>`);k.append(s);if(r.h)k.append(el(`<div class="oek">${r.h}</div>`));dg(r.d);
    setTimeout(()=>{if(k.isConnected)k.scrollTo({top:Math.min(s.offsetTop-k.offsetTop-90,k.scrollHeight),behavior:'smooth'})},q.t==='V'||q.t==='T'||q.t==='Y'||q.t==='S'?650:350)},o.kn);sg2()}
const kisal=(s,n)=>s.length>n?s.slice(0,n).replace(/\s+\S*$/,'')+'…':s;
const geriKadar=ad=>{let i=yigin.length-1;while(i>0&&yigin[i][0]!==ad)i--;yigin.length=i+1};
/* ---------- unvan, bahçe ---------- */
const UNV=[['Zabıt kâtibi',0],['Zabıt kâtibi, %25',10],['Zabıt kâtibi, %50',19],['Zabıt kâtibi, %75',28],['Yazı İşleri Müdürü',37]];
const bitenler=()=>Object.keys(D.ka||{}).filter(k=>D.ka[k].b).map(Number),unvan=n=>UNV.filter(u=>n>=u[1]).length-1;
const gunFark=t=>Math.round((new Date(bugun()+'T12:00')-new Date(t+'T12:00'))/864e5),ARA=[3,7,14,30];
const agacYer=k=>{const a=OD().a;return a[k]||(a[k]=[bugun(),0])},solan=k=>{const [t,s]=agacYer(k);return gunFark(t)>=ARA[Math.min(s,3)]},solanlar=()=>bitenler().filter(solan);
const sonrakiUnvan=n=>{const u=unvan(n);return u>3?'En üst basamaktasın':`${u>2?'Yazı İşleri Müdürü olmana':`%${25*(u+1)} basamağına`} ${UNV[u+1][1]-n} konu kaldı`};
const unvCub=n=>{const u=unvan(n),a=UNV[u][1],b=u>3?37:UNV[u+1][1];return cubuk(u>3?1:n-a,u>3?1:b-a)};
/* ---------- durak yolu ---------- */
const OS={d:0};
function yol(k,n,ad,durum,sira_,tik,son){ // durum(i): 'ok' | 'sira' | ''
  const W=Math.max(260,k.clientWidth-32),R=Math.round(104*Math.max(1,D.ayar.p)),X=i=>[40,58,40,W-40,W-58,W-40][i%6],Yy=i=>92+i*R,T=n+(son?1:0),d=[...Array(T)].map((_,i)=>i<n?durum(i):'');
  const se=i=>{const a=X(i),b=X(i+1),y=Yy(i),z=Yy(i+1),m=(y+z)/2,g=b>a?1:-1,r=Math.min(26,Math.abs(b-a)/2);return Math.abs(b-a)<60?`M${a} ${y}C${a} ${m} ${b} ${m} ${b} ${z}`:`M${a} ${y}V${m-r}Q${a} ${m} ${a+g*r} ${m}H${b-g*r}Q${b} ${m} ${b} ${m+r}V${z}`};
  let s='';for(let i=0;i<T-1;i++)s+=`<path d="${se(i)}" stroke="${d[i]==='ok'&&(d[i+1]==='ok'||d[i+1]==='sira'||i===n-1)?'#e6c46c':'#55603a'}" stroke-width="20" fill="none"/>`;for(let i=0;i<T-1;i++)s+=`<path d="${se(i)}" stroke="#f4ecda" stroke-width="2" stroke-dasharray="2 11" stroke-linecap="round" fill="none" opacity=".75"/>`;
  const H=Yy(T-1)+(son?84:62);
  const p=el(`<div class="yol" style="height:${H}px"><svg width="${W}" height="${H}" aria-hidden="true">${s}</svg>${[...Array(n)].map((_,i)=>{const sl=X(i)<W/2,[b,alt]=ad(i);return `<button class="drk ${d[i]} ${sl?'sl':'sr'}" data-d="${i}" style="top:${Yy(i)}px;--x:${sl?X(i):W-X(i)}px"><i>${d[i]==='ok'?TIK:i+1}</i><span><b>${esc(b)}</b>${alt?`<small>${alt}</small>`:''}</span>${d[i]==='sira'?sg(kisi(30,20,1,'#4f6f8c','#4a3a30',SAP)+zarf(38,50,.5),62,84,'pst'):''}</button>`}).join('')}${son?`<button class="drk snd ${X(n)<W/2?'sl':'sr'}" data-d="son" style="top:${Yy(n)+8}px;--x:${X(n)<W/2?X(n):W-X(n)}px"><i>${sg(konak(6,10,.42),70,64)}</i><span><b>${son[0]}</b><small>${son[1]}</small></span></button>`:''}</div>`);
  p.onclick=e=>{const b=e.target.closest('[data-d]');if(b)tik(b.dataset.d==='son'?-1:+b.dataset.d)};k.append(p);const c=$('.drk.sira',p);if(c){const y=p.offsetTop+c.offsetTop-k.offsetTop-k.clientHeight*.42;if(sira_&&y>60)k.scrollTop=y}
  const w0=innerWidth;const on=()=>{if(!p.isConnected)return removeEventListener('resize',on);if(innerWidth!==w0){removeEventListener('resize',on);ac()}};addEventListener('resize',on)}
const parcaSay=kn=>Object.keys(okK(kn).o).length;
const yapKart=(kn,yeni=-1)=>{const o=okK(kn).o,n=KONU[kn].length;return yapboz(kn,n,i=>i in o,yeni)};
const ilkOkunmayan=(kn,p)=>{const n=KONU[kn].length,s=new Set(kaYer(kn).o||[]);for(let j=1;j<=n;j++){const i=(p+j)%n;if(!s.has(i))return i}return -1};
function konuBitti(kn){const z=D.ka[kn]=kaYer(kn),ilk=!z.b;const n0=bitenler().length;z.b=1;z.i=0;agacYer(kn);kaydet();geriKadar('bolumler');git('bitis',kn,ilk,n0)}
// art arda aynı oyun gelmesin: L [[tür,...]]
function ayir(L,t){const k=[...L],o=[];while(k.length){const say={};k.forEach(x=>say[x[0]]=(say[x[0]]||0)+1);let i=k.findIndex(x=>x[0]!==t&&say[x[0]]>k.length/2);if(i<0)i=k.findIndex(x=>x[0]!==t);if(i<0)i=0;const x=k.splice(i,1)[0];o.push(x);t=x[0]}return o}
/* ---------- karışık deste oyunu ---------- */
let DST=null;
const boslu=(m,v)=>{const i=m.indexOf('«'+v);const t=esc(m).replace(/«([^»]+)»/g,(x,a)=>x==='«'+v+'»'&&i>=0?'<i class="bsl"></i>':a);return t};
function refSoru([z,k,i]){ // kayıtlı başvurudan soru
  if(z==='h')return OYN.h[k][i];const c=KART[k][i];if(!c)return null;
  if(z==='s'||z==='c'){const r=OYN.s[k]&&OYN.s[k][i];if(!r)return null;const [v,u]=r,w=c[2].match(/«([^»]+)»/)[1],a=c[2].replace('«'+w+'»','\u0001').replace(/[«»]/g,'');const o={a:esc(a).replace('\u0001','<i class="bsl"></i>'),s:'Boşluğa hangi süre ya da sayı gelir?',n:`${kisal(c[1],70)}: *${v} ${u}*.`};
    if(z==='c'){const ust_=v<=5?10:v<=12?24:v<=24?40:v<=45?60:120;return {...o,t:'C',d:[v,u,0,ust_,1]}}
    const ad=kar([1,2,3,5,7,10,15,20,30,45,60,90].filter(x=>x!==v&&x<=v*4+3&&x>=v/5)).slice(0,2);return {...o,t:'K',p:kisal(c[1],60),d:[v,...ad].map(x=>x+' '+u)}}
  if(z==='y'){const r=OYN.y[k]&&OYN.y[k][i];if(!r)return null;return {t:'Y',a:esc(c[2].replace('«'+r[0]+'»','\u0001').replace(/[«»]/g,'')).replace('\u0001','<i class="bsl"></i>'),s:'Cümle nasıl tamamlanır?',d:r,n:`Doğrusu: _${r[0]}_.${c[3]&&c[3].length<150?' '+c[3].replace(/[*_«»]/g,''):''}`}}
  const r=OYN.g[k]&&OYN.g[k][i];if(!r)return null;const ad=[...new Set(Object.values(OYN.g[k]).map(x=>x[1]))].filter(x=>x!==r[1]);return {t:'K',s:'Hangi kavram anlatılıyor?',p:r[0],d:[r[1],...kar(ad).slice(0,2)],n:`Anlatılan: _${r[1]}_.`}}
function desteSoru(){const r=OD().r,i=D.kar.i,L=DST||[];if(!L.length)return null;const g=[...Array(10)].map((_,j)=>L[(i-1-j+L.length*2)%L.length]),A=[];
  if(r.y.length&&r.c%3===2){const x=r.y.find(y=>{const q=refSoru(y);return q&&q.t!==r.d});if(x)return x}
  if(r.c%2===0)for(const [k,c] of g){const j=KART[k].indexOf(c);for(const [z,o] of [['s','s'],['c','s'],['y','y'],['g','g']])if(OYN[o][k]&&OYN[o][k][j])A.push([z,k,j])}
  const H=[...new Set(g.map(x=>x[0]))].flatMap(k=>OYN.h[k].map((_,d)=>['h',k,d]));
  for(const K2 of [A,H]){const u=K2.filter(x=>{const q=refSoru(x);return q&&q.t!==r.d});if(u.length){const T=sec1([...new Set(u.map(x=>refSoru(x).t))]);return sec1(u.filter(x=>refSoru(x).t===T))}}return sec1(H)}
const ayniRef=(a,b)=>a[0]===b[0]&&a[1]===b[1]&&a[2]===b[2];
/* ---------- ekranlar ---------- */
const OY={
ana(){const n=bitenler().length,u=unvan(n),g=gorev('d',0),sl=solanlar().length,k=el('<div class="kay ana2"></div>');kaydet();
  const G=[['Durak yolunda 2 durak ilerle',g.d>=2,Math.min(2,g.d)+' / 2','anlatim'],['20 hap bilgi oku, 1 oyun oyna',g.h>=20&&g.o>0,(g.h>=20?1:0)+(g.o>0?1:0)+' / 2','hap'],g.s||sl?['Solan 1 ağacı sula',g.s>0,(g.s>0?1:0)+' / 1','bahce']:['Karışık bilgilerde 1 oyun oyna',g.k>0,(g.k>0?1:0)+' / 1','karisik']],bt=G.filter(x=>x[1]).length;
  const ko=(h,g2,b,s,r)=>`<button class="kro" style="--h:${h}" data-g="${g2}">${sg(r,72,56)}<b>${b}</b><span>${s}</span></button>`;
  k.innerHTML=`<div class="bas"><div><h1>YİM Sınav Defteri</h1></div><button class="ik" id="ay" aria-label="Ayarlar">${ik('ayar')}</button></div>
  <button class="unv" data-g="unvan">${sg(kisi(32,20,1,['#6d8f86','#4f8a8c','#4f6f8c','#8a6f9e','#26333a'][u],'#4a3a30',u>3?CUB('#26333a'):''),64,78)}<span><small>Unvanın</small><b>${UNV[u][0]}</b><em>${sonrakiUnvan(n)}</em>${unvCub(n)}</span></button>
  <div class="grv"><h2>Bugünkü görev <span>${bt} / 3</span></h2>${G.map(([t,d,s,y])=>`<button data-g="${y}" class="${d?'bt':''}"><i>${d?TIK:''}</i><span>${t}</span><small>${s}</small></button>`).join('')}${bt>2?'<p>Bugünkü görev tamam. İstersen devam et.</p>':''}</div>
  <div class="krl">${ko(262,'anlatim','Konu Anlatımı',`${n} / ${M.k.length} konu bitti`,`<path d="M8 50Q10 30 34 30T62 8" stroke="#e6c46c" stroke-width="9" fill="none" stroke-linecap="round"/>${ktik(10,46,9)}<circle cx="60" cy="12" r="10" fill="#a13a45"/>${yz(60,17,'2',13,'#fff')}`)}${ko(38,'hap','Hap Bilgiler','20 bilgide bir oyun',`${kgt(8,6,34,44,'#a13a45')}${kgt(28,10,34,44,'#4f6f8c')}`)}${ko(345,'karisik','Karışık Bilgiler',`Binan: ${OD().r.f} / 6 kat`,[0,1,2].map(i=>dk(16,38-i*14,40,13,KRENK[i])+dk(21,41-i*14,8,7,'#fbeebb',1)+dk(43,41-i*14,8,7,'#fbeebb',1)).join('')+'<path d="M10 10L36-2l26 12z" fill="#a13a45"/>')}${ko(150,'bahce','Bahçen',n?`${n} ağaç${sl?`, ${sl} solan`:''}`:'Konu bitince ağaç',agac(36,16,.66)) }</div>
  <button class="dosya" style="--h:168" data-g="havuz"><b>Soru Havuzu</b><span>${D.bitti?N(M.n)+' soru tamamlandı':N(D.say)+' / '+N(M.n)+' soru çözüldü'}</span>${cubuk(D.say,M.n)}</button>
  <button class="dosya" style="--h:212" data-g="ozet"><b>Çalışma Özeti</b><span>Toplamda ${N(D.top)} soru çözüldü</span></button>`;
  k.onclick=e=>{const b=e.target.closest('[data-g]');if(b)git(b.dataset.g)};$('#ay',k).onclick=()=>git('ayar');app.append(k)},
unvan(){const n=bitenler().length,u=unvan(n);ust('Unvanın');const k=el('<div class="kay"></div>'),X=[5,64,123,182,241],H=[160,136,112,88,62],G=i=>i>3?74:56;
  k.innerHTML=`<div class="op dz">${sg(X.map((x,i)=>dk(x,H[i],G(i),224-H[i],i<u?'#5f9b6d':i===u?'#e6c46c':'#3f4a66')+dk(x,H[i],G(i),3,'#f4ecda')+[['Zabıt','kâtibi'],['%25'],['%50'],['%75'],['%100','Yazı İşleri','Müdürü']][i].map((t,j)=>yz(x+G(i)/2,H[i]+(i%4?24:19)+j*(i?16:13),t,i&&!j?17:12,i<=u?'#1d2a2c':'#e4e9e4')).join('')+yz(x+G(i)/2,217,i?UNV[i][1]+' konu':'başlangıç',11,i<=u?'#1d2a2c':'#b9c2e0')).join('')+(u<4?dk(260,32,36,22,'#a13a45',6)+dk(252,53,52,8,'#996a4c',2):'')+kisi(X[u]+G(u)/2,H[u]-49,.8,'#6d8f86','#4a3a30',u>3?CUB('#26333a'):''),320,224)}</div><h2 class="osr">${sonrakiUnvan(n)}</h2><div style="color:var(--ana)">${unvCub(n)}</div><p>Bitirdiğin konu: <b>${n} / ${M.k.length}</b></p><p class="ssn">Bu yalnız oyundaki unvandır. Gün atlarsan geri düşmezsin.</p>`;app.append(k)},
bahce(){ust('Bahçen');const B=bitenler(),F=M.k.map((_,i)=>i).filter(i=>!B.includes(i)&&(kaYer(i).o||[]).length),S=B.filter(solan),k=el('<div class="kay"></div>'),sr=[...S,...B.filter(x=>!S.includes(x))];kaydet();
  k.innerHTML=`${B.length||F.length?`<p class="bhy">${B.length?`<b>${B.length} ağacın var.</b> `:''}${S.length?`${S.length} ağaç tekrar istiyor. İki soru çözünce yeniden yeşerir.`:B.length?'Hepsi yeşil.':'Başladığın konular fidan. Konu bitince ağaç olur.'}</p>`:`<p class="bhy"><b>Bahçen henüz boş.</b> Konu Anlatımı'nda başladığın konu fidan, bitirdiğin konu ağaç olur.</p>`}
  <div class="bhc">${sr.map(i=>`<div class="bhk ${S.includes(i)?'sol':''}">${sg(agac(50,26,1.05,S.includes(i))+(S.includes(i)?'<path d="M82 4q13 18 0 24-13-6 0-24z" fill="#8fc7e0"/>':''),100,94)}<b>${esc(M.k[i])}</b>${S.includes(i)?`<button data-s="${i}">2 soruyla sula</button>`:`<button class="sk" data-k="${i}">Konuya git</button>`}</div>`).join('')}${F.map(i=>`<div class="bhk">${sg(fidan(50,26,1.05),100,94)}<b>${esc(M.k[i])}</b><button class="sk" data-k="${i}">${(kaYer(i).o||[]).length} / ${KONU[i].length} durak</button></div>`).join('')}</div><p class="ssn">Ağaç kurumaz, yalnız solar. Her sulamada bir sonraki solma daha geç gelir: 3, 7, 14, sonra 30 gün.</p>${B.length||F.length?'':'<button class="dg" data-a="1">Konu Anlatımına git</button>'}`;
  k.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.s)git('sula',+b.dataset.s);else if(b.dataset.k)git('bolumler',+b.dataset.k);else git('anlatim')};app.append(k)},
sula(kn,ad=0,dg=0,S){if(!S){const y=okK(kn).y,hy=okH(kn).y,A=OYN.k[kn].map((q,i)=>[q.t,'k',i]),H=OYN.h[kn].map((q,i)=>[q.t,'h',i]),k=x=>(x[1]==='k'?y:hy).includes(x[2]);const T=[...kar([...A,...H].filter(k)),...kar([...A,...H].filter(x=>!k(x)))];S=ayir([T[0],T.slice(1).find(x=>x[0]!==T[0][0])||T[1]],'');yigin[yigin.length-1][1]=[kn,0,0,S]}
  const [,z,i]=S[ad],q=z==='k'?OYN.k[kn][i]:OYN.h[kn][i],yr2=z==='k'?okK(kn):okH(kn);
  oyunKur({b:'Ağacı sula',kn,q,et:`${M.k[kn]} · ${ad+1} / 2`,gec:['Sonra sularım',geri],bitti:ok=>{yr2.y=yr2.y.filter(x=>x!==i);if(!ok)yr2.y.push(i);const son=ad>0;let h='';
    if(son){const a=agacYer(kn);OD().a[kn]=[bugun(),ok&&dg?Math.min(3,a[1]+1):a[1]];gorev('s');h=`<div class="op dz ort">${sg(agac(160,34,1.3),320,118)}</div><p><b>Ağacın yeşerdi.</b> ${ARA[OD().a[kn][1]]} gün sonra yeniden sorarım.</p>`}kaydet();
    return {h,d:son?[['Bahçeye dön',()=>{geriKadar('bahce');if(yigin[yigin.length-1][0]!=='bahce')return git('bahce');ac()}]]:[['İkinci soru',()=>{yigin[yigin.length-1][1]=[kn,1,ok?1:0,S];ac()}]]}}})},
bolumler(kn){const L=KONU[kn],z=kaYer(kn),ok=new Set(z.o||[]),o=okK(kn),n=L.length,s=ok.size<n?ilkOkunmayan(kn,z.b||z.i==null?-1:z.i-1):-1,pc=parcaSay(kn);ust(M.k[kn]);
  const k=el(`<div class="kay an ylk2" style="${kr(kn)}"><div class="op ybk">${yapKart(kn)}<p>${pc>=n?'<b>Resim tamam.</b>':`<b>${pc} / ${n} parça.</b> Her durağın oyunu bir parça kazandırır.`}</p></div></div>`);app.append(k);
  const ad=o.ad,kat=ad?ad.f:0;
  yol(k,n,i=>[L[i].b,ok.has(i)?(i in o.o?'':'Oyunu kaldı'):i===s?'Sıradaki durak':''],i=>ok.has(i)?'ok':i===s?'sira':'',true,i=>{if(i>=0)return git('anlat',kn,i);
    if(ok.size<n&&!z.b)return uyari('Önce durakları oku',`<p>Adliyeyi kurmak için okunacak ${n-ok.size} durak kaldı.</p>`,[['Sıradaki durak',()=>git('anlat',kn,s)],['Yine de kur',()=>git('adliye',kn),1]]);git('adliye',kn)},[kat>5?'Adliyen hazır':'Adliyeyi kur',kat>5?'Yeniden kur':kat?`${kat} / 6 kat`:'6 soru, 6 kat'])},
durak(kn,i){const q=OYN.k[kn][i],o=okK(kn),n=KONU[kn].length,on=i?OYN.k[kn][i-1]:null;
  const ileri=()=>{const s=ilkOkunmayan(kn,i);geriKadar('bolumler');s<0?(kaYer(kn).b?ac():git('adliye',kn)):git('anlat',kn,s)},s0=ilkOkunmayan(kn,i);
  oyunKur({b:M.k[kn],kn,q,et:`Durak ${i+1} / ${n}`,once:on&&on.t==='O'?`<div class="odv"><b>Olayın devamı</b><p>${im(on.m)}</p><p>${im(on.c2)}</p></div>`:'',gec:['Oyunu geç',ileri],bitti:ok=>{const yn=!(i in o.o);o.o[i]=ok?1:0;o.y=o.y.filter(x=>x!==i);if(!ok)o.y.push(i);kaydet();const pc=parcaSay(kn);
    return {h:`${q.t==='O'?`<div class="odv mrk"><b>Sonraki bölümde</b><p>${im(q.m)}</p></div>`:''}<div class="op ybk">${yapKart(kn,yn?i:-1)}<p>${pc>=n?'<b>Resim tamamlandı.</b>':`<b>${pc} / ${n} parça.</b>${yn?' Yeni parça yerine kondu.':''}`}</p></div>`,
      d:[[s0<0?(kaYer(kn).b?'Yola dön':'Adliyeyi kur'):'Sıradaki durak: '+kisal(KONU[kn][s0].b,38),ileri],...(s0<0&&kaYer(kn).b?[]:[['Yola dön',()=>{geriKadar('bolumler');ac()},1]])]}}})},
adliye(kn){const o=okK(kn),Q=OYN.k[kn];if(!o.ad||o.ad.f>5){const A=Q.map((q,i)=>[q.t,i]),y=kar(A.filter(x=>o.y.includes(x[1]))).slice(0,6);o.ad={f:0,l:ayir([...y,...kar(A.filter(x=>!y.includes(x))).slice(0,6-y.length)],'').map(x=>x[1])};kaydet()}
  const a=o.ad,ar=a.x!=null,i=ar?a.x:a.l[0],q=Q[i],on=Q[Q.length-1];
  oyunKur({b:'Adliyeyi kur',kn,q,et:`${M.k[kn]} · ${a.f} / 6 kat`,once:a.f===0&&!a.g&&on.t==='O'?`<div class="odv"><b>Olayın devamı</b><p>${im(on.m)}</p><p>${im(on.c2)}</p></div>`:'',gec:[kaYer(kn).b?'Sonra kurarım':'Sonra kurarım, konuyu bitir',()=>{if(kaYer(kn).b){geriKadar('bolumler');ac()}else konuBitti(kn)}],
    bitti:ok=>{a.g=1;o.y=o.y.filter(x=>x!==i);if(!ok)o.y.push(i);if(ar)delete a.x;else{a.l.shift();if(ok)a.f++;else a.l.push(i)}
      a.l=ayir(a.l.map(x=>[Q[x].t,x]),q.t).map(x=>x[1]);
      // kalan soru aynı oyunsa araya başka oyundan bir soru girer, kat saymaz
      if(a.l.length&&Q[a.l[0]].t===q.t){const b=Q.map((_,j)=>j).filter(j=>Q[j].t!==q.t&&!a.l.includes(j));if(b.length)a.x=sec1(b)}kaydet();const sn=a.f>5;
      return {h:`<div class="op dz">${adliye(a.f)}</div><p>${sn?'<b>Adliyen tamam.</b>':ar?`Bu ara soruydu, kat saymaz. ${6-a.f} kat kaldı.`:ok?`<b>${a.f}. kat çıktı.</b> ${6-a.f} kat kaldı.`:`Bina yerinde duruyor. Bu soru yeniden gelecek, ${6-a.f} kat kaldı.`}</p>`,d:[[sn?'Konuyu bitir':'Sıradaki kat',()=>sn?konuBitti(kn):ac()]]}}})},
bitis(kn,ilk,n0){ust(M.k[kn]);const S=M.g.flatMap(x=>x[1]),sn=S.slice(S.indexOf(kn)+1).concat(S).find(x=>!kaYer(x).b),n=bitenler().length,yu=ilk&&unvan(n)>unvan(n0),pc=parcaSay(kn),L=KONU[kn].length;
  const k=el(`<div class="kay an oyk" style="${kr(kn)}"><h2 class="osr" style="margin-top:4px">${ilk?'Konu bitti':'Tekrar tamam'}</h2><div class="op ybk">${yapKart(kn)}<p>${pc>=L?'<b>Resim tamam.</b>':`${pc} / ${L} parça. Kalan oyunları yoldan oynayabilirsin.`}</p></div><div class="ikl"><div class="op dz ort">${sg(agac(50,22,1),100,88)}<p>Bahçene ağaç dikildi</p></div><div class="op dz ort">${sg(kisi(50,16,1,'#6d8f86','#4a3a30',unvan(n)>3?CUB('#26333a'):''),100,88)}<p>${yu?'<b>'+(unvan(n)>3?'Yeni unvanın: Yazı İşleri Müdürü':'%'+25*unvan(n)+' basamağına çıktın')+'</b>':UNV[unvan(n)][0]}</p></div></div><p><b>${sonrakiUnvan(n)}.</b></p></div>`),al=el('<div class="oalt"></div>');app.append(k,al);
  const d=(t,f,i)=>{const b=el(`<button class="dg ${i?'iki':''}">${esc(t)}</button>`);b.onclick=f;al.append(b)};if(sn!=null)d('Sıradaki konu: '+M.k[sn],()=>{geriKadar('bolumler');yigin.pop();git('bolumler',sn)});d('Bahçene bak',()=>{yigin.length=1;git('bahce')},sn!=null)},
hap(){EK.hap();app.querySelectorAll('.konu').forEach(b=>{const k=+b.dataset.k,r=okH(k).r.length,n=OYN.h[k].length;$('span',b).innerHTML=`${r?`${r} / ${n} durak`:`${N(M.nc[k])} bilgi, ${n} durak`}${r?cubuk(r,n):''}`})},
hapkonu(kn){const o=okH(kn),n=OYN.h[kn].length,nc=M.nc[kn],ok=new Set(o.r);let s=-1;for(let i=0;i<n&&s<0;i++)if(!ok.has(i))s=i;ust(M.k[kn]);
  const k=el(`<div class="kay an ylk2" style="${kr(kn)}"><div class="op dz hpb"><p><b>${s<0?'Bütün duraklar okundu.':`${ok.size} / ${n} durak.`}</b> Her durakta 20 bilgi ve bir oyun var.</p>${cubuk(ok.size,n)}</div></div>`);app.append(k);
  yol(k,n,i=>{const a=i*20+1,b=Math.min(nc,i*20+20);return [`${a===b?a+'. bilgi':a+'–'+b+'. bilgiler'}`,ok.has(i)?(i in o.o?'':'Oyunu kaldı'):OAD[OYN.h[kn][i].t]]},i=>ok.has(i)?'ok':i===s?'sira':'',true,i=>i>=0?git('hapoku',kn,i):o.y.length?git('haptek',kn):uyari('Bilemediğin soru yok','<p>Oyunlarda bilemediğin sorular burada birikir.</p>',[['Tamam',null]]),['Bilemediklerin',o.y.length?`${o.y.length} soru bekliyor`:'Şu an yok'])},
hapoku(kn,d){const ss=c=>c[0]==='degisti'?-2:c[0]==='yeni'?-1:c[0]==='kars'?0:c[4].length?1:2,K=KART[kn].map((c,i)=>[c,i]).sort((a,b)=>ss(a[0])-ss(b[0])||a[1]-b[1]).map(x=>x[0]).slice(d*20,d*20+20),S=[],o=okH(kn);let sy=[],a=0;
  for(const c of K){const b=c[2].length+c[3].length+130;if(sy.length&&(a+b>980||sy.length>3)){S.push(sy);sy=[];a=0}sy.push(c);a+=b}if(sy.length)S.push(sy);
  ust(M.k[kn]);const sh=el('<div class="sahne"></div>'),al=el(`<div class="alt"><button class="dgec">${ik('geri')}Önceki</button><span class="sayi" style="display:grid;place-items:center"></span><button class="dgec"><span></span>${ik('ileri')}</button></div>`);app.append(sh,al);
  const alt=p=>{$('.sayi',al).textContent=`Sayfa ${p+1} / ${S.length}`;$('span',al.lastChild).textContent=p<S.length-1?'Sonraki':'Oyuna geç';al.firstChild.disabled=p<1};
  const kt=kitap=new Kitap(sh,{ciz:(e,p)=>e.innerHTML=S[p].map(kutu).join(''),ileri:p=>p<S.length-1?p+1:null,geri:p=>p>0?p-1:null,oldu:(y,p)=>{o.p=[d,p];kaydet();alt(p)},yok:y=>{if(y>0){if(!o.r.includes(d)){o.r.push(d);gorev('h',K.length<20&&OYN.h[kn].length===1?20:K.length)}delete o.p;kaydet();git('hapoyun',kn,d)}else{$('.sayi',al).textContent='Bu ilk sayfa';setTimeout(()=>alt(kt.k),1500)}}});
  const p=o.p&&o.p[0]===d?Math.min(o.p[1],S.length-1):0;kt.goster(p);alt(p);al.firstChild.onclick=()=>kt.cevir(-1);al.lastChild.onclick=()=>kt.cevir(1)},
hapoyun(kn,d){const o=okH(kn),n=OYN.h[kn].length,q=OYN.h[kn][d];const ileri=()=>{let s=-1;for(let j=1;j<=n&&s<0;j++)if(!o.r.includes((d+j)%n))s=(d+j)%n;geriKadar('hapkonu');s>=0?git('hapoku',kn,s):o.y.length?git('haptek',kn):ac()};
  oyunKur({b:M.k[kn],kn,q,et:`Durak ${d+1} / ${n}`,gec:['Oyunu geç',ileri],bitti:ok=>{o.o[d]=ok?1:0;o.y=o.y.filter(x=>x!==d);if(!ok)o.y.push(d);gorev('o');kaydet();const t=o.r.length>=n;
    return {h:t?`<p><b>Bu konunun bütün hap bilgilerini okudun.</b>${o.y.length?` Bilemediğin ${o.y.length} soru var.`:''}</p>`:`<div style="color:var(--ty)">${cubuk(o.r.length,n)}</div><p>${o.r.length} / ${n} durak okundu.</p>`,d:[[t?(o.y.length?'Bilemediklerine geç':'Yola dön'):'Sıradaki durak',ileri],...(t&&!o.y.length?[]:[['Yola dön',()=>{geriKadar('hapkonu');ac()},1]])]}}})},
haptek(kn){const o=okH(kn),d=o.y[0];if(d==null){geriKadar('hapkonu');return ac()}const q=OYN.h[kn][d];
  oyunKur({b:'Bilemediklerin',kn,q,et:`${M.k[kn]} · kalan ${o.y.length}`,gec:['Sonra bakarım',()=>{geriKadar('hapkonu');ac()}],bitti:ok=>{o.y.shift();if(!ok)o.y.push(d);else o.o[d]=1;if(o.y.length>1)o.y=ayir(o.y.map(x=>[OYN.h[kn][x].t,x]),q.t).map(x=>x[1]);gorev('o');kaydet();const k=o.y.length;
    return {h:`<p>${k?`${k} soru kaldı.`:'<b>Hepsini bildin.</b>'}</p>`,d:[[k?'Sıradaki soru':'Yola dön',()=>{if(k)return ac();geriKadar('hapkonu');ac()}],...(k?[['Yola dön',()=>{geriKadar('hapkonu');ac()},1]]:[])]}}})},
karisik(){EK.karisik();const s=el('<div class="bns"></div>');$('.dcb').after(s);OY.serit()},
serit(){const r=OD().r,s=$('.bns');if(s)s.innerHTML=`<span class="bnk">${[...Array(6)].map((_,i)=>`<i style="${i<r.f?'background:'+KRENK[i]:''}"></i>`).join('')}</span><span>${r.f} / 6 kat · ${10-r.s} kart sonra oyun</span>`},
kartGecti(L){DST=L;const r=OD().r;if(D.kar.n>r.n){r.n=D.kar.n;r.s++}if(r.s>=10){const x=desteSoru();if(x){r.s=0;kaydet();git('kartoyun',x);return}r.s=0}kaydet();OY.serit()},
kartoyun(x){const r=OD().r,q=refSoru(x),kn=x[1],don=()=>{geriKadar('karisik');ac()};
  oyunKur({b:'Karışık Bilgiler',kn,q,et:M.k[kn],gec:['Oyunu geç',()=>{r.d=q.t;r.c++;kaydet();don()}],bitti:ok=>{r.d=q.t;r.c++;r.y=r.y.filter(y=>!ayniRef(y,x));if(!ok){r.y.push(x);if(r.y.length>30)r.y.shift()}r.f++;gorev('k');const f=r.f,sn=f>5;if(sn){r.f=0;r.t++}kaydet();const S=solanlar(),sl=S.length&&r.c%3===0?S[0]:null;
    return {h:`<div class="op dz">${adliye(f)}</div><p>${sn?`<b>Binan bitti.</b> Toplam ${r.t} bina kurdun. Sıradaki oyunda yenisi başlar.`:`<b>${f}. kat çıktı.</b> ${6-f} kat kaldı.`}</p>${sl!=null?`<p>Bahçende solan bir ağaç var: <b>${esc(M.k[sl])}</b>.</p>`:''}`,d:[['Kartlara dön',don],...(sl!=null?[['Ağacı sula',()=>{geriKadar('karisik');git('sula',sl)},1]]:[])]}}})}
};
