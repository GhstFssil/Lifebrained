/* compare screens + saved data between two app folders: node same.js <new> <old> */
const path=require('path'),crypto=require('crypto');
const h=require(path.resolve(process.argv[2],'tests/helpers.js'));
const T0=Date.now();
const M=require('../2026-12-12-perf-etc/bigstate.js');
async function shots(t,base){
  const out=[];
  for(const scheme of (process.env.SC||'light,dark').split(','))for(const tab of (process.env.TB||'today,tasks,money,calendar,patterns').split(',')){
    const ctx=await t.browser.newContext({viewport:{width:390,height:844},colorScheme:scheme,serviceWorkers:'block'});
    const page=await ctx.newPage();const errs=[];page.on('pageerror',e=>errs.push(String(e)));page.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
    await page.route(u=>!u.href.startsWith(base),r=>r.fulfill({status:200,contentType:'text/css',body:''}));
    await page.addInitScript(([s,tab])=>{const D=Date,T=s.__T;class FD extends D{constructor(...a){a.length?super(...a):super(T)}static now(){return T}}window.Date=FD;if(!sessionStorage.getItem('seeded')){localStorage.setItem('life-app-state-v1',JSON.stringify(s));const U={logs:["tasks",{tf:"logs"}],patweek:["patterns",{pat:{per:"week"}}],patyear:["patterns",{pat:{per:"year"}}]}[tab];localStorage.setItem('life-app-tab',U?U[0]:tab);if(U)localStorage.setItem('lifebrained-ui',JSON.stringify(U[1]));sessionStorage.setItem('seeded','1')}},[Object.assign(M.big(),{__T:T0}),tab]);
    await page.goto(base+'/index.html');await page.waitForSelector('#view *');await page.waitForTimeout(600);
    const html=(await page.evaluate(()=>document.body.innerHTML)).replace(/id="[a-z0-9]{10}"|data-id="[a-z0-9]{10}"/g,'');
    const png=crypto.createHash('md5').update(await page.screenshot({fullPage:true})).digest('hex');
    let w=0;
    /* an action: toggle the first open to do, then let the save run */
    await page.evaluate(()=>{window.__w=0;const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='life-app-state-v1')window.__w++;return o.call(this,k,v)}});
    await page.evaluate(()=>{const b=document.querySelector('#view [data-act="toggleTask"]');if(b)b.click()});await page.waitForTimeout(700);
    const saved=await page.evaluate(()=>localStorage.getItem('life-app-state-v1').replace(/"(id|ts|startedAt)":("[^"]*"|\d+)/g,''));
    w=await page.evaluate(()=>window.__w);
    require('fs').writeFileSync('/tmp/perf/o-'+base.split(':').pop()+'-'+scheme+tab+'.html',html.replace(/></g,'>\n<'));out.push({k:scheme+' '+tab,html,png,saved,w,errs:errs.length});await ctx.close();
  }
  return out;
}
h.run(process.argv[2],async t=>{
  const a=await shots(t,t.base);
  const srv=await new Promise(r=>{const s=require('http').createServer((q,res)=>{const fs=require('fs');let p=decodeURIComponent(q.url.split('?')[0]);const f=path.join(process.argv[3],p);fs.readFile(f,(e,b)=>{if(e)return res.writeHead(404).end();res.writeHead(200,{'Content-Type':{'.js':'text/javascript','.css':'text/css','.html':'text/html'}[path.extname(f)]||'application/octet-stream'});res.end(b)})});s.listen(0,'127.0.0.1',()=>r(s))});
  const b=await shots(t,'http://127.0.0.1:'+srv.address().port);srv.close();
  a.forEach((x,i)=>{const y=b[i];t.ok(x.k+' same html',x.html===y.html);t.ok(x.k+' same pixels',x.png===y.png);t.ok(x.k+' same saved data',x.saved===y.saved);t.ok(x.k+' no errors',!x.errs);console.log('  writes after one toggle',x.w,'old',y.w)});
});
