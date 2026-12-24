// Penyimpanan tanpa database. Di Vercel: commit ke repo GitHub. Di komputer sendiri: tulis langsung ke berkas.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {Galat} from './dasar.js';
const ISI='content/site.json';
const lokal=()=>process.env.SIMPAN_LOKAL==='1';
const repo=()=>process.env.GITHUB_REPO||(process.env.VERCEL_GIT_REPO_OWNER&&process.env.VERCEL_GIT_REPO_SLUG?`${process.env.VERCEL_GIT_REPO_OWNER}/${process.env.VERCEL_GIT_REPO_SLUG}`:'');
const cabang=()=>process.env.GITHUB_BRANCH||'main';
async function gh(jalur,opsi={}){
  const r=repo();if(!process.env.GITHUB_TOKEN)throw new Galat(500,'GITHUB_TOKEN belum diatur di Vercel.');if(!/^[\w.-]+\/[\w.-]+$/.test(r))throw new Galat(500,'GITHUB_REPO belum diatur. Contoh: namamu/portofolio_pink');
  const q=await fetch(`${process.env.GITHUB_API||'https://api.github.com'}/repos/${r}/${jalur}`,{method:opsi.method||'GET',body:opsi.body&&JSON.stringify(opsi.body),cache:'no-store',headers:{Authorization:`Bearer ${process.env.GITHUB_TOKEN}`,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'portofolio-admin','Content-Type':'application/json'}});
  if(q.ok)return q.json();const p=(await q.json().catch(()=>({}))).message||'';
  if(q.status===401)throw new Galat(502,'GITHUB_TOKEN salah atau sudah kedaluwarsa.');
  if(q.status===403||q.status===404)throw new Galat(502,opsi.method&&opsi.method!=='GET'?'Token GitHub belum boleh menulis ke repo ini. Ikuti langkah di bagian atas halaman admin.':`Repo ${r}, cabang ${cabang()}, atau isinya tidak bisa dibaca dengan token ini.`);
  if(q.status===422||q.status===409)throw new Galat(409,'Isi di GitHub baru saja berubah. Muat ulang halaman admin, lalu simpan lagi.');
  throw new Galat(502,'GitHub menolak: '+(p||q.status))}
// Menguji token langkah demi langkah. Uji tulisnya hanya menitipkan potongan teks, tidak mengubah isi repo.
export async function periksa(){
  if(lokal())return{ok:true,mode:'lokal'};
  const r=repo(),tk=process.env.GITHUB_TOKEN||'',jenis=tk.startsWith('github_pat_')?'fine':/^gh[pousr]_/.test(tk)?'classic':'lain',hasil=(kode,pesan)=>({ok:false,kode,pesan,repo:r,cabang:cabang(),jenis});
  if(!tk)return hasil('kosong','GITHUB_TOKEN belum diatur di Vercel.');if(!/^[\w.-]+\/[\w.-]+$/.test(r))return hasil('repo','Nama repo belum terbaca.');
  const c=(j,b)=>fetch(`${process.env.GITHUB_API||'https://api.github.com'}/repos/${r}${j}`,{method:b?'POST':'GET',body:b&&JSON.stringify(b),cache:'no-store',headers:{Authorization:`Bearer ${tk}`,Accept:'application/vnd.github+json','User-Agent':'portofolio-admin','Content-Type':'application/json'}}).then(q=>q.status);
  let s=await c('');if(s===401)return hasil('token','Token salah atau sudah kedaluwarsa.');if(s!==200)return hasil('repo',`Repo ${r} tidak ditemukan dengan token ini.`);
  s=await c(`/git/ref/heads/${encodeURIComponent(cabang())}`);if(s!==200)return hasil('cabang',`Cabang ${cabang()} tidak ditemukan.`);
  s=await c('/git/blobs',{content:'cek koneksi admin',encoding:'utf-8'});if(s!==201)return hasil('tulis','Token bisa membaca repo ini, tetapi belum boleh menulis.');
  return{ok:true,repo:r,cabang:cabang()}}
const sidik=s=>createHash('sha1').update(s).digest('hex');

export async function baca(){
  if(lokal()){const s=await readFile(ISI,'utf8');return{data:JSON.parse(s),versi:sidik(s)}}
  const f=await gh(`contents/${ISI}?ref=${encodeURIComponent(cabang())}`);return{data:JSON.parse(Buffer.from(f.content,'base64').toString()),versi:f.sha}}

// Mengunggah isi gambar. Berkas baru muncul di repo saat perubahan disimpan.
export async function titipGambar(jalur,buf){
  if(lokal()){await mkdir('public/uploads',{recursive:true});await writeFile('public/'+jalur,buf);return 'lokal'}
  return (await gh('git/blobs',{method:'POST',body:{content:buf.toString('base64'),encoding:'base64'}})).sha}

export async function simpan(data,versi,berkas){
  const teks=JSON.stringify(data,null,2)+'\n',kini=await baca();
  if(versi!==kini.versi)throw new Galat(409,'Isi sudah berubah di tempat lain. Muat ulang halaman admin, lalu simpan lagi.');
  if(lokal()){await writeFile(ISI,teks);return{versi:sidik(teks)}}
  const b=encodeURIComponent(cabang()),ref=await gh(`git/ref/heads/${b}`),induk=ref.object.sha,c=await gh(`git/commits/${induk}`);
  const isi=await gh('git/blobs',{method:'POST',body:{content:teks,encoding:'utf-8'}});
  const tree=await gh('git/trees',{method:'POST',body:{base_tree:c.tree.sha,tree:[{path:ISI,mode:'100644',type:'blob',sha:isi.sha},...berkas.map(f=>({path:'public/'+f.jalur,mode:'100644',type:'blob',sha:f.sha}))]}});
  // Penulis commit mengikuti pemilik token
  const baru=await gh('git/commits',{method:'POST',body:{message:'Perbarui isi situs dari admin',tree:tree.sha,parents:[induk]}});
  await gh(`git/refs/heads/${b}`,{method:'PATCH',body:{sha:baru.sha,force:false}});
  return{versi:isi.sha}}
