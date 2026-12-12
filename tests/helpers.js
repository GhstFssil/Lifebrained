/* Shared test helpers: a small static server for the app folder and a Playwright page at 390px.
   Usage: const h=require('./helpers'); h.run(root, async (t)=>{ ... t.ok(name, cond) ... }) */
const http=require('http'),fs=require('fs'),path=require('path');
const {chromium}=require('playwright');
const TYPES={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json','.json':'application/json'};
function serve(root){
  return new Promise(res=>{
    const s=http.createServer((q,r)=>{
      let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';
      const f=path.join(root,path.normalize(p));
      if(!f.startsWith(path.resolve(root)))return r.writeHead(403).end();
      fs.readFile(f,(e,b)=>{if(e)return r.writeHead(404).end();r.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream'});r.end(b)});
    });
    s.listen(0,'127.0.0.1',()=>res(s));
  });
}
function ymd(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function addDays(ds,n){const p=ds.split('-').map(Number),d=new Date(p[0],p[1]-1,p[2]);d.setDate(d.getDate()+n);return ymd(d)}
/* open the app with saved state (and tab) already in localStorage; scheme 'light' or 'dark' */
async function open(browser,base,st,o){
  o=o||{};
  const ctx=await browser.newContext({viewport:{width:390,height:844},colorScheme:o.scheme||'light',serviceWorkers:'block'});
  const page=await ctx.newPage();
  page.errors=[];
  page.on('pageerror',e=>page.errors.push(String(e)));
  page.on('console',m=>{if(m.type()==='error')page.errors.push(m.text())});
  /* outside requests (web fonts) get an empty answer: the tests never leave the machine */
  await page.route(u=>!u.href.startsWith(base),r=>r.fulfill({status:200,contentType:'text/css',body:''}));
  await page.addInitScript(([s,tab])=>{if(!sessionStorage.getItem('seeded')){localStorage.setItem('life-app-state-v1',JSON.stringify(s));if(tab)localStorage.setItem('life-app-tab',tab);sessionStorage.setItem('seeded','1')}},[st,o.tab||'']);
  await page.goto(base+'/index.html');
  await page.waitForSelector('#view *');
  page.ctx=ctx;
  return page;
}
async function run(root,fn){
  root=path.resolve(root||'.');
  const srv=await serve(root),base='http://127.0.0.1:'+srv.address().port;
  const browser=await chromium.launch();
  let fails=0;
  const t={base,browser,ymd,addDays,open:(st,o)=>open(browser,base,st,o),
    ok(name,cond,info){if(cond)console.log('PASS '+name);else{fails++;console.log('FAIL '+name+(info?' ('+info+')':''))}}};
  try{await fn(t)}catch(e){fails++;console.log('FAIL crashed: '+(e&&e.stack||e))}
  await browser.close();srv.close();
  console.log(fails?'FAILED '+fails:'ALL PASS');
  process.exit(fails?1:0);
}
module.exports={run,ymd,addDays};
