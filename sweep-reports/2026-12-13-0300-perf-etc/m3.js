/* slice 3 timings on the big state (sheets, save, undo): node m3.js <app folder> */
const path=require('path');const h=require(path.resolve(process.argv[2],'tests/helpers.js'));const M=require('../2026-12-12-perf-etc/bigstate.js');
h.run(process.argv[2],async t=>{
  const page=await t.open(M.big(),{tab:'tasks',scheme:'light'});
  const r=await page.evaluate(()=>{
    const out={};const med=a=>{a.sort((x,y)=>x-y);return a[a.length>>1].toFixed(1)};
    const clk=s=>document.querySelector(s).click();
    let a=[];for(let i=0;i<7;i++){const t0=performance.now();clk('[data-act="add"]');a.push(performance.now()-t0);clk('[data-act="closeSheet"]')}
    out.newTask=med(a)+' ms, options '+document.querySelectorAll('#dl-past option').length;
    clk('[data-act="add"]');out.newTaskNodes=document.querySelectorAll('#sheet *').length;clk('[data-act="closeSheet"]');
    a=[];for(let i=0;i<7;i++){const b=document.querySelector('#view [data-act="editTask"]');const t0=performance.now();b.click();a.push(performance.now()-t0);clk('[data-act="closeSheet"]')}
    out.editTask=med(a)+' ms';
    a=[];for(let i=0;i<5;i++){document.querySelector('#view [data-act="editTask"]').click();const f=document.getElementById('sheet-form');const t0=performance.now();f.requestSubmit();a.push(performance.now()-t0)}
    out.saveTask=med(a)+' ms';
    a=[];const u=[];for(let i=0;i<5;i++){const b=document.querySelector('#view [data-act="toggleTask"]');const t0=performance.now();b.click();a.push(performance.now()-t0)}
    out.toggle=med(a)+' ms';
    out.stateKB=Math.round(localStorage.getItem('life-app-state-v1').length/1024);
    return out;
  });
  console.log('M3',JSON.stringify(r));
  t.ok('no errors',page.errors.length===0,page.errors.join('|'));
});
