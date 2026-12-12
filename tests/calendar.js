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
});
