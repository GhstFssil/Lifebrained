/* To dos area: to dos, repeating tasks, supertasks, schedule blocks. Run: node tests/todos.js <app folder> */
const h=require('./helpers');
h.run(process.argv[2],async t=>{
  const today=h.ymd(new Date());
  const st={tasks:[
    {id:'t-rep',title:'Water plants',due:today,repeat:{unit:'day',n:3},order:1},
    {id:'t-one',title:'Call dentist',due:today,order:2},
    {id:'t-fin',title:'Buy milk',due:today,done:true,doneAt:today,order:3},
    {id:'t-old',title:'File taxes',due:h.addDays(today,-60),done:true,doneAt:h.addDays(today,-60),order:4}]};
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
    t.ok('skip logs no time and marks no one done ('+scheme+')',!!s&&s.times.length===0&&s.tasks.filter(x=>x.done&&!x.skipped).length===2);
    const open=await page.evaluate(()=>document.querySelector('#view').textContent);
    t.ok('skipped one-off leaves the open list ('+scheme+')',!/Call dentist/.test(open)&&/Water plants/.test(open));
    /* 2: Logs lists skipped ones in their own section, not under Completed */
    await page.click('[data-act="tfilter"][data-f="logs"]');
    /* 3: a closed Logs group draws its rows only when it opens */
    const oldKey='done:m'+h.addDays(today,-60).slice(0,7);
    const before=await page.evaluate(k=>{const d=document.querySelector('details[data-key="'+k+'"]');return d?{open:d.open,rows:d.querySelectorAll('.gbody li').length}:null},oldKey);
    t.ok('closed Logs group holds no rows yet ('+scheme+')',!!before&&!before.open&&before.rows===0,JSON.stringify(before));
    await page.click('details[data-key="'+oldKey+'"] > summary');
    await page.waitForFunction(k=>/File taxes/.test(document.querySelector('details[data-key="'+k+'"] .gbody').textContent),oldKey,{timeout:3000}).catch(()=>{});
    const grp=await page.evaluate(k=>document.querySelector('details[data-key="'+k+'"] .gbody').textContent,oldKey);
    t.ok('opening a Logs group draws its rows ('+scheme+')',/File taxes/.test(grp),grp);
    await page.click('details[data-key="skipped"] > summary');
    const sec=await page.evaluate(()=>[...document.querySelectorAll('#view section.blk')].map(x=>x.textContent));
    const comp=sec.find(x=>/^Completed to dos/.test(x))||'',skp=sec.find(x=>/^Skipped/.test(x))||'';
    t.ok('Completed lists only done to dos ('+scheme+')',/Buy milk/.test(comp)&&/File taxes/.test(comp)&&!/Call dentist|Water plants/.test(comp),comp);
    t.ok('Skipped section lists skipped to dos ('+scheme+')',/Call dentist/.test(skp)&&/Water plants/.test(skp)&&/Skipped/.test(skp),skp);
    t.ok('no console errors ('+scheme+')',!page.errors.length,page.errors.join(' | '));
    await page.ctx.close();
  }
  /* 4: Then by, a second ordering; with Due date then Manual, dragging stays within a day */
  const day=h.addDays(today,-2),later=h.addDays(today,-1);
  const st2={tasks:[
    {id:'a',title:'Cherry',due:day,order:1},
    {id:'b',title:'Apple',due:day,order:2},
    {id:'c',title:'Banana',due:later,order:3}]};
  for(const scheme of ['light','dark']){
    const page=await t.open(st2,{tab:'tasks',scheme,ui:{tf:'open',sort:'due'}});
    const titles=()=>page.$$eval('#view li[data-id] .tbtn',l=>l.map(x=>x.textContent).join());
    await page.selectOption('#f-sort2','az');
    t.ok('Then by A to Z orders a day, days stay in date order ('+scheme+')',await titles()==='Apple,Cherry,Banana',await titles());
    await page.selectOption('#f-sort2','manual');
    t.ok('Then by Manual keeps your order ('+scheme+')',await titles()==='Cherry,Apple,Banana',await titles());
    /* drag the first row far past the bottom: it ends last in its day, not after the next day */
    const g=await page.locator('li[data-id="a"] .grip').boundingBox();
    await page.mouse.move(g.x+g.width/2,g.y+g.height/2);await page.mouse.down();
    await page.mouse.move(g.x+g.width/2,g.y+400,{steps:8});await page.mouse.up();
    const s=await t.saved(page,s=>s.tasks.find(x=>x.id==='a').order===2);
    t.ok('drag reorders within the day only ('+scheme+')',!!s&&s.tasks.find(x=>x.id==='b').order===1&&s.tasks.find(x=>x.id==='c').order===3&&await titles()==='Apple,Cherry,Banana',await titles());
    await page.selectOption('#f-sort','manual');
    t.ok('no Then by under Manual sort ('+scheme+')',!(await page.$('#f-sort2')));
    t.ok('no console errors with Then by ('+scheme+')',!page.errors.length,page.errors.join(' | '));
    await page.ctx.close();
  }
});
