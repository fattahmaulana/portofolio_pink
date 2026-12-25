{ /* Map di atas laptop dan kartu gantung */
const $=i=>document.getElementById(i),sec=$('tentang'),stage=$('stage'),map=$('map');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,{sin,cos,hypot,min,max,abs,atan2,PI}=Math;
const css=n=>parseFloat(getComputedStyle(sec).getPropertyValue(n));

/* ---------- Map dan lembar warna ----------
   Lembar paling depan ada di posisi 3. Lembar yang dipilih bertukar tempat dengannya. */
{const L=[...map.querySelectorAll('.lbr')],kup=$('kuping'),tulisan=kup.querySelector('span'),unit=()=>stage.clientWidth/css('--W');let sibuk=false,pernah=false;
  const atur=(b,cepat)=>{map.classList.toggle('buka',b);kup.setAttribute('aria-expanded',b);tulisan.textContent=b?'Tutup map':'Buka map';
    L.forEach(l=>l.style.setProperty('--tn',b&&!cepat?520+l.dataset.s*110:0));clearTimeout(atur.t);if(b)atur.t=setTimeout(()=>L.forEach(l=>l.style.setProperty('--tn',0)),1700)};
  const pilih=l=>{if(sibuk||!l||l.dataset.s==='3')return;const d=L.find(x=>x.dataset.s==='3'),s=l.dataset.s,u=unit();
    const tukar=()=>{l.dataset.s=3;d.dataset.s=s;d.style.removeProperty('--dx');for(const x of L){const k=x===l;x.querySelector('.hal').inert=!k;x.querySelector('button').setAttribute('aria-pressed',k)}l.querySelector('.hal').scrollTop=0};
    if(calm||!l.animate)return tukar();sibuk=true;
    const a1=getComputedStyle(l).transform,b1=getComputedStyle(d).transform;l.style.transition=d.style.transition='none';tukar();const a2=getComputedStyle(l).transform,b2=getComputedStyle(d).transform,zl=getComputedStyle(l).zIndex,zd=getComputedStyle(d).zIndex;
    const kiri=abs(new DOMMatrix(b1).e)>u*2?Math.sign(new DOMMatrix(b1).e):-1,o={duration:760,easing:'linear'};
    const g=l.animate([{transform:a1,zIndex:zd,easing:'cubic-bezier(.3,0,.4,1)'},{transform:`translate(${-kiri*5.5*u}px,${(1+s*1.6)*u}px) rotate(${-kiri*5}deg) scale(1.03)`,zIndex:zd,offset:.42},{transform:`translate(${-kiri*5.4*u}px,${(1.3+s*1.6)*u}px) rotate(${-kiri*4.8}deg) scale(1.03)`,zIndex:zl,offset:.43,easing:'cubic-bezier(.2,.9,.3,1)'},{transform:a2,zIndex:zl}],o);
    d.animate([{transform:b1,zIndex:zl,easing:'cubic-bezier(.3,0,.4,1)'},{transform:`translate(${kiri*7*u}px,${6*u}px) rotate(${kiri*6}deg)`,zIndex:zl,offset:.42},{transform:`translate(${kiri*6.9*u}px,${5.8*u}px) rotate(${kiri*5.8}deg)`,zIndex:zd,offset:.43,easing:'cubic-bezier(.2,.8,.2,1)'},{transform:b2,zIndex:zd}],o);
    g.finished.catch(()=>{}).then(()=>{sibuk=false;l.style.transition=d.style.transition=''})};
  // Teks yang panjang diperkecil sedikit supaya muat. Kalau masih lebih, lembarnya bisa digulir.
  const muat=()=>L.forEach(l=>{const h=l.querySelector('.hal');let f=1;h.style.fontSize='';const awal=parseFloat(getComputedStyle(h).fontSize);while(h.scrollHeight>h.clientHeight+1&&f>.88)h.style.fontSize=awal*(f-=.02)+'px'});
  muat();document.fonts?.ready.then(muat);let jm;addEventListener('resize',()=>{clearTimeout(jm);jm=setTimeout(muat,150)});
  kup.addEventListener('click',()=>{pernah=true;atur(!map.classList.contains('buka'))});$('sampul').addEventListener('click',()=>{pernah=true;atur(true)});
  let geser=false;
  for(const l of L){let p=null;
    l.addEventListener('click',e=>{if(geser){geser=false;e.preventDefault();return}pilih(l)});
    // Geser lembar depan ke samping untuk melihat lembar berikutnya
    l.addEventListener('pointerdown',e=>{geser=false;if(sibuk||l.dataset.s!=='3'||e.button||e.target.closest('a'))return;p={x:e.clientX,id:e.pointerId}});
    l.addEventListener('pointermove',e=>{if(!p||p.id!==e.pointerId)return;const d=(e.clientX-p.x)/unit();if(!geser&&abs(d)>.5){geser=true;l.setPointerCapture(e.pointerId);l.classList.add('tarik')}if(geser)l.style.setProperty('--dx',d.toFixed(2))});
    const lepas=e=>{if(!p||p.id!==e.pointerId)return;const d=(e.clientX-p.x)/unit();p=null;if(!geser)return;setTimeout(()=>geser=false,60);if(e.type==='pointerup'&&abs(d)>3.6&&L.length>1){l.classList.remove('tarik');pilih(L[(L.indexOf(l)+1)%L.length])}else{l.classList.remove('tarik');l.style.removeProperty('--dx')}};
    l.addEventListener('pointerup',lepas);l.addEventListener('pointercancel',lepas)}
  // Tertutup dulu, lalu terbuka sendiri saat bagian ini terlihat
  if(!calm&&'IntersectionObserver'in window&&map.getBoundingClientRect().top>innerHeight*.5){atur(false);const io=new IntersectionObserver(v=>{if(v.some(x=>x.isIntersecting)){io.disconnect();setTimeout(()=>pernah||atur(true),350)}},{threshold:.55});io.observe(map)}}

/* ---------- Kartu gantung ----------
   Tali dihitung sebagai rangkaian titik (Verlet). Titik terakhir adalah berat kartu.
   Hitungan berhenti sendiri saat kartu sudah diam atau tidak terlihat. */
{const G=$('gantung'),K=$('kg'),svg=$('tali'),g=svg.firstElementChild,NS='http://www.w3.org/2000/svg',N=9,LANGKAH=1/120;
  let W,H,gx,gy,u,P=[],seg,pjg,raf=0,lalu=0,sisa=0,terlihat=false,diam=0,pegang=null,ry=0,vry=0,balik=0,jatuh=false;
  const pita=[-1,1].map(()=>['#a8124f','#ff4f96','#fff'].map((c,i)=>{const p=document.createElementNS(NS,'path');p.setAttribute('fill','none');p.setAttribute('stroke',c);p.setAttribute('stroke-width',[1.12,.98,.3][i]);p.setAttribute('stroke-linejoin','round');if(i===2){p.setAttribute('stroke-dasharray','0 .92');p.setAttribute('stroke-linecap','round')}g.append(p);return p}));
  const tulis=()=>{const a=P[N-1],q=P[N],r=-atan2(q.x-a.x,q.y-a.y);G.style.transform=`translate(${(a.x*u).toFixed(2)}px,${(a.y*u).toFixed(2)}px) rotate(${r.toFixed(4)}rad)`;
    const sr=max(-38,min(38,(a.x-a.px)*140))*.5;const y=ry+sr;K.style.setProperty('--ry',y.toFixed(2)+'deg');K.style.setProperty('--kx',(50+y*.9+r*60).toFixed(1)+'%');
    pita.forEach((ps,k)=>{const S=k?1:-1;let d='';const T=[];for(let i=0;i<N;i++){const t=i/(N-1),o=S*2.3*(1-t)**1.15;T.push([P[i].x+o,P[i].y])}
      d=`M${T[0][0].toFixed(3)} ${T[0][1].toFixed(3)}`;for(let i=1;i<N-1;i++)d+=`Q${T[i][0].toFixed(3)} ${T[i][1].toFixed(3)} ${((T[i][0]+T[i+1][0])/2).toFixed(3)} ${((T[i][1]+T[i+1][1])/2).toFixed(3)}`;d+=`L${T[N-1][0].toFixed(3)} ${(T[N-1][1]+.25).toFixed(3)}`;ps.forEach(p=>p.setAttribute('d',d))})};
  const ukur=()=>{const w=css('--W');u=stage.clientWidth/w;if(w===W)return tulis();W=w;H=css('--H');gx=css('--gx');gy=css('--gy');svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
    const atas=-3;seg=(gy-atas)/(N-1);pjg=css('--gh')*.72+css('--gk')*.5;P=[];for(let i=0;i<N;i++){const y=atas+seg*i;P.push({x:gx,y,px:gx,py:y})}P.push({x:gx,y:gy+pjg,px:gx,py:gy+pjg});tulis()};
  const langkah=()=>{for(let i=1;i<=N;i++){const p=P[i],k=i===N?.9965:.99;let vx=(p.x-p.px)*k,vy=(p.y-p.py)*k;const v=hypot(vx,vy);if(v>.5){vx*=.5/v;vy*=.5/v}p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy+115*LANGKAH*LANGKAH;if(p.y<-1&&i>2&&p.y<p.py)p.y=p.py}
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
  if('IntersectionObserver'in window)new IntersectionObserver(v=>{terlihat=v[v.length-1].isIntersecting;if(terlihat){if(!jatuh&&!calm){jatuh=true;P.forEach((p,i)=>{if(i){const k=i/N;p.x=p.px=gx+7*k*(css('--W')>40?1:-.7);p.y=p.py=-3+(p.y+3)*.62}})}go()}},{rootMargin:'0px 0px -12% 0px'}).observe($('punggung'))}
}
