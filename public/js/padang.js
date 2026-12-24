import * as T from 'three';

const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const phone=matchMedia('(pointer:coarse)').matches;
const {sin,cos,min,max,abs,hypot,PI,sqrt,exp}=Math, rnd=Math.random;
const clamp=(v,a=0,b=1)=>min(b,max(a,v)), mix=(a,b,t)=>a+(b-a)*t, ss=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};

/* ---------- Bentuk 2D (jarak bertanda) ---------- */
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k/4};
const cap=(x,y,ax,ay,bx,by,r)=>{const dx=bx-ax,dy=by-ay,t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1));return hypot(x-ax-dx*t,y-ay-dy*t)-r};
const line=(x,y,pts,r)=>{let d=9;for(let i=1;i<pts.length;i++)d=min(d,cap(x,y,...pts[i-1],...pts[i],r));return d};
const curve=(a,b,c,n=10)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return[u*u*a[0]+2*u*t*b[0]+t*t*c[0],u*u*a[1]+2*u*t*b[1]+t*t*c[1]]});
const blob=(x,y,cx,cy,a,b,e=2.5)=>{ // superelips gembung
  const u=abs(x-cx)/a,v=abs(y-cy)/b,k=(u**e+v**e)**(1/e)||1e-6;
  const gx=(u/k)**(e-1)/a,gy=(v/k)**(e-1)/b;return(k-1)/(hypot(gx,gy)||1)};
const heart=(x,y,cx,cy,s)=>{x=abs(x-cx)/s;y=(y-cy)/s+.55;
  const d=x+y>1?hypot(x-.25,y-.75)-sqrt(2)/4:min(hypot(x,y-1),hypot(x-.5*max(x+y,0),y-.5*max(x+y,0)))*Math.sign(x-y);return d*s-.03};
const lobe=(x,y,cx,cy,q)=>{x=abs(x-cx);const ax=.165*q,ay=.11*q,by=-.27*q,vx=-ax,vy=by-ay,X=x-ax,Y=y-cy-ay,t=clamp((X*vx+Y*vy)/(vx*vx+vy*vy));return hypot(X-vx*t,Y-vy*t)-mix(.152,.03,t)*q};
const hole=(x,y,cx,cy,q)=>-lobe(x,y,cx,cy,q);
const R=.27;
const hookR=curve([.27,.72],[.3,1.02],[.76,.98]), hookF=[[.42,.27],[.42,1.18],...curve([.42,1.18],[.44,1.56],[.86,1.5])], footT=[[.42,1.45],[.42,.62],...curve([.42,.62],[.42,.24],[.78,.29])];
const GL={
  p:{w:1.3,f:(x,y)=>max(smin(cap(x,y,.28,.27,.28,1.35,.28),blob(x,y,.67,1.1,.63,.62),.12),-blob(x,y,.7,1.12,.17,.2,2))},
  o:{w:1.46,f:(x,y)=>max(blob(x,y,.73,.66,.73,.7),hole(x,y,.73,.68,1.06))},
  r:{w:1.02,f:(x,y)=>smin(cap(x,y,.27,.25,.27,1.03,R),line(x,y,hookR,.25),.12)},
  t:{w:1.06,f:(x,y)=>smin(line(x,y,footT,R),cap(x,y,.23,1.08,.82,1.08,.21),.14)},
  f:{w:1.1,f:(x,y)=>smin(line(x,y,hookF,R),cap(x,y,.23,.86,.82,.86,.2),.14)},
  l:{w:.58,f:(x,y)=>blob(x,y,.29,.9,.29,.92,3.2)},
  i:{w:.62,f:(x,y)=>min(blob(x,y,.31,.5,.28,.52,2.4),(()=>{const c=cos(.35),s=sin(.35),u=x-.36,v=y-1.36;return blob(u*c-v*s,u*s+v*c,0,0,.27,.22,2.1)})())},
};
const DOME={heart:{b:.29,amp:.12},star:{b:.25,amp:.09}};
const ICON={
  heart:(x,y)=>heart(x,y,0,.06,1.25)-.32,
  star:(x,y)=>{let d=hypot(x,y)-.6;for(let i=0;i<5;i++){const a=i/5*2*PI+PI/2;d=smin(d,cap(x,y,0,0,cos(a)*.86,sin(a)*.86,.32),.22)}return d}
};

