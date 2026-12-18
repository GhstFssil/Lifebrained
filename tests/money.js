/* Money area: accounts, bills, income, Plans, Overview. Run: node tests/money.js <app folder> */
const h=require('./helpers');
/* the amounts on Money › Accounts, by account id */
async function balances(page){
  await page.click('[data-act="msub"][data-s="accounts"]');
  return page.evaluate(()=>{const o={};document.querySelectorAll('[data-act="editAcct"]').forEach(b=>{o[b.dataset.id]=Number(b.closest('li').querySelector('.amt').textContent.replace(/[^0-9.-]/g,''))});return o});
}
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
    /* 3: expected income is asked about, and counts only once confirmed, at the amount that arrived */
    const inc={id:'i-pay',name:'Pay',freq:'mdays',mdays:[new Date().getDate()],from:td,splits:[{acct:'a-card',amount:500}],received:{}};
    p=await t.open(Object.assign({},st,{incomes:[inc]}),{tab:'money',scheme});
    t.ok('expected income is asked about ('+scheme+')',/Did you receive Pay/.test(await (await p.waitForSelector('#m-title')).textContent()));
    await p.click('#modal [data-act="askNo"]');
    const b0=await balances(p);
    t.ok('unconfirmed income is not counted ('+scheme+')',b0['a-card']===100,JSON.stringify(b0));
    await p.click('#incbar [data-act="incConfirm"]');
    await p.fill('#modal .m-sp','480');await p.click('#modal [data-act="incYes"]');
    const s2=await t.saved(p,s=>s.txns&&s.txns.length===1),b1=await balances(p);
    t.ok('confirmed income adds what arrived ('+scheme+')',s2&&s2.txns[0].type==='in'&&s2.txns[0].amount===480&&s2.incomes[0].received[td].length===1&&b1['a-card']===580,JSON.stringify(b1));
    t.ok('no console errors, income ('+scheme+')',!p.errors.length,p.errors.join(' | '));
    await p.ctx.close();
    /* 4: a bill's Paid box: paying takes it from the account, unchecking puts it back */
    p=await t.open(Object.assign({},st,{bills:[Object.assign(bill(),{start:td,day:Number(td.slice(8))})]}),{tab:'money',scheme,ui:{msub:'plans'}});
    const box='[data-act="payBill"][data-id="b-gym"][data-ym="'+td+'"]';
    await p.click(box);await p.click('#sheet button[type="submit"]');
    const s3=await t.saved(p,s=>s.bills[0].paid[td]),b2=await balances(p);
    t.ok('paying a bill takes it from the account ('+scheme+')',s3&&s3.txns.length===1&&b2['a-card']===70,JSON.stringify(b2));
    await p.click('[data-act="msub"][data-s="plans"]');await p.click(box);
    const s4=await t.saved(p,s=>!s.bills[0].paid[td]),b3=await balances(p);
    t.ok('marking it unpaid removes the expense ('+scheme+')',s4&&!s4.txns.length&&b3['a-card']===100,JSON.stringify(b3));
    t.ok('no console errors, paid box ('+scheme+')',!p.errors.length,p.errors.join(' | '));
    await p.ctx.close();
    /* 5: a transfer moves money between accounts and is neither income nor spending */
    p=await t.open(Object.assign({},st,{accounts:[...st.accounts,{id:'a-sav',name:'Savings',start:50,startAt:0}]}),{tab:'money',scheme,ui:{msub:'accounts'}});
    await p.click('[data-act="addKind"][data-type="xfer"]');
    await p.fill('#sheet [name="amount"]','40');
    await p.selectOption('#f-acct','a-card');await p.selectOption('#f-to','a-sav');
    await p.click('#sheet button[type="submit"]');
    const s5=await t.saved(p,s=>s.txns&&s.txns.length===1),b4=await balances(p);
    t.ok('a transfer moves money between accounts ('+scheme+')',s5&&s5.txns[0].type==='xfer'&&b4['a-card']===60&&b4['a-sav']===90,JSON.stringify(b4));
    await p.click('[data-act="msub"][data-s="overview"]');
    const two=await p.textContent('.sum .two');
    t.ok('a transfer is not income or spending ('+scheme+')',(two.match(/\$0(\.00)?/g)||[]).length===2,two);
    t.ok('no console errors, transfer ('+scheme+')',!p.errors.length,p.errors.join(' | '));
    await p.ctx.close();
  }
});
