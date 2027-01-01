'use strict';
const $=(q,e=document)=>e.querySelector(q),app=$('#app'),perde=$('#perde');
const el=(h)=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstElementChild};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const N=n=>Number(n).toLocaleString('tr-TR');
const IK={geri:'<path d="M15 5l-7 7 7 7"/>',ileri:'<path d="M9 5l7 7-7 7"/>',ayar:'<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>'};
const ik=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IK[n]}</svg>`;
/* ---------- kayıt ---------- */
const Y=window.Yerel,oku=()=>{try{return JSON.parse((Y?Y.oku():localStorage.getItem('durum'))||'null')}catch(_){return null}};
let M,IDX,KART,KONU,OYN,D;
const varsay=()=>({v:1,tur:1,say:0,top:0,bit:null,bitti:false,biten:[],p:0,gec:[],kp:{},hp:{},kar:{tohum:1+Math.floor(Math.random()*1e6),i:0,n:0},gun:{},ayar:{coz:false,tema:'gunduz',p:1,oyun:true}});
let B;
const b64=a=>{let s='';for(const x of a)s+=String.fromCharCode(x);return btoa(s)};
function kaydet(){D.bit=b64(B);const s=JSON.stringify(D);Y?Y.kaydet(s):localStorage.setItem('durum',s)}
const okundu=q=>(B[q>>3]>>(q&7))&1;
const bugun=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function say(q){if(D.bitti||okundu(q))return false;B[q>>3]|=1<<(q&7);D.say++;D.top++;const g=bugun();D.gun[g]=(D.gun[g]||0)+1;
  if(D.say>=M.n){D.bitti=true;D.biten.push(g)}return true}
function yeniTur(){D.tur++;D.say=0;D.bitti=false;D.p=0;D.pk=0;D.gec=[];D.kp={};B=new Uint8Array(Math.ceil(M.n/8));kaydet()}
// her turda soruların sırası değişir (birinci tur: hazır sıra)
const CARP=[1,7919,12347,18521,24007,4639,28813,15913];
const karma=p=>D.tur===1?p:(p*CARP[(D.tur-1)%CARP.length]+(D.tur*7717)%M.n)%M.n;
// konu konu: gruplar ve konular listedeki sırayla, her konu bitince sonraki başlar
let KS=null;const konuSira=()=>KS||(KS=M.g.flatMap(([,l])=>l.flatMap(i=>IDX[i])));
const konulu=()=>D.ayar.sira!=='karisik';
const sira=p=>konulu()?konuSira()[p]:karma(p);
const yer=()=>(konulu()?D.pk:D.p)||0,yerYaz=p=>{if(konulu())D.pk=p;else D.p=p};
const konusu=p=>{let a=0;for(const [,l] of M.g)for(const i of l){if(p<a+M.nq[i])return [i,p-a];a+=M.nq[i]}return null};
/* ---------- veri ---------- */
const PAR=new Map();
function parca(c){if(PAR.has(c))return PAR.get(c);const o={v:null};o.s=fetch('d/q'+c+'.json').then(r=>r.json()).then(v=>{o.v=v});PAR.set(c,o);if(PAR.size>14)PAR.delete(PAR.keys().next().value);return o}
const hue=k=>(k*137.5+168)%360;
const kr=k=>`--h:${hue(k).toFixed(0)}`;
const TUR={degisti:['Değişti',18],yeni:['Yeni hüküm',150],kars:['İki şık arası',8],sure:['Süre / sayı',28],yetki:['Yetkili makam',212],nuans:['Nüans',285],istisna:['İstisna',48],yasak:['Yasak',352],tanim:['Tanım',178],liste:['Liste',130],onemli:['Önemli',245]};
/* ---------- soru çizimi ---------- */
const VUR=/(yanlıştır|doğrudur|değildir|sayılmamıştır|sayılmıştır|hangileri|yer almaz|yoktur|yanlış(?= (?:vardır|yoktur))|yapılmıştır|getirilmelidir|vardır)(?=[^.\n]*\?\s*$)/;
function isaret(t,p){const i=p?t.indexOf(p):-1;return i<0?esc(t):esc(t.slice(0,i))+'<em>'+esc(p)+'</em>'+esc(t.slice(i+p.length))}
function soruCiz(e,q,no,secim){
  const o=parca(Math.floor(q/M.ch));e.dataset.q=q;
  if(!o.v){e.innerHTML='<p>Soru yükleniyor…</p>';o.s.then(()=>{if(e.dataset.q==q)soruCiz(e,q,no,secim)});return}
  const [k,m,s,S,c,x,n,ck]=o.v[q%M.ch],ac=!D.ayar.coz||secim.v!=null,yp={};
  for(const l of x.split('\n')){let r=l.match(/^([A-E])\) “(.+?)” değil, /);if(r)yp['ABCDE'.indexOf(r[1])]=r[2];r=l.match(/^Yanlış olan ibare “(.+?)”; doğrusu/);if(r)yp[c]=r[1]}
  let h=`<div class="etk"><span class="cip" style="${kr(k)}">${esc(M.k[k])}</span>${ck.length?`<span class="cip ck">Bu maddeden ${ck.join(', ')} sınavında soru geldi</span>`:''}</div>
  <p class="kok">${esc(s).replace(VUR,'<u>$1</u>')}</p><div class="${ac?'':'sec'}">`;
  S.forEach((t,i)=>{const d=ac&&i===c,y=ac&&secim.v===i&&i!==c;h+=`<${ac?'div':'button'} class="sik${d?' d':''}${y?' y':''}" data-i="${i}"><b>${'ABCDE'[i]}</b><span>${ac&&(d||yp[i])?isaret(t,yp[i]):esc(t)}${d?'<span class="cv">Doğru cevap</span>':''}</span></${ac?'div':'button'}>`});
  h+='</div>';
  if(ac){const sat=x.split('\n').map(l=>'<p>'+esc(l).replace(/“([^”]+)” değil, “([^”]+)” olmalıydı/,'<s>$1</s> değil, <ins>$2</ins> olmalıydı').replace(/^Yanlış olan ibare “(.+?)”; doğrusu “(.+?)”/,'Yanlış olan ibare: <s>$1</s><br>Doğrusu: <ins>$2</ins>').replace(/^([A-E])\) /,'<b>$1)</b> ').replace(/^(I{1,3}V?|IV): /,'<b>$1:</b> ')+'</p>').join('');
    h+=`<div class="acik"><h3>Neden ${'ABCDE'[c]} şıkkı?</h3>${sat}</div>`;if(n)h+=`<div class="nu"><b>Nüans:</b> ${esc(n)}</div>`}
  e.innerHTML=h;
  if(!ac)e.querySelectorAll('button.sik').forEach(b=>b.onclick=()=>{secim.v=+b.dataset.i;soruCiz(e,q,no,secim)});
}
/* ---------- ekranlar ---------- */
let yigin=[],simdi=null,kitap=null;
function git(ad,...a){yigin.push([ad,a]);ac()}
function geri(){if(!perde.hidden){perde.hidden=true;return true}if(yigin.length<2)return false;yigin.pop();ac();return true}
function ac(){const [ad,a]=yigin[yigin.length-1];kitap=null;app.innerHTML='';const o=oyunAcik();app.className=ad+(o?' oy':'');gor();(o&&OY[ad]||EK[ad])(...a)}
window.geri=geri;
function ust(b,sag=''){const u=el(`<header class="ust"><button class="ik" aria-label="Geri">${ik('geri')}</button><h1>${esc(b)}</h1>${sag}</header>`);$('button',u).onclick=geri;app.append(u);return u}
function uyari(b,p,dg){perde.innerHTML=`<div class="pen" role="dialog"><h2>${esc(b)}</h2>${p}</div>`;const d=$('.pen',perde);dg.forEach(([t,f,i])=>{const x=el(`<button class="dg ${i?'iki':''}">${esc(t)}</button>`);x.onclick=()=>{if(f&&f()===false)return;perde.hidden=true};d.append(x)});perde.hidden=false}
perde.onclick=e=>{if(e.target===perde)perde.hidden=true};
const cubuk=(a,b)=>`<div class="cubuk"><i style="width:${(100*a/b).toFixed(2)}%"></i></div>`;
const turYazi=()=>D.bitti?`${D.biten.length} kez tamamlandı`:D.tur>1?`${D.tur}. kez başlanıldı`:(D.say?'1. tur sürüyor':'Henüz başlanmadı');
const EK={
ana(){
  const k=el('<div class="kay"></div>');
  k.innerHTML=`<div class="bas"><div><h1>YİM Sınav Defteri</h1><p>Yazı İşleri Müdürlüğü görevde yükselme sınavı</p></div><button class="ik" id="ay" aria-label="Ayarlar">${ik('ayar')}</button></div>
  <button class="dosya" style="--h:168" data-g="havuz"><b>Soru Havuzu</b><span>${D.bitti?N(M.n)+' soru tamamlandı':N(D.say)+' / '+N(M.n)+' soru çözüldü'}</span>${cubuk(D.say,M.n)}</button>
  <button class="dosya" style="--h:262" data-g="anlatim"><b>Konu Anlatımı</b><span>${M.k.length} konu, kolay anlatım, altı çizili ve renkli önemli yerler</span></button>
  <button class="dosya" style="--h:38" data-g="hap"><b>Hap Bilgiler</b><span>Konu konu kilit noktalar, süreler, iki şık arasında bırakan ayrıntılar</span></button>
  <button class="dosya" style="--h:345" data-g="karisik"><b>Karışık Önemli Bilgiler</b><span>Kartı kaydır, yenisi gelsin</span></button>
  <button class="dosya" style="--h:212" data-g="ozet"><b>Çalışma Özeti</b><span>Toplamda ${N(D.top)} soru çözüldü${D.tur>1?' · '+D.tur+'. kez başlanıldı':''}</span></button>`;
  k.onclick=e=>{const b=e.target.closest('[data-g]');if(b)git(b.dataset.g)};$('#ay',k).onclick=()=>git('ayar');app.append(k)},
havuz(){
  ust('Soru Havuzu');const k=el('<div class="kay"></div>');const L=M.k.length;let ok=new Array(L).fill(0);IDX.slice(0,L).forEach((l,i)=>{for(const q of l)ok[i]+=okundu(q)});let ckO=0;for(const q of IDX[L])ckO+=okundu(q);
  const ko=konulu();let sr=yer();if(!D.bitti)for(let i=0;i<M.n&&okundu(sira(sr));i++)sr=(sr+1)%M.n;
  let h=`<b id="srb">Soruların sırası</b><div class="sec3" role="group" aria-labelledby="srb" style="margin-bottom:0"><button data-s="konu" aria-pressed="${ko}">Konu konu</button><button data-s="karisik" aria-pressed="${!ko}">Karışık</button></div>
  <button class="dosya" style="--h:168" data-k="-1"><b>${D.say&&!D.bitti?'Kaldığın yerden devam et':'Bütün konular'}</b><span>${D.bitti?N(M.n)+' soru tamamlandı':(ko?'Sıradaki konu: '+esc(M.k[konusu(sr)[0]]):'Bütün konular karışık')+' · '+N(D.say)+' / '+N(M.n)}</span>${cubuk(D.say,M.n)}</button>
  <button class="dosya" style="--h:48" data-k="${L}"><b>Çıkmış maddelerden sorular</b><span>2017, 2023 ve 2025 sınavlarında soru gelen maddeler · ${N(ckO)} / ${N(IDX[L].length)}</span></button>`;
  for(const [g,l] of M.g)h+=`<h2 class="gr">${esc(g)}</h2><div class="konular">${l.map(i=>`<button class="konu" style="${kr(i)}" data-k="${i}"><b>${esc(M.k[i])}</b><span>${N(ok[i])} / ${N(M.nq[i])}${cubuk(ok[i],M.nq[i])}</span></button>`).join('')}</div>`;
  k.innerHTML=h;k.onclick=e=>{const s=e.target.closest('[data-s]');if(s){if(D.ayar.sira!==s.dataset.s){D.ayar.sira=s.dataset.s;D.gec=[];kaydet();ac()}return}const b=e.target.closest('[data-k]');if(b)git('soru',+b.dataset.k)};app.append(k)},
soru(kn){
  const L=M.k.length,tum=kn<0,liste=tum?null:IDX[kn];
  const bas=ust(tum?(konulu()?'Konu konu':'Karışık sorular'):kn===L?'Çıkmış maddelerden':M.k[kn]);
  const sh=el('<div class="sahne"></div>'),al=el(`<div class="alt"><button class="ik" aria-label="Önceki soru">${ik('geri')}</button><button class="sayi" aria-label="Soru numarasına git"></button><button class="ik" aria-label="Sonraki soru">${ik('ileri')}</button></div>`);app.append(sh,al);
  const sec={};const sc=q=>sec[q]||(sec[q]={v:null});const top=tum?M.n:liste.length;const qn=p=>tum?sira(p):liste[p];
  // konum: 0..top-1 soru, top = bitiş sayfası
  const sonraki=p=>{if(p>=top)return null;if(!tum)return p+1;if(D.bitti)return top;for(let i=1;i<=top;i++){const r=(p+i)%top;if(r===p)break;if(!okundu(sira(r)))return r}return top};
  const alt=p=>{const kk=tum&&konulu()&&p<top?konusu(p):null;if(kk)$('h1',bas).textContent=M.k[kk[0]];$('.sayi',al).textContent=p>=top?'Bitti':kk?`Soru ${N(kk[1]+1)} / ${N(M.nq[kk[0]])}`:`Soru ${N(p+1)} / ${N(top)}`};
  const bitisCiz=e=>{e.dataset.q='';const son=D.bitti||(tum&&D.say>=M.n-1);
    e.innerHTML=`<div class="kapak"><h2>${son&&(tum||D.bitti)?N(M.n)+' soru tamamlandı':'Bu bölüm bitti'}</h2><p>${son&&(tum||D.bitti)?`${D.tur}. tur bitti. Yeni turda sorular farklı sırayla gelir; toplam sayacın silinmez.`:'Başka bir konuya geçebilir ya da bu bölümü baştan okuyabilirsin. Aynı turda yeniden okunan soru sayacı artırmaz.'}</p></div>`;
    const k=$('.kapak',e);if(son&&(tum||D.bitti)){const b=el(`<button class="dg">${D.tur+1}. kez başla</button>`);b.onclick=()=>{if(!D.bitti)return;yeniTur();ac()};k.append(b)}else{const b=el('<button class="dg">Bölümü baştan oku</button>');b.onclick=()=>{D.kp[kn]=0;kaydet();ac()};k.append(b)}};
  const on=p=>{if(p!=null&&p<top)parca(Math.floor(qn(p)/M.ch))};
  const yaz=p=>{if(tum){if(p<top)yerYaz(p)}else D.kp[kn]=p};
  kitap=new Kitap(sh,{ciz:(e,p)=>p>=top?bitisCiz(e):soruCiz(e,qn(p),p,sc(qn(p))),ileri:sonraki,
    geri:p=>tum&&D.gec.length?D.gec[D.gec.length-1]:p>0?p-1:null,yok:y=>{if(y<0){$('.sayi',al).textContent='Bu ilk sayfa';setTimeout(()=>alt(kitap.k),1500)}},
    oldu:(yon,p,o)=>{let tamam=false;if(yon>0){if(o<top){const once=D.bitti;say(qn(o));tamam=!once&&D.bitti;if(tum){D.gec.push(o);if(D.gec.length>60)D.gec.shift()}}}else if(tum)D.gec.pop();
      yaz(p);kaydet();alt(p);on(sonraki(p));
      if(tamam)uyari(`${N(M.n)} soru tamamlandı`,`<p>${D.tur}. turu bitirdin. Toplamda ${N(D.top)} soru çözüldü.</p>`,[[`${D.tur+1}. kez başla`,()=>{yeniTur();ac()}],['Sonra başlarım',null,1]])}});
  let p=tum?yer():(D.kp[kn]||0);if(tum){if(D.bitti)p=top;else if(okundu(sira(p))&&!D.gec.includes(p))p=sonraki(p)}
  kitap.goster(p);alt(p);yaz(p);on(p);on(sonraki(p));
  const [g1,,i1]=al.children;g1.onclick=()=>kitap.cevir(-1);i1.onclick=()=>kitap.cevir(1);
  $('.sayi',al).onclick=()=>{const kk=tum&&konulu()&&kitap.k<top?konusu(kitap.k):null,enc=kk?M.nq[kk[0]]:top,ta=kk?kitap.k-kk[1]:0;uyari('Soru numarasına git',`<input type="number" inputmode="numeric" min="1" max="${enc}" placeholder="1 – ${N(enc)}" aria-label="Soru numarası">`,[['Git',()=>{const v=parseInt($('input',perde).value,10);if(!(v>=1&&v<=enc))return false;if(tum)D.gec=[];yaz(ta+v-1);kaydet();kitap.goster(ta+v-1);alt(ta+v-1);on(sonraki(ta+v-1))}],['Vazgeç',null,1]])}},
hap(){
  ust('Hap Bilgiler');const k=el('<div class="kay" style="padding-top:0"></div>');
  k.innerHTML=M.g.map(([g,l])=>`<h2 class="gr">${esc(g)}</h2><div class="konular">${l.map(i=>`<button class="konu" style="${kr(i)}" data-k="${i}"><b>${esc(M.k[i])}</b><span>${N(M.nc[i])} bilgi</span></button>`).join('')}</div>`).join('');
  k.onclick=e=>{const b=e.target.closest('[data-k]');if(b)git('hapkonu',+b.dataset.k)};app.append(k)},
hapkonu(kn){
  const K=KART[kn],ss=c=>c[0]==='degisti'?-2:c[0]==='yeni'?-1:c[0]==='kars'?0:c[4].length?1:2,L=K.map((c,i)=>[c,i]).sort((a,b)=>ss(a[0])-ss(b[0])||a[1]-b[1]).map(x=>x[0]),S=[];let sy=[],a=0;
  for(const c of L){const b=c[2].length+c[3].length+130;if(sy.length&&(a+b>980||sy.length>3)){S.push(sy);sy=[];a=0}sy.push(c);a+=b}if(sy.length)S.push(sy);
  ust(M.k[kn]);const sh=el('<div class="sahne"></div>'),al=el(`<div class="alt"><button class="ik" aria-label="Önceki sayfa">${ik('geri')}</button><span class="sayi" style="display:grid;place-items:center"></span><button class="ik" aria-label="Sonraki sayfa">${ik('ileri')}</button></div>`);app.append(sh,al);
  const alt=p=>$('.sayi',al).textContent=p?`Sayfa ${p} / ${S.length}`:'Kapak';
  const kap=e=>{const n={};K.forEach(c=>n[c[0]]=(n[c[0]]||0)+1);const ck=[...new Set(K.filter(c=>c[4].length).map(c=>c[1]))];
    e.innerHTML=`<div class="kapak"><h2 style="color:hsl(${hue(kn).toFixed(0)} var(--SY) var(--LY))">${esc(M.k[kn])}</h2><p>${esc(M.full[kn]!==M.k[kn]?M.full[kn]:'')}</p><ul>${Object.keys(TUR).filter(t=>n[t]).map(t=>`<li style="--h:${TUR[t][1]}"><i></i>${TUR[t][0]}: ${n[t]} kutu</li>`).join('')}</ul>${ck.length?`<p style="margin-top:16px"><b>Sınavda soru gelen maddeler önce gösterilir:</b> ${esc(ck.slice(0,8).map(x=>x.split(' – ')[0]).join(', '))}${ck.length>8?' ve '+(ck.length-8)+' madde daha':''}</p>`:''}</div>`};
  kitap=new Kitap(sh,{ciz:(e,p)=>p?e.innerHTML=S[p-1].map(kutu).join(''):kap(e),ileri:p=>p<S.length?p+1:null,geri:p=>p>0?p-1:null,oldu:(y,p)=>{D.hp[kn]=p;kaydet();alt(p)}});
  const p=Math.min(D.hp[kn]||0,S.length);kitap.goster(p);alt(p);al.children[0].onclick=()=>kitap.cevir(-1);al.children[2].onclick=()=>kitap.cevir(1)},
karisik(){
  const sy=el('<span class="dsay"></span>');ust('Karışık Bilgiler','').append(sy);
  // D1: ilk kartlar, Y3/Y4: güncellemelerle gelenler (sıradaki karttan hemen sonra araya girer)
  const D1=[],Y3=[],Y4=[],{ek,e4}=D.kar;KART.forEach((l,k)=>{const n4=e4!=null?l.length-M.ekk[k]:l.length,n3=ek!=null?n4-M.ekk3[k]:n4;l.forEach((c,x)=>(x>=n4?Y4:x>=n3?Y3:D1).push([k,c]))});
  let r=D.kar.tohum;const rs=()=>{r=(r*1103515245+12345)%2147483648;return r/2147483648},kr2=L=>{for(let i=L.length-1;i>0;i--){const j=Math.floor(rs()*(i+1));[L[i],L[j]]=[L[j],L[i]]}};
  kr2(D1);kr2(Y3);if(ek!=null)D1.splice(ek,0,...Y3);kr2(Y4);if(e4!=null)D1.splice(e4,0,...Y4);
  const T=el('<div class="deste"></div>'),cb=el(cubuk(0,1)),al=el(`<div class="alt"><button class="dgec">${ik('geri')}Geri getir</button><button class="dgec">Sonraki${ik('ileri')}</button></div>`);cb.classList.add('dcb');app.append(cb,T,al);
  const n=D1.length,yap=i=>{const [k,c]=D1[i%n];return el(`<div class="kart" style="${kr(k)}"><div class="ic"><small>${esc(M.k[k])}</small>${kutu(c)}</div></div>`)};
  const mr=matchMedia('(prefers-reduced-motion:reduce)').matches,ms=t=>mr?1:t;
  let i=D.kar.i%n,usty,altt,mesgul=false;
  const yz=()=>{sy.textContent=`${N(i+1)} / ${N(n)}`;$('i',cb).style.width=(100*(i+1)/n).toFixed(2)+'%';al.firstChild.disabled=i<1};
  const diz=(a,b)=>{usty=a;altt=b;usty.className='kart';altt.className='kart arka';usty.style.transform='';altt.style.transform='';usty.style.zIndex=3;altt.style.zIndex=1};
  altt=yap(i+1);usty=yap(i);T.append(altt,usty);diz(usty,altt);yz();
  // kart sağa kayıp gider; t: 0 yerinde, 1 dışarıda
  const yr=t=>`translateX(${t*T.clientWidth*1.12}px) rotate(${t*7}deg)`;
  function gec(t){if(mesgul)return;mesgul=true;const y=usty;y.style.zIndex=6;
    const an=y.animate([{transform:yr(t)},{transform:yr(1)}],{duration:ms(120+200*(1-t)),easing:'ease-out',fill:'forwards'});
    i=(i+1)%n;D.kar.n++;D.kar.i=i;if(i===0){D.kar.tohum=1+Math.floor(Math.random()*1e6);delete D.kar.ek;delete D.kar.e4}kaydet();yz();
    const yn=yap(i+1);T.prepend(yn);diz(altt,yn);an.onfinish=()=>{y.remove();mesgul=false;if(oyunAcik()&&T.isConnected)OY.kartGecti(D1)}}
  const cek=()=>{if(i<1)return null;const y=yap(i-1);y.style.zIndex=7;y.style.transform=yr(1);T.append(y);return y};
  function geriAl(y,t,tamam){mesgul=true;const s=tamam?0:1,an=y.animate([{transform:yr(t)},{transform:yr(s)}],{duration:ms(120+200*Math.abs(s-t)),easing:'ease-out'});y.style.transform=yr(s);
    if(tamam){i--;D.kar.i=i;D.kar.n=Math.max(0,D.kar.n-1);kaydet();yz()}
    an.onfinish=()=>{if(tamam){altt.remove();diz(y,usty)}else y.remove();mesgul=false}}
  al.firstChild.onclick=()=>{if(mesgul)return;const y=cek();if(y)geriAl(y,1,true)};al.lastChild.onclick=()=>gec(0);
  let b=null;T.onpointerdown=e=>{if(mesgul||b)return;const ic=$('.ic',usty);b={x:e.clientX,y:e.clientY,id:e.pointerId,ic,st:ic.scrollTop,m:0,t:0};try{T.setPointerCapture(e.pointerId)}catch(_){}};
  T.onpointermove=e=>{if(!b||e.pointerId!==b.id||mesgul)return;const dx=e.clientX-b.x,dy=e.clientY-b.y;
    if(!b.m){if(Math.hypot(dx,dy)<8)return;b.m=Math.abs(dy)>Math.abs(dx)?2:dx<0?3:1;if(b.m===3)b.y2=cek()}
    if(b.m===2){b.ic.scrollTop=b.st-dy;return}
    if(b.m===3){if(b.y2){b.t=1-Math.max(0,Math.min(1,-dx/(T.clientWidth*.75)));b.y2.style.transform=yr(b.t)}return}
    b.t=Math.max(0,Math.min(1,dx/T.clientWidth));usty.style.transform=yr(b.t)};
  T.onpointerup=T.onpointercancel=e=>{if(!b||e.pointerId!==b.id)return;const q=b,up=e.type==='pointerup';b=null;
    if(!q.m){if(up)gec(0)}else if(q.m===3){if(q.y2)geriAl(q.y2,q.t,up&&q.t<.84)}
    else if(q.m===1){if(up&&q.t>.14)gec(q.t);else{usty.animate([{transform:yr(q.t)},{transform:'none'}],{duration:ms(180),easing:'ease-out'});usty.style.transform=''}}}},
anlatim(){
  ust('Konu Anlatımı');const k=el('<div class="kay an" style="padding-top:0"></div>');
  k.innerHTML=M.g.map(([g,l])=>`<h2 class="gr">${esc(g)}</h2>${l.map(i=>{const z=kaYer(i);return `<button class="bo yan" style="${kr(i)}" data-k="${i}"><b>${esc(M.k[i])}</b><span>${z.b?'Bitti':z.i!=null?'Devam et':KONU[i].length+' bölüm'}</span></button>`}).join('')}`).join('');
  k.onclick=e=>{const b=e.target.closest('[data-k]');if(b)git('bolumler',+b.dataset.k)};app.append(k);const y=D.kay||0;k.scrollTop=y;k.onscroll=()=>{D.kay=k.scrollTop}},
bolumler(kn){
  ust(M.k[kn]);const k=el(`<div class="kay an" style="${kr(kn)};padding-top:4px"></div>`),L=KONU[kn],z=kaYer(kn),ok=new Set(z.o||[]);
  k.innerHTML=(z.i!=null&&!z.b?`<button class="dg dev" data-i="${z.i}">Devam et: ${z.i+1}. bölüm</button>`:'')+L.map((b,i)=>`<button class="bo" data-i="${i}"><b>${esc(b.b)}</b><span>${BTUR[b.t]}${ok.has(i)?' · okundu':''}</span></button>`).join('');
  k.onclick=e=>{const b=e.target.closest('[data-i]');if(b)git('anlat',kn,+b.dataset.i)};app.append(k)},
anlat(kn,i){
  const L=KONU[kn],z=D.ka[kn]=kaYer(kn),oy=oyunAcik(),bek=p=>oy&&!(p in okK(kn).o);ust(M.k[kn]);
  const sh=el('<div class="sahne"></div>'),al=el(`<div class="alt"><button class="dgec">${ik('geri')}Önceki</button><span class="sayi" style="display:grid;place-items:center"></span><button class="dgec"><span></span>${ik('ileri')}</button></div>`);app.append(sh,al);
  const alt=p=>{$('.sayi',al).textContent=`${oy?'Durak':'Bölüm'} ${p+1} / ${L.length}`;$('span',al.lastChild).textContent=bek(p)?'Oyuna geç':p<L.length-1?'Sonraki':oy?'Yola dön':'Bitir';al.firstChild.disabled=p<1};
  const oku=p=>{if(oy&&!(z.o||[]).includes(p))gorev('d');z.o=[...new Set([...(z.o||[]),p])]},yaz=p=>{yigin[yigin.length-1][1]=[kn,p];z.i=p;kaydet();alt(p)};
  const ciz=(e,p)=>{const b=L[p];e.classList.add('an');e.style.cssText=kr(kn);e.innerHTML=`<h2 class="bs">${esc(b.b)}</h2>${b.m&&b.t!=='I'?`<p class="md0">${esc(b.m)}</p>`:''}${bolumCiz(b)}`};
  const bitti=()=>{oku(L.length-1);z.b=1;z.i=0;kaydet();const S=M.g.flatMap(x=>x[1]),sn=S[S.indexOf(kn)+1];
    uyari('Konu bitti',`<p>${esc(M.k[kn])} konusunun ${L.length} bölümünü bitirdin.</p>`,[...(sn==null?[]:[['Sıradaki konu: '+M.k[sn],()=>{yigin.length-=2;git('bolumler',sn)}]]),['Konu listesine dön',()=>{yigin.length-=2;ac()},sn==null?0:1]])};
  const kt=kitap=new Kitap(sh,{ciz,ileri:p=>!bek(p)&&p<L.length-1?p+1:null,geri:p=>p>0?p-1:null,oldu:(y,p,o)=>{if(!oy||y>0)oku(o);yaz(p)},
    yok:y=>{if(y>0&&oy){oku(kt.k);kaydet();if(bek(kt.k))return git('durak',kn,kt.k);geriKadar('bolumler');kaYer(kn).b||ilkOkunmayan(kn,kt.k)>=0?ac():git('adliye',kn)}else if(y>0)bitti();else{$('.sayi',al).textContent='Bu ilk sayfa';setTimeout(()=>alt(kt.k),1500)}}});
  kt.goster(i);yaz(i);
  sh.onclick=e=>{let t=e.target.closest('[data-y]');if(t){D.ayar.yalniz=t.dataset.y==='1';kaydet();kt.goster(kt.k);return}
    t=e.target.closest('.ky.soru>button');if(t){const c=t.parentNode.classList.toggle('acik2');t.setAttribute('aria-expanded',c)}};
  al.firstChild.onclick=()=>kt.cevir(-1);al.lastChild.onclick=()=>kt.cevir(1)},
ozet(){
  ust('Çalışma Özeti');const k=el('<div class="kay"></div>'),bg=D.gun[bugun()]||0,gs=Object.keys(D.gun).length;
  const O=IDX.slice(0,M.k.length).map((l,i)=>[i,l.reduce((a,q)=>a+okundu(q),0),l.length]);
  k.innerHTML=`<div class="buyuk"><div class="n">${D.bitti?N(M.n)+' soru tamamlandı':N(D.say)+' soru çözüldü'}</div><p>${D.bitti?`${D.tur}. tur tamamlandı`:`Bu turda kalan: ${N(M.n-D.say)} soru`}</p><div style="color:var(--ana)">${cubuk(D.say,M.n)}</div><div class="muhur">${turYazi()}</div></div>
  <div class="buyuk"><div class="n">${N(D.top)}</div><p>Toplamda ${N(D.top)} soru çözüldü (bütün turlar birlikte)</p></div>
  <div class="buyuk"><div class="sat"><span>Bugün</span><b>${N(bg)} soru</b></div><div class="sat"><span>Çalışılan gün</span><b>${N(gs)}</b></div><div class="sat"><span>Tamamlanan tur</span><b>${D.biten.length}</b></div>${D.biten.map((g,i)=>`<div class="sat"><span>${i+1}. bitiriş</span><b>${g.split('-').reverse().join('.')}</b></div>`).join('')}<div class="sat"><span>Geçilen bilgi kartı</span><b>${N(D.kar.n)}</b></div></div>
  <div class="buyuk"><b>Bu turda konu konu</b>${O.map(([i,a,b])=>`<div class="sat"><span>${esc(M.k[i])}</span><b>${N(a)} / ${N(b)}</b></div>`).join('')}</div>
  <p style="color:var(--soluk);font-size:14px;margin:0 2px">Bir soru, sayfası ileri çevrildiğinde sayılır. Aynı turda geri dönülen soru ikinci kez sayılmaz.</p>`;
  const b=el(`<button class="dg ${D.bitti?'':'iki'}">${D.tur+1}. kez baştan başla</button>`);b.onclick=()=>D.bitti?(yeniTur(),ac()):uyari('Baştan başlansın mı?',`<p>Bu turdaki ${N(D.say)} soruluk ilerleme sıfırlanır. Toplam ${N(D.top)} sayısı korunur.</p>`,[['Baştan başla',()=>{yeniTur();ac()}],['Vazgeç',null,1]]);
  if(D.say)k.append(b);app.append(k)},
ayar(){
  ust('Ayarlar');const k=el('<div class="kay"></div>');const G=(b,a,l)=>`<b>${b}</b><div class="sec3">${l.map(([v,t])=>`<button data-a="${a}" data-v="${v}" aria-pressed="${String(D.ayar[a])===String(v)}">${t}</button>`).join('')}</div>`;
  k.innerHTML=G('Cevaplar','coz',[[false,'İşaretli gelsin'],[true,'Önce ben çözeyim']])+G('Sayfa rengi','tema',[['gunduz','Gündüz'],['sepya','Sepya'],['gece','Gece']])+G('Yazı boyu','p',[[.9,'Küçük'],[1,'Orta'],[1.18,'Büyük'],[1.36,'Çok büyük']])+G('Oyunlar','oyun',[[true,'Açık'],[false,'Kapalı']])+'<p class="oyn">Kapalı iken oyun, yol ve bahçe görünmez, uygulama eski hâliyle çalışır. Kazandıkların silinmez.</p>'+
  `<div class="buyuk" style="font-size:15px"><b>Sorular hakkında</b><p>Mevzuat soruları, yüklediğin kanun, yönetmelik ve kararname metinlerinden 2017, 2023 ve 2025 görevde yükselme sınavlarının soru kalıplarıyla üretildi. Sınav kitapçıklarındaki sorular kopyalanmadı; soru gelen maddeler işaretlendi. Yazışma Kılavuzu soruları Kılavuz metnine göre, kanun metni olmayan konuların soruları elle yazıldı.</p><p>Ceza mahkemeleri ve başsavcılıklar, hukuk mahkemeleri, adalet komisyonları ve idari yargı yönetmelikleri 31 Aralık 2026 tarihli ve 33477 (6. mükerrer) sayılı Resmî Gazete metnidir. Diğer metinler yüklenen PDF’lerin tarihindeki hâlidir. Sınavdan önce süre ve sayı içeren maddeleri mevzuat.gov.tr üzerinden denetle.</p></div>`;
  k.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;D.ayar[b.dataset.a]=JSON.parse(/^[\d.]+$|^(true|false)$/.test(b.dataset.v)?b.dataset.v:`"${b.dataset.v}"`);kaydet();gor();ac()};app.append(k)}
};
/* ---------- konu anlatımı ---------- */
const kaYer=k=>(D.ka||(D.ka={}))[k]||{};
const BTUR={I:'Kanun ve sade anlamı',G:'Konu haritası',B:'Adım adım',F:'Karışanlar yan yana',H:'Örnek olay',C:'Soru ve cevap',A:'Düz anlatım'};
const im=s=>esc(s).replace(/\*([^*]+)\*/g,(_,x)=>`<span class="m${x.length>16?' uz':''}">${x}</span>`).replace(/_([^_]+)_/g,'<u>$1</u>');
function bolumCiz(b){
  const not=b.u?`<div class="dn"><b class="r">Karıştırma:</b> ${im(b.u)}</div>`:'',L=b.l;
  if(b.t==='G')return `<div class="dal">${L.map(([a,m,n],i)=>`<div class="dl" style="--q:${[150,38,210,345,285,185,20,95][i%8]}"><b>${im(a)}</b>${im(m)}${n?`<small>${im(n)}</small>`:''}</div>`).join('')}</div>${not}`;
  if(b.t==='B')return `<div class="adl">${L.map(([a,m,n],i)=>`<div class="ad"><i>${i+1}</i><div><h3>${im(a)}</h3><p>${im(m)}</p>${n?`<small>${im(n)}</small>`:''}</div></div>`).join('')}</div>${not}`;
  if(b.t==='F'){ // aynı değer aynı renk; hiç tekrar yoksa sayı sarı, söz mavi
    const ds=[...new Set(L.map(x=>x[1]))],tek=ds.length===L.length,eh=ds.includes('Evet')||ds.includes('Hayır'),uz=L.some(x=>x[1].length>24||(x[1].length>12&&D.ayar.p>1.2));
    return `<div class="tb${uz?' uzun':''}">${L.map(([a,d,n])=>`<div><span>${im(a)}${n?`<small>${im(n)}</small>`:''}</span><span class="m uz m${/^Evet\b/.test(d)?4:/^Hayır$/.test(d)?3:tek?(/\d/.test(d)?1:2):eh?[1,2,5,6][ds.indexOf(d)%4]:ds.indexOf(d)%6+1}">${esc(d).replace(/[*_]/g,'')}</span></div>`).join('')}</div>${not}`}
  if(b.t==='H')return `<div class="bl">${L.map(([s,c])=>{const j=s.indexOf(': '),[a,m]=j>0&&j<30?[s.slice(0,j),s.slice(j+2)]:['Soru',s];return `<div class="by s"><b>${esc(a)}</b>${im(m)}</div><div class="by k"><b>Kural</b>${im(c)}</div>`}).join('')}</div>${not}`;
  if(b.t==='C')return L.map(([s,c],i)=>`<div class="ky soru${i?'':' acik2'}"><button aria-expanded="${!i}"><h3>${im(s)}</h3><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg></button><p>${im(c)}</p></div>`).join('')+not;
  if(b.t==='I'){const y=!!D.ayar.yalniz;return `<div class="sm"><button data-y="0" aria-pressed="${!y}">Kanun + anlamı</button><button data-y="1" aria-pressed="${y}">Yalnız anlamı</button></div>${y?'':`<div class="md"><small>${esc(b.m||'')}</small>${im(b.a)}</div>`}<div class="ky"><h3>Ne demek?</h3><p>${im(b.n)}</p></div>${b.x.length?`<div class="dn"><h3>Sınavda nasıl değiştirirler?</h3>${b.x.map(([a,c])=>`<p><span class="r">“${esc(a)}”</span> yazarlar. Doğrusu “<u>${esc(c)}</u>”.</p>`).join('')}</div>`:''}${not}`}
  return `<div class="a">${L.map(x=>x[0]==='k'?`<div class="not"><b>${esc(x[1])}</b>${im(x[2])}</div>`:`<p class="${x[0]==='o'?'or':''}">${im(x[1])}</p>`).join('')}</div>${not}`}
function kutu(c){const [t,b,m,u,y]=c;return `<section class="kutu" style="--h:${TUR[t][1]}"><div class="tur"><span>${TUR[t][0]}</span>${y.length?`<i>${y.join(', ')} sınavı</i>`:''}</div><h3>${esc(b)}</h3><p>${esc(m).replace(/«([^»]+)»/g,'<mark>$1</mark>')}</p>${u?`<p class="ip">${esc(u)}</p>`:''}</section>`}
// veri güncellemesi: yalnız yerine yenisi konan sorular okunmamış sayılır; toplam sayaç ve kalınan yer korunur
function goc(){const v=D.ver||1;if(v>=M.ver)return;
  const sil=L=>{if(!D.bitti)for(const q of L)if(okundu(q)){B[q>>3]&=~(1<<(q&7));D.say--}},tp=a=>a.reduce((x,y)=>x+y,0);
  // konu konu sıradaki yer: konuların soru sayısı değiştiği için aynı konunun aynı sorusuna taşınır
  let a=0,y=0;const pk=D.pk||0;for(const [,l] of M.g)for(const i of l){if(pk>=a&&pk<a+M.esknq[i])D.pk=y+Math.min(pk-a,M.nq[i]-1);a+=M.esknq[i];y+=M.nq[i]}
  D.gec=[];
  if(v>=2){if(v===2)sil(M.degisen3);sil(M.degisenq);
    const n3=tp(M.nc)-tp(M.ekk),n=v===2?n3-tp(M.ekk3):n3,i=D.kar.i%n;D.kar.i=i;if(v===2)D.kar.ek=i+1;D.kar.e4=i+1}
  else{for(const k of M.degisen)sil(IDX[k]);sil(M.degisenq);for(const k of [...M.degisen,...M.cikmis]){delete D.kp[k];delete D.hp[k]}
    D.kar.i=0;D.kar.tohum=1+Math.floor(Math.random()*1e6)}
  D.ver=M.ver;kaydet()}
function gor(){document.body.dataset.tema=D.ayar.tema;document.documentElement.style.setProperty('--p',D.ayar.p);if(Y&&Y.renk)Y.renk(getComputedStyle(app).getPropertyValue('--masa').trim(),D.ayar.tema==='gece')}
(async()=>{[M,IDX,KART,KONU,OYN]=await Promise.all(['meta','idx','cards','konu','oyun'].map(f=>fetch('d/'+f+'.json').then(r=>r.json())));
  D=Object.assign(varsay(),oku()||{});B=D.bit?Uint8Array.from(atob(D.bit),c=>c.charCodeAt(0)):new Uint8Array(Math.ceil(M.n/8));if(D.ayar.oyun==null)D.ayar.oyun=true;goc();gor();git('ana');window.hazir=true})();
