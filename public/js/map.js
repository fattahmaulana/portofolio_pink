{ /* Map di atas laptop dan kartu gantung */
const skrip=document.currentScript.src;
const $=i=>document.getElementById(i),sec=$('tentang'),stage=$('stage'),map=$('map');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,{sin,cos,hypot,min,max,abs,atan2,PI}=Math;
const css=n=>parseFloat(getComputedStyle(sec).getPropertyValue(n));

/* ---------- Map arsip ----------
   Label indeks selalu sejajar dan terlihat. Map yang dipilih ditarik ke atas dari tumpukan, lalu diletakkan paling depan. */
{const L=[...map.querySelectorAll('.berkas')],unit=()=>stage.clientWidth/css('--W');let aktif=0,main=[];
  const susun=()=>L.forEach((l,i)=>{const d=abs(i-aktif);l.classList.toggle('aktif',!d);l.style.setProperty('--d',d);l.querySelector('.lab').setAttribute('aria-expanded',!d);l.querySelector('.hal').inert=!!d});
  const buka=(i,fokus)=>{if(i===aktif||!L[i])return;main.forEach(a=>a.cancel());main=[];const l=L[i],lama=getComputedStyle(l).zIndex;aktif=i;susun();l.querySelector('.isi-hal').scrollTop=0;if(fokus)l.querySelector('.lab').focus({preventScroll:true});
    if(calm||!l.animate)return;const u=unit(),baru=getComputedStyle(l).zIndex,z=max(0,lama);
    main=[l.animate([{transform:'none',zIndex:z,easing:'cubic-bezier(.3,0,.3,1)'},{transform:`translateY(${-5.2*u}px) rotate(-1.4deg)`,zIndex:z,offset:.46},{transform:`translateY(${-5.2*u}px) rotate(-1.4deg)`,zIndex:baru,offset:.47,easing:'cubic-bezier(.35,0,.2,1)'},{transform:'none',zIndex:baru}],{duration:620})]};
  L.forEach((l,i)=>{const b=l.querySelector('.lab');b.addEventListener('click',()=>buka(i));
    b.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();buka((i+d+L.length)%L.length,true)}});
    l.querySelector('.berikut')?.addEventListener('click',()=>buka((i+1)%L.length,true));
    let p=null;l.addEventListener('touchstart',e=>{p=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
    l.addEventListener('touchend',e=>{if(!p)return;const t=e.changedTouches[0],dx=t.clientX-p[0],dy=t.clientY-p[1];p=null;if(abs(dx)>55&&abs(dx)>abs(dy)*1.8)buka(max(0,min(L.length-1,aktif+(dx<0?1:-1))))},{passive:true})});
  susun();
  // Teks yang panjang diperkecil sedikit supaya muat. Kalau masih lebih, lembarnya bisa digulir.
  const muat=()=>L.forEach(l=>{const h=l.querySelector('.isi-hal');let f=1;h.style.fontSize='';const awal=parseFloat(getComputedStyle(h).fontSize);while(h.scrollHeight>h.clientHeight+1&&f>.88)h.style.fontSize=awal*(f-=.02)+'px'});
  muat();document.fonts?.ready.then(muat);let jm;addEventListener('resize',()=>{clearTimeout(jm);jm=setTimeout(muat,150)});
  // Tumpukan map tersusun satu per satu saat pertama kali terlihat
  if(!calm&&'IntersectionObserver'in window&&map.getBoundingClientRect().top>innerHeight*.6){map.classList.add('tunggu-map');const io=new IntersectionObserver(v=>{if(v.some(x=>x.isIntersecting)){io.disconnect();map.classList.remove('tunggu-map');map.classList.add('susun-map');setTimeout(()=>map.classList.remove('susun-map'),1500)}},{threshold:.2});io.observe(map)}}

