// Merapikan isi sebelum disimpan. Dipakai di admin dan diperiksa ulang di server.
const t=(v,n=300)=>String(v??'').replace(/\r/g,'').slice(0,n).trim();
const a=(v,n)=>Array.isArray(v)?v.slice(0,n):[];
export const slug=v=>t(v,80).toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g,'').replace(/[\s_]+/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'')||'item';
const foto=v=>{v=t(v,400);return /^(img|uploads)\/[\w./-]+$/.test(v)&&!v.includes('..')||/^https:\/\//i.test(v)?v:''};
const link=v=>{v=t(v,600);if(!v)return '';if(/^(https?:\/\/|mailto:|tel:)/i.test(v))return v;if(/^[^\s@:]+@[^\s@:]+\.[^\s@:]+$/.test(v))return 'mailto:'+v;return /^[\w-]+(\.[\w-]+)+([/?#]|$)/.test(v)?'https://'+v:''};
const unik=(L,f)=>{const s=new Set;return L.map(x=>{let k=x.id||f(x),b=k,i=2;while(s.has(k))k=b+'-'+i++;s.add(k);return{...x,id:k}})};
// Stiker awal di tutup laptop, dipakai kalau belum diatur di admin
export const STIKER_LAPTOP=['kucing','boba','awan','bunga','stroberi','daisy','kalkulator','cupcake'].map(n=>`img/stiker/${n}.webp`);
export function rapikan(d={}){
  const p=d.profil||{},r=v=>a(v,12).map(x=>({tempat:t(x.tempat,90),bidang:t(x.bidang,90),tahun:t(x.tahun,40)})).filter(x=>x.tempat||x.bidang);
  const kategori=unik(a(d.kategori,12).map(x=>({id:x.id?slug(x.id):'',nama:t(x.nama,40)})).filter(x=>x.nama),x=>slug(x.nama));
  return {
    seo:{judul:t(d.seo?.judul,120),deskripsi:t(d.seo?.deskripsi,300)},
    profil:{nama:t(p.nama,60),peran:t(p.peran,80),foto:foto(p.foto),bio:t(p.bio,320),lokasi:t(p.lokasi,60),status:t(p.status,80),email:t(p.email,120)},
    pendidikan:r(d.pendidikan),pengalaman:r(d.pengalaman),
    keahlian:a(d.keahlian,8).map(k=>({nama:t(k.nama,30),isi:a(k.isi,14).map(x=>t(x,30)).filter(Boolean)})).filter(k=>k.nama||k.isi.length),
    sosial:a(d.sosial,12).map(s=>({jenis:t(s.jenis,20).replace(/[^\w-]/g,''),label:t(s.label,40)||t(s.jenis,20),url:link(s.url)})).filter(s=>s.url),
    pita:a(d.pita,12).map(x=>t(x,40)).filter(Boolean),kategori,
    projectJudul:t(d.projectJudul,40),projectTeks:t(d.projectTeks,200),
    project:unik(a(d.project,80).map(x=>({id:x.id?slug(x.id):'',judul:t(x.judul,90),kategori:t(x.kategori,90),tahun:t(x.tahun,30),peran:t(x.peran,90),ringkas:t(x.ringkas,220),isi:t(x.isi,6000),sampul:foto(x.sampul),
      galeri:a(x.galeri,30).map(g=>({src:foto(g.src),alt:t(g.alt,160)})).filter(g=>g.src),alat:a(x.alat,20).map(v=>t(v,30)).filter(Boolean),
      tautan:a(x.tautan,8).map(l=>({label:t(l.label,40),url:link(l.url)})).filter(l=>l.url),tampil:x.tampil!==false})).filter(x=>x.judul),x=>slug(x.judul)),
    kamera:a(d.kamera,20).map(k=>({src:foto(k.src),depan:t(k.depan,28),belakang:t(k.belakang,110)})).filter(k=>k.src),
    footer:{kata:t(d.footer?.kata,24).replace(/\s+/g,' '),kalimat:t(d.footer?.kalimat,80),aksen:t(d.footer?.aksen,40),akhir:t(d.footer?.akhir,40),catatan:t(d.footer?.catatan,80)},
    stiker:a(d.stiker,10).map(foto).filter(Boolean),
    stikerLaptop:a(d.stikerLaptop??STIKER_LAPTOP,8).map(foto).filter(Boolean)};
}
