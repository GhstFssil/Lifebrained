/* Money area: accounts, bills, income, Plans, Overview. Run: node tests/money.js <app folder> */
const h=require('./helpers');
h.run(process.argv[2],async t=>{
  const st={accounts:[{id:'a-card',name:'Card',start:100,startAt:0}],settings:{defaultAcct:'a-card'}};
  for(const scheme of ['light','dark']){
    const page=await t.open(st,{tab:'money',scheme});
    /* 1: an account balance can be set below zero, with a keyboard that has a minus key */
    await page.click('[data-act="msub"][data-s="accounts"]');
    await page.click('[data-act="editAcct"][data-id="a-card"]');
    const inp=await page.waitForSelector('#f-bal');
    const im=await inp.getAttribute('inputmode'),mn=await inp.getAttribute('min');
    await inp.fill('-250.5');
    await page.click('#sheet button[type="submit"]');
    await page.waitForSelector('#sheet',{state:'hidden'});
    const row=await page.evaluate(()=>{const b=document.querySelector('[data-act="editAcct"][data-id="a-card"]');return b?b.closest('li').textContent:''});
    /* the app saves a moment later */
    const saved=await page.waitForFunction(()=>{const a=JSON.parse(localStorage.getItem('life-app-state-v1')).accounts[0];return a.start<0&&a.start},null,{timeout:3000}).then(x=>x.jsonValue()).catch(()=>'not saved');
    t.ok('negative account balance saves ('+scheme+')',/-\$250\.5/.test(row)&&saved===-250.5,'row "'+row+'" saved '+saved);
    t.ok('balance field allows a minus sign ('+scheme+')',im!=='decimal'&&mn===null,'inputmode '+im+' min '+mn);
    t.ok('no console errors ('+scheme+')',!page.errors.length,page.errors.join(' | '));
    await page.ctx.close();
  }
});
