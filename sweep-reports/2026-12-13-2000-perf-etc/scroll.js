// scroll + style recalc cost per tab, big state, 390px; argv[2]=app dir
const path=require('path'),http=require('http'),fs=require('fs');
const repo=path.resolve(process.argv[2]);
const {big,NOW}=require(path.join(process.cwd(),'tools/perf.js'));
const {chromium}=require('playwright');
const srv=http.createServer((q,r)=>{let f=path.join(repo,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;return r.end()}
 const ty={'.js':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.png':'image/png'}[path.extname(f)]||'application/octet-stream';r.setHeader('content-type',ty);r.end(fs.readFileSync(f))}).listen(0,async()=>{
 const base='http://127.0.0.1:'+srv.address().port;const b=await chromium.launch();const st=big();
 for(const scheme of ['light','dark'])for(const tab of ['today','tasks','money','calendar','patterns']){
  const ctx=await b.newContext({viewport:{width:390,height:844},colorScheme:scheme,serviceWorkers:'block'});const p=await ctx.newPage();
  await p.route(u=>!u.href.startsWith(base),r=>r.fulfill({status:200,contentType:'text/css',body:''}));
  await p.addInitScript(([s,tb])=>{localStorage.setItem('life-app-state-v1',JSON.stringify(s));localStorage.setItem('life-app-tab',tb)},[st,tab]);
  await p.goto(base+'/index.html');await p.waitForSelector('#view *');await p.waitForTimeout(300);
  const cdp=await ctx.newCDPSession(p);await cdp.send('Performance.enable');
  const m=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x=>[x.name,x.value]));
  const a=await m();
  const fr=await p.evaluate(()=>new Promise(res=>{let n=0,t0=performance.now(),H=document.documentElement.scrollHeight;function f(){window.scrollTo(0,(n%60)*H/60);if(++n<120)requestAnimationFrame(f);else res({ms:(performance.now()-t0).toFixed(0),H})}requestAnimationFrame(f)}));
  const z=await m();
  const ss=await p.evaluate(()=>{const t0=performance.now();document.body.classList.add('__x');document.body.offsetHeight;document.body.classList.remove('__x');document.body.offsetHeight;return (performance.now()-t0).toFixed(1)});
  console.log(scheme,tab,'height',fr.H,'120 frames',fr.ms+'ms','layouts',z.LayoutCount-a.LayoutCount,'layout ms',((z.LayoutDuration-a.LayoutDuration)*1000).toFixed(1),'recalcs',z.RecalcStyleCount-a.RecalcStyleCount,'recalc ms',((z.RecalcStyleDuration-a.RecalcStyleDuration)*1000).toFixed(1),'full restyle',ss+'ms','nodes',await p.evaluate(()=>document.querySelectorAll('*').length));
  await ctx.close()}
 await b.close();srv.close()});
