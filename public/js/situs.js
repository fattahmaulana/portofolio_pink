{ /* Interaksi umum: gulir halus, navigasi kaca, tab kertas, project, stiker */
const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,{sin,cos,exp,hypot,min,max,abs,atan2,PI}=Math;

/* ---------- Gulir halus ----------
   Guliran biasa diserahkan ke browser supaya tetap ringan. Hanya klik menu yang dianimasikan. */
let gerak=0;const batal=()=>{cancelAnimationFrame(gerak);gerak=0};['wheel','touchstart','keydown'].forEach(n=>addEventListener(n,batal,{passive:true}));
const ke=id=>{const e=document.getElementById(id);if(!e)return;const o=id==='tentang'?-min(innerHeight*.12,90):0,a=scrollY,b=min(document.documentElement.scrollHeight-innerHeight,max(0,e.getBoundingClientRect().top+a+o));
  if(calm)return scrollTo(0,b);batal();const L=min(1300,650+abs(b-a)*.18),t0=performance.now(),f=t=>{const k=min(1,(t-t0)/L),q=k<.5?8*k**4:1-(-2*k+2)**4/2;scrollTo(0,a+(b-a)*q);gerak=k<1?requestAnimationFrame(f):0};gerak=requestAnimationFrame(f)};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||a.dataset.id)return;const id=a.getAttribute('href').slice(1);if(document.getElementById(id)){e.preventDefault();ke(id)}});

/* ---------- Pulau navigasi ---------- */
{const P=$('#pulau'),nav=$('nav',P),notch=$('.notch',P),ln=$('.lensa',P),links=$$('a',nav),ring=$('.cincin circle+circle',P),gul=$('.gulung',P);
  const bag=['beranda','tentang','project','kontak'];let kecil=false,aktif=0,lalu=0,buka=false,acu=0;
  const ukur=()=>P.style.setProperty('--w',(kecil?notch.scrollWidth:nav.scrollWidth)+'px');
  const lensa=a=>{if(!a){ln.style.setProperty('--lo',0);return}ln.style.setProperty('--lo',1);ln.style.setProperty('--lx',a.offsetLeft+'px');ln.style.setProperty('--lw',a.offsetWidth+'px')};
  const diam=()=>lensa(links.find(a=>a.dataset.ke===bag[aktif]));
  const set=k=>{if(k===kecil)return;kecil=k;P.classList.toggle('kecil',k);notch.setAttribute('aria-expanded',!k);links.forEach(a=>a.tabIndex=k?-1:0);notch.tabIndex=k?0:-1;ukur()};
  const atur=()=>{const y=scrollY,H=document.documentElement.scrollHeight-innerHeight;let n=0;bag.forEach((b,i)=>{const e=document.getElementById(b);if(e&&e.getBoundingClientRect().top<innerHeight*.45)n=i});
    if(y>=H-4)n=3;if(n!==aktif){aktif=n;gul.style.setProperty('--bag',n);diam()}ring.style.setProperty('--maju',H>0?min(1,y/H).toFixed(3):0);
    if(y<140)set(false);else if(y>lalu+1){acu=y;if(!buka)set(true)}else if(y<acu-90)set(false);if(y<lalu)acu=max(acu,y);lalu=y};
  addEventListener('scroll',atur,{passive:true});
  notch.addEventListener('click',()=>{set(false);buka=true;setTimeout(()=>buka=false,2600);links[0].focus({preventScroll:true});links[0].blur()});
  P.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){buka=true;set(false)}});P.addEventListener('pointerleave',()=>{buka=false;diam()});
  P.addEventListener('focusin',e=>{if(e.target!==notch)return;});links.forEach(a=>{a.addEventListener('pointerenter',()=>lensa(a));a.addEventListener('focus',()=>{set(false);lensa(a)})});
  notch.tabIndex=-1;ukur();document.fonts?.ready.then(()=>{ukur();diam()});addEventListener('resize',ukur);atur()}

