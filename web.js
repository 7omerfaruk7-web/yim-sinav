'use strict';
/* Tarayıcı sürümü: kayıt, internetsiz çalışma, ana ekrana ekleme yazısı, Android geri tuşu */
(()=>{let yedek='';const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
const kurulu=()=>navigator.standalone===true||matchMedia('(display-mode:standalone)').matches;
window.Yerel={oku(){try{return localStorage.getItem('durum')||yedek}catch(_){return yedek}},kaydet(s){yedek=s;try{localStorage.setItem('durum',s)}catch(_){}},renk(r){const m=document.querySelector('meta[name=theme-color]');if(m&&r)m.content=r}};
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(_){}
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
let istek=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();istek=e;goster()});
const bir=k=>{try{return localStorage.getItem(k)}catch(_){return null}};
function goster(){const a=document.getElementById('app');if(kurulu()||bir('kurgizle')||!a.classList.contains('ana')||document.querySelector('.kur')||!(ios||istek))return;
  const d=document.createElement('div');d.className='kur';d.innerHTML=istek?'<span>Telefonuna uygulama olarak ekle.</span><button>Ekle</button><button aria-label="Kapat">✕</button>':'<span>Uygulama gibi açmak için Safari’de <b>Paylaş</b> düğmesine, sonra <b>Ana Ekrana Ekle</b>’ye dokun. İlerlemen ana ekrandaki uygulamada ayrı tutulur, önce ekle sonra başla.</span><button aria-label="Kapat">✕</button>';
  const b=d.querySelectorAll('button');if(b.length>1)b[0].onclick=()=>{istek.prompt();istek=null;d.remove()};b[b.length-1].onclick=()=>{try{localStorage.setItem('kurgizle','1')}catch(_){}d.remove()};a.prepend(d)}
addEventListener('DOMContentLoaded',()=>new MutationObserver(goster).observe(document.getElementById('app'),{childList:true}));
// Android geri tuşu: önceki ekrana döner, ana sayfada uygulamadan çıkar
if(!ios){history.pushState(1,'');addEventListener('popstate',()=>{if(window.geri&&window.geri())history.pushState(1,'');else history.back()})}
})();
