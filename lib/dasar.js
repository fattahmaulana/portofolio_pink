// Bantuan untuk semua fungsi di folder api/
import {createHmac,createHash,timingSafeEqual} from 'node:crypto';
const HARI=7;
export const kirim=(res,kode,isi)=>{res.statusCode=kode;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(isi))};
export class Galat extends Error{constructor(kode,pesan){super(pesan);this.kode=kode}}
export async function badan(req,batas=4_400_000){
  if(req.body!==undefined&&req.body!==null)return typeof req.body==='string'?JSON.parse(req.body||'{}'):req.body;
  const b=[];let n=0;for await(const c of req){n+=c.length;if(n>batas)throw new Galat(413,'Berkas terlalu besar. Batasnya sekitar 3 MB.');b.push(c)}
  try{return JSON.parse(Buffer.concat(b).toString()||'{}')}catch{throw new Galat(400,'Data tidak terbaca.')}}
const kunci=()=>{const p=process.env.ADMIN_PASSWORD||'';if(p.length<10)throw new Galat(500,'ADMIN_PASSWORD belum diatur di Vercel, atau kurang dari 10 karakter.');return createHash('sha256').update('sesi:'+(process.env.SESSION_SECRET||'')+':'+p).digest()};
const tanda=x=>createHmac('sha256',kunci()).update(x).digest('base64url');
const sama=(a,b)=>{const h=x=>createHash('sha256').update(String(x)).digest();return timingSafeEqual(h(a),h(b))};
const aman=req=>(req.headers['x-forwarded-proto']||'').split(',')[0]==='https'?'; Secure':'';
export const cekSandi=s=>{kunci();return sama(s,process.env.ADMIN_PASSWORD)};
export const pasangSesi=(req,res)=>{const x=String(Date.now()+HARI*864e5);res.setHeader('Set-Cookie',`sesi=${x}.${tanda(x)}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${HARI*86400}${aman(req)}`)};
export const hapusSesi=(req,res)=>res.setHeader('Set-Cookie',`sesi=; Path=/api; HttpOnly; SameSite=Strict; Max-Age=0${aman(req)}`);
export function wajibMasuk(req){
  const c=/(?:^|;\s*)sesi=(\d+)\.([\w-]+)/.exec(req.headers.cookie||'');
  if(!c||!sama(c[2],tanda(c[1]))||+c[1]<Date.now())throw new Galat(401,'Sesi habis. Masuk lagi.')}
export function asalSama(req){const o=req.headers.origin;if(o&&new URL(o).host!==(req.headers['x-forwarded-host']||req.headers.host))throw new Galat(403,'Permintaan dari situs lain ditolak.')}
export const jalankan=f=>async(req,res)=>{try{await f(req,res)}catch(e){if(!(e instanceof Galat))console.error(e);kirim(res,e.kode||500,{pesan:e instanceof Galat?e.message:'Terjadi kesalahan di server.'})}};
