// Kartu gantung 3D: tali kain stroberi, cincin dan pengait logam, kartu di dalam plastik, dan hiasan gantungan kunci.
// Pengait dan hiasan dibuat di Blender.
// Gerakannya dihitung di map.js. Berkas ini hanya menggambar, dan hanya saat kartu bergerak.
import * as T from 'three';
import PENGAIT from './pengait.js';
const {sin,cos,min,max,PI,hypot,round}=Math;
const kanvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const kotak=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)};
const muatGambar=s=>new Promise(r=>{if(!s)return r(null);const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=s});
const piknik=(c,x,y,w,h,s,a='#fff')=>{c.save();c.fillStyle=a;c.globalAlpha=.34;for(let i=0;i*s<w;i+=2)c.fillRect(x+i*s,y,s,h);for(let j=0;j*s<h;j+=2)c.fillRect(x,y+j*s,w,s);c.restore()};
const muatTeks=(c,t,lebar,font,besar,kecil)=>{let u=besar;for(;u>kecil;u-=2){c.font=font(u);if(c.measureText(t).width<=lebar)break}c.font=font(u);return u};
const pecah=(c,t,lebar)=>{const o=[];let b='';for(const k of t.split(/\s+/)){const n=b?b+' '+k:k;if(b&&c.measureText(n).width>lebar){o.push(b);b=k}else b=n}if(b)o.push(b);return o};

// Muka kartu digambar dari data yang sama dengan halaman
function depan(d,foto,W,H){const[k,c]=kanvas(W,H);c.fillStyle='#fffdfc';c.fillRect(0,0,W,H);const hp=H*.40;
  const g=c.createLinearGradient(0,0,W,hp);g.addColorStop(0,'#ff6fa8');g.addColorStop(1,'#f43f8b');c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.lineTo(W,0);c.lineTo(W,hp*.82);c.quadraticCurveTo(W/2,hp*1.22,0,hp*.82);c.fill();c.save();c.clip();piknik(c,0,0,W,hp*1.1,W/14);c.restore();
  const fw=W*.60,fh=H*.475,fx=(W-fw)/2,fy=H*.075,r=W*.05;c.save();c.shadowColor='#6b0f3c66';c.shadowBlur=26;c.shadowOffsetY=10;c.fillStyle='#fff';kotak(c,fx-12,fy-12,fw+24,fh+24,r+10);c.fill();c.restore();
  c.save();kotak(c,fx,fy,fw,fh,r);c.clip();c.fillStyle='#ffc6dc';c.fillRect(fx,fy,fw,fh);
  if(foto){const s=max(fw/foto.width,fh/foto.height),w=foto.width*s,h=foto.height*s;c.imageSmoothingQuality='high';c.drawImage(foto,fx+(fw-w)/2,fy+(fh-h)*.18,w,h)}else{c.fillStyle='#fff';c.font=`800 ${fh*.6}px Funnel`;c.textAlign='center';c.textBaseline='middle';c.fillText(d.nama[0]||'?',W/2,fy+fh/2)}c.restore();
  c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#17101d';c.letterSpacing='-2px';const F=u=>`800 ${u}px Funnel, Arial, sans-serif`;let y=H*.665,baris=[d.nama];
  c.font=F(W*.118);if(c.measureText(d.nama).width>W*.88)baris=pecah(c,d.nama,W*.80).slice(0,2);const u=min(...baris.map(b=>muatTeks(c,b,W*.88,F,W*.118,W*.06)));c.font=F(u);for(const b of baris){c.fillText(b,W/2,y);y+=u*1.0}
  c.letterSpacing='0px';const P=v=>`700 ${v}px Host, Arial, sans-serif`,pu=muatTeks(c,d.peran,W*.78,P,W*.052,W*.034),pw=c.measureText(d.peran).width+W*.09,ph=pu*1.95;y+=H*.012-u*.45;c.fillStyle='#ffe1ed';kotak(c,(W-pw)/2,y,pw,ph,ph/2);c.fill();c.fillStyle='#a30f52';c.textBaseline='middle';c.fillText(d.peran,W/2,y+ph*.53);
  c.fillStyle='#f43f8b';c.fillRect(0,H*.945,W,H*.055);c.save();c.beginPath();c.rect(0,H*.945,W,H*.055);c.clip();piknik(c,0,H*.945,W,H*.055,W/28);c.restore();return k}
