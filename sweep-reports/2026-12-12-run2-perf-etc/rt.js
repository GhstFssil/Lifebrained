/* median redraw time per view on the big state (clicks the view's own button, which redraws synchronously): node rt.js <app folder> */
const path=require('path');const h=require(path.resolve(process.argv[2],'tests/helpers.js'));const M=require('../2026-12-12-perf-etc/bigstate.js');
h.run(process.argv[2],async t=>{
  const page=await t.open(M.big(),{tab:'today',scheme:'light'});
  const time=sel=>page.evaluate(sel=>{const ts=[];for(let i=0;i<8;i++){const b=document.querySelector(sel);const a=performance.now();b.click();ts.push(performance.now()-a)}ts.sort((a,b)=>a-b);return ts[4].toFixed(1)+' ms, nodes '+document.querySelectorAll('#view *').length},sel);
  for(const tb of ['today','tasks','money','calendar','patterns'])console.log('RT',tb,await time('[data-act="tab"][data-tab="'+tb+'"]'));
  await page.evaluate(s=>document.querySelector(s).click(),'[data-act="tab"][data-tab="tasks"]');
  console.log('RT tasks logs',await time('[data-act="tfilter"][data-f="logs"]'));
  await page.evaluate(s=>document.querySelector(s).click(),'[data-act="tfilter"][data-f="open"]');
  await page.evaluate(s=>document.querySelector(s).click(),'[data-act="tab"][data-tab="calendar"]');
  console.log('RT calendar next month',await time('[data-act="calnext"]'));
  t.ok('no errors',page.errors.length===0,page.errors.join('|'));
});
