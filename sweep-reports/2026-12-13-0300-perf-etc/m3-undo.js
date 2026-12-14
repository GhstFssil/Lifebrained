const path=require('path');const h=require(path.resolve(process.argv[2],'tests/helpers.js'));const M=require(path.resolve(process.argv[2],'sweep-reports/2026-12-12-perf-etc/bigstate.js'));
h.run(process.argv[2],async t=>{
  const page=await t.open(M.big(),{tab:'tasks',scheme:'light'});
  console.log(await page.evaluate(()=>{
    const o=[];const st=JSON.parse(localStorage.getItem('life-app-state-v1'));
    let t0=performance.now();for(let i=0;i<5;i++)JSON.stringify(st);o.push('stringify '+((performance.now()-t0)/5).toFixed(1));
    document.querySelector('[data-act="tfilter"][data-f="open"]').click();
    for(let i=0;i<3;i++){document.querySelector('#view [data-act="editTask"]').click();t0=performance.now();document.querySelector('[data-act="sheetDel"]').click();o.push('del '+(performance.now()-t0).toFixed(1));
    const u=document.querySelector('[data-act="undo"]');if(!u){o.push('no undo');break}t0=performance.now();u.click();o.push('undo '+(performance.now()-t0).toFixed(1))}
    return o.join(' | ')}));
  t.ok('no errors',page.errors.length===0,page.errors.join('|'));
});
