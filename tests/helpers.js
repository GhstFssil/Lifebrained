/* Shared test helpers: a small static server for the app folder and a Playwright page at 390px.
   Usage: const h=require('./helpers'); h.run(root, async (t)=>{ ... t.ok(name, cond) ... }) */
const http=require('http'),fs=require('fs'),path=require('path');
const {chromium}=require('playwright');
const TYPES={'.woff2':'font/woff2','.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json','.json':'application/json'};
function serve(root){
  return new Promise(res=>{
    const s=http.createServer((q,r)=>{
      if(s.down)return r.writeHead(502,{'Content-Type':'text/html'}).end('bad gateway'); /* t.srv.down=true: every request fails */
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
/* open the app with saved state (and tab) already in localStorage; scheme 'light' or 'dark';
   o.ui seeds the UI state (lifebrained-ui), e.g. {msub:'accounts'} for a Money sub-tab or {tf:'logs'} for To do › Logs */
async function open(browser,base,st,o){
  o=o||{};
  const ctx=await browser.newContext({viewport:{width:390,height:844},colorScheme:o.scheme||'light',serviceWorkers:'block'});
  const page=await ctx.newPage();
  page.errors=[];
  page.on('pageerror',e=>page.errors.push(String(e)));
  page.on('console',m=>{if(m.type()==='error')page.errors.push(m.text())});
  /* outside requests get an empty answer: the tests never leave the machine */
  await page.route(u=>!u.href.startsWith(base),r=>r.fulfill({status:200,contentType:'text/css',body:''}));
  await page.addInitScript(([s,tab,ui])=>{if(!sessionStorage.getItem('seeded')){localStorage.setItem('life-app-state-v1',JSON.stringify(s));if(tab)localStorage.setItem('life-app-tab',tab);if(ui)localStorage.setItem('lifebrained-ui',JSON.stringify(ui));sessionStorage.setItem('seeded','1')}},[st,o.tab||'',o.ui||null]);
  await page.goto(base+'/index.html');
  await page.waitForSelector('#view *');
  page.ctx=ctx;
  return page;
}
/* wait (up to 3 s) for the app's save: resolves to the saved state once check(state) is true (a check that throws counts as not yet), or null */
async function saved(page,check){
  for(let i=0;i<30;i++){
    const s=JSON.parse(await page.evaluate(()=>localStorage.getItem('life-app-state-v1'))||'null');
    let ok=false;try{ok=!!s&&!!check(s)}catch(e){}
    if(ok)return s;
    await page.waitForTimeout(100);
  }
  return null;
}
async function run(root,fn){
  root=path.resolve(root||'.');
  const srv=await serve(root),base='http://127.0.0.1:'+srv.address().port;
  const browser=await chromium.launch();
  let fails=0;
  const t={base,srv,browser,ymd,addDays,saved,open:(st,o)=>open(browser,base,st,o),
    ok(name,cond,info){if(cond)console.log('PASS '+name);else{fails++;console.log('FAIL '+name+(info?' ('+info+')':''))}}};
  try{await fn(t)}catch(e){fails++;console.log('FAIL crashed: '+(e&&e.stack||e))}
  await browser.close();srv.close();
  console.log(fails?'FAILED '+fails:'ALL PASS');
  process.exit(fails?1:0);
}
/* stand-in vendor/supabase.js script */
/* stands in for vendor/supabase.js: one signed-in user with one saved row; writes are counted */
const MOCK=`window.supabase={createClient:function(){var user={id:'u1',email:'a@b.test'};
  function q(tbl){var op='select',sent,o={select:function(){return o},eq:function(){return o},order:function(){return o},limit:function(){return o},delete:function(){return o},in:function(){return o},
    insert:function(v){op='insert';sent=v;return o},update:function(v){op='update';sent=v;return o},
    maybeSingle:function(){return o},then:function(a,b){if(tbl==='lifebrained_state'&&op!=='select')(window.__writes=window.__writes||[]).push(JSON.stringify(sent.data));
      var data=tbl==='lifebrained_state'?(op==='select'?{rev:4,updated_at:'2026-01-01T00:00:00Z',data:{tasks:[{id:'r1',title:'From the account',order:1}]}}:[{rev:5}]):[];
      return Promise.resolve({data:data,error:null}).then(a,b)}};return o}
  return {from:q,auth:{onAuthStateChange:function(cb){setTimeout(function(){cb('INITIAL_SESSION',{user:user})},50)},getSession:function(){return Promise.resolve({data:{session:{user:user}}})}}}}};`;
module.exports={MOCK,run,ymd,addDays,saved};