/* ---------- Kartu gantung ----------
   Tali dihitung sebagai rangkaian titik (Verlet). Titik terakhir adalah berat kartu.
   Hitungan berhenti sendiri saat kartu sudah diam atau tidak terlihat.
   Gambar 3D-nya ada di kartu.js. Kalau WebGL tidak tersedia, kartu biasa tetap tampil. */
{const G=$('gantung'),K=$('kg'),svg=$('tali'),g=svg.firstElementChild,NS='http://www.w3.org/2000/svg',N=9,LANGKAH=1/120;
  let W,H,gx,gy,u,P=[],seg,pjg,raf=0,lalu=0,sisa=0,terlihat=false,diam=0,pegang=null,ry=0,vry=0,balik=0,jatuh=false,tiga=null,wilayah=null;
  const pita=[-1,1].map(()=>['#a8124f','#ff4f96','#fff'].map((c,i)=>{const p=document.createElementNS(NS,'path');p.setAttribute('fill','none');p.setAttribute('stroke',c);p.setAttribute('stroke-width',[1.12,.98,.3][i]);p.setAttribute('stroke-linejoin','round');if(i===2){p.setAttribute('stroke-dasharray','0 .92');p.setAttribute('stroke-linecap','round')}g.append(p);return p}));
  const tulis=()=>{const a=P[N-1],q=P[N],r=-atan2(q.x-a.x,q.y-a.y);G.style.transform=`translate(${(a.x*u).toFixed(2)}px,${(a.y*u).toFixed(2)}px) rotate(${r.toFixed(4)}rad)`;
    const sr=max(-38,min(38,(a.x-a.px)*140))*.6;const y=ry+sr;if(tiga){tiga.atur(wilayah,u);tiga.gambarkan(P,r,y*PI/180,max(-.35,min(.35,(a.y-a.py)*1.6)));return}K.style.setProperty('--ry',y.toFixed(2)+'deg');K.style.setProperty('--kx',(50+y*.9+r*60).toFixed(1)+'%');
    pita.forEach((ps,k)=>{const S=k?1:-1;let d='';const T=[];for(let i=0;i<N;i++){const t=i/(N-1),o=S*.8*(1-t)**1.15;T.push([P[i].x+o,P[i].y])}
      d=`M${T[0][0].toFixed(3)} ${T[0][1].toFixed(3)}`;for(let i=1;i<N-1;i++)d+=`Q${T[i][0].toFixed(3)} ${T[i][1].toFixed(3)} ${((T[i][0]+T[i+1][0])/2).toFixed(3)} ${((T[i][1]+T[i+1][1])/2).toFixed(3)}`;d+=`L${T[N-1][0].toFixed(3)} ${(T[N-1][1]+.25).toFixed(3)}`;ps.forEach(p=>p.setAttribute('d',d))})};
  const ukur=()=>{const w=css('--W');u=stage.clientWidth/w;if(w===W)return tulis();W=w;H=css('--H');gx=css('--gx');gy=css('--gy');svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
    const atas=css('--ga');seg=(gy-atas)/(N-1);pjg=css('--gh')*.72+1.7;wilayah=W>40?{x:gx-17.5,y:0,w:35,h:34}:{x:0,y:0,w:30,h:35};P=[];for(let i=0;i<N;i++){const y=atas+seg*i;P.push({x:gx,y,px:gx,py:y})}P.push({x:gx,y:gy+pjg,px:gx,py:gy+pjg});tulis()};
  const langkah=()=>{for(let i=1;i<=N;i++){const p=P[i],k=i===N?.9965:.99;let vx=(p.x-p.px)*k,vy=(p.y-p.py)*k;const v=hypot(vx,vy);if(v>.5){vx*=.5/v;vy*=.5/v}p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy+115*LANGKAH*LANGKAH;if(p.y<P[0].y+.6&&i>2&&p.y<p.py)p.y=p.py}
    for(let n=0;n<22;n++){
      if(pegang){const a=P[N-1],q=P[N],s=pegang.s,ex=pegang.x-(a.x+(q.x-a.x)*s),ey=pegang.y-(a.y+(q.y-a.y)*s),z=(1-s)**2+s*s,k=.28/z;a.x+=ex*(1-s)*k;a.y+=ey*(1-s)*k;q.x+=ex*s*k;q.y+=ey*s*k}
      for(let i=0;i<N;i++){const a=P[i],b=P[i+1],L=i===N-1?pjg:seg,dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy)||1e-6;if(i<N-1&&d<L)continue;const wa=i?1:0,wb=i===N-1?.35:i===N-2?.45:1,f=(d-L)/d/(wa+wb);a.x+=dx*f*wa;a.y+=dy*f*wa;b.x-=dx*f*wb;b.y-=dy*f*wb}}
    const t=balik*180;vry+=((t-ry)*90-vry*9)*LANGKAH;ry+=vry*LANGKAH};
  const jalan=t=>{sisa=min(.05,sisa+(t-lalu)/1000);lalu=t;while(sisa>=LANGKAH){langkah();sisa-=LANGKAH}tulis();
    const a=P[N-1],q=P[N],gr=hypot(q.x-q.px,q.y-q.py)+hypot(a.x-a.px,a.y-a.py)+abs(vry)*.0002+(pegang?1:0);diam=gr<.0022?diam+1:0;raf=terlihat&&diam<30?requestAnimationFrame(jalan):0};
  const go=()=>{diam=0;if(!raf&&terlihat&&!calm){lalu=performance.now();raf=requestAnimationFrame(jalan)}};
  const dorong=(vx,vy=0)=>{P[N].px-=vx;P[N].py-=vy;P[N-1].px-=vx*.6;go()};
  const titik=e=>{const b=stage.getBoundingClientRect();return[(e.clientX-b.left)/u,(e.clientY-b.top)/u]};
  const putar=()=>{balik=balik?0:1;if(calm){ry=balik*180;tulis()}else{dorong(.05*(balik?1:-1));go()}};
  ukur();addEventListener('resize',ukur);
  K.addEventListener('pointerdown',e=>{if(e.button)return;K.setPointerCapture(e.pointerId);const[x,y]=titik(e),a=P[N-1],q=P[N];pegang={id:e.pointerId,x,y,s:max(.1,min(1.25,((x-a.x)*(q.x-a.x)+(y-a.y)*(q.y-a.y))/pjg/pjg)),x0:e.clientX,y0:e.clientY,t:performance.now(),m:0};pegang.ox=x-(a.x+(q.x-a.x)*pegang.s);pegang.oy=y-(a.y+(q.y-a.y)*pegang.s);pegang.x-=pegang.ox;pegang.y-=pegang.oy;go()});
  K.addEventListener('pointermove',e=>{if(pegang?.id===e.pointerId){const[x,y]=titik(e);pegang.x=x-pegang.ox;pegang.y=y-pegang.oy;pegang.m=max(pegang.m,hypot(e.clientX-pegang.x0,e.clientY-pegang.y0))}else if(e.pointerType==='mouse'&&!pegang&&abs(e.movementX)>1)dorong(max(-.05,min(.05,e.movementX*.0025)))});
  const lepas=e=>{if(pegang?.id!==e.pointerId)return;const p=pegang;pegang=null;if(e.type==='pointerup'&&p.m<7&&performance.now()-p.t<450)putar();go()};K.addEventListener('pointerup',lepas);K.addEventListener('pointercancel',lepas);
  K.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();putar()}else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();dorong(e.key==='ArrowLeft'?-.2:.2)}});
  // Kartu jatuh dan berayun saat pertama kali terlihat. Yang dipantau adalah map, karena kartu bisa terlempar keluar layar
  if('IntersectionObserver'in window)new IntersectionObserver(v=>{terlihat=v[v.length-1].isIntersecting;if(terlihat){if(!jatuh&&!calm){jatuh=true;P.forEach((p,i)=>{if(i){const k=i/N;p.x=p.px=gx+7*k*(css('--W')>40?1:-.7);p.y=p.py=P[0].y+(p.y-P[0].y)*.62}})}go()}},{rootMargin:'0px 0px -12% 0px'}).observe(map)
  // Model 3D dimuat saat pengunjung mendekati bagian ini
  const siap3d=async()=>{try{const t=x=>document.querySelector('#gantung '+x)?.textContent.trim()||'',D=JSON.parse($('data').textContent).kartu||{};
      const m=await import(new URL('kartu.js',skrip)),k=await m.siapkan({wadah:$('tempat3d'),data:{...D,foto:D.foto||''},ukuran:{gw:css('--gw'),gh:css('--gh'),panjang:css('--gy')-css('--ga')}});
      k.pasang();tiga=k;sec.classList.add('ada3d');k.cv.addEventListener('webglcontextlost',e=>{e.preventDefault();tiga=null;sec.classList.remove('ada3d');tulis()});k.cv.addEventListener('webglcontextrestored',()=>{tiga=k;sec.classList.add('ada3d');tulis()});tulis();go()}catch(e){sec.classList.remove('ada3d')}};
  if('IntersectionObserver'in window){const io=new IntersectionObserver(v=>{if(v.some(x=>x.isIntersecting)){io.disconnect();siap3d()}},{rootMargin:'900px 0px'});io.observe(map)}else siap3d();
}
}