/* ---------- Tiup bentuk 2D menjadi balon 3D ---------- */
function puff(f,x0,y0,x1,y1,{s=.028,b=.145,d=.17,amp=.05,seg=8}={}){
  x0-=.1;y0-=.1;x1+=.1;y1+=.1;
  const nx=Math.ceil((x1-x0)/s)+1,ny=Math.ceil((y1-y0)/s)+1,N=nx*ny,F=new Float32Array(N),U=new Float32Array(N);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)F[j*nx+i]=f(x0+i*s,y0+j*s)+b||1e-6;
  for(let k=0;k<(s<.025?380:160);k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const q=j*nx+i;if(F[q]<0)U[q]=(U[q-1]+U[q+1]+U[q-nx]+U[q+nx]+s*s)/4}
  const um=U.reduce((a,u)=>max(a,u),1e-6),H=U.map(u=>{const t=u/um;return amp*t*t*(3-2*t)});
  const P=[],Nn=[],E=[],I=[],gridV={},cut={};
  const push=(x,y,z,a,c,e,g)=>{P.push(x,y,z);Nn.push(a,c,e);E.push(g);return P.length/3-1};
  const tri=(a,c,e)=>{ // arah segitiga mengikuti normal
    const v=(q,k)=>P[q*3+k],ux=v(c,0)-v(a,0),uy=v(c,1)-v(a,1),uz=v(c,2)-v(a,2),wx=v(e,0)-v(a,0),wy=v(e,1)-v(a,1),wz=v(e,2)-v(a,2);
    const n=(uy*wz-uz*wy)*(Nn[a*3]+Nn[c*3])+(uz*wx-ux*wz)*(Nn[a*3+1]+Nn[c*3+1])+(ux*wy-uy*wx)*(Nn[a*3+2]+Nn[c*3+2]);
    n>=0?I.push(a,c,e):I.push(a,e,c)};
  const inner=(i,j)=>gridV[j*nx+i]??=(()=>{const q=j*nx+i,x=x0+i*s,y=y0+j*s,h=H[q],gx=(H[q-1]-H[q+1])/(2*s),gy=(H[q-nx]-H[q+nx])/(2*s),l=hypot(gx,gy,1);
    return[push(x,y,d+b+h,gx/l,gy/l,1/l,0),push(x,y,-d-b-h,gx/l,gy/l,-1/l,0)]})();
  const ring=(i,j,k,m)=>{const a=j*nx+i,c=m*nx+k,key=a<c?a+'_'+c:c+'_'+a;return cut[key]??=(()=>{
    const t=F[a]/(F[a]-F[c]),x=x0+(i+(k-i)*t)*s,y=y0+(j+(m-j)*t)*s,e=.012;
    let gx=f(x+e,y)-f(x-e,y),gy=f(x,y+e)-f(x,y-e);const l=hypot(gx,gy)||1;gx/=l;gy/=l;
    const r=[];for(let q=0;q<=seg*2+1;q++){const back=q>seg,th=(back?2*seg+1-q:q)/seg*PI/2,sn=sin(th),cs=cos(th),sg=back?-1:1;r.push(push(x+gx*b*sn,y+gy*b*sn,sg*(d+b*cs),gx*sn,gy*sn,sg*cs,sn))}return r})()};
  for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
    const c=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],ins=c.map(([a,e])=>F[e*nx+a]<0);if(!ins.some(Boolean))continue;
    const poly=[];for(let k=0;k<4;k++){const m=(k+1)%4;if(ins[k])poly.push({v:inner(...c[k])});if(ins[k]!==ins[m]){const r=ring(...c[k],...c[m]);poly.push({v:[r[0],r[r.length-1]],r,out:ins[k]})}}
    for(let k=1;k<poly.length-1;k++){tri(poly[0].v[0],poly[k].v[0],poly[k+1].v[0]);tri(poly[0].v[1],poly[k].v[1],poly[k+1].v[1])}
    poly.forEach((p,k)=>{const q=poly[(k+1)%poly.length];if(p.r&&p.out&&q.r)for(let m=0;m<p.r.length-1;m++){tri(p.r[m],q.r[m],q.r[m+1]);tri(p.r[m],q.r[m+1],p.r[m+1])}});
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));g.setAttribute('aE',new T.Float32BufferAttribute(E,1));g.setIndex(I);g.computeBoundingBox();return g}

function balloon(c,env,rim=1){
  const m=new T.MeshPhysicalMaterial({color:c,roughness:.36,clearcoat:.4,clearcoatRoughness:.28,envMap:env,envMapIntensity:.42,sheen:.4,sheenColor:'#ffd0e4',sheenRoughness:.5});
  m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aE;varying float vE;varying float vY;').replace('#include <begin_vertex>','#include <begin_vertex>\nvE=aE;vY=position.y;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vE;varying float vY;')
    .replace('#include <color_fragment>','diffuseColor.rgb*=mix(vec3(1.,1.12,1.3),vec3(1.,.9,.93),smoothstep(0.,1.25,vY)*'+rim.toFixed(1)+');diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.8,.78),vE*.4*'+rim.toFixed(1)+');')
    .replace('#include <opaque_fragment>','float fr=1.-abs(dot(normalize(vViewPosition),normal));float up=smoothstep(-.35,.8,normal.y);outgoingLight+=vec3(1.,.8,.58)*pow(fr,2.)*(.1+1.25*up)*'+(rim*.95+.05).toFixed(2)+'*smoothstep(.15,.95,vE);\n#include <opaque_fragment>')};
  return m}
