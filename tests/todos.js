/* To dos area: to dos, repeating tasks, supertasks, schedule blocks. Run: node tests/todos.js <app folder> */
const h=require('./helpers');
h.run(process.argv[2],async t=>{
  const today=h.ymd(new Date());
  const st={tasks:[
    {id:'t-rep',title:'Water plants',due:today,repeat:{unit:'day',n:3},order:1},
    {id:'t-one',title:'Call dentist',due:today,order:2},
    {id:'t-fin',title:'Buy milk',due:today,done:true,doneAt:today,order:3}]};
  for(const scheme of ['light','dark']){
    const page=await t.open(st,{tab:'tasks',scheme,ui:{tf:'open'}});
    /* 1: Skip in the edit sheet: a repeating one moves to its next date, a one-off leaves the list */
    for(const id of ['t-rep','t-one']){
      await page.click('[data-act="editTask"][data-id="'+id+'"]');
      await page.click('#sheet [data-act="sheetSkip"]');
      await page.waitForSelector('#sheet',{state:'hidden'});
    }
    const s=await t.saved(page,s=>s.tasks.filter(x=>x.skipped).length===2);
    const rep=s&&s.tasks.find(x=>x.id==='t-rep'),next=s&&s.tasks.find(x=>x.id===rep.spawned);
    t.ok('skipped repeating to do moves to its next date ('+scheme+')',!!(next&&!next.done&&next.due===h.addDays(today,3)),JSON.stringify(next));
    t.ok('skip logs no time and marks no one done ('+scheme+')',!!s&&s.times.length===0&&s.tasks.filter(x=>x.done&&!x.skipped).length===1);
    const open=await page.evaluate(()=>document.querySelector('#view').textContent);
    t.ok('skipped one-off leaves the open list ('+scheme+')',!/Call dentist/.test(open)&&/Water plants/.test(open));
    /* 2: Logs lists skipped ones in their own section, not under Completed */
    await page.click('[data-act="tfilter"][data-f="logs"]');
    const sec=await page.evaluate(()=>[...document.querySelectorAll('#view section.blk')].map(x=>x.textContent));
    const comp=sec.find(x=>/^Completed to dos/.test(x))||'',skp=sec.find(x=>/^Skipped/.test(x))||'';
    t.ok('Completed lists only done to dos ('+scheme+')',/Buy milk/.test(comp)&&!/Call dentist|Water plants/.test(comp),comp);
    t.ok('Skipped section lists skipped to dos ('+scheme+')',/Call dentist/.test(skp)&&/Water plants/.test(skp)&&/Skipped/.test(skp),skp);
    t.ok('no console errors ('+scheme+')',!page.errors.length,page.errors.join(' | '));
    await page.ctx.close();
  }
});
