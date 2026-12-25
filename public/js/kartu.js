// Kartu gantung 3D: pita kain, pengait logam (model Blender), dan kartu di dalam plastik.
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
function kain(nama){const[k,c]=kanvas(128,1024);const g=c.createLinearGradient(0,0,128,0);[[0,'#c3185f'],[.07,'#f04a8d'],[.5,'#ff64a0'],[.93,'#f04a8d'],[1,'#c3185f']].forEach(x=>g.addColorStop(...x));c.fillStyle=g;c.fillRect(0,0,128,1024);
  c.globalAlpha=.16;for(let y=-128;y<1024;y+=5){c.strokeStyle=y%10?'#fff':'#7a0b3c';c.lineWidth=1.6;c.beginPath();c.moveTo(0,y);c.lineTo(128,y+44);c.stroke()}c.globalAlpha=.75;c.strokeStyle='#ffd3e4';c.setLineDash([9,7]);c.lineWidth=2.4;for(const x of[13,115]){c.beginPath();c.moveTo(x,0);c.lineTo(x,1024);c.stroke()}c.globalAlpha=1;
  c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';const f=u=>`800 ${u}px Funnel, Arial, sans-serif`,t=nama.split(/\s+/).slice(0,2).join(' ').toLowerCase(),u=muatTeks(c,t,330,f,62,30);for(const y of[256,768]){c.save();c.translate(64,y);c.rotate(PI/2);c.font=f(u);c.fillText(t,0,4);c.translate(256,0);c.scale(1.15,1.15);c.beginPath();c.moveTo(0,17);c.bezierCurveTo(-32,-4,-15,-25,0,-9);c.bezierCurveTo(15,-25,32,-4,0,17);c.fill();c.restore()}return k}
const teks=(k,a=8)=>{const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.anisotropy=a;return t};
const bulat=(w,h,r,y0,lubang)=>{const s=new T.Shape(),x=w/2,b=y0-h;s.moveTo(-x+r,b);s.lineTo(x-r,b);s.absarc(x-r,b+r,r,-PI/2,0);s.lineTo(x,y0-r);s.absarc(x-r,y0-r,r,0,PI/2);s.lineTo(-x+r,y0);s.absarc(-x+r,y0-r,r,PI/2,PI);s.lineTo(-x,b+r);s.absarc(-x+r,b+r,r,PI,1.5*PI);if(lubang)s.holes.push(lubang);return s};
const rata=(g,w,h,y0)=>{const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/w+.5,(p.getY(i)-(y0-h))/h);return g};

