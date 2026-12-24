import {createHash} from 'node:crypto';
import {jalankan,kirim,badan,wajibMasuk,asalSama,Galat} from '../lib/dasar.js';
import {baca,simpan,periksa} from '../lib/gudang.js';
import {rapikan} from '../src/skema.mjs';
export default jalankan(async(req,res)=>{
  wajibMasuk(req);
  if(req.method==='GET'&&/[?&]periksa=1/.test(req.url))return kirim(res,200,await periksa());
  if(req.method==='GET')return kirim(res,200,await baca());
  if(req.method!=='PUT')throw new Galat(405,'Metode tidak didukung.');
  asalSama(req);const b=await badan(req,900_000);
  if(!b.data||typeof b.data!=='object')throw new Galat(400,'Data kosong.');
  const data=rapikan(b.data);if(!data.profil.nama)throw new Galat(400,'Nama tidak boleh kosong.');
  const berkas=(Array.isArray(b.berkas)?b.berkas:[]).filter(f=>/^uploads\/[\w-]+\.(webp|jpg|png)$/.test(f?.jalur)&&/^[0-9a-f]{40}$/.test(f?.sha)&&JSON.stringify(data).includes(f.jalur)).slice(0,120).map(f=>({jalur:f.jalur,sha:f.sha}));
  const h=await simpan(data,String(b.versi||''),berkas);
  kirim(res,200,{...h,data,tayang:createHash('sha1').update(JSON.stringify(data)).digest('hex')});
});
