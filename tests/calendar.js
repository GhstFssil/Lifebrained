/* Calendar area: calendar view, events, regular events. Run: node tests/calendar.js <app folder> */
const h=require('./helpers');
h.run(process.argv[2],async t=>{
  const today=h.ymd(new Date()),wk=h.addDays(today,7),off=h.addDays(today,8);
  const st={tasks:[
    {id:'rw',title:'Water plants',due:today,repeat:{unit:'week',n:1},est:30,order:1},
    {id:'rd',title:'Old chore',due:today,repeat:{unit:'day',n:1},done:true,doneAt:today,order:2}
  ]};
  async function pick(page,ds){
    while(!(await page.$('.day[data-date="'+ds+'"]')))await page.click('[data-act="calnext"]');
    await page.click('.day[data-date="'+ds+'"]');
  }
  for(const scheme of ['light','dark']){
    const page=await t.open(st,{tab:'calendar',scheme});
    /* 1: a weekly to do shows on the day it comes back, not on the days between */
    await pick(page,wk);
    const dotWk=await page.$('.day[data-date="'+wk+'"] .dot.t');
    const dotOff=await page.$('.day[data-date="'+off+'"] .dot.t');
    const list=await page.textContent('#view');
    t.ok('repeating to do on its next repeat day ('+scheme+')',!!dotWk&&/Water plants[\s\S]*Repeats/.test(list),'dot '+!!dotWk);
    t.ok('no repeat on days it does not repeat, done repeats stay off ('+scheme+')',!dotOff&&!/Old chore/.test(list));
    /* 2: the block schedule of that day plans it */
    const sched=await page.evaluate(()=>{const s=[...document.querySelectorAll('section.blk')].find(x=>/Block schedule/.test(x.textContent));return s?s.textContent:''});
    t.ok('block schedule plans the repeat ('+scheme+')',/Water plants/.test(sched));
    t.ok('no console errors ('+scheme+')',!page.errors.length,page.errors.join(' | '));
    await page.ctx.close();
  }
  /* 3: events and regular events (fixed dates, so the checks don't depend on the day it runs) */
  const d1=h.addDays(today,2),w1=h.addDays(today,3),w2=h.addDays(w1,7);
  const st2={events:[{id:'e1',title:'Retreat',date:d1,endDate:h.addDays(d1,2),allDay:true}],
    routines:[{id:'r1',title:'Choir',days:[new Date(w1+'T12:00').getDay()],start:'18:00',end:'19:00',from:'',skips:{[w1]:true}}]};
  for(const scheme of ['light','dark']){
    const page=await t.open(st2,{tab:'calendar',scheme});
    /* a three-day event: a dot and "Day n of 3" on each of its days, none the day before or after */
    const seen=[];
    for(const [i,ds] of [[0,h.addDays(d1,-1)],[1,d1],[2,h.addDays(d1,1)],[3,h.addDays(d1,2)],[4,h.addDays(d1,3)]]){
      await pick(page,ds);
      seen.push([!!(await page.$('.day[data-date="'+ds+'"] .dot.e')),(await page.textContent('#view')).match(/Day (\d) of 3/)])
    }
    t.ok('multi-day event: dots on its three days only ('+scheme+')',seen.map(x=>x[0]?1:0).join('')==='01110',JSON.stringify(seen.map(x=>x[0])));
    t.ok('multi-day event: day list says Day 1, 2, 3 of 3 ('+scheme+')',[1,2,3].every(n=>seen[n][1]&&seen[n][1][1]===String(n))&&!seen[0][1]&&!seen[4][1]);
    /* a regular event: dot on its weekday, none on a skipped day; Skip on another day is saved */
    await pick(page,w1);
    t.ok('regular event: skipped day has no dot and offers Unskip ('+scheme+')',!(await page.$('.day[data-date="'+w1+'"] .dot.r'))&&!!(await page.$('#view [data-act="skip"][data-date="'+w1+'"][aria-label^="Unskip"]')));
    await pick(page,w2);
    t.ok('regular event: dot one week later ('+scheme+')',!!(await page.$('.day[data-date="'+w2+'"] .dot.r')));
    await page.click('#view [data-act="skip"][data-date="'+w2+'"]');
    const sv=await t.saved(page,s=>s.routines[0].skips[w2]);
    t.ok('Skip saves that day only ('+scheme+')',!!sv&&sv.routines[0].skips[w1]===true&&Object.keys(sv.routines[0].skips).length===2);
    t.ok('events: no console errors ('+scheme+')',!page.errors.length,page.errors.join(' | '));
    await page.ctx.close();
  }
  /* an event added in the sheet: an end before the start is refused, then it saves with its times */
  for(const scheme of ['light','dark']){
    const page=await t.open({},{tab:'calendar',scheme});
    await page.click('#view [data-act="add"]');
    await page.waitForSelector('#sheet');
    if(await page.$('#sheet [data-kind="event"]'))await page.click('#sheet [data-kind="event"]');
    await page.waitForSelector('#sheet #f-title');
    await page.fill('#f-title','Dentist');await page.fill('#f-time','10:00');await page.fill('#f-end','09:00');
    await page.click('#sheet button[type="submit"]');
    t.ok('event: end before start is refused ('+scheme+')',/end time must be after/.test(await page.textContent('#sheet'))&&!!(await page.$('#sheet')));
    await page.fill('#f-end','11:00');await page.click('#sheet button[type="submit"]');
    await page.waitForSelector('#sheet',{state:'hidden'});
    const sv=await t.saved(page,s=>s.events.length===1);
    const e=sv&&sv.events[0];
    t.ok('event: saved with its date and times ('+scheme+')',!!e&&e.title==='Dentist'&&e.time==='10:00'&&e.end==='11:00'&&!e.allDay&&e.date===today,JSON.stringify(e));
    t.ok('event: shows in the day list ('+scheme+')',/Dentist/.test(await page.textContent('#view')));
    await page.ctx.close();
  }
});