/* ---------- Tab di kertas ----------
   Kertas dibagi menjadi ruas tipis. Ujung bawah terangkat lebih dulu dan sisanya menyusul,
   jadi lembarnya melengkung seperti kertas pada papan jepit. */
{const T=$$('.tabs button'),L=$('#lembar'),K=L.parentNode,jepit=$('#jepit');let main=null;
  const siapJepit=()=>{if(!jepit.getAttribute('src'))jepit.src=matchMedia('(max-width:1099px)').matches?'img/jepit-tinggi.webp':'img/jepit-lebar.webp'};
  K.addEventListener('pointerenter',siapJepit,{once:true});matchMedia('(max-width:1099px)').addEventListener?.('change',()=>{if(jepit.getAttribute('src')){jepit.removeAttribute('src');siapJepit()}});
  const halaus=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  function balik(hal,arah,usai){
    siapJepit();const H=L.offsetHeight,N=innerWidth<1100?18:30,h=H/N,w=document.createElement('div'),dlm=document.createElement('div'),by=document.createElement('div'),R=[];
    w.className='lipat';by.className='bayang';w.append(dlm);
    for(let i=0;i<N;i++){const s=document.createElement('div'),m=document.createElement('div'),b=document.createElement('div'),g1=document.createElement('s'),g2=document.createElement('s'),c=document.createElement('div');s.className='ruas';s.style.cssText=`height:${h+1}px;--y:${i*h}px`;m.className='muka';b.className='balikan';c.className='isi-r';c.style.height=H+'px';
      const k=hal.cloneNode(true);k.hidden=false;k.removeAttribute('id');k.removeAttribute('role');$$('[id]',k).forEach(x=>x.removeAttribute('id'));c.append(k);m.append(c,g1);b.append(g2);s.append(m,b);dlm.append(s);R.push([s,g1,g2])}
    K.append(by,w);K.classList.add('membalik');
    const gambar=t=>{let y=0,z=0,naik=0,sentuh=H;const ay=sin(t*PI);
      for(let i=0;i<N;i++){const u=i/(N-1),d=halaus(t*1.62-(1-u)*.62),f=(d*176+sin(u*4.2+t*7)*5*ay*u)*PI/180,cf=cos(f),sf=sin(f),[s,g1,g2]=R[i];
        s.style.transform=`translate3d(0,${y.toFixed(2)}px,${z.toFixed(2)}px) rotateX(${(f*180/PI).toFixed(2)}deg)`;
        const k=(.56*sf+.6*cf)/.6;g1.style.opacity=max(0,min(.55,(1-k)*.42)).toFixed(3);g2.style.opacity=max(0,min(.3,.03+(1+k)*.13)).toFixed(3);
        if(d>.02&&sentuh===H)sentuh=y;y+=h*cf;z+=h*sf;naik=max(naik,z)}
      dlm.style.transform=`rotate(${(-1.7*ay).toFixed(2)}deg)`;by.style.top=max(0,sentuh-H*.03)+'px';by.style.height=min(H-max(0,sentuh-H*.03),naik*.95)+'px';by.style.opacity=min(1,naik/(H*.22))*(t>.8?max(0,(1-t)/.2):1);
      w.style.opacity=t>.84?max(0,1-(t-.84)/.14):1};
    const lama=innerWidth<1100?900:1020,t0=performance.now();let id=0;const beres=()=>{cancelAnimationFrame(id);w.remove();by.remove();K.classList.remove('membalik');main=null;usai?.()};
    const f=t=>{const k=min(1,(t-t0)/lama),q=k<.5?2*k*k:1-(-2*k+2)**2/2;gambar(arah>0?q:1-q);k<1?id=requestAnimationFrame(f):beres()};gambar(arah>0?0:1);id=requestAnimationFrame(f);main=beres}
  const buka=(i,fokus)=>{const lalu=T.findIndex(b=>b.getAttribute('aria-selected')==='true');if(i===lalu)return;main?.();
    const P=T.map(b=>document.getElementById(b.getAttribute('aria-controls')));T.forEach((b,k)=>{b.setAttribute('aria-selected',k===i);b.tabIndex=k===i?0:-1});if(fokus)T[i].focus();P[i].scrollTop=0;
    const tukar=()=>P.forEach((h,k)=>h.hidden=k!==i);if(calm)return tukar();
    if(i>lalu){balik(P[lalu],1);tukar()}else balik(P[i],-1,tukar)};
  T.forEach((b,i)=>{b.addEventListener('click',()=>buka(i));b.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();e.stopPropagation();buka((i+d+T.length)%T.length,true)}})})}

