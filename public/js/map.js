{ /* Map di atas laptop dan kartu gantung */
const skrip=document.currentScript.src;
const $=i=>document.getElementById(i),sec=$('tentang'),stage=$('stage'),map=$('map');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,{sin,cos,hypot,min,max,abs,atan2,PI}=Math;
const css=n=>parseFloat(getComputedStyle(sec).getPropertyValue(n));

/* ---------- Map arsip ----------
   Label indeks selalu sejajar dan terlihat. Map yang dipilih langsung berada paling depan. */
{const L=[...map.querySelectorAll('.berkas')];let aktif=0;
  const susun=()=>L.forEach((l,i)=>{const d=abs(i-aktif);l.classList.toggle('aktif',!d);l.style.setProperty('--d',d);l.querySelector('.lab').setAttribute('aria-expanded',!d);l.querySelector('.hal').inert=!!d});
  const buka=(i,fokus)=>{if(i===aktif||!L[i])return;const l=L[i];aktif=i;susun();l.querySelector('.isi-hal').scrollTop=0;if(fokus)l.querySelector('.lab').focus({preventScroll:true});
    L.forEach(x=>x.classList.remove('masuk'));if(!calm){void l.offsetWidth;l.classList.add('masuk')}};
  L.forEach((l,i)=>{const b=l.querySelector('.lab');b.addEventListener('click',()=>buka(i));
    b.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();buka((i+d+L.length)%L.length,true)}});
    l.querySelector('.berikut')?.addEventListener('click',()=>buka((i+1)%L.length,true));
    let p=null;l.addEventListener('touchstart',e=>{p=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
    l.addEventListener('touchend',e=>{if(!p)return;const t=e.changedTouches[0],dx=t.clientX-p[0],dy=t.clientY-p[1];p=null;if(abs(dx)>55&&abs(dx)>abs(dy)*1.8)buka(max(0,min(L.length-1,aktif+(dx<0?1:-1))))},{passive:true})});
  susun();
  // Teks yang panjang diperkecil sedikit supaya muat. Kalau masih lebih, lembarnya bisa digulir.
  const muat=()=>L.forEach(l=>{const h=l.querySelector('.isi-hal');let f=1;h.style.fontSize='';const awal=parseFloat(getComputedStyle(h).fontSize);while(h.scrollHeight>h.clientHeight+1&&f>.88)h.style.fontSize=awal*(f-=.02)+'px'});
  muat();document.fonts?.ready.then(muat);let jm;addEventListener('resize',()=>{clearTimeout(jm);jm=setTimeout(muat,150)});
  // Map muncul halus saat pertama kali terlihat
  if(!calm&&'IntersectionObserver'in window&&map.getBoundingClientRect().top>innerHeight*.6){map.classList.add('tunggu-map');const io=new IntersectionObserver(v=>{if(v.some(x=>x.isIntersecting)){io.disconnect();map.classList.remove('tunggu-map');map.classList.add('susun-map');setTimeout(()=>map.classList.remove('susun-map'),900)}},{threshold:.2});io.observe(map)}}

