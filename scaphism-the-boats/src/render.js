// node render.js <texDir> <outDir> frames <start> <end> <stride> | stills t1,t2,...
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const[,,TEX,OUT,mode,...r]=process.argv;const FPS=24;fs.mkdirSync(OUT,{recursive:true});
(async()=>{const mt={'.html':'text/html','.js':'text/javascript','.png':'image/png','.ttf':'font/ttf','.bin':'application/octet-stream'};
 const srv=http.createServer((q,s)=>{const u=q.url.split('?')[0];const f=u.startsWith('/tex/')?path.join(TEX,path.basename(u)):path.join(__dirname,path.basename(u));fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':mt[path.extname(f)]||''});s.end(d)})}).listen(0);
 const b=await chromium.launch({args:['--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1920,height:1080}});p.on('console',m=>m.type()=='error'&&!/404/.test(m.text())&&console.log(m.text()));
 await p.goto(`http://localhost:${srv.address().port}/film.html`);await p.evaluate(()=>window.ready);
 const L=mode=='stills'?r[0].split(',').map(t=>[+t,`s_${(+t).toFixed(2).padStart(6,'0')}.jpg`]):(()=>{const o=[];for(let i=+r[0];i<+r[1];i+=+r[2])o.push([i/FPS,`${String(i).padStart(5,'0')}.jpg`]);return o})();
 const t0=Date.now();let n=0;for(const[t,f]of L){const o=path.join(OUT,f);if(mode=='frames'&&fs.existsSync(o))continue;const d=await p.evaluate(([t,q])=>window.frame(t,q),[t,mode=='stills'?.9:.95]);fs.writeFileSync(o+'.tmp',Buffer.from(d,'base64'));fs.renameSync(o+'.tmp',o);n++;}
 console.log(n,'frames',((Date.now()-t0)/1000/Math.max(n,1)).toFixed(2),'s/frame');await b.close();srv.close();})().catch(e=>{console.error(e);process.exit(1)});