/* ---------- Saring project ---------- */
{const S=$('.saring'),G=$('#grid');if(S&&G){const B=$$('button',S),K=$$('.kp',G),ln=$('.lensa',S),pola=[7,5,5,7];
  const geser=()=>{const b=B.find(x=>x.getAttribute('aria-pressed')==='true');ln.style.setProperty('--lx',b.offsetLeft+'px');ln.style.setProperty('--ly',b.offsetTop+'px');ln.style.setProperty('--lw',b.offsetWidth+'px')};
  const pakai=k=>{const V=K.filter(x=>{const on=!k||x.dataset.k===k;x.hidden=!on;x.style.display=on?'':'none';return on});V.forEach((x,i)=>{x.classList.remove('s5','s7','s12','tunggu');x.classList.add('s'+(V.length%2&&i===V.length-1?12:pola[i%4]))})};
  B.forEach(b=>b.addEventListener('click',()=>{B.forEach(x=>x.setAttribute('aria-pressed',x===b));geser();const f=()=>pakai(b.dataset.k);
    if(document.startViewTransition&&!calm){K.forEach((x,i)=>x.style.viewTransitionName='kp-'+i);document.startViewTransition(f).finished.finally(()=>K.forEach(x=>x.style.viewTransitionName=''))}else f()}));
  geser();document.fonts?.ready.then(geser);addEventListener('resize',geser)}}

