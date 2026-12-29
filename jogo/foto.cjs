// Uso: node foto.cjs <url> <saida.png>  (a página põe document.title='pronto' quando termina)
const {chromium}=require('playwright');
(async()=>{const [url,out]=process.argv.slice(2);
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1280,height:720}});const e=[];p.on('pageerror',x=>e.push(x.message));
await p.goto(url);await p.waitForFunction(()=>document.title==='pronto',null,{timeout:180000});
await p.screenshot({path:out});console.log('erros',e);await b.close()})();