function skyEnv(r){
  const s=new T.Scene();
  s.add(new T.Mesh(new T.SphereGeometry(20,32,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){vec3 c=mix(vec3(.95,.9,.95),vec3(.45,.65,1.),smoothstep(0.,.8,p.y));c=mix(vec3(.3,.5,.16),c,smoothstep(-.12,.06,p.y));gl_FragColor=vec4(c,1.);}'})));
  const pan=(x,y,z,w,h,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(k,k*.93,k*.85),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  pan(-7,9,6,8,5,5);pan(9,6,3,3,7,3);pan(0,10,-9,14,4,9);
  const p=new T.PMREMGenerator(r),t=p.fromScene(s,.03).texture;p.dispose();return t}
function lights(s){
  s.add(new T.HemisphereLight('#fff0f6','#ffa9c8',1.25));
  const a=new T.DirectionalLight('#ffdca0',2.9);a.position.set(-6.4,4.8,-5.6);s.add(a);
  const b=new T.DirectionalLight('#fff4f8',.75);b.position.set(-3,5,9);s.add(b)}

/* ---------- Adegan utama ---------- */
const hero=document.querySelector('.hero'),canvas=document.getElementById('scene');
const gl=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
let dpr=min(devicePixelRatio||1,phone?1.25:1.35);
const weak=phone||(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=4;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.5,120),env=skyEnv(gl);lights(scene);
const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}`;
const col=h=>new T.Color(h);
const U={uT:{value:0},uW:{value:still?.25:1},uF:{value:null},uL:{value:1},uR:{value:new T.Vector4()},uFog:{value:col('#c4e6b4')},uCam:{value:cam.position}};

/* langit; bentuk awan digambar sekali ke tekstur, lalu hanya digeser */
const quad='varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,1.,1.);}';
const cloudTex=[3,11].map(sd=>{
  const rt=new T.WebGLRenderTarget(weak?512:768,weak?256:384),q=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,vertexShader:quad,fragmentShader:NOISE+`varying vec2 v;
float fbm(vec2 p){return vn(p)*.5+vn(p*2.1+3.)*.27+vn(p*4.3+7.)*.15+vn(p*8.7)*.08;}
float ball(vec2 p,vec2 c,float r){return smoothstep(1.,0.,length((p-c)*vec2(1.,1.25))/r);}
void main(){const float sd=${sd}.;vec2 p=v*vec2(1.2,.6);vec2 q=p+(vec2(fbm(p*4.+sd),fbm(p*4.+sd+20.))-.5)*.2;
  float d=ball(q,vec2(.45,.12),.42)+ball(q,vec2(.62,.2),.26)+ball(q,vec2(.12,.02),.36)+ball(q,vec2(-.22,-.03),.3)+ball(q,vec2(-.52,-.02),.25)+ball(q,vec2(-.78,-.04),.16)+ball(q,vec2(.8,.02),.28);
  float lit=smoothstep(-.14,.26,q.y+(fbm(q*6.+sd)-.5)*.22);
  vec3 c=mix(vec3(1.,.50,.72),vec3(1.,.90,.62),lit);c=mix(c,vec3(1.,.98,.88),smoothstep(.5,1.,lit)*.8);
  gl_FragColor=vec4(c,smoothstep(.22,.62,d)*.96);}`}));
  q.frustumCulled=false;const s=new T.Scene();s.add(q);gl.setRenderTarget(rt);gl.setClearColor(0,0);gl.clear();gl.render(s,cam);gl.setRenderTarget(null);q.material.dispose();return rt.texture});
const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{uT:U.uT,uA:{value:1},uO:{value:new T.Vector2()},c1:{value:cloudTex[0]},c2:{value:cloudTex[1]}},vertexShader:quad,
fragmentShader:`varying vec2 v;uniform float uT,uA;uniform vec2 uO;uniform sampler2D c1,c2;
void main(){float y=v.y*.5+.5;
  vec3 c=mix(vec3(.66,.88,1.),vec3(.30,.60,1.),smoothstep(.55,.82,y));c=mix(c,vec3(.03,.24,.86),smoothstep(.76,1.1,y));
  c+=vec3(.30,.0,.05)*exp(-pow((y-.62)*6.,2.));
  vec2 p=vec2(v.x*uA,v.y)+uO;float s=clamp(uA*.62,.42,.95),k=sin(uT*.05)*.16;
  vec4 a=texture2D(c1,(p-vec2(uA*.66+k,.7))/s/vec2(2.4,1.2)+.5),b=texture2D(c2,(p-vec2(-uA*.8+k*.7,.42))/(s*.8)*vec2(-1.,1.)/vec2(2.4,1.2)+.5);
  c=mix(c,b.rgb,b.a);c=mix(c,a.rgb,a.a);gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}`}));
sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);

/* huruf */
const glowM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){float d=smoothstep(.5,0.,length(v));gl_FragColor=vec4(vec3(1.,.72,.62)*d*d*.42,1.);}'}),glowG=new T.PlaneGeometry(1,1);
const pinkM=balloon('#ff68a6',env),geo={},letters=[],pick=[];
for(const k in GL)geo[k]=puff(GL[k].f,0,0,GL[k].w,1.85);
[...'portofolio'].forEach((ch,i)=>{
  const w=GL[ch].w,piv=new T.Group(),m=new T.Mesh(geo[ch],pinkM);m.position.x=-w/2;piv.add(m);scene.add(piv);const gw=new T.Mesh(glowG,glowM);gw.position.set(0,1.05,-.55);gw.scale.set(w*2.1,2.5,1);piv.add(gw);
  const hit=new T.Mesh(new T.BoxGeometry(w,geo[ch].boundingBox.max.y,.9),new T.MeshBasicMaterial({visible:false}));hit.position.y=geo[ch].boundingBox.max.y/2;hit.userData.i=i;piv.add(hit);pick.push(hit);
  letters.push({ch,w,piv,x:0,y:0,z:0,h:0,v:0,sq:0,sv:0,spin:0,ry:0,rx:0,tilt:(i%2?1:-1)*.025})});

/* medan */
let view={D:15,W:8,two:false};
const n2=(x,z)=>sin(x*.9+z*.4)*.5+sin(z*1.1-x*.5+2)*.3+sin(x*2.1+z*1.7+1)*.2;
function ground(x,z){
  const W=view.W,g=(cx,cz,sx,sz)=>exp(-(((x-cx)/sx)**2)-((z-cz)/sz)**2),up=view.two?1.9:0;
  let h=n2(x*.55,z*.55)*.16*(1-.7*exp(-z*z*.6));
  if(up)h+=up*ss(-.7,-2,z);
  h+=g(W*.78,-9,W*.42+1,3.6)*(2.8+up*.8)+g(-W*.85,-9,W*.48+1,3.6)*(2.2+up*.8);
  h-=ss(-6,-20,z)*2.6; h+=ss(3,12,z)*-.5;
  return h}
let grass,soil;const flowers=[];
const GN=phone?20000:weak?30000:46000;
const jh=(x,y)=>{const v=sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v)},jn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=ss(0,1,x-i),v=ss(0,1,y-j);return mix(mix(jh(i,j),jh(i+1,j),u),mix(jh(i,j+1),jh(i+1,j+1),u),v)},patch=(x,z)=>ss(.3,.75,jn(x*.33+40,z*.33+40)*.75+jn(x*1.4+90,z*1.4+90)*.3);
const SUN=new T.Vector3(-.66,.42,-.60).normalize();
/* seberapa banyak matahari sampai ke titik ini: arah lereng, bayangan bukit, bayangan bentuk huruf */
function sunlit(x,y,z){
  const e=.3,nx=ground(x-e,z)-ground(x+e,z),nz=ground(x,z-e)-ground(x,z+e),l=hypot(nx,2*e,nz),L=SUN;
  let v=(view.two?.16:0)+(view.two?.84:1)*ss(-.12,.5,(nx*L.x+2*e*L.y+nz*L.z)/l),o=0;y+=.16;
  for(const q of[.7,1.5,2.6,4,6,8.5])o=max(o,ss(-.1-.05*q,.12+.06*q,ground(x+L.x*q,z+L.z*q)-y-L.y*q));
  for(const k of letters)for(const dz of[-.24,0,.24]){const q=(k.z+dz-z)/L.z;if(q<0||q>4)continue;
    const hy=y+L.y*q-k.y,hx=x+L.x*q-k.x+k.w/2;if(hy<-.2||hy>2||hx<-.3||hx>k.w+.3)continue;const f=.03+.05*q;o=max(o,1-ss(-f,f,GL[k.ch].f(hx,hy)))}
  return v*(1-o)}
function buildField(){
  if(grass){scene.remove(grass,soil);grass.geometry.dispose();soil.geometry.dispose()}
  const g=new T.InstancedBufferGeometry(),S=weak?3:4,p=[],ix=[];
  for(let k=0;k<S;k++)p.push(-1,k/S,0,1,k/S,0);p.push(0,1,0);
  for(let k=0;k<S-1;k++){const a=k*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}ix.push(S*2-2,S*2-1,S*2);
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);
  const A=new Float32Array(GN*4),B=new Float32Array(GN*4),C=new Float32Array(GN*4),D=view.D,tan=Math.tan(17.5*PI/180)*cam.aspect*1.12,d0=3.2,d1=D+19;
  for(let i=0;i<GN;i++){
    const m=rnd(),d=view.two&&m<.2?D+.5+rnd()*1.7:view.two&&m<.42?D+4.5+rnd()*7:d0*(d1/d0)**(rnd()**.86),z=D-d,x=(rnd()*2-1)*(d*tan+.8),y=ground(x,z);
    let ao=0;for(const l of letters){const dx=max(abs(x-l.x)-l.w*.42,0),dz=max(abs(z-l.z)-.2,0);ao=max(ao,exp(-dx*dx*14-dz*dz*14))}
    const a=n2(x*.8+4,z*.8)*2.6+(rnd()-.5)*1.7,k=.35+.5*rnd(),len=(.19+.26*rnd()*rnd()+.06*rnd())*(1+.35*n2(x*1.3,z*1.3+5));
    A.set([x,y-.02,z,(rnd()-.5)*2.1],i*4);B.set([len,sunlit(x,y,z),rnd(),.0068+(phone?.00155:.00145)*d],i*4);C.set([cos(a)*k,sin(a)*k,patch(x,z),ao],i*4)}
  g.setAttribute('a',new T.InstancedBufferAttribute(A,4));g.setAttribute('b',new T.InstancedBufferAttribute(B,4));g.setAttribute('c',new T.InstancedBufferAttribute(C,4));g.instanceCount=GN*density|0;
  U.uR.value.set(-view.W*1.5,-7,1/(view.W*3),1/(D+4));
  grass=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,
  vertexShader:`attribute vec4 a,b,c;uniform float uT,uW;uniform highp sampler2D uF;uniform vec4 uR;uniform vec3 uFog,uCam,uSun;uniform float uL;varying vec3 v;
  void main(){float t=position.y;vec3 o=a.xyz;
    /* angin: gelombang besar yang merambat, ditambah ayunan kecil tiap helai */
    vec2 wd=vec2(.944,.330);float ph=dot(o.xz,wd),pc=o.z*.9-o.x*.32;
    float g1=.5+.5*sin(ph*.75-uT*1.35+sin(pc*.8+uT*.3)*1.1)*(.65+.35*sin(pc*.55+uT*.22)),g2=.5+.5*sin(ph*2.1-uT*2.2+sin(pc*1.9)*1.3);
    float gust=smoothstep(.2,1.,g1*.74+g2*.3);
    vec2 bend=c.xy+wd*(gust*.95+(.05+.07*gust)*sin(uT*(2.2+b.z*1.4)+b.z*40.))*uW;bend*=.6;
    /* sentuhan: simpangan dari simulasi pegas */
    vec2 fu=(o.xz-uR.xy)*uR.zw,ed=smoothstep(vec2(0.),vec2(.06),fu)*smoothstep(vec2(0.),vec2(.06),1.-fu);
    vec2 ds=texture2D(uF,fu).xy*ed.x*ed.y*(.7+.6*b.z);bend=bend*(1.-.5*min(1.,length(ds)*.6))+ds;
    /* helai melengkung sebagai busur, panjangnya tetap */
    float L=length(bend)+1e-4;vec2 dir=bend/L;float th=1.5*L;th=th/sqrt(1.+th*th*.30);
    float s1=sin(th*t),c1=cos(th*t);vec3 q=o;
    q.xz+=dir*b.x*(1.-c1)/th;q.y+=b.x*s1/th;
    vec3 T=vec3(dir.x*s1,c1,dir.y*s1);
    q+=vec3(cos(a.w),0.,sin(a.w))*position.x*b.w*uL*(1.-t*t*.85);
    /* cahaya */
    vec3 V=normalize(uCam-q),H=normalize(V+uSun);
    float cl=.30+.70*smoothstep(-.35,.45,sin(o.x*.34-uT*.16+sin(o.z*.3)*1.2)+.55*sin(o.z*.42+uT*.09+o.x*.13)); /* bayangan awan */
    float sun=b.y*cl,dif=sqrt(max(0.,1.-pow(dot(T,uSun),2.))),sp=pow(max(0.,1.-pow(dot(T,H),2.)),26.);
    float occ=mix(.10,1.,smoothstep(0.,.85,t))*(1.-.6*c.w*(1.-t*.6))*(1.-.42*min(1.,length(ds)*.5)*(1.-t*.55)),through=pow(max(0.,dot(-V,uSun)),1.5);
    vec3 alb=mix(vec3(.024,.150,.012),vec3(.110,.350,.020),b.z*.55+c.z*.45);
    alb=mix(alb,vec3(.30,.33,.07),step(.93,b.z)*.55);                                  /* beberapa helai kering */
    alb*=.75+.5*t;
    vec3 lt=vec3(.40,.62,.80)*occ*(.62+.25*c.z)+vec3(4.3,3.3,1.6)*sun*occ*(.25+.75*dif);
    v=alb*lt+vec3(.62,.74,.05)*through*sun*t*t*.85+vec3(1.,.86,.55)*sp*sun*t*(.10+.22*b.z);
    v+=vec3(.16,.02,.06)*c.w*t*.45;                                                     /* pantulan pink dari huruf */
    float dist=distance(q,uCam);v=mix(v,uFog,smoothstep(14.,40.,dist)*.07);
    v=v*1.02/(1.+v*.28);
    gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
  fragmentShader:'varying vec3 v;void main(){gl_FragColor=vec4(v,1.);\n#include <colorspace_fragment>\n}'}));
  grass.frustumCulled=false;scene.add(grass);
  const sg=new T.PlaneGeometry(1,1,80,80),q=sg.attributes.position,wd=(D+22)*tan*2,pa=new Float32Array(q.count*2);
  for(let i=0;i<q.count;i++){const x=q.getX(i)*wd,z=D-1-(q.getY(i)+.5)*(D+24),y=ground(x,z);q.setXYZ(i,x,y-.03,z);pa[i*2]=patch(x,z);pa[i*2+1]=sunlit(x,y,z)}
  sg.setAttribute('n',new T.Float32BufferAttribute(pa,2));
  soil=new T.Mesh(sg,new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'attribute vec2 n;varying vec2 k;void main(){k=n;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 k;void main(){gl_FragColor=vec4(mix(vec3(.012,.060,.012),vec3(.075,.205,.014),k.y*.75+k.x*.25),1.);\n#include <colorspace_fragment>\n}'}));
  soil.frustumCulled=false;scene.add(soil)}
