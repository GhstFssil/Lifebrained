/* perf measurement: big synthetic state, CPU profile of boot, per-tab render, writes per action. node measure.js <app folder> */
const path=require('path');
const h=require(path.resolve(process.argv[2],'tests/helpers.js'));
function big(){
  const today=h.ymd(new Date()),st={tasks:[],txns:[],bills:[],events:[],times:[],routines:[],incomes:[],projects:[],accounts:[],planned:[],debts:[],goals:[]};
  for(let a=0;a<6;a++)st.accounts.push({id:'a'+a,name:'Acct '+a,start:1000,startAt:0});
  for(let p=0;p<20;p++)st.projects.push({id:'p'+p,name:'Proj '+p,parentId:p>5?'p'+(p%5):undefined});
  let o=1;
  for(let d=-365;d<0;d++){const ds=h.addDays(today,d);for(let k=0;k<4;k++){st.tasks.push({id:'t'+o,title:'Task '+(o%80),due:ds,done:true,doneAt:ds,order:o++,est:30,catId:'c-food',projId:'p'+(o%20)});st.times.push({id:'m'+o,key:'task '+(o%80),name:'Task '+(o%80),ms:600000+o,date:ds,taskId:'t'+o,catId:'c-food',projId:null})}
    for(let k=0;k<8;k++)st.txns.push({id:'x'+d+'_'+k,ts:Date.now()+d*864e5,date:ds,type:k===0?'in':k===7?'xfer':'out',amount:10+k,acct:'a'+(k%6),toAcct:k===7?'a1':undefined,catId:'c-food',projId:null,note:''});}
  for(let k=0;k<300;k++){const due=h.addDays(today,k%60-10);const id='o'+k;st.tasks.push({id,title:'Open '+k,due,order:o++,est:20+k%40,catId:'c-fun',repeat:k%5===0?{unit:['day','week','month'][k%3],n:1}:undefined,parentId:k%10===3?'o'+(k-1):undefined})}
  for(let b=0;b<40;b++)st.bills.push({id:'b'+b,name:'Bill '+b,amount:50+b,day:1+b%28,from:h.addDays(today,-400).slice(0,7),paid:{},every:1,freq:b%10===0?'week':'month',start:b%10===0?h.addDays(today,-300):undefined});
  for(let e=0;e<400;e++)st.events.push({id:'e'+e,title:'Event '+e,date:h.addDays(today,e-200),time:'1'+(e%9)+':00',end:'1'+(e%9)+':45',allDay:false});
  for(let r=0;r<12;r++)st.routines.push({id:'r'+r,title:'Routine '+r,days:[r%7,(r+3)%7],start:'07:00',end:'07:30',skips:{}});
  for(let i=0;i<3;i++)st.incomes.push({id:'i'+i,name:'Pay '+i,freq:'weekly',day:5,from:h.addDays(today,-200),splits:[{acct:'a0',amount:500}],received:{}});
  for(let p=0;p<30;p++)st.planned.push({id:'pl'+p,name:'Plan '+p,amount:20,date:h.addDays(today,p)});
  return st;
}
h.run(process.argv[2],async t=>{
  const st=big();console.log('state bytes',JSON.stringify(st).length);
  const page=await t.open(st,{tab:'today',scheme:'light'});
  await page.addInitScript(()=>{window.__w=0;const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='life-app-state-v1')window.__w++;return o.call(this,k,v)}});
  const cdp=await page.ctx.newCDPSession(page);
  await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:100});
  const tabs=['today','tasks','money','calendar','patterns'];
  for(const tab of tabs){
    await page.evaluate(tb=>localStorage.setItem('life-app-tab',tb),tab);
    await cdp.send('Profiler.start');
    const t0=Date.now();await page.reload();await page.waitForSelector('#view *');const ms=Date.now()-t0;
    const {profile}=await cdp.send('Profiler.stop');
    const byId={},self={};profile.nodes.forEach(n=>byId[n.id]=n);
    const dt=profile.timeDeltas;const cnt={};profile.samples.forEach((s,i)=>{cnt[s]=(cnt[s]||0)+(dt[i]||0)});
    /* total (inclusive) time per function name */
    const parent={};profile.nodes.forEach(n=>(n.children||[]).forEach(c=>parent[c]=n.id));
    const tot={};
    for(const id in cnt){const seen=new Set();let x=+id;while(x!=null&&byId[x]){const nm=byId[x].callFrame.functionName||'(anon)';if(byId[x].callFrame.url.includes('app.js')&&!seen.has(nm)){seen.add(nm);tot[nm]=(tot[nm]||0)+cnt[id]}x=parent[x]}}
    const top=Object.entries(tot).sort((a,b)=>b[1]-a[1]).slice(0,14).map(([k,v])=>k+' '+(v/1000).toFixed(1)).join(', ');
    const nodes=await page.evaluate(()=>document.querySelectorAll('#view *').length);
    console.log(`TAB ${tab}: load ${ms}ms, view nodes ${nodes}\n  ms: ${top}`);
  }
  /* writes per action + redraw time: tick a task done on the tasks tab */
  await page.evaluate(()=>localStorage.setItem('life-app-tab','tasks'));await page.reload();await page.waitForSelector('#view *');
  await page.evaluate(()=>{window.__w=0;window.__m=0;new MutationObserver(l=>l.forEach(r=>window.__m+=r.addedNodes.length)).observe(document.body,{childList:true,subtree:true})});
  const btn=await page.$('#view [data-act="done"], #view [data-act="toggle"], #view input[type=checkbox]');
  console.log('done btn',!!btn);
  if(btn){const t0=Date.now();await btn.click();await page.waitForTimeout(800);console.log('click+800ms',Date.now()-t0,'writes',await page.evaluate(()=>window.__w),'added top nodes',await page.evaluate(()=>window.__m))}
  t.ok('no errors',page.errors.length===0,page.errors.join('|'));
});
