// Server lokal: npm run dev. Simpanan admin ditulis langsung ke berkas di folder ini.
import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {extname,join,normalize} from 'node:path';
if(existsSync('.env.local'))process.loadEnvFile?.('.env.local');
process.env.SIMPAN_LOKAL??='1';
if(!process.env.ADMIN_PASSWORD){process.env.ADMIN_PASSWORD='piknik-lokal';console.log('Kata sandi admin lokal: piknik-lokal')}
const J={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.woff2':'font/woff2','.svg':'image/svg+xml'};
const bangun=()=>execFileSync(process.execPath,['build.mjs'],{stdio:'inherit'});bangun();
const port=+(process.env.PORT||3000);
http.createServer(async(req,res)=>{const u=new URL(req.url,'http://x');
  try{const m=/^\/api\/(masuk|isi|unggah)$/.exec(u.pathname);if(m){await (await import(`./api/${m[1]}.js`)).default(req,res);if(m[1]==='isi'&&req.method==='PUT'&&res.statusCode===200&&process.env.SIMPAN_LOKAL==='1')bangun();return}
    let p=normalize(decodeURIComponent(u.pathname)).replace(/^(\.\.[/\\])+/,'');if(p==='/admin'){res.writeHead(308,{Location:'/admin/'});return res.end()}
    let f=join('dist',p);if((await stat(f).catch(()=>null))?.isDirectory())f=join(f,'index.html');if(!existsSync(f)&&p.startsWith('/uploads/'))f=join('public',p);
    res.setHeader('Content-Type',J[extname(f)]||'application/octet-stream');res.setHeader('Cache-Control','no-store');res.end(await readFile(f))}catch{res.statusCode=404;res.end('Tidak ditemukan')}
}).listen(port,()=>console.log(`Situs: http://localhost:${port}   Admin: http://localhost:${port}/admin/`));