let density=1;

/* ---------- Sentuhan: tiap petak rumput adalah pegas teredam ---------- */
const FNx=96,FNz=96,FC=FNx*FNz,fx=new Float32Array(FC),fz=new Float32Array(FC),vx=new Float32Array(FC),vz=new Float32Array(FC),fd=new Uint16Array(FC*4);
const ft=new T.DataTexture(fd,FNx,FNz,T.RGBAFormat,T.HalfFloatType);ft.minFilter=ft.magFilter=T.LinearFilter;ft.needsUpdate=true;U.uF.value=ft;U.uSun={value:SUN};
const B={on:false,x:0,z:0,px:0,pz:0,mx:0,mz:0,k:0,live:0};
const cells=(x,z,rad,fn)=>{const R=U.uR.value,cw=1/(R.z*FNx),ch=1/(R.w*FNz),i0=max(0,(x-rad-R.x)/cw|0),i1=min(FNx-1,(x+rad-R.x)/cw|0),j0=max(0,(z-rad-R.y)/ch|0),j1=min(FNz-1,(z+rad-R.y)/ch|0);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)fn(j*FNx+i,R.x+(i+.5)*cw,R.y+(j+.5)*ch)};
/* hentakan melingkar: dipakai saat rumput diketuk dan saat huruf mendarat */
function thump(x,z,f=7,rad=1.5){B.live=4;cells(x,z,rad*1.6,(q,cx,cz)=>{const dx=cx-x,dz=cz-z,d=hypot(dx,dz)+.05,w=f*exp(-d*d/(rad*rad*.45))*min(1,d*2.5);vx[q]+=dx/d*w;vz[q]+=dz/d*w})}
function brush(dt){
  let tgt=null;if(abs(ptr.x)<=1&&hover<0){ray.setFromCamera(ptr,cam);tgt=spot()}
  if(tgt){if(!B.on){B.on=true;B.x=B.px=tgt.x;B.z=B.pz=tgt.z;B.mx=B.mz=0}
    const e=1-exp(-dt*13);B.px=B.x;B.pz=B.z;B.x+=(tgt.x-B.x)*e;B.z+=(tgt.z-B.z)*e;
    const m=1-exp(-dt*9);B.mx+=((B.x-B.px)/dt-B.mx)*m;B.mz+=((B.z-B.pz)/dt-B.mz)*m}else B.on=false;
  const sp=hypot(B.mx,B.mz),want=B.on?min(1,.38+sp*.22):0;B.k+=(want-B.k)*(1-exp(-dt*(want>B.k?10:5)));
  if(B.on&&B.k>.02){B.live=4;const rad=.62+.012*(view.D-B.z)*2+min(.35,sp*.05),ux=B.x-B.px,uz=B.z-B.pz,ul=ux*ux+uz*uz,gx=sp>.05?B.mx/sp:0,gz=sp>.05?B.mz/sp:0,al=min(1,sp*.35);
    cells((B.x+B.px)/2,(B.z+B.pz)/2,rad*2.2+sqrt(ul)/2,(q,cx,cz)=>{
      const s=ul>1e-6?clamp(((cx-B.px)*ux+(cz-B.pz)*uz)/ul):1,dx=cx-B.px-ux*s,dz=cz-B.pz-uz*s,d=hypot(dx,dz)+1e-3,w=exp(-d*d/(rad*rad))*B.k;if(w<.01)return;
      const o=min(1,d/rad*1.6),tx=(dx/d*o*(1-.45*al)+gx*al*.95)*2.6,tz=(dz/d*o*(1-.45*al)+gz*al*.95)*2.6,a=min(1,w*(1-exp(-dt*15)));
      const ex=tx*w-fx[q],ez=tz*w-fz[q];fx[q]+=ex*a;fz[q]+=ez*a;vx[q]+=(ex*3-vx[q])*a*.7;vz[q]+=(ez*3-vz[q])*a*.7})}
  if(B.live<=0)return;B.live-=dt;
  const n=dt>.02?2:1,h=dt/n;
  for(let k=0;k<n;k++){const dm=exp(-3.*h);for(let j=1;j<FNz-1;j++)for(let i=1;i<FNx-1;i++){const q=j*FNx+i;
    const lx=fx[q-1]+fx[q+1]+fx[q-FNx]+fx[q+FNx]-4*fx[q],lz=fz[q-1]+fz[q+1]+fz[q-FNx]+fz[q+FNx]-4*fz[q];
    vx[q]=(vx[q]+(lx*9-fx[q]*16)*h)*dm;vz[q]=(vz[q]+(lz*9-fz[q]*16)*h)*dm}
    for(let q=0;q<FC;q++){fx[q]+=vx[q]*h;fz[q]+=vz[q]*h}}
  if(B.live<=0){fx.fill(0);fz.fill(0);vx.fill(0);vz.fill(0)}
  const H=T.DataUtils.toHalfFloat;for(let q=0;q<FC;q++){fd[q*4]=H(clamp(fx[q],-3,3));fd[q*4+1]=H(clamp(fz[q],-3,3))}ft.needsUpdate=true}
