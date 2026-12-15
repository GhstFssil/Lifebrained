/* Performance tools for the perf-etc sweep (SWEEP-PERF-ETC.md). Never real data: the state is built here.
   node tools/perf.js measure <app>        per tab: boot time, view nodes, top app.js functions (CPU profile);
                                           then, for one to do ticked on the To do tab (done after 1 s, saved 350 ms later): click time, writes, added nodes
   node tools/perf.js tasks <app>          To do tab on the big state: new and edit sheet, save, tick, delete and undo, stringify (ms, medians)
   node tools/perf.js same <new> <old>     the same screens (html and pixels), saved data and errors after one
                                           toggle, tab by tab, light and dark; env TB=today,tasks  SC=light  to narrow
   require('./tools/perf.js').big()        the big state alone
   The clock is frozen (Date.now and new Date() alike) at the moment the script starts, so both builds
   in `same` see the same day and time and one run settles it. Uses tests/helpers.js from this tree. */
const path=require('path'),crypto=require('crypto'),http=require('http'),fs=require('fs');
const h=require(path.resolve(__dirname,'../tests/helpers.js'));
const NOW=Date.now();
function big(){
  const today=h.ymd(new Date(NOW)),st={tasks:[],txns:[],bills:[],events:[],times:[],routines:[],incomes:[],projects:[],accounts:[],planned:[],debts:[],goals:[]};
  for(let a=0;a<6;a++)st.accounts.push({id:'a'+a,name:'Acct '+a,start:1000,startAt:0});
  for(let p=0;p<20;p++)st.projects.push({id:'p'+p,name:'Proj '+p,parentId:p>5?'p'+(p%5):undefined});
  let o=1;
  for(let d=-365;d<0;d++){const ds=h.addDays(today,d);for(let k=0;k<4;k++){st.tasks.push({id:'t'+o,title:'Task '+(o%80),due:ds,done:true,doneAt:ds,order:o++,est:30,catId:'c-food',projId:'p'+(o%20)});st.times.push({id:'m'+o,key:'task '+(o%80),name:'Task '+(o%80),ms:600000+o,date:ds,taskId:'t'+o,catId:'c-food',projId:null})}
    for(let k=0;k<8;k++)st.txns.push({id:'x'+d+'_'+k,ts:NOW+d*864e5,date:ds,type:k===0?'in':k===7?'xfer':'out',amount:10+k,acct:'a'+(k%6),toAcct:k===7?'a1':undefined,catId:'c-food',projId:null,note:''});}
  for(let k=0;k<300;k++){const due=h.addDays(today,k%60-10);const id='o'+k;st.tasks.push({id,title:'Open '+k,due,order:o++,est:20+k%40,catId:'c-fun',repeat:k%5===0?{unit:['day','week','month'][k%3],n:1}:undefined,parentId:k%10===3?'o'+(k-1):undefined})}
  for(let b=0;b<40;b++)st.bills.push({id:'b'+b,name:'Bill '+b,amount:50+b,day:1+b%28,from:h.addDays(today,-400).slice(0,7),paid:{},every:1,freq:b%10===0?'week':'month',start:b%10===0?h.addDays(today,-300):undefined});
  for(let e=0;e<400;e++)st.events.push({id:'e'+e,title:'Event '+e,date:h.addDays(today,e-200),time:'1'+(e%9)+':00',end:'1'+(e%9)+':45',allDay:false});
  for(let r=0;r<12;r++)st.routines.push({id:'r'+r,title:'Routine '+r,days:[r%7,(r+3)%7],start:'07:00',end:'07:30',skips:{}});
  for(let i=0;i<3;i++)st.incomes.push({id:'i'+i,name:'Pay '+i,freq:'weekly',day:5,from:h.addDays(today,-200),splits:[{acct:'a0',amount:500}],received:{}});
  for(let p=0;p<30;p++)st.planned.push({id:'pl'+p,name:'Plan '+p,amount:20,date:h.addDays(today,p)});
  return st;
}
/* page init: freeze the clock, count saves of the state key */
function freeze(n){
  const D=Date;
  function F(...a){if(!new.target)return new D(n).toString();return a.length?new D(...a):new D(n)}
  F.prototype=D.prototype;F.now=()=>n;F.UTC=D.UTC;F.parse=D.parse;globalThis.Date=F;
  window.__w=0;const o=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){if(k==='life-app-state-v1')window.__w++;return o.call(this,k,v)};
}
async function page(browser,base,st,tab,scheme){
  const ctx=await browser.newContext({viewport:{width:390,height:844},colorScheme:scheme,serviceWorkers:'block'});
  const p=await ctx.newPage();p.errors=[];p.ctx=ctx;
  p.on('pageerror',e=>p.errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')p.errors.push(m.text())});
  await p.route(u=>!u.href.startsWith(base),r=>r.fulfill({status:200,contentType:'text/css',body:''}));
  await p.addInitScript(freeze,NOW);
  await p.addInitScript(([s,tab])=>{if(!sessionStorage.getItem('seeded')){localStorage.setItem('life-app-state-v1',JSON.stringify(s));localStorage.setItem('life-app-tab',tab);sessionStorage.setItem('seeded','1')}},[st,tab]);
  await p.goto(base+'/index.html');await p.waitForSelector('#view *');
  return p;
}
async function measure(t){
  const st=big();console.log('state bytes',JSON.stringify(st).length);
  const p=await page(t.browser,t.base,st,'today','light');
  const cdp=await p.ctx.newCDPSession(p);
  await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:100});
  for(const tab of ['today','tasks','money','calendar','patterns']){
    await p.evaluate(tb=>localStorage.setItem('life-app-tab',tb),tab);
    await cdp.send('Profiler.start');
    const t0=Date.now();await p.reload();await p.waitForSelector('#view *');const ms=Date.now()-t0;
    const {profile}=await cdp.send('Profiler.stop');
    const byId={},parent={},cnt={},tot={};
    profile.nodes.forEach(n=>{byId[n.id]=n;(n.children||[]).forEach(c=>parent[c]=n.id)});
    profile.samples.forEach((s,i)=>{cnt[s]=(cnt[s]||0)+(profile.timeDeltas[i]||0)});
    for(const id in cnt){const seen=new Set();let x=+id;while(x!=null&&byId[x]){const nm=byId[x].callFrame.functionName||'(anon)';if(byId[x].callFrame.url.includes('app.js')&&!seen.has(nm)){seen.add(nm);tot[nm]=(tot[nm]||0)+cnt[id]}x=parent[x]}}
    const top=Object.entries(tot).sort((a,b)=>b[1]-a[1]).slice(0,14).map(([k,v])=>k+' '+(v/1000).toFixed(1)).join(', ');
    console.log(`TAB ${tab}: load ${ms}ms, view nodes ${await p.evaluate(()=>document.querySelectorAll('#view *').length)}\n  ms: ${top}`);
  }
  /* one action, clicked inside the page (Playwright's click can be blocked by the ask modal) */
  await p.evaluate(()=>localStorage.setItem('life-app-tab','tasks'));await p.reload();await p.waitForSelector('#view *');
  const r=await p.evaluate(()=>new Promise(res=>{window.__w=0;let m=0;new MutationObserver(l=>l.forEach(x=>m+=x.addedNodes.length)).observe(document.body,{childList:true,subtree:true});
    const b=document.querySelector('#view [data-act="toggleTask"]');if(!b)return res('no toggleTask button');
    const t0=performance.now();b.click();const ms=(performance.now()-t0).toFixed(1);setTimeout(()=>res(`toggle ${ms}ms, writes ${window.__w}, added nodes ${m}`),1700)}));
  console.log('ACTION',r);
  t.ok('no errors',p.errors.length===0,p.errors.join('|'));
}
async function tasks(t){
  const p=await page(t.browser,t.base,big(),'tasks','light');
  const r=await p.evaluate(()=>{
    const out={},med=a=>a.sort((x,y)=>x-y)[a.length>>1].toFixed(1)+'ms';
    const el=s=>document.querySelector(s),clk=s=>el(s).click();
    const time=(n,fn,after)=>{const a=[];for(let i=0;i<n;i++){const go=fn();if(!go)return 'missing';const t0=performance.now();go();a.push(performance.now()-t0);if(after)after()}return med(a)};
    const close=()=>clk('[data-act="closeSheet"]'),edit=()=>el('#view [data-act="editTask"]');
    out.newSheet=time(7,()=>()=>clk('[data-act="add"]'),close);
    clk('[data-act="add"]');out.newSheetNodes=document.querySelectorAll('#sheet *').length;close();
    out.editSheet=time(7,()=>{const b=edit();return b&&(()=>b.click())},close);
    out.save=time(5,()=>{edit().click();const f=el('#sheet-form');return f&&(()=>f.requestSubmit())});
    out.tick=time(5,()=>{const b=el('#view [data-act="toggleTask"]');return b&&(()=>b.click())});
    clk('[data-act="tfilter"][data-f="open"]');
    const del=[],undo=[];
    for(let i=0;i<3;i++){edit().click();let t0=performance.now();clk('[data-act="sheetDel"]');del.push(performance.now()-t0);
      const u=el('[data-act="undo"]');if(!u)break;t0=performance.now();u.click();undo.push(performance.now()-t0)}
    out.del=del.length?med(del):'missing';out.undo=undo.length?med(undo):'missing';
    const st=JSON.parse(localStorage.getItem('life-app-state-v1'));const t0=performance.now();for(let i=0;i<5;i++)JSON.stringify(st);
    out.stringify=((performance.now()-t0)/5).toFixed(1)+'ms';
    return out;
  });
  console.log('TASKS',JSON.stringify(r));
  t.ok('every step ran',!Object.values(r).includes('missing'));
  t.ok('no errors',!p.errors.length,p.errors.join('|'));
}
async function shots(t,base,st){
  const out=[];
  for(const scheme of (process.env.SC||'light,dark').split(','))for(const tab of (process.env.TB||'today,tasks,money,calendar,patterns').split(',')){
    const p=await page(t.browser,base,st,tab,scheme);await p.waitForTimeout(600);
    const html=(await p.evaluate(()=>document.body.innerHTML)).replace(/id="[a-z0-9]{10}"|data-id="[a-z0-9]{10}"/g,'');
    const png=crypto.createHash('md5').update(await p.screenshot({fullPage:true,animations:'disabled',caret:'hide'})).digest('hex');
    await p.evaluate(()=>{window.__w=0;const b=document.querySelector('#view [data-act="toggleTask"]');if(b)b.click()});await p.waitForTimeout(1700);
    const saved=await p.evaluate(()=>localStorage.getItem('life-app-state-v1').replace(/"(id|ts|startedAt)":("[^"]*"|\d+)/g,'').replace(/"[a-z0-9]{10}"/g,'"~"'));
    out.push({k:scheme+' '+tab,html,png,saved,w:await p.evaluate(()=>window.__w),errs:p.errors.length});await p.ctx.close();
  }
  return out;
}
async function same(t,old){
  const st=big(),a=await shots(t,t.base,st);
  const srv=await new Promise(r=>{const s=http.createServer((q,res)=>{const f=path.join(path.resolve(old),path.normalize(decodeURIComponent(q.url.split('?')[0])));fs.readFile(f,(e,b)=>{if(e)return res.writeHead(404).end();res.writeHead(200,{'Content-Type':{'.js':'text/javascript','.css':'text/css','.html':'text/html'}[path.extname(f)]||'application/octet-stream'});res.end(b)})});s.listen(0,'127.0.0.1',()=>r(s))});
  const b=await shots(t,'http://127.0.0.1:'+srv.address().port,st);srv.close();
  a.forEach((x,i)=>{const y=b[i];t.ok(x.k+' same html',x.html===y.html);t.ok(x.k+' same pixels',x.png===y.png);const at=[...x.saved].findIndex((c,j)=>c!==y.saved[j]);t.ok(x.k+' same saved data',x.saved===y.saved,at<0?'':'new …'+x.saved.slice(at-80,at+80)+'… old …'+y.saved.slice(at-80,at+80)+'…');t.ok(x.k+' no errors',!x.errs&&!y.errs);console.log('  writes after one toggle',x.w,'old',y.w)});
}
if(require.main===module){
  const [cmd,app,old]=process.argv.slice(2);
  if(cmd==='measure'&&app)h.run(app,measure);
  else if(cmd==='tasks'&&app)h.run(app,tasks);
  else if(cmd==='same'&&app&&old)h.run(app,t=>same(t,old));
  else{console.log('usage: node tools/perf.js measure <app> | tasks <app> | same <new> <old>');process.exit(2)}
}
module.exports={big,NOW};