function belakang(d,W,H){const[k,c]=kanvas(W,H);c.fillStyle='#ffd9e8';c.fillRect(0,0,W,H);piknik(c,0,0,W,H,W/10,'#ff5d9f');
  c.fillStyle='#fffdfc';kotak(c,W*.09,H*.12,W*.82,H*.76,W*.06);c.fill();c.textAlign='center';c.textBaseline='middle';c.fillStyle='#f0387f';c.font=`400 ${W*.27}px Spidol, cursive`;c.save();c.translate(W/2,H*.265);c.rotate(-.08);c.fillText('Halo!',0,0);c.restore();
  let y=H*.45;for(const[a,b]of[['Status',d.status],['Lokasi',d.lokasi],['Email',d.email]]){if(!b)continue;c.fillStyle='#7a6578';c.font=`500 ${W*.045}px Host, Arial, sans-serif`;c.fillText(a,W/2,y);c.fillStyle='#17101d';const f=u=>`700 ${u}px Host, Arial, sans-serif`;const u=muatTeks(c,b,W*.72,f,W*.056,W*.036);c.fillText(b,W/2,y+u*1.15);y+=H*.135}return k}
const hati=(c,x,y,k,w)=>{c.save();c.translate(x,y);c.scale(k,k);c.fillStyle=w;c.beginPath();c.moveTo(0,17);c.bezierCurveTo(-32,-4,-15,-25,0,-9);c.bezierCurveTo(15,-25,32,-4,0,17);c.fill();c.restore()};
const stroberi=(c,x,y,k)=>{c.save();c.translate(x,y);c.scale(k,k);const g=c.createRadialGradient(-9,-8,4,0,4,34);g.addColorStop(0,'#ff7f97');g.addColorStop(.5,'#f0405f');g.addColorStop(1,'#cf2145');c.fillStyle=g;c.beginPath();c.moveTo(0,34);c.bezierCurveTo(-20,25,-32,2,-26,-12);c.bezierCurveTo(-21,-23,-8,-20,0,-16);c.bezierCurveTo(8,-20,21,-23,26,-12);c.bezierCurveTo(32,2,20,25,0,34);c.fill();
  c.fillStyle='#ffe3a6';for(const[a,b]of[[-13,-4],[0,-3],[13,-4],[-7,8],[7,8],[0,19],[-17,7],[17,7]]){c.beginPath();c.ellipse(a,b,1.9,3,0,0,7);c.fill()}c.fillStyle='#6db36a';for(let i=0;i<5;i++){c.save();c.translate(0,-16);c.rotate((i-2)*.62);c.beginPath();c.ellipse(0,-7,4.6,10.5,0,0,7);c.fill();c.restore()}c.restore()};
const daisi=(c,x,y,k)=>{c.save();c.translate(x,y);c.scale(k,k);c.fillStyle='#ffa3c4';for(let i=0;i<7;i++){c.save();c.rotate(i*PI*2/7);c.beginPath();c.ellipse(0,-11,5.4,9.5,0,0,7);c.fill();c.restore()}c.fillStyle='#ffd24d';c.beginPath();c.arc(0,0,6.4,0,7);c.fill();c.restore()};
// Tali kain krem dengan stroberi, nama, dan jahitan di tepinya
function kain(nama){const W=256,H=2048,[k,c]=kanvas(W,H);c.fillStyle='#fff4ec';c.fillRect(0,0,W,H);c.fillStyle='#ffc7da';c.fillRect(0,0,20,H);c.fillRect(W-20,0,20,H);c.fillStyle='#fff';for(let y=0;y<H;y+=16){c.fillRect(0,y,20,8);c.fillRect(W-20,y,20,8)}
  c.fillStyle='#fff4ec';for(let y=8;y<H;y+=32)for(const x of[20,W-20]){c.beginPath();c.arc(x,y,9,0,7);c.fill()}c.strokeStyle='#f285ab';c.lineWidth=3.4;c.setLineDash([13,9]);for(const x of[42,W-42]){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}
  const t=nama.split(/\s+/).slice(0,2).join(' ').toLowerCase(),f=u=>`400 ${u}px Instrumen, Georgia, serif`;c.textAlign='center';c.textBaseline='middle';const u=muatTeks(c,t,430,f,94,50);
  for(const o of[0,H/2]){stroberi(c,W/2,o+95,1.62);daisi(c,W/2,o+212,1.45);stroberi(c,W/2,o+330,1.62);hati(c,W/2,o+432,.82,'#ff8db4');c.save();c.translate(W/2,o+710);c.rotate(PI/2);c.font=`italic ${f(u)}`;c.fillStyle='#e0447d';c.fillText(t,0,4);c.restore();hati(c,W/2,o+978,.82,'#ff8db4')}
  // Anyaman halus
  c.globalAlpha=.05;c.setLineDash([]);c.lineWidth=2;for(let y=-W;y<H;y+=6){c.strokeStyle=y%12?'#7a3b52':'#fff';c.beginPath();c.moveTo(0,y);c.lineTo(W,y+90);c.stroke()}c.globalAlpha=1;return k}