const feel=(x,z)=>{const R=U.uR.value,i=(x-R.x)*R.z*FNx|0,j=(z-R.y)*R.w*FNz|0,q=j*FNx+i;return i>0&&j>0&&i<FNx&&j<FNz?[fx[q],fz[q]]:[0,0]};

/* bunga */
const FN=90,fg=(()=>{const P=[],C=[],I=[];const disc=(cx,cy,rx,ry,rot,z,c,lift)=>{const b=P.length/3,n=10;P.push(cx,z,cy);C.push(...c);for(let i=0;i<n;i++){const a=i/n*2*PI,u=cos(a)*rx,w=sin(a)*ry,X=cx+u*cos(rot)-w*sin(rot),Y=cy+u*sin(rot)+w*cos(rot);P.push(X,z+hypot(X,Y)*lift,Y);C.push(...c.map((k,j)=>k*(j?.93:1)));I.push(b,b+1+(i+1)%n,b+1+i)}};
  for(let i=0;i<6;i++){const a=i/6*2*PI;disc(cos(a)*.6,sin(a)*.6,.46,.3,a,0,[1,1,1],.22)}disc(0,0,.3,.3,0,.12,[1,.55,.08],-.2);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return g})();
const fm=new T.InstancedMesh(fg,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),FN);fm.frustumCulled=false;fm.count=0;scene.add(fm);
const tint=['#ffffff','#ff8cc2','#ff3f92','#ffe14d'];let fi=0;
function plant(x,z,age=0){const f={x,z,y:ground(x,z),s:.065+rnd()*.035,r:rnd()*6,age};flowers[fi]=f;fm.setColorAt(fi,col(tint[rnd()*4|0]));fm.instanceColor.needsUpdate=true;fi=(fi+1)%FN;fm.count=flowers.length}