/* ---------- Kartu gantung ----------
   Rangkaiannya: tali kain, cincin, pengait, lalu kartu. Tali tidak bisa molor dan kartu adalah bagian terberat,
   jadi kartu jatuh, mengayun, dan berhenti seperti benda nyata. Hiasan ikut berayun dari cincin yang sama.
   Hitungan berhenti sendiri saat semuanya diam atau tidak terlihat.
   Gambar 3D-nya ada di kartu.js. Kalau WebGL tidak tersedia, kartu biasa tetap tampil. */
{const G=$('gantung'),K=$('kg'),svg=$('tali'),g=svg.firstElementChild,NS='http://www.w3.org/2000/svg';
  const N=9,E=N-1,R=N,C=N+1,B=N+2,LANGKAH=1/600,GRAV=330,BERAT=[...Array(N-1).fill(.06),.35,.35,1.4,2.6];
  let W,gx,ga,u,sk,P=[],PJG=[],HS=[],jangkau=0,raf=0,lalu=0,sisa=0,terlihat=false,diam=0,pegang=null,ry=0,vry=0,balik=0,jatuh=false,tiga=null,wilayah=null;
  const pita=[-1,1].map(()=>['#d98aa9','#fff3ea'].map((c,i)=>{const p=document.createElementNS(NS,'path');p.setAttribute('fill','none');p.setAttribute('stroke',c);p.setAttribute('stroke-width',[1.2,1.02][i]);p.setAttribute('stroke-linejoin','round');g.append(p);return p}));
  const sudut=(a,b)=>-atan2(b.x-a.x,b.y-a.y);
  const tulis=()=>{const c=P[C],b=P[B],r=sudut(c,b);G.style.transform=`translate(${(c.x*u).toFixed(2)}px,${(c.y*u).toFixed(2)}px) rotate(${r.toFixed(4)}rad)`;
    const y=ry+max(-9,min(9,(b.x-b.px)/LANGKAH*.16));if(tiga){tiga.atur(wilayah,u);tiga.gambarkan({tali:P.slice(0,N),cincin:P[R],lubang:c,bawah:b,hias:HS,ry:y*PI/180});return}
    K.style.setProperty('--ry',y.toFixed(2)+'deg');K.style.setProperty('--kx',(50+y*.9+r*60).toFixed(1)+'%');
    pita.forEach((ps,k)=>{const S=k?1:-1,T=P.slice(0,N+1).map((p,i)=>[p.x+S*.75*max(0,1-i/E)**1.2,p.y]);let d=`M${T[0].map(v=>v.toFixed(3))}`;for(let i=1;i<N;i++)d+=`Q${T[i].map(v=>v.toFixed(3))} ${((T[i][0]+T[i+1][0])/2).toFixed(3)} ${((T[i][1]+T[i+1][1])/2).toFixed(3)}`;ps.forEach(p=>p.setAttribute('d',d))})};
  // Hiasan: sisi, jarak ke samping, panjang gantungan sampai titik beratnya
  const HIAS=[{s:1,j:2.35,l:3},{s:-1,j:2.3,l:2.75},{s:-1,j:1.15,l:1.75}];
  const ukur=()=>{const w=css('--W');u=stage.clientWidth/w;if(w===W)return tulis();W=w;gx=css('--gx');ga=css('--ga');sk=css('--gs');svg.setAttribute('viewBox',`0 0 ${W} ${css('--H')}`);
    const lt=css('--gt'),seg=lt/E;PJG=[...Array(E).fill(seg),2.05*sk,2.35*sk,css('--gh')*.86*sk];jangkau=lt+4.4*sk;P=[];let y=ga;for(let i=0;i<=B;i++){if(i)y+=PJG[i-1];P.push({x:gx,y,px:gx,py:y})}
    HS=HIAS.map(h=>{const x=gx+h.s*h.j*sk,y=P[R].y+h.l*sk;return{...h,x,y,px:x,py:y}});wilayah=W>40?{x:gx-24,y:-4,w:48,h:33}:{x:-3,y:-3,w:36,h:33};tulis()};
  const maju=(p,re)=>{let vx=(p.x-p.px)*re,vy=(p.y-p.py)*re;const v=hypot(vx,vy),m=95*LANGKAH;if(v>m){vx*=m/v;vy*=m/v}p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy+GRAV*LANGKAH*LANGKAH};
  const RT=Math.exp(-3.2*LANGKAH),RK=Math.exp(-1.6*LANGKAH),RP=Math.exp(-7*LANGKAH),RH=Math.exp(-2.2*LANGKAH);
  const ikat=(a,b,L,wa,wb,tarik)=>{const dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy)||1e-6;if(tarik&&d<L)return;const f=(d-L)/d/(wa+wb);a.x+=dx*f*wa;a.y+=dy*f*wa;b.x-=dx*f*wb;b.y-=dy*f*wb};
  const bobot=i=>i?1/BERAT[i]:0;
  const langkah=()=>{for(let i=1;i<=B;i++)maju(P[i],i<E?RT:pegang?RP:RK);
    // Gesekan di sambungan: bagian yang berdekatan cenderung bergerak bersama
    for(let i=E;i<=C;i++){const p=P[i],a=P[i-1],b=P[i+1],k=5*LANGKAH,vx=((a.x-a.px)+(b.x-b.px))/2-(p.x-p.px),vy=((a.y-a.py)+(b.y-b.py))/2-(p.y-p.py);p.px-=vx*k;p.py-=vy*k}
    for(let n=0;n<3;n++){
      if(pegang){const a=P[C],b=P[B],s=pegang.s,q=1-s,ex=pegang.tx-(a.x*q+b.x*s),ey=pegang.ty-(a.y*q+b.y*s),wa=bobot(C),wb=bobot(B),f=.055/(q*q*wa+s*s*wb);a.x+=ex*q*wa*f;a.y+=ey*q*wa*f;b.x+=ex*s*wb*f;b.y+=ey*s*wb*f}
      for(let i=B-1;i>=0;i--)ikat(P[i],P[i+1],PJG[i],bobot(i),bobot(i+1),i<E);for(let i=0;i<B;i++)ikat(P[i],P[i+1],PJG[i],bobot(i),bobot(i+1),i<E)}
    // Hiasan menggantung di cincin dan tertahan di samping pengait
    const r=P[R],c=P[C],e=P[E],l=hypot(c.x-e.x,c.y-e.y)||1,nx=(c.y-e.y)/l,ny=-(c.x-e.x)/l;
    for(const h of HS){maju(h,RH);ikat(r,h,h.l*sk*1.12,0,1);const t=((h.x-r.x)*nx+(h.y-r.y)*ny)*h.s,k=h.j*sk;if(t<k){const m=(k-t)*h.s*.3;h.x+=nx*m;h.y+=ny*m}}
    vry+=((balik*180-ry)*62-vry*8.5)*LANGKAH;ry+=vry*LANGKAH};
  const jalan=t=>{sisa=min(.034,sisa+(t-lalu)/1000);lalu=t;if(pegang){const k=.45;pegang.tx+=(pegang.x-pegang.tx)*k;pegang.ty+=(pegang.y-pegang.ty)*k}while(sisa>=LANGKAH){langkah();sisa-=LANGKAH}tulis();
    let gr=pegang?1:abs(vry)*.002;for(const p of[P[C],P[B],...HS])gr=max(gr,hypot(p.x-p.px,p.y-p.py)/LANGKAH);diam=gr<.22?diam+1:0;raf=terlihat&&diam<20?requestAnimationFrame(jalan):0};
  const go=()=>{diam=0;if(!raf&&terlihat&&!calm){lalu=performance.now();raf=requestAnimationFrame(jalan)}};
  // Dorongan dalam satuan kecepatan, lebih terasa di ujung bawah kartu
  const dorong=v=>{P[B].px-=v*LANGKAH;P[C].px-=v*.55*LANGKAH;go()};
  const titik=e=>{const b=stage.getBoundingClientRect();return[(e.clientX-b.left)/u,(e.clientY-b.top)/u]};
  const putar=()=>{balik=balik?0:1;if(calm){ry=balik*180;tulis()}else{dorong(balik?6:-6)}};
  // Tangan tidak bisa menarik kartu lebih jauh dari panjang talinya
  const arah=(x,y)=>{const m=jangkau+pegang.s*PJG[B-1],dx=x-gx,dy=y-ga,d=hypot(dx,dy)||1,k=min(1,m/d);pegang.x=gx+dx*k;pegang.y=max(ga+3.2*sk,ga+dy*k)};
  ukur();addEventListener('resize',ukur);
  K.addEventListener('pointerdown',e=>{if(e.button)return;K.setPointerCapture(e.pointerId);const[x,y]=titik(e),a=P[C],b=P[B],L=PJG[B-1],s=max(.05,min(1.1,((x-a.x)*(b.x-a.x)+(y-a.y)*(b.y-a.y))/L/L)),hx=a.x+(b.x-a.x)*s,hy=a.y+(b.y-a.y)*s;pegang={id:e.pointerId,s,x:hx,y:hy,tx:hx,ty:hy,ox:x-hx,oy:y-hy,x0:e.clientX,y0:e.clientY,t:performance.now(),m:0};go()});
  K.addEventListener('pointermove',e=>{if(pegang?.id===e.pointerId){const[x,y]=titik(e);arah(x-pegang.ox,y-pegang.oy);pegang.m=max(pegang.m,hypot(e.clientX-pegang.x0,e.clientY-pegang.y0))}else if(e.pointerType==='mouse'&&!pegang&&abs(e.movementX)>1)dorong(max(-3,min(3,e.movementX*.16)))});
  const lepas=e=>{if(pegang?.id!==e.pointerId)return;const p=pegang;pegang=null;if(e.type==='pointerup'&&p.m<7&&performance.now()-p.t<450)putar();go()};K.addEventListener('pointerup',lepas);K.addEventListener('pointercancel',lepas);
  K.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();putar()}else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();dorong(e.key==='ArrowLeft'?-24:24)}});
  // Ayunan kecil saat pertama kali terlihat
  if('IntersectionObserver'in window)new IntersectionObserver(v=>{terlihat=v[v.length-1].isIntersecting;if(terlihat){if(!jatuh&&!calm){jatuh=true;dorong(W>40?20:-15)}go()}},{rootMargin:'0px 0px -12% 0px'}).observe(map);
  // Model 3D dimuat saat pengunjung mendekati bagian ini
  const siap3d=async()=>{try{const D=JSON.parse($('data').textContent).kartu||{},m=await import(new URL('../js/kartu.js',skrip)),k=await m.siapkan({wadah:$('tempat3d'),data:D,ukuran:{gw:css('--gw'),gh:css('--gh'),panjang:css('--gt'),skala:()=>sk}});
      k.pasang();tiga=k;sec.classList.add('ada3d');k.cv.addEventListener('webglcontextlost',e=>{e.preventDefault();tiga=null;sec.classList.remove('ada3d');tulis()});k.cv.addEventListener('webglcontextrestored',()=>{tiga=k;sec.classList.add('ada3d');tulis()});tulis();go()}catch(e){sec.classList.remove('ada3d');tiga=null}};
  if('IntersectionObserver'in window){const io=new IntersectionObserver(v=>{if(v.some(x=>x.isIntersecting)){io.disconnect();siap3d()}},{rootMargin:'900px 0px'});io.observe(map)}else siap3d();
}
}
