'use strict';
/* Kitap sayfası çevirme: kat çizgisi, köşe ile parmağın orta dikmesidir. */
class Kitap{
  constructor(sahne,cb){
    this.s=sahne;this.cb=cb;this.mesgul=false;this.surukle=null;
    this.a=this.yeni();this.b=this.yeni();this.cv=document.createElement('canvas');sahne.append(this.b,this.a,this.cv);
    this.b.style.visibility='hidden';
    sahne.addEventListener('pointerdown',e=>this.bas(e));
    sahne.addEventListener('pointermove',e=>this.oynat(e));
    sahne.addEventListener('pointerup',e=>this.birak(e));
    sahne.addEventListener('pointercancel',e=>this.birak(e,true));
  }
  yeni(){const d=document.createElement('div');d.className='sayfa';const i=document.createElement('div');i.className='ic';d.append(i);return d}
  goster(k){this.k=k;this.cb.ciz(this.a.firstChild,k);this.a.firstChild.scrollTop=0}
  olc(){const r=this.s.getBoundingClientRect();this.w=r.width;this.h=r.height;this.x0=r.left;this.y0=r.top;
    const d=Math.min(devicePixelRatio||1,2);this.cv.width=Math.round(this.w*d);this.cv.height=Math.round(this.h*d);this.g=this.cv.getContext('2d');this.g.setTransform(d,0,0,d,0,0);
    const c=getComputedStyle(document.body);this.kagit=c.getPropertyValue('--arka').trim();this.gece=document.body.dataset.tema==='gece'}
  hazir(yon){ // yon 1: ileri, -1: geri
    const k=yon>0?this.cb.ileri(this.k):this.cb.geri(this.k);if(k==null)return false;
    this.hedef=k;this.yon=yon;const b=this.b;this.cb.ciz(b.firstChild,k);b.style.visibility='visible';b.firstChild.scrollTop=0;
    if(yon>0){b.style.zIndex=1;this.a.style.zIndex=2;this.ust=this.a}else{b.style.zIndex=2;this.a.style.zIndex=1;this.ust=b}
    return true}
  bas(e){if(this.mesgul||this.surukle||!e.isPrimary)return;this.surukle={x:e.clientX,y:e.clientY,t:e.timeStamp,id:e.pointerId,d:0}}
  oynat(e){const s=this.surukle;if(!s||e.pointerId!==s.id||this.mesgul)return;const dx=e.clientX-s.x,dy=e.clientY-s.y;
    if(!s.d){if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(dy)*1.1)return;this.olc();
      s.d=dx<0?1:-1;s.kose=(s.y-this.y0)<this.h*.3?0:this.h;
      if(!this.hazir(s.d)){this.surukle=null;this.cb.yok&&this.cb.yok(s.d);return}
      try{this.s.setPointerCapture(e.pointerId)}catch(_){ }}
    s.son=dx;const w=this.w;const y=s.kose===0?Math.max(0,(e.clientY-s.y)*.8+w*.08):Math.min(this.h,this.h+(e.clientY-s.y)*.8-w*.08);
    // parmağın sayfadaki yeri köşeye taşınır
    const px=s.d>0?w+dx*(1+ (w-(s.x-this.x0))/w+.35):-w+dx*2.1;
    this.P={x:Math.max(-w,Math.min(w,px)),y};this.kose=s.kose;this.hiz=(e.clientX-(s.lx??e.clientX))/Math.max(1,e.timeStamp-(s.lt??e.timeStamp-16));s.lx=e.clientX;s.lt=e.timeStamp;
    if(!this.raf)this.raf=requestAnimationFrame(()=>{this.raf=0;if(this.surukle||this.mesgul)this.ciz(this.P)})}
  birak(e,iptal){const s=this.surukle;if(!s||e.pointerId!==s.id)return;this.surukle=null;if(!s.d||this.mesgul)return;
    const git=!iptal&&(s.d>0?(this.hiz<-.35||s.son<-this.w*.28)&&this.hiz<.3:(this.hiz>.35||s.son>this.w*.28)&&this.hiz>-.3);
    const ileriUc={x:-this.w,y:this.kose},geriUc={x:this.w,y:this.kose};
    this.kay(this.P,(s.d>0)===git?ileriUc:geriUc,git,300)}
  cevir(yon){if(this.mesgul||this.surukle)return;this.olc();if(!this.hazir(yon)){this.cb.yok&&this.cb.yok(yon);return}
    this.kose=this.h;const S={x:this.w-2,y:this.h-1},E={x:-this.w,y:this.h};
    if(matchMedia('(prefers-reduced-motion:reduce)').matches){this.mesgul=true;this.bitir(true);return}
    this.kay(yon>0?S:E,yon>0?E:S,true,620,true)}
  kay(A,B,git,ms,yay){this.mesgul=true;const t0=performance.now();const f=t=>{let u=Math.min(1,(t-t0)/ms);if(u<0)u=0;const v=yay?(u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2):1-Math.pow(1-u,3);
      const y=A.y+(B.y-A.y)*v-(yay?Math.sin(Math.PI*v)*this.h*.13:0);
      if(u<1){this.ciz({x:A.x+(B.x-A.x)*v,y});requestAnimationFrame(f)}else this.bitir(git)};requestAnimationFrame(f)}
  bitir(git){this.g.clearRect(0,0,this.w,this.h);this.a.style.clipPath=this.b.style.clipPath='';
    if(git){const t=this.a;this.a=this.b;this.b=t}
    this.b.style.visibility='hidden';this.a.style.zIndex=2;this.b.style.zIndex=1;this.mesgul=false;
    if(git){const o=this.k;this.k=this.hedef;this.cb.oldu&&this.cb.oldu(this.yon,this.k,o)}}
  ciz(P){const w=this.w,h=this.h,cy=this.kose,g=this.g;let{x,y}=P;
    // sırt tarafı kopmasın: köşenin sırta uzaklığı sabittir
    const sinir=(ox,oy,r)=>{const dx=x-ox,dy=y-oy,d=Math.hypot(dx,dy);if(d>r){x=ox+dx/d*r;y=oy+dy/d*r}};
    sinir(0,cy,w);sinir(0,h-cy,Math.hypot(w,h));
    const nx0=w-x,ny0=cy-y,d=Math.hypot(nx0,ny0);g.clearRect(0,0,w,h);if(d<1){this.ust.style.clipPath='';return}
    const nx=nx0/d,ny=ny0/d,mx=(w+x)/2,my=(cy+y)/2,f=p=>(p[0]-mx)*nx+(p[1]-my)*ny;
    const R=[[0,0],[w,0],[w,h],[0,h]],kes=isr=>{const o=[];for(let i=0;i<4;i++){const p=R[i],q=R[(i+1)%4],a=f(p)*isr,b=f(q)*isr;if(a>=0)o.push(p);if(a*b<0){const t=a/(a-b);o.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}}return o};
    const kalan=kes(-1),kalkan=kes(1);
    this.ust.style.clipPath=kalan.length>2?'polygon('+kalan.map(p=>p[0].toFixed(1)+'px '+p[1].toFixed(1)+'px').join(',')+')':'polygon(0 0,0 0,0 0)';
    if(kalkan.length<3)return;const yol=L=>{g.beginPath();L.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()};
    // alttaki sayfaya düşen gölge
    const G=Math.min(70,d*.35);let gr=g.createLinearGradient(mx,my,mx+nx*G,my+ny*G);gr.addColorStop(0,'rgba(0,0,0,.34)');gr.addColorStop(1,'rgba(0,0,0,0)');yol(kalkan);g.fillStyle=gr;g.fill();
    // kıvrılan yaprağın arkası
    const F=kalkan.map(p=>{const k=2*f(p);return[p[0]-k*nx,p[1]-k*ny]});let en=0;for(const p of kalkan)en=Math.max(en,f(p));
    g.save();g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=18;g.shadowOffsetX=-4;yol(F);g.fillStyle=this.kagit;g.fill();g.restore();
    gr=g.createLinearGradient(mx,my,mx-nx*en,my-ny*en);const b=Math.min(.45,46/en);
    gr.addColorStop(0,'rgba(0,0,0,.26)');gr.addColorStop(b*.35,'rgba(255,255,255,'+(this.gece?.12:.5)+')');gr.addColorStop(b,'rgba(0,0,0,.07)');gr.addColorStop(1,'rgba(0,0,0,.02)');
    yol(F);g.fillStyle=gr;g.fill();}
}