/* hati yang beterbangan */
const HN=28,hm=new T.InstancedMesh(puff(ICON.heart,-1.2,-1.2,1.2,1.2,{s:.14,b:.3,d:.08,amp:.2,seg:4}),balloon('#ff6fa3',env),HN),hs=[];hm.frustumCulled=false;scene.add(hm);
for(let i=0;i<HN;i++)hs.push({l:0});let hi=0;
const burst=(x,y,z,n=7)=>{for(let i=0;i<n;i++)hs[hi++%HN]={x:x+(rnd()-.5)*.8,y,z:z+.4,vx:(rnd()-.5)*2.6,vy:2.2+rnd()*2.4,vz:rnd()*1.6,l:1,s:.08+rnd()*.08,r:rnd()*6}};

/* serbuk cahaya */
const DN=40,dp=new Float32Array(DN*3),dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3));
const dust=new T.Points(dg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uT:U.uT,uS:{value:1}},vertexShader:'uniform float uT,uS;varying float o;void main(){vec3 p=position;p.x+=sin(uT*.4+p.z*3.)*.5+uT*.0;p.y+=sin(uT*.6+p.x*2.)*.25;o=.35+.35*sin(uT*1.3+position.x*9.);vec4 m=viewMatrix*vec4(p,1.);gl_PointSize=uS*36./-m.z;gl_Position=projectionMatrix*m;}',fragmentShader:'varying float o;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.93,.78)*o*smoothstep(.5,.05,d),1.);}'}));dust.frustumCulled=false;scene.add(dust);