// Ujung tali: kulit pink dengan jahitan
function kulit(){const W=256,H=300,[k,c]=kanvas(W,H);c.fillStyle='#f79dc0';c.fillRect(0,0,W,H);for(let i=0;i<5200;i++){c.fillStyle=Math.random()<.5?'#ffffff16':'#8a2a5016';const r=1+Math.random()*2.2;c.beginPath();c.arc(Math.random()*W,Math.random()*H,r,0,7);c.fill()}const j=(o,w)=>{c.strokeStyle=w;c.lineWidth=5;c.lineCap='round';c.setLineDash([15,12]);c.beginPath();c.roundRect(22,22+o,W-44,H-44,16);c.stroke()};j(2.5,'#a83a6a90');j(0,'#fff2f7');c.setLineDash([]);hati(c,W/2,H/2,1.5,'#fff2f7');return k}
const teks=(k,a=8)=>{const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.anisotropy=a;return t};
const bulat=(w,h,r,y0,lubang)=>{const s=new T.Shape(),x=w/2,b=y0-h;s.moveTo(-x+r,b);s.lineTo(x-r,b);s.absarc(x-r,b+r,r,-PI/2,0);s.lineTo(x,y0-r);s.absarc(x-r,y0-r,r,0,PI/2);s.lineTo(-x+r,y0);s.absarc(-x+r,y0-r,r,PI/2,PI);s.lineTo(-x,b+r);s.absarc(-x+r,b+r,r,PI,1.5*PI);if(lubang)s.holes.push(lubang);return s};
const rata=(g,w,h,y0)=>{const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/w+.5,(p.getY(i)-(y0-h))/h);return g};

