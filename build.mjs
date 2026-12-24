// Membuat folder dist/ dari content/site.json. Tidak memakai paket tambahan.
import {cp,mkdir,readFile,rm,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {render} from './src/render.mjs';
const isi=await readFile('content/site.json','utf8'),data=JSON.parse(isi);
await rm('dist',{recursive:true,force:true});
await cp('public','dist',{recursive:true});
await mkdir('dist/admin/src',{recursive:true});
await cp('src','dist/admin/src',{recursive:true});
await writeFile('dist/index.html',render(data));
await writeFile('dist/versi.json',JSON.stringify({versi:createHash('sha1').update(JSON.stringify(data)).digest('hex')}));
console.log('Selesai: dist/ berisi',(data.project||[]).length,'project');
