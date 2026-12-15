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
    /* 2: Pay on: a planned date moves the next unpaid bill for the overdue question; set and cleared in the bill's sheet; paying clears it */
    const td=t.ymd(new Date()),due=t.addDays(td,-3),later=t.addDays(td,2);
    const bill=()=>({id:'b-gym',name:'Gym',amount:30,freq:'week',every:1,start:due,day:Number(due.slice(8)),paid:{},acct:'a-card'});
    let p=await t.open(Object.assign({},st,{bills:[Object.assign(bill(),{payOn:{ym:due,date:later}})]}),{tab:'money',scheme,ui:{msub:'plans'}});
    await p.waitForTimeout(300);
    t.ok('a bill planned for later is not asked about yet ('+scheme+')',await p.evaluate(()=>document.getElementById('modal').hidden&&!document.getElementById('overdue').textContent));
    await p.evaluate(()=>document.querySelector('[data-act="editBill"][data-id="b-gym"]').click());
    const pv=await (await p.waitForSelector('#f-payon')).inputValue();
    t.ok('the sheet shows the Pay on date ('+scheme+')',pv===later,'value '+pv);
    await p.fill('#f-payon','');await p.click('#sheet button[type="submit"]');
    t.ok('clearing Pay on removes it ('+scheme+')',!!await t.saved(p,s=>s.bills[0]&&!s.bills[0].payOn));
    t.ok('no console errors, Pay on set ('+scheme+')',!p.errors.length,p.errors.join(' | '));
    await p.ctx.close();
    p=await t.open(Object.assign({},st,{bills:[bill()]}),{tab:'money',scheme,ui:{msub:'plans'}});
    t.ok('an unpaid past bill is asked about ('+scheme+')',/Have you paid Gym/.test(await (await p.waitForSelector('#m-title')).textContent()));
    await p.evaluate(()=>document.querySelector('[data-act="askNo"]').click());
    await p.evaluate(()=>document.querySelector('[data-act="editBill"][data-id="b-gym"]').click());
    await p.fill(await p.waitForSelector('#f-payon')&&'#f-payon',later);await p.click('#sheet button[type="submit"]');
    const s1=await t.saved(p,s=>s.bills[0]&&s.bills[0].payOn);
    t.ok('Pay on saves for the next unpaid one ('+scheme+')',s1&&s1.bills[0].payOn.ym===due&&s1.bills[0].payOn.date===later&&s1.bills[0].start===due,JSON.stringify(s1&&s1.bills[0]));
    await p.evaluate(d=>document.querySelector('[data-act="payBill"][data-id="b-gym"][data-ym="'+d+'"]').click(),due);
    await p.click(await p.waitForSelector('#sheet button[type="submit"]')&&'#sheet button[type="submit"]');
    t.ok('paying it clears Pay on ('+scheme+')',!!await t.saved(p,s=>s.bills[0].paid[due]&&!s.bills[0].payOn));
    t.ok('no console errors, Pay on paid ('+scheme+')',!p.errors.length,p.errors.join(' | '));
    await p.ctx.close();
  }
});
