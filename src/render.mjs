// Menyusun seluruh halaman dari content/site.json.
// Berkas ini dipakai dua kali: saat build di Vercel dan saat pratinjau di halaman admin.
import {ikon} from './ikon.mjs';
import {HURUF} from './huruf.mjs';

export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Hanya izinkan alamat yang aman
export const url=v=>{v=String(v??'').trim();if(/^(https?:\/\/|mailto:|tel:)/i.test(v))return esc(v);if(/^[\w-]+(\.[\w-]+)+([/?#]|$)/.test(v))return esc('https://'+v);return '#'};
export const gambar=v=>{v=String(v??'').trim();return /^(blob:|data:image\/|https:\/\/)/i.test(v)||/^(img|uploads)\/[\w./-]+$/.test(v)&&!v.includes('..')?esc(v):''};
const luar=v=>/^(https?:)/i.test(url(v))?' target="_blank" rel="noopener"':'';
const paragraf=t=>String(t??'').split(/\n\s*\n/).filter(x=>x.trim()).map(p=>`<p>${esc(p.trim()).replace(/\n/g,'<br>')}</p>`).join('');

const sosial=(d,c='')=>d.sosial?.length?`<ul class="sosial ${c}">${d.sosial.map(s=>`<li><a href="${url(s.url)}"${luar(s.url)} aria-label="${esc(s.label)}" title="${esc(s.label)}">${ikon(s.jenis)}</a></li>`).join('')}</ul>`:'';

function kepala(d){return `<header class="pulau" id="pulau">
  <nav aria-label="Utama">
    <span class="lensa" aria-hidden="true"></span>
    <a href="#tentang" data-ke="tentang">Tentang</a><a href="#project" data-ke="project">Project</a><a href="#kontak" data-ke="kontak">Kontak</a>
  </nav>
  <button class="notch" type="button" aria-label="Buka menu" aria-expanded="false"><svg class="cincin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9" pathLength="1"/></svg><span class="gulung" aria-hidden="true"><i>Beranda</i><i>Tentang</i><i>Project</i><i>Kontak</i></span></button>
</header>`}

function pembuka(d){return `<section class="hero" id="beranda">
  <h1>Portofolio ${esc(d.profil.nama)}, ${esc(d.profil.peran)}</h1>
  <canvas id="scene" role="img" aria-label="Huruf 3D pink bertuliskan portofolio di padang rumput yang bergoyang"></canvas>
</section>`}

// Teks yang diketik HURUF BESAR semua dirapikan saat ditampilkan. Singkatan tetap besar, data aslinya tidak diubah.
const SINGKAT=new Set('SMA SMK SMP MAN SMKN SMAN SD MI MTS IPA IPS PLN ULP UPT UPTD PSDM BEM UKM DPM HMJ PT CV BUMN BUMD UMKM UI UX IT AI HTML CSS SQL ERP SAP MYOB BNSP TOEFL HSK DKI DIY KKN PKL'.split(' ')),KECIL=new Set('dan di ke dari untuk yang pada of and the in'.split(' '));
export const rapih=v=>{v=String(v??'').replace(/\s+/g,' ').trim();if(!/[A-Z]{4}/.test(v)||/[a-z]/.test(v))return v;
  return v.split(' ').map((k,i)=>{const h=k.replace(/[^A-Z]/g,'');if(!h||SINGKAT.has(h)||/^[IVX]+$/.test(h)||/^D$/.test(h)||h.length<6&&!/[AIUEO]/.test(h))return k;const l=k.toLowerCase();return i&&KECIL.has(l)?l:l.replace(/[a-z]/,c=>c.toUpperCase())}).join(' ').replace(/-([a-z])/g,(m,c)=>'-'+c.toUpperCase())};
const rentang=v=>esc(String(v??'').replace(/(\d{4})\s*[-\u2013\u2014]\s*/g,'$1 - ').trim());
const lini=a=>`<ol class="lini">${a.map(p=>`<li>${p.tahun?`<small>${rentang(p.tahun)}</small>`:''}<b>${esc(rapih(p.tempat))}</b>${p.bidang?`<span>${esc(rapih(p.bidang))}</span>`:''}</li>`).join('')}</ol>`;
// Coretan kecil di pojok tiap lembar
const coret=(d,w='')=>`<svg class="coret" viewBox="0 0 64 64" aria-hidden="true">${w}<path d="${d}"/></svg>`;
const CORET={profil:coret('M32 25c-2-9 1-15 6-15 6 1 5 9-2 15 7-5 15-4 16 2 0 6-9 7-16 3 6 5 8 13 3 16-6 2-9-6-8-15-2 8-8 14-13 11-5-4 0-11 8-14-8 2-16-1-15-7 2-6 11-3 21 4M31 45c-1 6-1 10 1 15M32 54c4-5 8-6 12-5','<path class="w" style="--c:#ff8fbd" d="M31 26 38 10l5 6-6 10 14 1-2 7-13-3 7 13-5 4-6-12-9 12-5-5 8-10-15-3 2-6Z"/>'),
 pendidikan:coret('M5 25C15 20 24 16 33 11c8 4 17 8 26 14-9 5-18 9-27 13C23 34 14 30 5 25M17 32c0 5 0 9 1 14 8 6 20 6 28 0 1-5 1-9 1-14M58 26c1 7 0 12 1 18M59 44c-3 3-3 6-2 10M59 44c3 3 3 6 2 9','<path class="w" style="--c:#1b16f0" d="M7 25 34 12l24 13-26 12Z"/>'),
 pengalaman:coret('M8 21c16-1 32-2 48 0 1 11 1 21 0 32-16 1-32 1-48-1-1-10-1-20 0-31M23 20c0-4 0-8 2-10 5-1 10-1 15 0 2 2 2 6 2 10M8 33c7 4 14 6 20 6M37 39c7 0 13-2 19-5M28 35c3-1 6-1 9 0 0 3 0 6-1 8-3 1-5 1-8 0Z','<path class="w" style="--c:#ff5a3c" d="M10 24h45v28H10Z"/>'),
 keahlian:coret('M14 7c12-1 24-1 36 0 1 16 1 33 0 50-12 1-24 1-36 0-1-17-1-34 0-50M20 14c8-1 16-1 24 0 1 3 1 7 0 10-8 1-16 1-24 0-1-3-1-7 0-10M21 33h3M31 33h3M41 33h3M21 42h3M31 42h3M21 50h3M31 50h3M42 42c1 3 1 6 0 9','<path class="w" style="--c:#ff4f96" d="M21 16h22v8H21Z"/>')};
function tentang(d){const p=d.profil,foto=gambar(p.foto),fakta=[['lokasi','Lokasi',p.lokasi],['tas','Status',p.status]].filter(x=>x[2]);
  const hal=[
    ['profil','Profil',`<p class="nm">${esc(rapih(p.nama))}</p><p class="pr">${esc(p.peran)}</p><p class="bio">${esc(p.bio)}</p>${fakta.length?`<ul class="fakta">${fakta.map(([i,a,b])=>`<li>${ikon(i)}<span class="sr">${a}: </span>${esc(b)}</li>`).join('')}</ul>`:''}${d.sosial?.length?`<ul class="kanal">${d.sosial.map(s=>`<li><a href="${url(s.url)}"${luar(s.url)}>${ikon(s.jenis)}${esc(s.label)}</a></li>`).join('')}</ul>`:''}`],
    ...(d.pendidikan?.length?[['pendidikan','Pendidikan',lini(d.pendidikan)]]:[]),
    ...(d.pengalaman?.length?[['pengalaman','Pengalaman',lini(d.pengalaman)]]:[]),
    ...(d.keahlian?.length?[['keahlian','Keahlian',d.keahlian.map(k=>`<div class="grup"><h4>${esc(rapih(k.nama))}</h4><ul class="alat">${(k.isi||[]).map(i=>`<li>${esc(rapih(i))}</li>`).join('')}</ul></div>`).join('')]]:[])],n=hal.length;
  const nama=esc(rapih(p.nama)),gb=(b,k)=>`<picture><source media="(max-width:1099px)" srcset="img/map-${b}-tinggi.webp"><img class="${k}" src="img/map-${b}-lebar.webp" alt="" draggable="false" decoding="async"></picture>`;
  return `<section id="tentang" aria-label="Tentang saya">
  <div class="stage" id="stage">
    <picture><source media="(max-width:600px)" srcset="img/piknik-ponsel.webp"><source media="(max-width:1099px)" srcset="img/piknik-tinggi.webp"><img class="bg" srcset="img/piknik-lebar-s.webp 1360w, img/piknik-lebar.webp 2048w" sizes="100vw" src="img/piknik-lebar-s.webp" alt="Kain piknik kotak pink di atas rumput, dengan laptop pink penuh stiker, kamera digital, stroberi, dan kue hati" decoding="async" fetchpriority="low"></picture>
    <div class="map buka" id="map" style="--n:${n}">
      <div class="punggung-map" id="punggung">${gb('belakang','mb')}<button type="button" class="kuping" id="kuping" aria-expanded="true" aria-controls="tumpuk"><span>Tutup map</span></button></div>
      <div class="sampul" id="sampul"><div class="sm-dalam"></div><div class="sm-luar">${gb('depan','md')}<span class="label"><small>Tentang</small><b>${nama}</b></span></div></div>
      <div class="tumpuk" id="tumpuk">${hal.map((h,i)=>`<article class="lbr l-${h[0]}" data-s="${i?i-1+(4-n):3}"><h3><button type="button" aria-pressed="${!i}">${h[1]}</button></h3>${CORET[h[0]]}<div class="hal"${i?' inert':''}>${h[2]}</div></article>`).join('')}</div>
    </div>
    <svg class="tali" id="tali" aria-hidden="true"><g></g></svg>
    <div class="gantung" id="gantung"><div class="kg" id="kg" role="button" tabindex="0" aria-label="Kartu nama ${nama}. Tarik untuk mengayun, ketuk untuk membalik."><div class="kg3">
      <div class="kd"><i class="lubang"></i>${foto?`<img src="${foto}" alt="Foto ${nama}" draggable="false">`:`<span class="inisial">${esc((p.nama||'?')[0])}</span>`}<b>${nama}</b><small>${esc(p.peran)}</small><i class="kilau"></i></div>
      <div class="kd kb0"><i class="lubang"></i><strong>Halo!</strong><span>${esc(p.status)}</span><em>${esc(p.email)}</em><i class="kilau"></i></div></div></div><img class="kait" src="img/kait.webp" alt="" draggable="false"></div>
    <div class="note"><strong>Tekan kameranya!</strong><span>Putar sudut fotonya. Ketuk untuk membalik.</span><button type="button" id="jepret">Jepret</button></div>
    <div id="fotos"></div>
    <div class="cam" id="cam" aria-hidden="true"><picture><source media="(max-width:1099px)" srcset="img/kamera-tinggi.webp"><img src="img/kamera-lebar.webp" alt="" loading="lazy"></picture></div>
    <button class="press" id="press" type="button" aria-label="Jepret dan cetak foto"></button>
    <div class="flash" id="flash"></div>
    <img class="semak" srcset="img/semak-s.webp 1000w, img/semak.webp 1700w" sizes="(max-width:600px) 187vw, 121vw" src="img/semak-s.webp" alt="" decoding="async"><img class="buket a" src="img/buket.webp" alt="" loading="lazy"><img class="buket b" src="img/buket.webp" alt="" loading="lazy">
  </div>
</section>`}

const bintang='<svg class="bt" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c1.300 7.200 4.800 10.700 12 12-7.200 1.300-10.700 4.800-12 12C10.700 16.800 7.200 13.300 0 12 7.200 10.700 10.700 7.200 12 0Z"/></svg>'.replace(/00\b/g,'');
function pita(d){if(!d.pita?.length)return '';const g=d.pita.map((t,i)=>`<b${i%2?' class="s"':''}>${esc(t)}</b>${bintang}`).join(''),n=Math.max(2,Math.ceil(9/d.pita.length)),r=`<div>${g.repeat(n)}</div>`;
  return `<div class="pitas" aria-hidden="true"><div class="pita"><div class="jalan">${r}${r}</div></div></div>`}

export const SUSUN=n=>{const p=[7,5,5,7],a=[];for(let i=0;i<n;i++)a.push(p[i%4]);if(n%2)a[n-1]=12;return a};
function project(d){const kat=Object.fromEntries((d.kategori||[]).map(k=>[k.id,k.nama])),P=(d.project||[]).filter(p=>p.tampil!==false),ada=(d.kategori||[]).filter(k=>P.some(p=>p.kategori===k.id)),L=SUSUN(P.length);
  if(!P.length)return '<section id="project"></section>';
  return `<section id="project" aria-labelledby="jp"><div class="in">
  <div class="kpl"><h2 id="jp" class="besar">${esc(d.projectJudul||'Project')}</h2><p>${esc(d.projectTeks||'')}</p></div>
  ${ada.length>1?`<div class="saring" role="group" aria-label="Saring project"><span class="lensa" aria-hidden="true"></span><button type="button" aria-pressed="true" data-k="">Semua<sup>${P.length}</sup></button>${ada.map(k=>`<button type="button" aria-pressed="false" data-k="${esc(k.id)}">${esc(k.nama)}<sup>${P.filter(p=>p.kategori===k.id).length}</sup></button>`).join('')}</div>`:''}
  <div class="grid" id="grid">${P.map((p,i)=>`
    <a class="kp s${L[i]}" href="#p-${esc(p.id)}" data-id="${esc(p.id)}" data-k="${esc(p.kategori)}"><span class="gb">${gambar(p.sampul)?`<img src="${gambar(p.sampul)}" alt="" loading="lazy" decoding="async">`:''}</span><span class="kt"><strong>${esc(p.judul)}</strong><small>${esc(kat[p.kategori]||'')}${p.tahun?`, ${esc(p.tahun)}`:''}</small></span><span class="pn">${ikon('arrow')}</span></a>`).join('')}
  </div></div></section>
<dialog class="rinci" id="rinci" aria-labelledby="rj"><div class="gulir" id="gulir" tabindex="-1"></div><button class="tutup" type="button" id="tutup" aria-label="Tutup">${ikon('close')}</button></dialog>`}

// Isi lembar detail project. Dipakai juga di browser lewat <template>.
function rinci(d){const kat=Object.fromEntries((d.kategori||[]).map(k=>[k.id,k.nama])),P=(d.project||[]).filter(p=>p.tampil!==false);
  return P.map((p,i)=>{const n=P[(i+1)%P.length],g=[p.sampul&&{src:p.sampul,alt:'Sampul '+p.judul},...(p.galeri||[])].filter(x=>x&&gambar(x.src));
  return `<template id="p-${esc(p.id)}"><article class="rincian">
  <div class="info"><h2 id="rj">${esc(p.judul)}</h2><p class="rk">${esc(p.ringkas)}</p>
    ${(p.tautan||[]).filter(t=>t.url).length?`<div class="tk">${p.tautan.filter(t=>t.url).map((t,k)=>`<a class="tbl${k?' dua':''}" href="${url(t.url)}"${luar(t.url)}>${esc(t.label||'Buka tautan')}${ikon('arrow')}</a>`).join('')}</div>`:''}
    <dl><div><dt>Bidang</dt><dd>${esc(kat[p.kategori]||'')}</dd></div>${p.tahun?`<div><dt>Tahun</dt><dd>${esc(p.tahun)}</dd></div>`:''}${p.peran?`<div><dt>Peran</dt><dd>${esc(p.peran)}</dd></div>`:''}${p.alat?.length?`<div><dt>Alat</dt><dd>${p.alat.map(esc).join(', ')}</dd></div>`:''}</dl>
    <div class="tx">${paragraf(p.isi)}</div></div>
  <div class="gl">${g.map((x,k)=>`<figure><img src="${gambar(x.src)}" alt="${esc(x.alt)}"${k?' loading="lazy"':''}>${k&&x.alt?`<figcaption>${esc(x.alt)}</figcaption>`:''}</figure>`).join('')}</div>
  ${P.length>1?`<a class="lanjut" href="#p-${esc(n.id)}" data-id="${esc(n.id)}"><span>Project berikutnya</span><strong>${esc(n.judul)}</strong>${ikon('arrow')}</a>`:''}</article></template>`}).join('\n')}

const TEMPAT=[[6,21,-12],[90,20,10],[23,16,-9],[92,43,12],[76,15,-8],[12,61,-6],[50,11,7],[27,73,8],[68,73,-7],[93,74,-12]],
 TEMPAT_HP=[[5,13,-12],[79,12,10],[42,9,-6],[80,47,12],[8,46,-10],[24,55,-6],[64,56,9],[6,64,8],[44,65,-8],[82,66,6]];
function kontak(d){const f=d.footer||{},p=d.profil,judul=f.kata||'Terima kasih';
  // Kata besar: tiap kata jadi satu kelompok supaya di ponsel turun ke baris baru dengan rapi
  const kata=judul.toLowerCase().split(/\s+/).map(k=>[...k].filter(h=>HURUF[h])).filter(k=>k.length),lebar=k=>k.reduce((n,h)=>n+HURUF[h]+.05,0),total=kata.reduce((n,k)=>n+lebar(k),0)+Math.max(0,kata.length-1)*.62||1;
  return `<footer id="kontak"><div class="tanah" aria-hidden="true"></div>
  <div class="benda" id="benda" aria-hidden="true">${['tabung1 t1','tabung2 t2','earphone ep','radio rd','kaset ks'].map(b=>b.split(' ')).map(([n,c])=>`<img class="brg ${c}" src="img/${n}.webp" alt="" loading="lazy" decoding="async" draggable="false">`).join('')}</div>
  <h2 class="balon" id="balon" aria-label="${esc(judul)}" style="--t:${total.toFixed(2)};--tb:${Math.max(1,...kata.map(lebar)).toFixed(2)}">${kata.map(k=>`<span class="kata" aria-hidden="true">${k.map(h=>`<span class="hb" style="--a:${HURUF[h]}"><i style="background-image:url(img/huruf/${h.charCodeAt(0)}.webp)"></i></span>`).join('')}</span>`).join('')}</h2>
  <p class="ajak" id="ajak">${[['k1',f.kalimat],['k2',f.aksen],['k3',f.akhir]].filter(x=>x[1]).map(([c,x])=>`<span class="kb ${c}"><span>${esc(x)}</span></span>`).join(' ')}</p>
  <div class="stiker" id="stiker">${(d.stiker||[]).filter(gambar).slice(0,10).map((s,i)=>`<div class="stk" role="img" aria-label="Stiker, tarik untuk mengelupas" style="--x:${TEMPAT[i][0]}%;--y:${TEMPAT[i][1]}%;--r:${TEMPAT[i][2]}deg;--mx:${TEMPAT_HP[i][0]}%;--my:${TEMPAT_HP[i][1]}%"><img src="${gambar(s)}" alt="" draggable="false"></div>`).join('')}</div>
  <div class="bawah"><div class="kaca">
    <div class="surel"><span>Kirim pesan</span><a href="mailto:${esc(p.email)}" id="mail">${esc(p.email)}</a><button type="button" id="copy" aria-label="Salin email">${ikon('salin')}<span>Salin</span></button></div>
    ${sosial(d,'besar')}
  </div>
  <div class="kaki"><span>${esc(f.catatan)}</span><button type="button" id="rapi">${ikon('rapi')}Susun ulang stiker</button><a href="#beranda">Kembali ke atas${ikon('atas')}</a></div></div>
</footer>`}

// Layar pembuka. Gayanya ditulis di sini supaya langsung tampil sebelum berkas lain selesai dimuat.
const MUAT_CSS=`<style>
html.memuat{overflow:hidden}
#muat{position:fixed;inset:0;z-index:999;display:grid;place-items:center;color:#17101d;background-color:#ffd3e4;background-image:linear-gradient(#ff8fbd66 50%,#0000 0),linear-gradient(90deg,#ff8fbd66 50%,#0000 0);background-size:92px 92px;animation:jaga 0s 12s forwards}
@keyframes jaga{to{visibility:hidden}}
#muat .kt{display:grid;justify-items:center;gap:0;width:min(320px,82vw);padding:0 26px 28px;border-radius:38px;background:#fff8fb;box-shadow:0 26px 60px -18px #7a1a4a70,inset 0 -7px 0 #ffd3e4}
#muat .bg0{width:138px;height:138px;margin-top:-62px;animation:goyang 1.5s ease-in-out infinite alternate}#muat .bg0 img{width:100%;height:100%;object-fit:contain;display:block}
@keyframes goyang{from{transform:rotate(-11deg) translateY(4px)}to{transform:rotate(11deg) translateY(-5px)}}
#muat b{font:800 27px/1.1 Funnel,Arial,sans-serif;letter-spacing:-.045em;margin-top:8px}
#muat .rel{width:100%;height:16px;margin-top:20px;border-radius:99px;background:#fbdce8;overflow:hidden}#muat .rel i{display:block;height:100%;border-radius:99px;background:linear-gradient(#ff7fb2,#ff2f86);width:100%;transform:translateX(-100%);transition:transform .35s ease-out}
#muat .rump{position:absolute;left:50%;top:calc(100% - 9vw);width:max(1000px,121vw);translate:-50% 0;max-width:none}
#muat.pergi{transform:translateY(calc(-100% - 34vw));transition:transform 1s cubic-bezier(.7,0,.2,1)}
@media(prefers-reduced-motion:reduce){#muat .bg0{animation:none}#muat.pergi{transform:none;opacity:0;transition:opacity .3s!important}}
</style><noscript><style>#muat{display:none}html.memuat{overflow:auto}</style></noscript><script>document.documentElement.classList.add('memuat')</script>`;
const MUAT=`<div id="muat" role="status" aria-label="Memuat halaman"><div class="kt"><span class="bg0"><img src="img/stiker/bunga.webp" alt=""></span><b>Menyiapkan piknik</b><span class="rel"><i></i></span></div><img class="rump" src="img/semak-s.webp" alt=""></div>
<script>{const el=document.getElementById('muat'),bar=el.querySelector('.rel i'),ada=[0,0,0,0],bobot=[.15,.35,.15,.35],mulai=performance.now();let buka=false;
const gambar=()=>{const p=ada.reduce((n,v,i)=>n+v*bobot[i],0);bar.style.transform='translateX('+(p*100-100)+'%)';if(p>.999)selesai()};
const selesai=()=>{if(buka)return;buka=true;bar.style.transform='none';setTimeout(()=>{el.classList.add('pergi');document.documentElement.classList.remove('memuat');setTimeout(()=>el.remove(),1100)},Math.max(260,900-(performance.now()-mulai)))};
window.muat={siap(i,v=1){ada[i]=Math.max(ada[i],v);gambar()},get buka(){return buka}};
setTimeout(selesai,9000);
document.fonts?document.fonts.load('800 20px Funnel').finally(()=>muat.siap(0)):muat.siap(0);
addEventListener('DOMContentLoaded',()=>{const g=[...document.querySelectorAll('.stage .bg,.stage .semak,.cam img')];let n=0;const t=()=>muat.siap(1,++n/g.length);g.forEach(i=>i.decode().then(t,t));if(!g.length)muat.siap(1)})}</script>`;

export function render(d,{base='',pratinjau=false}={}){
  const data=JSON.stringify({kamera:(d.kamera||[]).filter(k=>gambar(k.src)).map(k=>({src:String(k.src),depan:String(k.depan||''),belakang:String(k.belakang||'')}))}).replace(/</g,'\\u003c');
  return `<!DOCTYPE html>
<html lang="id"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${base?`<base href="${esc(base)}">`:''}
<title>${esc(d.seo?.judul||d.profil.nama)}</title>
<meta name="description" content="${esc(d.seo?.deskripsi)}">
<meta property="og:title" content="${esc(d.seo?.judul)}"><meta property="og:description" content="${esc(d.seo?.deskripsi)}"><meta property="og:image" content="img/poster-wide.jpg"><meta name="theme-color" content="#4f94f2">
<link rel="icon" href="img/stiker/bunga.webp">
<link rel="preload" href="fonts/funnel-800.woff2" as="font" type="font/woff2" crossorigin>${pratinjau?'':MUAT_CSS}<link rel="stylesheet" href="css/situs.css">
</head><body>
${pratinjau?'':MUAT}
${kepala(d)}
<main>
${pembuka(d)}
${tentang(d)}
${pita(d)}
${project(d)}
${kontak(d)}
</main>
${rinci(d)}
<script type="application/json" id="data">${data}</script>
<script type="importmap">{"imports":{"three":"./vendor/three.module.min.js"}}</script>
<script src="js/situs.js"></script>
<script src="js/map.js"></script>
<script src="js/kamera.js"></script>
${pratinjau?'':'<script type="module" src="js/padang.js" onerror="window.muat&&muat.siap(3)"></script>'}
</body></html>`}