/* ---------- Detail project ---------- */
{const D=$('#rinci'),I=$('#gulir');let asal=null,dariKlik=false;
  const isi=id=>{const t=document.getElementById('p-'+id);if(!t)return false;I.replaceChildren(t.content.cloneNode(true));I.scrollTop=0;return true};
  const buka=(id,el)=>{if(!isi(id))return;if(el)asal=el;D.classList.remove('pergi');if(!D.open)D.showModal();document.documentElement.classList.add('kunci');I.focus({preventScroll:true})};
  const selesai=()=>{D.classList.remove('pergi');D.close();document.documentElement.classList.remove('kunci');I.replaceChildren();asal?.focus?.({preventScroll:true})};
  const tutup=()=>{if(!D.open||D.classList.contains('pergi'))return;if(calm)return selesai();D.classList.add('pergi');setTimeout(selesai,270)};
  const baca=()=>{const m=/^#p-([\w-]+)$/.exec(location.hash);if(m)buka(m[1]);else if(D.open)tutup()};
  const alamat=h=>{try{history[dariKlik||D.open?'replaceState':'pushState'](null,'',h||location.pathname+location.search)}catch{}};
  document.addEventListener('click',e=>{const a=e.target.closest('a[data-id]');if(!a||e.metaKey||e.ctrlKey)return;e.preventDefault();const id=a.dataset.id;if(D.open){isi(id);alamat('#p-'+id);I.focus({preventScroll:true})}else{alamat('#p-'+id);buka(id,a)}});
  const keluar=()=>{tutup();dariKlik=true;alamat('');dariKlik=false};
  $('#tutup')?.addEventListener('click',keluar);D?.addEventListener('cancel',e=>{e.preventDefault();keluar()});D?.addEventListener('click',e=>{if(e.target===D)keluar()});
  addEventListener('popstate',baca);addEventListener('hashchange',baca);if(D)baca()}

/* ---------- Muncul saat digulir ---------- */
if(!calm&&'IntersectionObserver'in window){
  const jauh=e=>e.getBoundingClientRect().top>innerHeight*.95;
  const J=$('.kpl .besar');if(J&&jauh(J)){const t=J.textContent;J.setAttribute('aria-label',t);J.innerHTML='';t.split(' ').forEach((w,i)=>{const s=document.createElement('span'),n=document.createElement('i');s.className='hr';s.setAttribute('aria-hidden','true');n.textContent=w;n.style.setProperty('--i',i);s.append(n);if(i)J.append(' ');J.append(s)});J.classList.add('tunggu-huruf')}
  const E=[...$$('.kpl p,.saring,.kp')].filter(jauh);E.forEach(e=>e.classList.add('tunggu'));
  const io=new IntersectionObserver(v=>v.forEach(x=>{if(!x.isIntersecting)return;const e=x.target;io.unobserve(e);e.classList.contains('tunggu-huruf')?e.classList.remove('tunggu-huruf'):(e.classList.add('muncul'),requestAnimationFrame(()=>e.classList.remove('tunggu')),setTimeout(()=>e.classList.remove('muncul'),1100))}),{rootMargin:'0px 0px -8% 0px'});
  E.forEach(e=>io.observe(e));if(J)io.observe(J)}

/* ---------- Animasi hanya hidup saat terlihat ---------- */
{const io=new IntersectionObserver(v=>v.forEach(x=>x.target.classList.toggle('hidup',x.isIntersecting)));$$('.stage,.pitas').forEach(e=>io.observe(e))}

/* ---------- Huruf balon ----------
   Tiap huruf punya lima arah hadap hasil render 3D. Huruf menoleh ke kursor dan melompat saat disentuh. */
{const B=$('#balon');if(B){const H=$$('.hb',B).map((el,i)=>({el,i:$('i',el),y:0,v:0,h:0,hv:0,q:0,qv:0,f:2,n:i,m:1,mv:0,mt:1})),F=5,JAUH=34;let raf=0,l=0,tj=null,lihat=false;
  const jalan=t=>{const dt=min(.032,(t-l)/1000||.016);l=t;let hidup=false;
    for(const o of H){const tuju=tj&&lihat?max(-JAUH,min(JAUH,(tj.x-o.cx)*.16)):0;o.v+=((tuju-o.y)*95-o.v*9)*dt;o.y+=o.v*dt;
      if(o.h>0||o.hv){o.hv-=2600*dt;o.h+=o.hv*dt;if(o.h<=0){o.h=0;o.qv=-5.5;o.hv=o.hv<-420?-o.hv*.32:0;if(o.hv<120)o.hv=0}}
      o.qv+=(-o.q*210-o.qv*11)*dt;o.q+=o.qv*dt;const f=max(0,min(F-1,Math.round((o.y+32)/16)));if(f!==o.f){o.f=f;o.i.style.backgroundPosition=f/(F-1)*100+'% 0'}
      o.mv+=((o.mt-o.m)*230-o.mv*15)*dt;o.m=max(0,o.m+o.mv*dt);if(abs(o.mt-o.m)>.002||abs(o.mv)>.02)hidup=true;
      o.el.style.transform=`translateY(${(-o.h).toFixed(1)}px) rotate(${(o.y*.09+(1-o.m)*-26).toFixed(2)}deg) scale(${(o.m*(1-o.q*.5)).toFixed(3)},${(o.m*(1+o.q)).toFixed(3)})`;
      if(o.h||o.hv||abs(o.v)>.3||abs(tuju-o.y)>.3||abs(o.q)>.003||abs(o.qv)>.05)hidup=true}
    raf=hidup?requestAnimationFrame(jalan):0};
  const go=()=>{if(!raf){l=performance.now();raf=requestAnimationFrame(jalan)}},ukur=()=>H.forEach(o=>{const b=o.el.getBoundingClientRect();o.cx=b.left+b.width/2});
  const lompat=(o,k=1)=>{if(o.h>2)return;o.hv=o.el.offsetHeight*4.6*k;o.v+=(Math.random()<.5?-1:1)*430*k;go()};
  if(!calm){H.forEach(o=>o.el.addEventListener('pointerdown',()=>{lompat(o);H.forEach(z=>{const d=abs(z.n-o.n);if(d&&d<3)setTimeout(()=>lompat(z,.42/d),70*d)})}));
    const kk=$('#kontak');kk.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;tj={x:e.clientX};lihat=true;go()},{passive:true});kk.addEventListener('pointerleave',()=>{lihat=false;go()});
    addEventListener('resize',ukur);// Setiap kali bagian ini terlihat lagi, huruf mengembang satu per satu lalu kotak ajakan menyusul
    const aj=$('#ajak');let tampil=false,jam=[];const sembunyi=()=>{jam.forEach(clearTimeout);jam=[];tampil=false;H.forEach(o=>{o.mt=o.m=0;o.mv=0;o.h=o.hv=0;o.el.style.transform='scale(0)'});aj.classList.remove('main');aj.classList.add('siap')};
    const mulai=()=>{if(tampil)return;tampil=true;ukur();H.forEach((o,i)=>jam.push(setTimeout(()=>{o.mt=1;o.v+=(i%2?1:-1)*160;go()},i*65)));jam.push(setTimeout(()=>aj.classList.add('main'),H.length*65+120))};
    sembunyi();new IntersectionObserver(v=>{const x=v[v.length-1];if(x.intersectionRatio>.35)mulai();else if(!x.isIntersecting&&tampil)sembunyi()},{threshold:[0,.4]}).observe(B)}}}

