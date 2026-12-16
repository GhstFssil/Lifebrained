/* sw.js and the shell: every cached file exists, the app loads nothing from outside, and it starts offline with its own fonts,
   and on a server error.
   node tests/offline.js . */
const path=require('path'),fs=require('fs');
const h=require('./helpers.js');
const root=path.resolve(process.argv[2]||'.');
h.run(root,async t=>{
  const assets=JSON.parse(fs.readFileSync(path.join(root,'sw.js'),'utf8').match(/const ASSETS = (\[[^\]]*\])/)[1].replace(/'/g,'"'));
  const missing=assets.filter(a=>!fs.existsSync(path.join(root,a)));
  t.ok('every file sw.js caches exists',!missing.length,missing.join(' '));
  for(const scheme of ['light','dark']){
    const ctx=await t.browser.newContext({viewport:{width:390,height:844},colorScheme:scheme});
    const page=await ctx.newPage(),errors=[],outside=[];
    page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    page.on('request',r=>{if(!r.url().startsWith(t.base))outside.push(r.url())});
    await page.goto(t.base+'/index.html');await page.waitForSelector('#view *');
    await page.evaluate(()=>navigator.serviceWorker.ready);
    await page.waitForFunction(async n=>{const k=await caches.keys();return k.length&&(await(await caches.open(k[0])).keys()).length>=n},assets.length);
    t.ok(scheme+': nothing loaded from outside',!outside.length,outside.join(' '));
    await ctx.setOffline(true);await page.reload();await page.waitForSelector('#view *');
    const fonts=await page.evaluate(async()=>{await document.fonts.load('600 16px Inter');await document.fonts.load('700 30px "Space Grotesk"');return [...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family.replace(/"/g,''))});
    t.ok(scheme+': starts offline with both fonts',fonts.includes('Inter')&&fonts.includes('Space Grotesk'),fonts.join(','));
    t.ok(scheme+': no errors',!errors.length,errors.join('|'));
    await ctx.setOffline(false);t.srv.down=true;
    await page.goto(t.base+'/?from=home');
    t.ok(scheme+': opens the saved app on a server error',await page.waitForSelector('#view *',{timeout:5000}).then(()=>true,()=>false));
    t.srv.down=false;
    await ctx.close();
  }
});
