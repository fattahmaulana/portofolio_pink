import {jalankan,kirim,badan,cekSandi,pasangSesi,hapusSesi,asalSama,Galat} from '../lib/dasar.js';
// Pembatas sederhana per server. Setiap percobaan salah juga ditahan sebentar.
const coba=new Map(),BATAS=8,JENDELA=10*60e3;
export default jalankan(async(req,res)=>{
  asalSama(req);
  if(req.method==='DELETE'){hapusSesi(req,res);return kirim(res,200,{ok:true})}
  if(req.method!=='POST')throw new Galat(405,'Metode tidak didukung.');
  const ip=String(req.headers['x-real-ip']||req.headers['x-forwarded-for']||req.socket?.remoteAddress||'-').split(',')[0].trim(),kini=Date.now(),r=(coba.get(ip)||[]).filter(t=>kini-t<JENDELA);
  if(r.length>=BATAS)throw new Galat(429,'Terlalu banyak percobaan. Tunggu 10 menit.');
  const {sandi}=await badan(req,4000);
  if(!cekSandi(String(sandi||''))){r.push(kini);coba.set(ip,r);if(coba.size>5000)coba.clear();await new Promise(s=>setTimeout(s,900));throw new Galat(401,'Kata sandi salah.')}
  coba.delete(ip);pasangSesi(req,res);kirim(res,200,{ok:true});
});
