/* Saved data that can't be read: a copy is kept and a notice shown, never the examples; a signed-in device
   takes the account's copy (mock Supabase) and doesn't upload over it.
   node tests/starts.js . */
const h=require('./helpers.js');
const BAD='{"tasks":[{"id":"t1","title":"Cut off';
/* stands in for vendor/supabase.js: one signed-in user with one saved row; writes are counted */
const MOCK=`window.supabase={createClient:function(){var user={id:'u1',email:'a@b.test'};
  function q(tbl){var op='select',sent,o={select:function(){return o},eq:function(){return o},order:function(){return o},limit:function(){return o},delete:function(){return o},in:function(){return o},
    insert:function(v){op='insert';sent=v;return o},update:function(v){op='update';sent=v;return o},
    maybeSingle:function(){return o},then:function(a,b){if(tbl==='lifebrained_state'&&op!=='select')(window.__writes=window.__writes||[]).push(JSON.stringify(sent.data));
      var data=tbl==='lifebrained_state'?(op==='select'?{rev:4,updated_at:'2026-01-01T00:00:00Z',data:{tasks:[{id:'r1',title:'From the account',order:1}]}}:[{rev:5}]):[];
      return Promise.resolve({data:data,error:null}).then(a,b)}};return o}
  return {from:q,auth:{onAuthStateChange:function(cb){setTimeout(function(){cb('INITIAL_SESSION',{user:user})},50)},getSession:function(){return Promise.resolve({data:{session:{user:user}}})}}}}};`;
h.run(process.argv[2],async t=>{
  async function start(scheme,o){
    const ctx=await t.browser.newContext({viewport:{width:390,height:844},colorScheme:scheme,serviceWorkers:'block'});
    const page=await ctx.newPage();page.errors=[];page.ctx=ctx;
    page.on('pageerror',e=>page.errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')page.errors.push(m.text())});
    await page.route(u=>!u.href.startsWith(t.base),r=>r.fulfill({status:200,contentType:'text/css',body:''}));
    await page.route('**/vendor/supabase.js',r=>r.fulfill({status:200,contentType:'application/javascript',body:o.signedIn?MOCK:''}));
    await page.addInitScript(([bad,o])=>{
      if(o.full){const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='lifebrained-unreadable-copy')throw new Error('full');return set.call(this,k,v)}}
      if(sessionStorage.getItem('seeded'))return;sessionStorage.setItem('seeded','1');
      localStorage.setItem('life-app-state-v1',bad);localStorage.setItem('life-app-tab','tasks');
      if(o.signedIn)localStorage.setItem('lifebrained-sync',JSON.stringify({userId:'u1',rev:4,dirty:true}));
    },[BAD,o]);
    await page.goto(t.base+'/index.html');await page.waitForSelector('#view *');
    return page;
  }
  const read=(page,k)=>page.evaluate(k=>localStorage.getItem(k),k);
  for(const scheme of ['light','dark']){
    let p=await start(scheme,{});
    const banner=await p.textContent('#banner');
    t.ok(scheme+': unreadable save: notice, no examples',/could not be read. A copy/.test(banner)&&!/example/.test(banner)&&!(await p.$('#view li[data-id]')),banner);
    t.ok(scheme+': unreadable save: copy kept',await read(p,'lifebrained-unreadable-copy')===BAD);
    t.ok(scheme+': unreadable save: no errors',!p.errors.length,p.errors.join('|'));
    await p.ctx.close();
    p=await start(scheme,{full:true});
    await p.click('.fab');await p.fill('#f-title','New one');await p.press('#f-title','Enter');await p.waitForTimeout(600);
    const added=/New one/.test(await p.textContent('#view'));
    t.ok(scheme+': no room for a copy: the save is left untouched',/left as it is/.test(await p.textContent('#banner'))&&added&&await read(p,'life-app-state-v1')===BAD&&/Could not save/.test(await p.textContent('#status')));
    await p.ctx.close();
    p=await start(scheme,{signedIn:true});
    await p.waitForTimeout(2200);
    const now=await read(p,'life-app-state-v1');
    t.ok(scheme+': signed in: takes the account copy, never uploads over it with the empty app',/From the account/.test(now)&&(await p.evaluate(()=>window.__writes||[])).every(w=>/From the account/.test(w)),now.slice(0,80));
    t.ok(scheme+': signed in: no errors',!p.errors.length,p.errors.join('|'));
    await p.ctx.close();
  }
});
