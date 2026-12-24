import {createHash} from 'node:crypto';
import {jalankan,kirim,badan,wajibMasuk,asalSama,Galat} from '../lib/dasar.js';
import {titipGambar} from '../lib/gudang.js';
import {slug} from '../src/skema.mjs';
// Jenis berkas dibaca dari isi berkas, bukan dari nama
const jenis=b=>b.subarray(0,4).toString('latin1')==='RIFF'&&b.subarray(8,12).toString('latin1')==='WEBP'?'webp':b[0]===0xff&&b[1]===0xd8&&b[2]===0xff?'jpg':b.subarray(0,8).toString('hex')==='89504e470d0a1a0a'?'png':'';
export default jalankan(async(req,res)=>{
  wajibMasuk(req);if(req.method!=='POST')throw new Galat(405,'Metode tidak didukung.');asalSama(req);
  const {nama,isi}=await badan(req),buf=Buffer.from(String(isi||''),'base64');
  if(!buf.length||buf.length>3_200_000)throw new Galat(413,'Ukuran gambar maksimal 3 MB.');
  const j=jenis(buf);if(!j)throw new Galat(415,'Pakai gambar JPG, PNG, atau WebP.');
  const jalur=`uploads/${slug(String(nama||'gambar').replace(/\.\w+$/,'')).slice(0,40)}-${createHash('sha1').update(buf).digest('hex').slice(0,10)}.${j}`;
  kirim(res,200,{jalur,sha:await titipGambar(jalur,buf)});
});