let key='',base=new T.Vector3();
function layout(){
  const w=hero.clientWidth,h=hero.clientHeight,a=w/h;
  gl.setPixelRatio(dpr);gl.setSize(w,h,false);dust.material.uniforms.uS.value=dpr*h/800;
  cam.aspect=a;sky.material.uniforms.uA.value=a;
  const k=w+'x'+Math.round(h/90);if(k===key){cam.updateProjectionMatrix();return}key=k;
  const two=a<1.05,rows=two?[[0,5],[5,10]]:[[0,10]],gap=.07,t=Math.tan(17.5*PI/180)*2;
  const wide=max(...rows.map(([s,e])=>letters.slice(s,e).reduce((n,l)=>n+l.w+gap,-gap)));
  const D=max(two?13:12.5,wide/(two?.86:.74)/(t*a));view={D,W:D*t*a/2,two};
  rows.forEach(([s,e],r)=>{const L=letters.slice(s,e),tot=L.reduce((n,l)=>n+l.w+gap,-gap);let x=-tot/2;for(const l of L){l.x=x+l.w/2;x+=l.w+gap;l.z=two&&!r?-2.5:0;l.y=ground(l.x,l.z)-.07}});
  const cy=two?3.4+D*.03:1.3+D*.115;base.set(0,cy,D);
  const look=two?1.75:.62;cam.userData.look=look;cam.position.copy(base);cam.lookAt(0,look,0);cam.updateProjectionMatrix();
  buildField();
  flowers.length=0;fi=0;for(let i=0;i<26;i++){const d=5+rnd()*(D+2),z=D-d;plant((rnd()*2-1)*d*t*a*.5,abs(z)<.5?z+1:z,1)}
  for(let i=0;i<DN;i++){const d=5+rnd()*(D);dp.set([(rnd()*2-1)*d*t*a*.5,.5+rnd()*2.6,D-d],i*3)}dg.attributes.position.needsUpdate=true}

/* interaksi */
const ray=new T.Raycaster(),ptr=new T.Vector2(9,9),par=new T.Vector2();let hover=-1,down=null;
const aim=e=>{const r=canvas.getBoundingClientRect();ptr.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(ptr,cam)};
const spot=()=>{const o=ray.ray.origin,d=ray.ray.direction;for(let s=2;s<44;s+=.12){const x=o.x+d.x*s,y=o.y+d.y*s,z=o.z+d.z*s;if(y<ground(x,z)+.12){let a=s-.12,b=s;for(let k=0;k<7;k++){const m=(a+b)/2;o.y+d.y*m<ground(o.x+d.x*m,o.z+d.z*m)+.12?b=m:a=m}return new T.Vector3(o.x+d.x*b,o.y+d.y*b,o.z+d.z*b)}}return null};
const jump=l=>{if(l.h>.02)return;l.v=5.6;l.sv=-5;if(!still)l.spin=2*PI;burst(l.x,l.y+1,l.z)};
canvas.addEventListener('pointermove',e=>{aim(e);const h=ray.intersectObjects(pick)[0],i=h?h.object.userData.i:-1;
  if(i!==hover){hover=i;if(i>=0)letters[i].sv+=3.2;canvas.style.cursor=i>=0?'pointer':'default'}},{passive:true});
const off=()=>{hover=-1;ptr.set(9,9)};canvas.addEventListener('pointercancel',off);
canvas.addEventListener('pointerleave',off);
canvas.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];aim(e)});
canvas.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')setTimeout(off,120);if(!down||hypot(e.clientX-down[0],e.clientY-down[1])>10)return;aim(e);const h=ray.intersectObjects(pick)[0];
  if(h)return jump(letters[h.object.userData.i]);
  const g=spot();if(g)thump(g.x,g.z);if(g)for(let i=0;i<4;i++)plant(g.x+(rnd()-.5)*.8,g.z+(rnd()-.5)*.7)});
addEventListener('keydown',e=>{if(!e.ctrlKey&&!e.metaKey&&scrollY<innerHeight/2)letters.filter(l=>l.ch===e.key.toLowerCase()).forEach(jump)});

