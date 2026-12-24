// Menyusun seluruh halaman dari content/site.json.
// Berkas ini dipakai dua kali: saat build di Vercel dan saat pratinjau di halaman admin.
import {ikon} from './ikon.mjs';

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
  <p class="tip"><span>Sentuh hurufnya, klik rumputnya</span></p>
</section>`}

const baris=(l,x)=>`<div class="br"><dt>${l}</dt><dd>${x}</dd></div>`;
const riwayat=(l,a)=>a?.length?baris(l,a.map(p=>`<div class="rw"><b>${esc(p.tempat)}</b><span>${esc(p.bidang)}${p.tahun?`<i>${esc(p.tahun)}</i>`:''}</span></div>`).join('')):'';
function tentang(d){const p=d.profil,foto=gambar(p.foto);
  const hal=[
    ['profil','Profil',`${foto?`<img class="pasfoto" src="${foto}" alt="Foto ${esc(p.nama)}">`:''}<p class="nm">${esc(p.nama)}</p><p class="pr">${esc(p.peran)}</p><dl>${baris('Halo',`<p>${esc(p.bio)}</p>`)}${p.lokasi?baris('Lokasi',esc(p.lokasi)):''}${p.status?baris('Status',esc(p.status)):''}${d.sosial?.length?baris('Sosial',sosial(d)):''}</dl>`],
    ['pendidikan','Pendidikan',`<dl>${riwayat('Pendidikan',d.pendidikan)}${riwayat('Pengalaman',d.pengalaman)}</dl>`],
    ['keahlian','Keahlian',`<dl>${(d.keahlian||[]).map(k=>baris(esc(k.nama),`<ul class="alat">${(k.isi||[]).map(i=>`<li>${esc(i)}</li>`).join('')}</ul>`)).join('')}</dl>`]];
  return `<section id="tentang" aria-label="Tentang saya">
  <div class="stage" id="stage">
    <picture><source media="(max-width:600px)" srcset="img/piknik-ponsel.webp"><source media="(max-width:1099px)" srcset="img/piknik-tinggi.webp"><img class="bg" srcset="img/piknik-lebar-s.webp 1600w, img/piknik-lebar.webp 2560w" sizes="100vw" src="img/piknik-lebar.webp" alt="Kain piknik kotak pink di atas rumput, dengan map kertas, kamera digital pink, stroberi, dan kue hati" loading="lazy" decoding="async"></picture>
    <div class="paper">
      <div class="tabs" role="tablist" aria-label="Tentang saya">${hal.map((h,i)=>`<button role="tab" type="button" id="t-${h[0]}" aria-controls="h-${h[0]}" aria-selected="${!i}"${i?' tabindex="-1"':''}>${h[1]}</button>`).join('')}</div>
      <div class="lembar" id="lembar">${hal.map((h,i)=>`<div class="hal" role="tabpanel" id="h-${h[0]}" aria-labelledby="t-${h[0]}"${i?' hidden':''} data-lenis-prevent-touch>${h[2]}</div>`).join('')}</div>
      <div class="note"><strong>Tekan kameranya!</strong><span>Tarik sudut foto untuk memutar. Ketuk untuk membalik.</span><button type="button" id="jepret">Jepret</button></div>
    </div>
    <div id="fotos"></div>
    <div class="cam" id="cam" aria-hidden="true"><picture><source media="(max-width:1099px)" srcset="img/kamera-tinggi.webp"><img src="img/kamera-lebar.webp" alt="" loading="lazy"></picture></div>
    <button class="press" id="press" type="button" aria-label="Jepret dan cetak foto"></button>
    <div class="flash" id="flash"></div>
    <img class="semak" src="img/semak.webp" alt=""><img class="buket a" src="img/buket.webp" alt="" loading="lazy"><img class="buket b" src="img/buket.webp" alt="" loading="lazy">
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
<dialog class="rinci" id="rinci" aria-labelledby="rj"><div class="gulir" id="gulir" data-lenis-prevent tabindex="-1"></div><button class="tutup" type="button" id="tutup" aria-label="Tutup">${ikon('close')}</button></dialog>`}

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

const TEMPAT=[[5,25,-12],[86,19,10],[20,17,-9],[84,58,12],[74,70,-10],[4,64,-6],[52,15,7],[30,68,8],[68,14,-7],[90,76,-12]],
 TEMPAT_HP=[[4,12,-12],[70,11,10],[37,9,-6],[66,52,12],[36,58,-10],[2,53,-6],[71,42,9],[6,36,8],[30,66,-8],[70,68,6]];
function kontak(d){const f=d.footer||{},p=d.profil,hrf=[...String(f.kata||'Makasih').replace(/\s+/g,'')].slice(0,12);
  return `<footer id="kontak"><div class="tanah" aria-hidden="true"></div>
  <div class="benda" id="benda" aria-hidden="true"><img class="brg t1" src="img/tabung1.webp" alt="" loading="lazy" draggable="false"><img class="brg t2" src="img/tabung2.webp" alt="" loading="lazy" draggable="false"><img class="brg ep" src="img/earphone.webp" alt="" loading="lazy" draggable="false"><img class="brg rd" src="img/radio.webp" alt="" loading="lazy" draggable="false"><img class="brg ks" src="img/kaset.webp" alt="" loading="lazy" draggable="false"></div>
  <h2 class="kolase" aria-label="${esc(f.kata||'Makasih')}" style="--n:${hrf.length}"><span class="alas" aria-hidden="true"></span>${hrf.map((h,i)=>`<b class="h${i%7}" data-h="${esc(h)}" aria-hidden="true" style="--i:${i}">${esc(h)}</b>`).join('')}</h2>
  <p class="ajak"><span>${esc(f.kalimat)} <em>${esc(f.aksen)}</em></span> <span>${esc(f.akhir)}</span></p>
  <div class="stiker" id="stiker">${(d.stiker||[]).filter(gambar).slice(0,10).map((s,i)=>`<div class="stk" role="img" aria-label="Stiker, tarik untuk mengelupas" style="--x:${TEMPAT[i][0]}%;--y:${TEMPAT[i][1]}%;--r:${TEMPAT[i][2]}deg;--mx:${TEMPAT_HP[i][0]}%;--my:${TEMPAT_HP[i][1]}%"><img src="${gambar(s)}" alt="" draggable="false"></div>`).join('')}</div>
  <div class="bawah"><div class="kaca">
    <div class="surel"><span>Kirim pesan</span><a href="mailto:${esc(p.email)}" id="mail">${esc(p.email)}</a><button type="button" id="copy" aria-label="Salin email">${ikon('salin')}<span>Salin</span></button></div>
    ${sosial(d,'besar')}
  </div>
  <div class="kaki"><span>${esc(f.catatan)}</span><button type="button" id="rapi">${ikon('rapi')}Susun ulang stiker</button><a href="#beranda">Kembali ke atas${ikon('atas')}</a></div></div>
</footer>`}

export function render(d,{base=''}={}){
  const data=JSON.stringify({kamera:(d.kamera||[]).filter(k=>gambar(k.src)).map(k=>({src:String(k.src),depan:String(k.depan||''),belakang:String(k.belakang||'')}))}).replace(/</g,'\\u003c');
  return `<!DOCTYPE html>
<html lang="id"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${base?`<base href="${esc(base)}">`:''}
<title>${esc(d.seo?.judul||d.profil.nama)}</title>
<meta name="description" content="${esc(d.seo?.deskripsi)}">
<meta property="og:title" content="${esc(d.seo?.judul)}"><meta property="og:description" content="${esc(d.seo?.deskripsi)}"><meta property="og:image" content="img/poster-wide.jpg"><meta name="theme-color" content="#4f94f2">
<link rel="icon" href="img/stiker/bunga.webp">
<link rel="preload" href="fonts/funnel-800.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="css/situs.css">
</head><body>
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
<script src="vendor/lenis.min.js"></script>
<script src="js/situs.js"></script>
<script src="js/kamera.js"></script>
<script type="module" src="js/padang.js"></script>
</body></html>`}