// Lingkungan pantulan: langit terang, rumput, dan dua jendela cahaya
function langit(R){const s=new T.Scene(),B=(c,i,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  s.add(new T.Mesh(new T.SphereGeometry(40,32,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){float y=p.y;vec3 a=mix(vec3(.34,.27,.31),vec3(.30,.42,.66),smoothstep(0.,.8,y));a=mix(a,vec3(.05,.09,.03),smoothstep(.02,-.4,y));a*=.75+.5*smoothstep(-.2,.9,-p.x);gl_FragColor=vec4(a,1.);}'})));
  B('#fff6ea',8,-15,17,13,12,8);B('#ffffff',5,18,5,9,3,20);B('#ffd6e6',1.6,3,-17,12,16,4);B('#1a1018',.2,9,14,10,7,9);B('#160e16',.2,-17,-2,8,5,16);B('#1c1220',.25,3,-6,20,14,3);
  const p=new T.PMREMGenerator(R),e=p.fromScene(s,.02).texture;p.dispose();return e}

export async function siapkan({wadah,data,ukuran:{gw,gh,panjang,skala}}){
  const cv=document.createElement('canvas');cv.className='kanvas3d';
  const R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'low-power'});R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.NoToneMapping;R.setClearColor(0,0);
  await Promise.all(['800 40px Funnel','700 40px Host','500 40px Host','400 40px Spidol','italic 400 40px Instrumen'].map(f=>document.fonts.load(f).catch(()=>0)));
  const[foto,gk,gb,gh_]=await Promise.all([data.foto,new URL('../img/hias-kalkulator.webp',import.meta.url).href,new URL('../img/hias-bintang.webp',import.meta.url).href,new URL('../img/hias-hati.webp',import.meta.url).href].map(muatGambar)),bin=Uint8Array.from(atob(PENGAIT),c=>c.charCodeAt(0)).buffer;
  const SB=new T.Scene(),S=new T.Scene(),env=S.environment=langit(R),kam=new T.PerspectiveCamera(20,1,10,300);
  S.add(new T.HemisphereLight('#ffffff','#f8e8ef',1.05));const L=new T.DirectionalLight('#fff6ea',1.6);L.position.set(-5,8,13);S.add(L);
  // Pengait dari Blender
  const kep=new Uint32Array(bin,0,4);let o=16;const logam=new T.MeshStandardMaterial({color:'#e4e1ea',metalness:1,roughness:.2,envMapIntensity:1.35});
  const bagian=n=>{const v=kep[n*2],i=kep[n*2+1],g=new T.BufferGeometry(),p=new Int16Array(bin,o,v*3),q=new Float32Array(v*3);for(let k=0;k<q.length;k++)q[k]=p[k]/8192;o+=v*6;o+=(4-o%4)%4;const nn=new Int8Array(bin,o,v*4),m=new Float32Array(v*3);for(let k=0;k<v;k++)for(let j=0;j<3;j++)m[k*3+j]=nn[k*4+j]/127;o+=v*4;if(!n)for(let k=0;k<v;k++){const j=k*3;if(q[j+1]>-.55&&Math.abs(m[j+2])>.6){const a=m[j]+q[j]*.75,b=m[j+1]+(q[j+1]+.12)*1.1,c=m[j+2],l=hypot(a,b,c);m[j]=a/l;m[j+1]=b/l;m[j+2]=c/l}} // muka penjepit dibuat sedikit cembung
    const x=new Uint16Array(bin,o,i);o+=i*2;o+=(4-o%4)%4;g.setAttribute('position',new T.BufferAttribute(q,3));g.setAttribute('normal',new T.BufferAttribute(m,3));g.setIndex(new T.BufferAttribute(x,1));return new T.Mesh(g,logam)};
  // Tiga bagian yang bersambung: ujung tali, pengait, dan kartu. Pengait dan kartu berputar bersama di porosnya.
  const GU=new T.Group(),GP=new T.Group(),GK=new T.Group(),YP=new T.Group(),YK=new T.Group(),Y=new T.Group();S.add(GU,GP,GK);GP.add(YP);GK.add(YK);YK.add(Y);
  bagian(0);const B=bagian(1);B.position.y=.35;YP.add(B);
  const cincin=new T.Mesh(new T.TorusGeometry(.62,.085,14,56),logam);cincin.rotation.y=.42;cincin.scale.z=1;GP.add(cincin);
  {const w=1.62,h=1.72,g=rata(new T.ExtrudeGeometry(bulat(w-.1,h-.1,.2,.2),{depth:.12,bevelSize:.05,bevelThickness:.06,bevelSegments:4,curveSegments:8}),w,h,.25),m=new T.Mesh(g,new T.MeshStandardMaterial({map:teks(kulit()),roughness:.62,envMapIntensity:.7}));m.position.z=.02;GU.add(m)}
  // Kartu dan plastiknya
  const pw=gw+.62,ph=gh+1.72,y0=-2.02,cy=y0-1.32,cw=gw,TW=720,TH=round(TW*gh/gw),r=.42;
  const slot=new T.Path(),sw=1.05,sh=.27,sy=y0-.66;slot.moveTo(-sw+sh,sy-sh);slot.lineTo(sw-sh,sy-sh);slot.absarc(sw-sh,sy,sh,-PI/2,PI/2);slot.lineTo(-sw+sh,sy+sh);slot.absarc(-sw+sh,sy,sh,PI/2,1.5*PI);Y.position.y=-sy;
  const tepi=new T.Mesh(new T.ExtrudeGeometry(bulat(cw-.06,gh-.06,r,cy-.03),{depth:.05,bevelSize:.03,bevelThickness:.02,bevelSegments:2,curveSegments:10}),new T.MeshStandardMaterial({color:'#fff4f8',roughness:.5}));tepi.position.z=-.045;Y.add(tepi);
  const muka=(k,b)=>{const t=teks(k),m=new T.Mesh(rata(new T.ShapeGeometry(bulat(cw,gh,r,cy),10),cw,gh,cy),new T.MeshStandardMaterial({map:t,emissiveMap:t,emissive:'#ffffff',emissiveIntensity:.07,roughness:.55,envMapIntensity:.4}));if(b){m.rotation.y=PI;m.position.z=-.08}else m.position.z=.035;return m};Y.add(muka(depan(data,foto,TW,TH)),muka(belakang(data,TW,TH),1));
  const plastik=new T.MeshPhysicalMaterial({color:'#ffffff',transparent:true,opacity:.045,roughness:.2,depthWrite:false,side:T.DoubleSide,envMapIntensity:.6});
  const lembar=new T.Mesh(new T.ShapeGeometry(bulat(pw,ph,.62,y0,slot),14),plastik);lembar.position.z=.07;lembar.renderOrder=3;Y.add(lembar);
  // Bagian atas plastik yang kosong dibuat agak buram, seperti vinil
  const lidah=new T.Mesh(new T.ShapeGeometry(bulat(pw-.1,1.42,.55,y0-.02,slot),14),new T.MeshStandardMaterial({color:'#fff5fa',transparent:true,opacity:.66,roughness:.35,envMapIntensity:.7,depthWrite:false,side:T.DoubleSide}));lidah.position.z=.02;lidah.renderOrder=2;Y.add(lidah);
  // Las tepi plastik dan tepi lubang: sedikit lebih tebal, jadi menangkap cahaya
  const las=(luar,dalam)=>{luar.holes.push(dalam);const m=new T.Mesh(new T.ExtrudeGeometry(luar,{depth:.10,bevelSize:.035,bevelThickness:.035,bevelSegments:3,curveSegments:12}),new T.MeshPhysicalMaterial({color:'#fff7fb',transparent:true,opacity:.42,roughness:.16,envMapIntensity:1.5,clearcoat:1}));m.position.z=-.05;m.renderOrder=4;Y.add(m)};
  las(bulat(pw,ph,.62,y0),new T.Path(bulat(pw-.26,ph-.26,.5,y0-.13).getPoints(12)));{const lu=new T.Shape(),a=sw+.13,h=sh+.13;lu.moveTo(-a+h,sy-h);lu.lineTo(a-h,sy-h);lu.absarc(a-h,sy,h,-PI/2,PI/2);lu.lineTo(-a+h,sy+h);lu.absarc(-a+h,sy,h,PI/2,1.5*PI);las(lu,slot)}
  // Kilap plastik: permukaannya sedikit bergelombang supaya pantulannya tidak rata
  const kilap=new T.MeshStandardMaterial({color:'#2e2e34',metalness:1,roughness:.22,transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,depthWrite:false,envMapIntensity:.55});
  for(const s of[1,-1]){const g=new T.PlaneGeometry(pw-.3,gh+.12,22,30),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,.035*sin(x*.9+y*.35)+.022*sin(y*1.25-x*.5)+.012*sin(x*2.3+1))}g.computeVertexNormals();const m=new T.Mesh(g,kilap);m.position.set(0,cy-gh/2,.13*s);if(s<0)m.rotation.y=PI;m.renderOrder=5;Y.add(m)}
  // Pita: dua helai dari gantungan ke penjepit, terpuntir di atas dan rata di bawah
  const M=30,LB=1.34,tk=teks(kain(data.nama));tk.wrapS=tk.wrapT=T.RepeatWrapping;
  const mk=new T.MeshStandardMaterial({map:tk,roughness:.8,side:T.DoubleSide,envMapIntensity:.45}),[kb,cb]=kanvas(64,4);{const g=cb.createLinearGradient(0,0,64,0);[[0,'#2a041800'],[.5,'#2a0418ff'],[1,'#2a041800']].forEach(x=>g.addColorStop(...x));cb.fillStyle=g;cb.fillRect(0,0,64,4)}
  const mb=new T.MeshBasicMaterial({map:teks(kb,1),transparent:true,vertexColors:true,opacity:.42,depthWrite:false,depthTest:false,side:T.DoubleSide});
  const helai=()=>{const g=new T.BufferGeometry(),ix=[],uv=[],wr=[];for(let i=0;i<=M;i++){uv.push(1,-i/M*panjang/(LB*8),0,-i/M*panjang/(LB*8));const t=min(1,(1-i/M)/.3);wr.push(1,1,1,t,1,1,1,t);if(i<M){const a=i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3)}}g.setAttribute('position',new T.BufferAttribute(new Float32Array((M+1)*6),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(wr,4));g.setIndex(ix);return g};
  const H=[-1,1].map(s=>{const m=new T.Mesh(helai(),mk),b=new T.Mesh(helai(),mb);m.frustumCulled=b.frustumCulled=false;b.renderOrder=-2;S.add(m);SB.add(b);return{s,m,b}});
  // Bayangan kartu di atas laptop
  const[kc,cc]=kanvas(256,round(256*(ph+5)/(pw+5)));{const f=256/(pw+5);cc.shadowColor='#2a0418';cc.shadowBlur=1.5*f;cc.shadowOffsetX=1000;cc.fillStyle='#000';kotak(cc,2.7*f-1000,2.7*f,(pw-.4)*f,(ph-.4)*f,.6*f);cc.fill()}
  const by=new T.Mesh(new T.PlaneGeometry(pw+5,ph+5),new T.MeshBasicMaterial({map:teks(kc,1),transparent:true,opacity:.5,depthTest:false,depthWrite:false})),GB=new T.Group();by.position.y=y0-ph/2-sy;by.renderOrder=-3;GB.add(by);SB.add(GB); // bayangan digambar lebih dulu supaya tidak menimpa kartu

  const titik=(P,t)=>{const n=P.length-1,f=t*n,i=min(n-1,f|0),k=f-i,a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(n,i+2)],h=(a,b,c,d)=>.5*(2*b+(c-a)*k+(2*a-5*b+4*c-d)*k*k+(3*b-a-3*c+d)*k*k*k);return[h(a.x,b.x,c.x,d.x),h(a.y,b.y,c.y,d.y)]};
  // Hiasan: gambar hasil render Blender, digantung dengan rantai kecil
  const hias=[[gk,.80,4.6,5.4,1.72],[gb,.66,3,3.4,1.24],[gh_,.60,3,3.4,.74]].map(([i,k,w,h,mata],n)=>{if(!i)return null;const c=kanvas(i.width,i.height);c[1].drawImage(i,0,0);const t=teks(c[0]),g=new T.PlaneGeometry(w*k,h*k);g.translate(0,-mata*k,0);
    const m=new T.Mesh(g,new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false})),b=new T.Mesh(g,new T.MeshBasicMaterial({map:t,color:'#2a0418',transparent:true,opacity:.34,depthTest:false,depthWrite:false}));m.renderOrder=10+n;b.renderOrder=-1;S.add(m);SB.add(b);return{m,b,pjg:(mata+.35)*k}});
  const RN=5,rantai=new T.InstancedMesh(new T.TorusGeometry(.12,.036,8,18),logam,RN*3),O=new T.Object3D();rantai.frustumCulled=false;rantai.renderOrder=9;S.add(rantai);
  const sudut=(a,b)=>Math.atan2(b.x-a.x,b.y-a.y);
  function gambarkan({tali,cincin:R0,lubang:c0,bawah:b0,hias:HS,ry}){const n=tali.length-1,e=tali[n],k=skala(),lb=LB*k,ru=sudut(tali[n-1],e)*.35+sudut(e,R0)*.65,rp=sudut(R0,c0),rk=sudut(c0,b0);
    GU.position.set(e.x,-e.y,0);GU.rotation.z=ru;GP.position.set(R0.x,-R0.y,.02);GP.rotation.z=rp;GK.position.set(c0.x,-c0.y,0);GK.rotation.z=rk;for(const g of[GU,GP,GK,GB])g.scale.setScalar(k);YP.rotation.y=YK.rotation.y=ry;
    GB.position.set(c0.x+.75,-c0.y-1.15,-.6);GB.rotation.z=rk;by.scale.x=max(.12,Math.abs(cos(ry)));
    let q=0;hias.forEach((h,i)=>{const p=HS[i];if(!h||!p)return;const l=hypot(R0.x-c0.x,R0.y-c0.y)||1,ux=(c0.x-R0.x)/l,uy=(c0.y-R0.y)/l,a=[.35,.95,.6][i],ax=R0.x+(ux*cos(a)*.62-(-uy)*sin(a)*.62*p.s)*k,ay=R0.y+(uy*cos(a)*.62-ux*sin(a)*.62*p.s)*k;
      // Titik gantung hiasan ada di antara cincin dan titik beratnya
      let dx=p.x-ax,dy=p.y-ay;const d=hypot(dx,dy)||1,tegak=max(.0,1-h.pjg*k/d),mx=ax+dx*tegak,my=ay+dy*tegak,rot=Math.atan2(dx*.5,dy);
      const z=.62+i*.05;h.m.position.set(mx,-my,z);h.m.rotation.z=rot;h.m.scale.setScalar(k);h.b.position.set(mx+.38,-my-.55,0);h.b.rotation.z=rot;h.b.scale.setScalar(k);
      const rl=hypot(mx-ax,my-ay),jm=min(RN,max(1,round(rl/(.17*k)))),ar=Math.atan2(-(my-ay),mx-ax);for(let j=0;j<RN;j++){const t=(j+.5)/jm;if(j<jm){O.position.set(ax+(mx-ax)*t,-(ay+(my-ay)*t),z-.12);O.rotation.set(j%2?1.25:.15,0,0);O.rotation.order='ZXY';O.rotation.z=ar;O.scale.set(k*1.12,k*.82,k)}else O.scale.setScalar(0);O.updateMatrix();rantai.setMatrixAt(q++,O.matrix)}});
    while(q<RN*3){O.scale.setScalar(0);O.updateMatrix();rantai.setMatrixAt(q++,O.matrix)}rantai.instanceMatrix.needsUpdate=true;
    const C=[];for(let i=0;i<=M;i++)C.push(titik(tali,i/M));
    for(const{s,m,b}of H){const p=m.geometry.attributes.position,q=b.geometry.attributes.position;
      for(let i=0;i<=M;i++){const t=i/M,e=C[min(M,i+1)],f=C[max(0,i-1)];let dx=e[0]-f[0],dy=-(e[1]-f[1]);const l=hypot(dx,dy)||1;dx/=l;dy/=l;const nx=-dy,ny=dx,g=s*.78*k*(1-t)**1.2,pt=max(0,1-t/.8),w=1.0*pt**1.4*s+.10*sin(t*7+s)*(1-t),cw=cos(w)*lb/2,sw=sin(w)*lb/2,x=C[i][0]-nx*g,y=-C[i][1]-ny*g,z=.05*s*(t>.6?1:t/.6)+.24*(1-t)+(s>0?.03:0);
        p.setXYZ(i*2,x+nx*cw,y+ny*cw,z+sw);p.setXYZ(i*2+1,x-nx*cw,y-ny*cw,z-sw);const v=max(.5,cw*1.4),j=.32+.36*t;q.setXYZ(i*2,x+nx*v+j,y+ny*v-j*1.55,-.5);q.setXYZ(i*2+1,x-nx*v+j,y-ny*v-j*1.55,-.5)}
      p.needsUpdate=q.needsUpdate=true;m.geometry.computeVertexNormals()}
    R.autoClear=true;R.render(SB,kam);R.autoClear=false;R.render(S,kam)}
  let kunci='';
  return{cv,atur({x,y,w,h},u){const k=[x,y,w,h,u].join();if(k===kunci)return;kunci=k;const D=62;cv.style.cssText=`left:${x*u}px;top:${y*u}px;width:${w*u}px;height:${h*u}px`;const pr=min(devicePixelRatio||1,2,Math.sqrt((innerWidth<1100?1.5e6:3e6)/(w*h*u*u)));R.setPixelRatio(pr);R.setSize(w*u,h*u,false);kam.aspect=w/h;kam.fov=2*Math.atan(h/2/D)*180/PI;kam.position.set(x+w/2,-(y+h/2),D);kam.updateProjectionMatrix()},gambarkan,pasang(){wadah.replaceWith(cv)},R}
}
