{ /* ---------- Kamera cetak dan foto yang bisa dimainkan ---------- */
  // Daftar foto berasal dari content/site.json, bagian "kamera"
  const FOTO=JSON.parse(document.getElementById('data').textContent).kamera;
  if(FOTO.length){
  const $=i=>document.getElementById(i),stage=$('stage'),box=$('fotos'),cam=$('cam'),flash=$('flash'),sec=$('tentang');
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,R=Math.PI/180,{sin,cos,exp,hypot,min,max,abs}=Math;
  let G={},list=[],next=0,busy=false,run=false,last=0,ac;
  const css=n=>parseFloat(getComputedStyle(sec).getPropertyValue(n));
  function measure(){const old=G.W;G={W:css('--W'),H:css('--H'),cx:css('--cx'),cy:css('--cy'),cr:css('--cr')*R,k:css('--k')||1,pw:css('--pw')};G.u=stage.clientWidth/G.W;G.ph=G.pw*1.21;
    G.ox=G.W/2+G.cx;G.oy=G.H/2-G.cy;G.dx=-sin(G.cr);G.dy=cos(G.cr);G.rest=G.W>40?[43.7,33.6]:[15,76.2];
    const fx=5*G.k,fy=-3.05*G.k;flash.style.setProperty('--fx',(G.ox+fx*cos(G.cr)-fy*sin(G.cr))/G.W*100+'%');flash.style.setProperty('--fy',(G.oy+fx*sin(G.cr)+fy*cos(G.cr))/G.H*100+'%');
    if(old&&old!==G.W)list.forEach(f=>{f.x=G.rest[0]+(Math.random()-.5)*2;f.y=G.rest[1]+(Math.random()-.5)*2;f.goal=null});list.forEach(draw)}
  const el=(c,h='')=>{const d=document.createElement('div');d.className=c;d.innerHTML=h;return d};
  function make(){
    const {src,depan:ket,belakang:blk}=FOTO[next++%FOTO.length],n=el('foto','<div class="bay"></div><div class="kartu"><div class="sisi"><div class="isi"><img alt="" draggable="false"><div class="dev"></div></div><span class="ket"></span><div class="kilap"></div><div class="teduh"></div></div><div class="sisi blk"><svg class="ik" viewBox="0 0 24 24"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.760 0-3 .5-4.5 2-1.5-1.5-2.740-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.300 1.5 4.050 3 5.5l7 7Z"/></svg><span></span></div></div>');
    n.querySelector('img').src=src;n.querySelector('.ket').textContent=ket;n.style.setProperty('--kd',ket.length>15?.76:1);n.style.setProperty('--kb',blk.length>75?.8:blk.length>45?.9:1);n.querySelector('.blk span').textContent=blk;n.tabIndex=0;n.setAttribute('role','button');n.setAttribute('aria-label','Foto '+ket+'. Enter untuk membalik, panah kiri kanan untuk memutar.');
    const q=c=>n.querySelector(c),f={n,k:q('.kartu'),b:q('.bay'),d:q('.dev'),im:q('img'),g:q('.kilap'),t:q('.teduh'),x:0,y:0,r:0,vx:0,vy:0,vr:0,lift:0,lv:0,flip:0,fl:0,fv:0,tx:0,ty:0,dev:1,pt:new Map(),mode:'free',p:0};
    box.append(n);list.push(f);bind(f);if(list.length>5){const o=list.shift();o.n.style.transition='opacity .5s';o.n.style.opacity=0;setTimeout(()=>o.n.remove(),500)}return f}
  const restack=()=>list.forEach(draw);
  const front=f=>{list.splice(list.indexOf(f),1);list.push(f);restack()};
  const at=e=>{const b=stage.getBoundingClientRect();return[(e.clientX-b.left)/G.u,(e.clientY-b.top)/G.u]};
  function bind(f){const n=f.n;
    n.addEventListener('pointerdown',e=>{if(f.mode==='print')return;n.setPointerCapture(e.pointerId);const p=at(e);f.pt.set(e.pointerId,p);front(f);f.goal=null;f.t0=performance.now();f.mv=0;
      const dx=p[0]-f.x,dy=p[1]-f.y,c=cos(-f.r),s=sin(-f.r);f.gx=dx*c-dy*s;f.gy=dx*s+dy*c;f.hold=p;f.vx=f.vy=f.vr=0;go()});
    n.addEventListener('pointermove',e=>{if(!f.pt.has(e.pointerId))return;const p=at(e),o=f.pt.get(e.pointerId);f.mv+=hypot(p[0]-o[0],p[1]-o[1])*G.u;
      if(f.pt.size===2){const z=[...f.pt].find(q=>q[0]!==e.pointerId)[1];let a=Math.atan2(p[1]-z[1],p[0]-z[0])-Math.atan2(o[1]-z[1],o[0]-z[0]);a=Math.atan2(sin(a),cos(a));f.r+=a;f.x+=(p[0]-o[0])/2;f.y+=(p[1]-o[1])/2;f.hold=null}
      else f.hold=p;f.pt.set(e.pointerId,p);go()});
    const up=e=>{if(!f.pt.delete(e.pointerId))return;if(f.pt.size){const p=[...f.pt.values()][0],dx=p[0]-f.x,dy=p[1]-f.y,c=cos(-f.r),s=sin(-f.r);f.gx=dx*c-dy*s;f.gy=dx*s+dy*c;f.hold=p;return}
      f.hold=null;const v=hypot(f.vx,f.vy);if(v>110){f.vx*=110/v;f.vy*=110/v}f.vr=max(-9,min(9,f.vr));if(e.type==='pointerup'&&f.mv<7&&performance.now()-f.t0<450)turn(f);go()};
    n.addEventListener('pointerup',up);n.addEventListener('pointercancel',up);
    n.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();turn(f)}else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();f.vr+=(e.key==='ArrowLeft'?-1:1)*1.6;go()}})}
  const turn=f=>{f.flip+=180;f.lv+=5;go()};
  function draw(f){const u=G.u,l=f.lift;f.n.style.transform=`translate3d(${f.x*u}px,${f.y*u}px,0) rotate(${f.r}rad) scale(${1+l*.07})`;
    const px=f.x-G.ox,py=f.y-G.oy,qx=px*cos(-G.cr)-py*sin(-G.cr),qy=px*sin(-G.cr)+py*cos(-G.cr);
    // hanya foto yang sedang dicetak berada di balik kamera; foto lain selalu lewat di atasnya
    const over=f.mode!=='print'&&(f.hold||(abs(qx)<8.5*G.k+G.pw*.72&&abs(qy)<6.3*G.k+G.pw*.72));f.over=over;f.n.style.zIndex=(f.mode==='print'?30:over?50:1)+list.indexOf(f);
    const naik=over?max(0,1-max(abs(qx)/(8.5*G.k+3),abs(qy)/(5.4*G.k+3)))*1.6:0;f.k.style.transform=`rotateX(${f.tx}deg) rotateY(${f.fl+f.ty}deg)`;const w=max(.12,abs(cos((f.fl+f.ty)*R))),h=.22+l*1.5+min(1,naik*2)*.55,c=cos(-f.r),s=sin(-f.r),X=h*1.05,Y=h*.95;
    f.b.style.transform=`translate(${(X*c-Y*s)*u}px,${(X*s+Y*c)*u}px) scaleX(${w})`;f.b.style.opacity=.55-l*.22;
    f.g.style.backgroundPosition=`${50+f.r*70+f.ty*2.2+(f.fl%360)*.4+(f.x-G.W/2)*1.4}% 0`;
    f.d.style.opacity=f.dev;f.im.style.filter=f.dev>0?`saturate(${1-f.dev*.75}) contrast(${1-f.dev*.4}) brightness(${1+f.dev*.25})`:''}
  function step(dt){let on=false;
    for(const f of list){let a=false;
      if(f.mode==='print'){a=true;f.p+=dt;const T=2.7,q=max(0,min(1,f.p/T)),st=9,z=q*st,e=(Math.floor(z)+Math.min(1,(z%1)*1.5))/st; // motor bergerak sedikit demi sedikit
        const out=.2*G.k+e*(G.ph+1.35*G.k),jit=q<1?sin(f.p*95)*.018:0;f.x=G.ox+G.dx*out+jit;f.y=G.oy+G.dy*out;f.r=G.cr+jit*.05;
        cam.style.transform=q<1?`translate(${sin(f.p*88)*.45}px,${sin(f.p*71)*.35}px)`:'';
        const lip=6.15*G.k,topEdge=out-G.ph/2,sh=max(0,lip-topEdge+2.7*G.k);f.t.style.height=sh/G.ph*100+'%';f.t.style.opacity=1;
        if(f.p>T+.35){f.mode='free';busy=false;cam.style.transform='';f.goal=[G.rest[0]+(Math.random()-.5)*(G.W>40?3.6:2),G.rest[1]+(Math.random()-.5)*2,(Math.random()-.5)*.5];f.lv=4}}
      else{
        const sh=+f.t.style.opacity;if(sh>0){f.t.style.opacity=max(0,sh-dt*2.6);a=true}
        if(f.hold){a=true;const c=cos(f.r),s=sin(f.r),rx=f.gx*c-f.gy*s,ry=f.gx*s+f.gy*c,k=1-exp(-dt*40),dx=(f.hold[0]-f.x-rx)*k,dy=(f.hold[1]-f.y-ry)*k; // kertas ikut berputar bila ditarik dari tepi
          const da=(rx*dy-ry*dx)/(rx*rx+ry*ry+G.pw*G.pw*.16),r2=f.r+da,c2=cos(r2),s2=sin(r2),nx=f.x+rx+dx-(f.gx*c2-f.gy*s2),ny=f.y+ry+dy-(f.gx*s2+f.gy*c2),m=1-exp(-dt*22);
          f.vx+=((nx-f.x)/dt-f.vx)*m;f.vy+=((ny-f.y)/dt-f.vy)*m;f.vr+=(da/dt-f.vr)*m;f.x=nx;f.y=ny;f.r=r2}
        else if(f.pt.size<2){
          if(f.goal){const[gx,gy,gr]=f.goal;f.vx+=((gx-f.x)*46-f.vx*10.5)*dt;f.vy+=((gy-f.y)*46-f.vy*10.5)*dt;f.vr+=((gr-f.r)*34-f.vr*7)*dt;if(hypot(gx-f.x,gy-f.y)<.02&&hypot(f.vx,f.vy)<.05&&abs(f.vr)<.02)f.goal=null}
          else{const d=exp(-dt*5.2);f.vx*=d;f.vy*=d;f.vr*=exp(-dt*4.2)}
          f.x+=f.vx*dt;f.y+=f.vy*dt;f.r+=f.vr*dt;const mx=G.pw*.42,my=G.ph*.42,y0=G.W>40?12:10;
          if(f.x<mx){f.x=mx;f.vx*=-.3}if(f.x>G.W-mx){f.x=G.W-mx;f.vx*=-.3}if(f.y<y0){f.y=y0;f.vy*=-.3}if(f.y>G.H-my-2){f.y=G.H-my-2;f.vy*=-.3}}
        const gl=f.hold||f.pt.size?1:0;f.lv+=((gl-f.lift)*150-f.lv*17)*dt;f.lift=max(-.05,f.lift+f.lv*dt);
        f.fv+=((f.flip-f.fl)*62-f.fv*11)*dt;f.fl+=f.fv*dt;if(abs(f.flip-f.fl)<.05&&abs(f.fv)<.5){f.fl=f.flip;f.fv=0}
        const c=cos(-f.r),s=sin(-f.r),lx=f.vx*c-f.vy*s,ly=f.vx*s+f.vy*c,k=1-exp(-dt*10);f.ty+=(max(-24,min(24,lx*.42))-f.ty)*k;f.tx+=(max(-20,min(20,-ly*.36))-f.tx)*k;
        if(gl||f.goal||hypot(f.vx,f.vy)>.03||abs(f.vr)>.004||abs(f.lift)>.002||abs(f.lv)>.02||f.fl!==f.flip||abs(f.tx)+abs(f.ty)>.06)a=true}
      if(f.dev>0&&(f.mode!=='print'||f.p>1.2)){f.dev=max(0,f.dev-dt/4.6);a=true}
      if(a){on=true;draw(f)}}
    return on}
  function loop(t){const dt=min(.032,(t-last)/1000||.016);last=t;if(step(dt))requestAnimationFrame(loop);else run=false}
  const go=()=>{if(!run){run=true;last=performance.now();requestAnimationFrame(loop)}};
  function sound(){try{ac??=new(window.AudioContext||webkitAudioContext)();ac.resume();const t=ac.currentTime,len=3.1*ac.sampleRate|0,b=ac.createBuffer(1,len,ac.sampleRate),d=b.getChannelData(0);
    for(let i=0;i<len;i++){const s=i/ac.sampleRate,cl=exp(-s*90)+exp(-abs(s-.09)*130)*.7,m=s>.3&&s<3?(.5+.5*Math.sign(sin(s*2*Math.PI*3.3)))*.5+.35:0;d[i]=(Math.random()*2-1)*cl*.5+m*(sin(s*2*Math.PI*148)*.05+sin(s*2*Math.PI*297)*.03+(Math.random()*2-1)*.022)}
    const n=ac.createBufferSource(),g=ac.createGain();n.buffer=b;g.gain.value=.5;n.connect(g).connect(ac.destination);n.start(t)}catch{}}
  function shoot(loud){if(busy)return;if(loud)sound();flash.classList.remove('go');void flash.offsetWidth;flash.classList.add('go');const f=make();
    // foto lama menyingkir supaya jalur cetak kosong
    const tmp=G.W>40?[[36.8,37.6,-.32],[50.6,38.6,.3],[36.2,30,-.16],[51.6,30.4,.2]]:[[8,79.6,-.28],[22.4,79.8,.26],[7.4,73,-.16],[23,72.6,.18]];
    if(!calm)list.slice(0,-1).forEach((o,i)=>{if(!o.pt.size&&(o.over||hypot(o.x-G.rest[0],o.y-G.rest[1])<6.5)){const q=tmp[i%4];o.goal=[q[0],q[1],q[2]+(o.r-q[2]>Math.PI?6.283:o.r-q[2]<-Math.PI?-6.283:0)]}});
    if(calm){f.x=G.rest[0]+(Math.random()-.5)*3;f.y=G.rest[1]+(Math.random()-.5)*2;f.r=(Math.random()-.5)*.4;f.dev=0;f.t.style.opacity=0;draw(f);return}
    busy=true;f.mode='print';f.p=-.35;f.x=G.ox;f.y=G.oy;f.r=G.cr;f.n.style.visibility='visible';draw(f);go()}
  measure();const ro=new ResizeObserver(measure);ro.observe(stage);
  { const f=make();f.x=G.rest[0]-(G.W>40?.8:0);f.y=G.rest[1]+.6;f.r=-.13;f.dev=0;f.t.style.opacity=0;draw(f) }
  $('press').onclick=()=>shoot(true);
  const see=new IntersectionObserver(es=>{if(es[0].isIntersecting){see.disconnect();if(!calm)setTimeout(()=>shoot(false),500)}},{threshold:.6});see.observe($('press'));
  }
}
