'use strict';
/* Şifreli sürüm: d/*.json yerine şifreli d/*.bin okunur. Anahtar şifreden üretilir, telefonda saklanır. */
(()=>{const K={"t": "wUzqf6jtcNLH0d9DR/Bz7A==", "n": 600000, "d": "pqF1rwkcGpEgC/+zcGcQ/7XkjXe7jDX11Hj/A9zhLA=="},asil=window.fetch.bind(window),b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const AL={'ç':'c','ğ':'g','ı':'i','ö':'o','ş':'s','ü':'u','â':'a','î':'i','û':'u'},sade=s=>s.toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g,c=>AL[c]).replace(/[^a-z0-9]/g,'');
const ham=h=>crypto.subtle.importKey('raw',h,'AES-GCM',false,['decrypt']),coz=(k,b)=>crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12)},k,b.subarray(12));
const dene=async h=>{const k=await ham(h);await coz(k,b64(K.d));return k};
const uret=async s=>{const t=await crypto.subtle.importKey('raw',new TextEncoder().encode(sade(s)),'PBKDF2',false,['deriveBits']);return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:b64(K.t),iterations:K.n},t,256))};
let ac;const anahtar=new Promise(r=>ac=r);
window.fetch=async(u,o)=>{const m=typeof u==='string'&&u.match(/^d\/(\w+)\.json$/);if(!m)return asil(u,o);const k=await anahtar,r=await asil('d/'+m[1]+'.bin');if(!r.ok)throw Error(m[1]);return new Response(fflate.gunzipSync(new Uint8Array(await coz(k,new Uint8Array(await r.arrayBuffer())))),{headers:{'content-type':'application/json'}})};
function sor(){const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1,kur=navigator.standalone===true||matchMedia('(display-mode:standalone)').matches;
  const d=document.createElement('form');d.className='kilit';d.innerHTML=`<div><img src="ikon-192.png" alt="" width="84" height="84"><h1>YİM Sınav Defteri</h1>${ios&&!kur?'<p class="ipu"><b>Önce ana ekrana ekle:</b> Safari’de <b>Paylaş</b>, sonra <b>Ana Ekrana Ekle</b>. Şifreyi oradaki simgeden açınca yaz.</p>':''}<label for="sif">Şifre</label><input id="sif" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go"><p class="yanl" role="alert"></p><button class="dg">Aç</button><p class="kck">Bir kez yazman yeterli, bu telefon hatırlar. Büyük küçük harf ve boşluk fark etmez.</p></div>`;
  const i=d.querySelector('input'),y=d.querySelector('.yanl'),b=d.querySelector('button');
  d.onsubmit=async e=>{e.preventDefault();if(b.disabled||!sade(i.value))return;b.disabled=true;b.textContent='Açılıyor…';y.textContent='';try{const h=await uret(i.value),k=await dene(h);try{localStorage.setItem('anahtar',btoa(String.fromCharCode(...h)))}catch(_){}d.remove();ac(k)}catch(_){y.textContent='Şifre yanlış. Yeniden dene.';b.disabled=false;b.textContent='Aç';i.focus()}};document.body.append(d)}
(async()=>{let a=null;try{a=localStorage.getItem('anahtar')}catch(_){}if(a)try{return ac(await dene(b64(a)))}catch(_){}sor()})();
})();