/* ---------- Salin email ---------- */
$('#copy')?.addEventListener('click',e=>{const b=e.currentTarget,s=$('span',b),t=x=>{s.textContent=x;setTimeout(()=>s.textContent='Salin',1800)};navigator.clipboard?navigator.clipboard.writeText($('#mail').textContent).then(()=>t('Tersalin'),()=>t('Gagal')):t('Gagal')});

/* ---------- Benda di rumput: bisa digeser dan dilempar ---------- */
const kaki=$('#kontak');
$$('.brg').forEach(el=>{let x=0,y=0,r=0,vx=0,vy=0,vr=0,p=null,on=false,raf=0,l=0;
  const tulis=()=>el.style.transform=`translate(${x}px,${y}px) rotate(${r}deg) scale(${on?1.04:1})`;
  const jalan=t=>{const dt=min(.032,(t-l)/1000||.016);l=t;if(!on){x+=vx*dt;y+=vy*dt;r+=vr*dt;const d=exp(-dt*4.5);vx*=d;vy*=d;vr*=d;const b=el.getBoundingClientRect(),k=kaki.getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height/2;if(cx<k.left)x+=k.left-cx,vx*=-.4;if(cx>k.right)x-=cx-k.right,vx*=-.4;if(cy<k.top+60)y+=k.top+60-cy,vy*=-.4;if(cy>k.bottom)y-=cy-k.bottom,vy*=-.4}tulis();raf=on||hypot(vx,vy)>4||abs(vr)>.5?requestAnimationFrame(jalan):0};
  const go=()=>{if(!raf){l=performance.now();raf=requestAnimationFrame(jalan)}};
  el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);on=true;p={x:e.clientX,y:e.clientY,t:e.timeStamp};vx=vy=vr=0;go()});
  el.addEventListener('pointermove',e=>{if(!on)return;const dx=e.clientX-p.x,dy=e.clientY-p.y,dt=max(1,e.timeStamp-p.t)/1000;x+=dx;y+=dy;vx+=(dx/dt-vx)*.4;vy+=(dy/dt-vy)*.4;vr=max(-160,min(160,vx*.05));r+=dx*.03;p={x:e.clientX,y:e.clientY,t:e.timeStamp}});
  const up=()=>{on=false;go()};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)});

/* ---------- Stiker: dikelupas dari tepi, lalu ditempel di tempat lain ----------
   Lipatan dihitung sebagai garis tengah antara titik tepi A dan titik P yang ditarik.
   Bagian di sisi A dicerminkan terhadap garis itu, jadi terlihat punggung stiker. */
