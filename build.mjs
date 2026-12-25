// Membuat folder dist/ dari content/site.json. Tidak memakai paket tambahan.
import {cp,mkdir,readFile,rm,writeFile} from 'node:fs/promises';
import {existsSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {render} from './src/render.mjs';
const isi=await readFile('content/site.json','utf8'),data=JSON.parse(isi);
await rm('dist',{recursive:true,force:true});
await cp('public','dist',{recursive:true});
await mkdir('dist/admin/src',{recursive:true});
await cp('src','dist/admin/src',{recursive:true});
// Setiap alamat berkas diberi tanda versi dari isinya. Gambar yang berubah selalu dimuat baru, yang tetap bisa disimpan browser.
const tanda=new Map(),beriVersi=t=>t.replace(/(?<![\w-])((?:img|css|js|fonts|vendor|uploads)\/[\w./-]+\.(?:webp|png|jpe?g|woff2|js|css))(?![\w?])/g,(m,p)=>{if(!tanda.has(p))tanda.set(p,existsSync('public/'+p)?m+'?v='+createHash('sha1').update(readFileSync('public/'+p)).digest('hex').slice(0,10):m);return tanda.get(p)});
for(const f of['css/situs.css','js/situs.js','js/kamera.js','js/map.js','js/kartu.js','js/padang.js'])await writeFile('dist/'+f,beriVersi(await readFile('public/'+f,'utf8')));
await writeFile('dist/index.html',beriVersi(render(data)));
await writeFile('dist/versi.json',JSON.stringify({versi:createHash('sha1').update(JSON.stringify(data)).digest('hex')}));
console.log('Selesai: dist/ berisi',(data.project||[]).length,'project');