/* gerak */
const O=new T.Object3D();
function step(dt,t){
  U.uT.value=still?0:t;brush(dt);
  par.x+=((abs(ptr.x)<2?ptr.x:0)-par.x)*min(1,dt*2.5);par.y+=((abs(ptr.y)<2?ptr.y:0)-par.y)*min(1,dt*2.5);
  if(!still){cam.position.set(base.x+par.x*.75+sin(t*.25)*.12,base.y+par.y*.22,base.z);cam.lookAt(par.x*.15,cam.userData.look,0);sky.material.uniforms.uO.value.set(par.x*.03,par.y*.015)}
  letters.forEach((l,i)=>{
    if(l.h<0){l.h=min(0,l.h+dt*4.2);if(l.h===0)l.sv=4.5}
    else if(l.v||l.h>0){l.v-=15*dt;l.h+=l.v*dt;if(l.h<=0){l.h=0;l.sv=max(-7,l.v);l.v=0;thump(l.x,l.z+.3,8,1.5)}}
    l.sv+=(-l.sq*130-l.sv*7.5)*dt;l.sq=clamp(l.sq+l.sv*dt,-.4,.4);
    l.spin=max(0,l.spin-dt*8.4*(l.spin>0));
    const hv=i===hover,ty=hv?(ptr.x-l.x/view.W)*2.2:par.x*.1,tx=hv?-.12:0;l.ry+=(clamp(ty,-.5,.5)-l.ry)*min(1,dt*8);l.rx+=(tx-l.rx)*min(1,dt*8);
    const br=still?0:sin(t*1.6+i*.7)*.008;
    l.piv.position.set(l.x,l.y+l.h,l.z);l.piv.rotation.set(l.rx,l.ry+l.spin,l.tilt+br);const q=l.sq+br;l.piv.scale.set(1-q*.5,1+q,1-q*.5)});
  flowers.forEach((f,i)=>{f.age=min(1,f.age+dt*1.6);const e=f.age,k=1+2.2*(e-1)**3+1.2*(e-1)**2,w=still?0:sin(t*2+f.x*2)*.12,[px,pz]=feel(f.x,f.z);
    O.position.set(f.x+w*.25+px*.13,f.y+.33*e-.05*min(2,hypot(px,pz)),f.z+pz*.13);O.rotation.set(.75+w+pz*.35,f.r,w-px*.35,'XYZ');O.scale.setScalar(max(.001,f.s*k*(1+.02*(view.D-f.z))));O.updateMatrix();fm.setMatrixAt(i,O.matrix)});fm.instanceMatrix.needsUpdate=true;
  hs.forEach((h,i)=>{if(h.l>0){h.l-=dt*.55;h.vy-=2.6*dt;h.x+=h.vx*dt;h.y+=h.vy*dt;h.z+=h.vz*dt;h.r+=dt*2;O.position.set(h.x,h.y,h.z);O.rotation.set(0,sin(h.r)*.8,sin(h.r*.7)*.3);O.scale.setScalar(h.s*ss(0,.35,h.l))}else O.scale.setScalar(.0001);O.updateMatrix();hm.setMatrixAt(i,O.matrix)});hm.instanceMatrix.needsUpdate=true}

let seen=true;const io=new IntersectionObserver(es=>es.forEach(e=>{seen=e.isIntersecting}));
io.observe(hero);
layout();const ro=new ResizeObserver(()=>{layout();gl.render(scene,cam)});ro.observe(hero);window.muat?.siap(2);
/* Uji kecepatan dijalankan di balik layar pembuka, jadi kualitas sudah pas saat halaman terbuka */
const lukis=()=>gl.render(scene,cam),tunggu=()=>{const g=gl.getContext(),p=new Uint8Array(4);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,p)};
const tipis=k=>{density*=k;grass.geometry.instanceCount=GN*density|0;U.uL.value=1+(1/density-1)*.62};
const turun=()=>{if(dpr>1){dpr=max(1,dpr*.85);layout()}else if(density>.6)tipis(.76);else if(dpr>.75){dpr*=.86;layout()}else if(density>.45)tipis(.8);else return false;return true};
let prev=0,clock=0,lambat=0,n=0,gulirAkhir=0,lewati=0,tampak=true;
addEventListener('scroll',()=>{gulirAkhir=performance.now();tampak=scrollY<hero.clientHeight*.72},{passive:true});
function frame(now){
  requestAnimationFrame(frame);
  if(!seen||!tampak||now-prev<10)return;
  // Saat halaman digulir, adegan digambar lebih jarang supaya guliran tetap ringan
  if(now-gulirAkhir<160&&++lewati%3)return;
  const raw=(now-prev)/1000;prev=now;const dt=min(.04,raw);clock+=dt;step(dt,clock);lukis();
  if(now-gulirAkhir>400&&raw<.4&&clock>2){lambat+=raw;if(++n===40){const f=lambat/n;lambat=n=0;if(f>.027&&turun())lukis()}}}
async function mulai(){
  for(let i=0;i<4;i++){step(.02,i*.02);lukis();tunggu();window.muat?.siap(3,.2+i*.12);await new Promise(r=>setTimeout(r))}
  for(let u=0;u<4;u++){const a=performance.now();for(let i=0;i<3;i++){step(.016,.1);lukis();tunggu()}if((performance.now()-a)/3<15||!turun())break;await new Promise(r=>setTimeout(r))}
  document.body.classList.add('on');lukis();window.muat?.siap(3);requestAnimationFrame(frame)}
mulai();