let tumpuk=1;
$$('.stk').forEach(el=>{
  const src=$('img',el).getAttribute('src'),alam=$('img',el);let W=0,H=0,sudut=0,mode='',A,G,C,P,V={x:0,y:0},px=0,py=0,ox=0,oy=0,rot=0,vr=0,sk=1,raf=0,l=0,L=null,depan,punggung,cahaya,bayang;
  const lokal=e=>{const b=el.getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height/2,dx=e.clientX-cx,dy=e.clientY-cy,c=cos(-sudut),s=sin(-sudut);return{x:dx*c-dy*s+W/2,y:dx*s+dy*c+H/2}};
  const potong=(poly,n,m,arah)=>{const o=[],f=q=>((q[0]-m.x)*n.x+(q[1]-m.y)*n.y)*arah;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],fa=f(a),fb=f(b);if(fa>=0)o.push(a);if(fa*fb<0){const t=fa/(fa-fb);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}return o};
  const css=p=>p.length?`polygon(${p.map(q=>q[0].toFixed(1)+'px '+q[1].toFixed(1)+'px').join(',')})`:'polygon(0 0,0 0,0 0)';
  const siap=()=>{if(L)return;L=true;depan=document.createElement('div');depan.className='lapis';depan.innerHTML='<img alt="" draggable="false">';$('img',depan).src=src;punggung=document.createElement('div');punggung.className='lapis punggung';punggung.innerHTML='<i></i>';punggung.style.setProperty('--m',`url("${new URL(src,document.baseURI).href}")`);cahaya=$('i',punggung);el.append(depan,punggung);alam.style.visibility='hidden'};
  const rapikan=()=>{if(!L)return;depan.remove();punggung.remove();L=null;alam.style.visibility=''};
  const lipat=()=>{let dx=P.x-A.x,dy=P.y-A.y,d=hypot(dx,dy);if(d<1){depan.style.clipPath='none';punggung.style.display='none';return 0}
    punggung.style.display='';const n={x:dx/d,y:dy/d},m={x:(A.x+P.x)/2,y:(A.y+P.y)/2},k=[[-9,-9],[W+9,-9],[W+9,H+9],[-9,H+9]],mn=m.x*n.x+m.y*n.y;
    depan.style.clipPath=css(potong(k,n,m,1));const b=potong(k,n,m,-1);cahaya.style.clipPath=css(b);
    punggung.style.transform=`matrix(${1-2*n.x*n.x},${-2*n.x*n.y},${-2*n.x*n.y},${1-2*n.y*n.y},${2*mn*n.x},${2*mn*n.y})`;
    const deg=atan2(n.y,n.x)*180/PI+90,len=abs(W*n.x)+abs(H*n.y),pos=mn-(W/2*n.x+H/2*n.y)+len/2,q=v=>`${(pos+v*len).toFixed(1)}px`;
    cahaya.style.background=`linear-gradient(${deg}deg,#fff ${q(-.7)},#f4f1f4 ${q(-.34)},#fff ${q(-.2)},#d9d3da ${q(-.09)},#a79fab ${q(0)})`;
    return potong(k,n,m,1).length?pos/len:1};
  const lepas=()=>{mode='terbang';rapikan();px=0;py=0;vr=0;sk=1.02;el.style.filter='';ox=G.sx;oy=G.sy};
  const letak=()=>{el.style.transform=`translate(${el._x||0}px,${el._y||0}px) rotate(${rot}deg) scale(${sk})`};
  const jalan=t=>{const dt=min(.032,(t-l)/1000||.016);l=t;let hidup=false;
    if(mode==='kelupas'){const k=1-exp(-dt*24);P.x+=(P.tx-P.x)*k;P.y+=(P.ty-P.y)*k;const m=lipat();if(m>.86)lepas();hidup=true}
    else if(mode==='balik'){V.x+=((A.x-P.x)*170-V.x*17)*dt;V.y+=((A.y-P.y)*170-V.y*17)*dt;P.x+=V.x*dt;P.y+=V.y*dt;const da=(P.x-A.x)*(C.x-A.x)+(P.y-A.y)*(C.y-A.y);if(da<=0||hypot(P.x-A.x,P.y-A.y)<1.5){mode='';rapikan();el.classList.remove('aktif')}else{lipat();hidup=true}}
    else if(mode==='terbang'){sk+=(1.1-sk)*(1-exp(-dt*12));const s=max(-24,min(24,vr));rot+=(s-rot)*(1-exp(-dt*9));vr*=exp(-dt*7);alam.style.filter='drop-shadow(10px 18px 9px #0008)';letak();hidup=true}
    else if(mode==='tempel'){V.x+=((1-sk)*320-V.x*15)*dt;sk+=V.x*dt;letak();if(abs(1-sk)<.002&&abs(V.x)<.02){sk=1;letak();mode='';el.classList.remove('aktif')}else hidup=true}
    raf=hidup?requestAnimationFrame(jalan):0};
  const go=()=>{if(!raf){l=performance.now();raf=requestAnimationFrame(jalan)}};
  const mulai=e=>{W=el.offsetWidth;H=el.offsetHeight;sudut=(parseFloat(getComputedStyle(el).rotate)||0)*PI/180+rot*PI/180;const g=lokal(e);C={x:W/2,y:H/2};let dx=g.x-C.x,dy=g.y-C.y;if(hypot(dx,dy)<W*.06){dx=1;dy=1}const s=min((W/2)/max(.001,abs(dx)),(H/2)/max(.001,abs(dy))),bulat=.93;A={x:C.x+dx*s*bulat,y:C.y+dy*s*bulat};G={x:g.x,y:g.y,sx:e.clientX,sy:e.clientY};P={x:A.x,y:A.y,tx:A.x,ty:A.y}};
  el.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse'||mode||calm)return;mulai(e);siap();const d=hypot(C.x-A.x,C.y-A.y);P.tx=A.x+(C.x-A.x)/d*W*.2;P.ty=A.y+(C.y-A.y)/d*W*.2;mode='kelupas';el.intip=true;go()});
  el.addEventListener('pointerleave',()=>{if(el.intip&&mode==='kelupas'&&!el.pegang){el.intip=false;V={x:0,y:0};mode='balik';go()}});
  el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);el.pegang=true;el.intip=false;const lama=mode==='kelupas'?{x:P.x,y:P.y,A}:null;if(mode!=='terbang'){if(!lama){mulai(e)}else{const g=lokal(e);G={x:g.x,y:g.y,sx:e.clientX,sy:e.clientY};G.bx=P.tx;G.by=P.ty}siap();mode='kelupas';P.tx=G.bx??A.x+(C.x-A.x)*.16;P.ty=G.by??A.y+(C.y-A.y)*.16;G.bx=P.tx;G.by=P.ty}el.classList.add('aktif');el.style.zIndex=++tumpuk;go()});
  el.addEventListener('pointermove',e=>{if(!el.pegang)return;if(mode==='kelupas'){const c=cos(-sudut),s=sin(-sudut),dx=e.clientX-G.sx,dy=e.clientY-G.sy,qx=dx*c-dy*s,qy=dx*s+dy*c,masuk=qx*(C.x-A.x)+qy*(C.y-A.y),d=hypot(C.x-A.x,C.y-A.y);
      // menarik ke arah luar mengelupas dari sisi seberang
      if(masuk<0&&hypot(qx,qy)>W*.1){const n=hypot(qx,qy);A={x:C.x-qx/n*W*.46,y:C.y-qy/n*H*.46};P={x:A.x,y:A.y,tx:A.x,ty:A.y};G.bx=A.x;G.by=A.y}
      P.tx=G.bx+qx*1.35;P.ty=G.by+qy*1.35}
    else if(mode==='terbang'){el._x=(el._x||0)+e.clientX-ox;el._y=(el._y||0)+e.clientY-oy;vr+=(e.clientX-ox)*.9;ox=e.clientX;oy=e.clientY}});
  const up=()=>{if(!el.pegang)return;el.pegang=false;if(mode==='kelupas'){V={x:0,y:0};mode='balik'}else if(mode==='terbang'){alam.style.filter='';V={x:-3.5,y:0};mode='tempel';
      const b=el.getBoundingClientRect(),k=kaki.getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height/2;if(cx<k.left+20)el._x+=k.left+20-cx;if(cx>k.right-20)el._x-=cx-k.right+20;if(cy<k.top+20)el._y+=k.top+20-cy;if(cy>k.bottom-20)el._y-=cy-k.bottom+20}go()};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.pulang=()=>{const x=el._x||0,y=el._y||0;el._x=el._y=0;rot=0;sk=1;letak();if(!calm)el.animate([{transform:`translate(${x}px,${y}px)`},{transform:'none'}],{duration:700,easing:'cubic-bezier(.2,.9,.2,1)'})}});
$('#rapi')?.addEventListener('click',()=>$$('.stk').forEach(e=>e.pulang()));
}