// Lingkungan pantulan: langit terang, rumput, dan dua jendela cahaya
function langit(R){const s=new T.Scene(),B=(c,i,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  s.add(new T.Mesh(new T.SphereGeometry(40,32,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){float y=p.y;vec3 a=mix(vec3(.34,.27,.31),vec3(.30,.42,.66),smoothstep(0.,.8,y));a=mix(a,vec3(.05,.09,.03),smoothstep(.02,-.4,y));a*=.75+.5*smoothstep(-.2,.9,-p.x);gl_FragColor=vec4(a,1.);}'})));
  B('#fff6ea',8,-15,17,13,12,8);B('#ffffff',5,18,5,9,3,20);B('#ffd6e6',1.6,3,-17,12,16,4);B('#1a1018',.2,9,14,10,7,9);B('#160e16',.2,-17,-2,8,5,16);B('#1c1220',.25,3,-6,20,14,3);
  const p=new T.PMREMGenerator(R),e=p.fromScene(s,.02).texture;p.dispose();return e}

export async function siapkan({wadah,data,ukuran:{gw,gh,panjang}}){
  const cv=document.createElement('canvas');cv.className='kanvas3d';
  const R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'low-power'});R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.NoToneMapping;R.setClearColor(0,0);
  await Promise.all(['800 40px Funnel','700 40px Host','500 40px Host','400 40px Spidol'].map(f=>document.fonts.load(f).catch(()=>0)));
  const foto=await muatGambar(data.foto),bin=Uint8Array.from(atob(PENGAIT),c=>c.charCodeAt(0)).buffer;
  const SB=new T.Scene(),S=new T.Scene(),env=S.environment=langit(R),kam=new T.PerspectiveCamera(20,1,10,300);
  S.add(new T.HemisphereLight('#ffffff','#f8e8ef',1.05));const L=new T.DirectionalLight('#fff6ea',1.6);L.position.set(-5,8,13);S.add(L);
  // Pengait dari Blender
  const kep=new Uint32Array(bin,0,4);let o=16;const logam=new T.MeshStandardMaterial({color:'#e4e1ea',metalness:1,roughness:.2,envMapIntensity:1.35});
  const bagian=n=>{const v=kep[n*2],i=kep[n*2+1],g=new T.BufferGeometry(),p=new Int16Array(bin,o,v*3),q=new Float32Array(v*3);for(let k=0;k<q.length;k++)q[k]=p[k]/8192;o+=v*6;o+=(4-o%4)%4;const nn=new Int8Array(bin,o,v*4),m=new Float32Array(v*3);for(let k=0;k<v;k++)for(let j=0;j<3;j++)m[k*3+j]=nn[k*4+j]/127;o+=v*4;if(!n)for(let k=0;k<v;k++){const j=k*3;if(q[j+1]>-.55&&Math.abs(m[j+2])>.6){const a=m[j]+q[j]*.75,b=m[j+1]+(q[j+1]+.12)*1.1,c=m[j+2],l=hypot(a,b,c);m[j]=a/l;m[j+1]=b/l;m[j+2]=c/l}} // muka penjepit dibuat sedikit cembung
    const x=new Uint16Array(bin,o,i);o+=i*2;o+=(4-o%4)%4;g.setAttribute('position',new T.BufferAttribute(q,3));g.setAttribute('normal',new T.BufferAttribute(m,3));g.setIndex(new T.BufferAttribute(x,1));return new T.Mesh(g,logam)};
  const G=new T.Group(),Y=new T.Group();S.add(G);const A=bagian(0),B=bagian(1);G.add(A,Y);Y.add(B);G.scale.setScalar(1);A.scale.set(1.12,1.12,1.2);
  // Kartu dan plastiknya
  const pw=gw+.62,ph=gh+1.72,y0=-2.02,cy=y0-1.32,cw=gw,TW=720,TH=round(TW*gh/gw),r=.42;
  const slot=new T.Path(),sw=1.05,sh=.27,sy=y0-.66;slot.moveTo(-sw+sh,sy-sh);slot.lineTo(sw-sh,sy-sh);slot.absarc(sw-sh,sy,sh,-PI/2,PI/2);slot.lineTo(-sw+sh,sy+sh);slot.absarc(-sw+sh,sy,sh,PI/2,1.5*PI);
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
  const M=30,LB=.94,tk=teks(kain(data.nama));tk.wrapS=tk.wrapT=T.RepeatWrapping;
  const mk=new T.MeshStandardMaterial({map:tk,roughness:.72,side:T.DoubleSide,envMapIntensity:.6}),[kb,cb]=kanvas(64,4);{const g=cb.createLinearGradient(0,0,64,0);[[0,'#2a041800'],[.5,'#2a0418ff'],[1,'#2a041800']].forEach(x=>g.addColorStop(...x));cb.fillStyle=g;cb.fillRect(0,0,64,4)}
  const mb=new T.MeshBasicMaterial({map:teks(kb,1),transparent:true,vertexColors:true,opacity:.42,depthWrite:false,depthTest:false,side:T.DoubleSide});
  const helai=()=>{const g=new T.BufferGeometry(),ix=[],uv=[],wr=[];for(let i=0;i<=M;i++){uv.push(1,-i/M*panjang/(LB*8),0,-i/M*panjang/(LB*8));const t=min(1,(1-i/M)/.3);wr.push(1,1,1,t,1,1,1,t);if(i<M){const a=i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3)}}g.setAttribute('position',new T.BufferAttribute(new Float32Array((M+1)*6),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(wr,4));g.setIndex(ix);return g};
  const H=[-1,1].map(s=>{const m=new T.Mesh(helai(),mk),b=new T.Mesh(helai(),mb);m.frustumCulled=b.frustumCulled=false;b.renderOrder=-2;S.add(m);SB.add(b);return{s,m,b}});
  // Bayangan kartu di atas laptop
  const[kc,cc]=kanvas(256,round(256*(ph+5)/(pw+5)));{const f=256/(pw+5);cc.shadowColor='#2a0418';cc.shadowBlur=1.5*f;cc.shadowOffsetX=1000;cc.fillStyle='#000';kotak(cc,2.7*f-1000,2.7*f,(pw-.4)*f,(ph-.4)*f,.6*f);cc.fill()}
  const by=new T.Mesh(new T.PlaneGeometry(pw+5,ph+5),new T.MeshBasicMaterial({map:teks(kc,1),transparent:true,opacity:.5,depthTest:false,depthWrite:false})),GB=new T.Group();by.position.y=y0-ph/2;by.renderOrder=-3;GB.add(by);SB.add(GB); // bayangan digambar lebih dulu supaya tidak menimpa kartu

  const titik=(P,t)=>{const n=P.length-1,f=t*n,i=min(n-1,f|0),k=f-i,a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(n,i+2)],h=(a,b,c,d)=>.5*(2*b+(c-a)*k+(2*a-5*b+4*c-d)*k*k+(3*b-a-3*c+d)*k*k*k);return[h(a.x,b.x,c.x,d.x),h(a.y,b.y,c.y,d.y)]};
  function gambarkan(P,r,ry,tx){const n=P.length-1,t=P.slice(0,n),a=t[n-1];
    G.position.set(a.x,-a.y,0);G.rotation.set(tx,0,r);Y.rotation.y=ry;
    GB.position.set(a.x+.75,-a.y-1.15,-.6);GB.rotation.z=r;by.scale.x=max(.12,Math.abs(cos(ry)));
    const C=[];for(let i=0;i<=M;i++)C.push(titik(t,i/M));
    for(const{s,m,b}of H){const p=m.geometry.attributes.position,q=b.geometry.attributes.position;
      for(let i=0;i<=M;i++){const k=i/M,e=C[min(M,i+1)],f=C[max(0,i-1)];let dx=e[0]-f[0],dy=-(e[1]-f[1]);const l=hypot(dx,dy)||1;dx/=l;dy/=l;const nx=-dy,ny=dx,g=s*.82*(1-k)**1.25,pt=max(0,1-k/.78),w=1.12*pt**1.5*s+.10*sin(k*7+s)*(1-k),cw=cos(w)*LB/2,sw=sin(w)*LB/2,x=C[i][0]-nx*g,y=-C[i][1]-ny*g,z=.06*s*(k>.6?1:k/.6)+.55*(1-k)*.4;
        p.setXYZ(i*2,x+nx*cw,y+ny*cw,z+sw);p.setXYZ(i*2+1,x-nx*cw,y-ny*cw,z-sw);const v=max(.42,cw*1.55),j=.32+.36*k;q.setXYZ(i*2,x+nx*v+j,y+ny*v-j*1.55,-.5);q.setXYZ(i*2+1,x-nx*v+j,y-ny*v-j*1.55,-.5)}
      p.needsUpdate=q.needsUpdate=true;m.geometry.computeVertexNormals()}
    R.autoClear=true;R.render(SB,kam);R.autoClear=false;R.render(S,kam)}
  let kunci='';
  return{cv,atur({x,y,w,h},u){const k=[x,y,w,h,u].join();if(k===kunci)return;kunci=k;const D=62;cv.style.cssText=`left:${x*u}px;top:${y*u}px;width:${w*u}px;height:${h*u}px`;const pr=min(devicePixelRatio||1,2,Math.sqrt((innerWidth<1100?1.5e6:2.6e6)/(w*h*u*u)));R.setPixelRatio(pr);R.setSize(w*u,h*u,false);kam.aspect=w/h;kam.fov=2*Math.atan(h/2/D)*180/PI;kam.position.set(x+w/2,-(y+h/2),D);kam.updateProjectionMatrix()},gambarkan,pasang(){wadah.replaceWith(cv)},R}
}
