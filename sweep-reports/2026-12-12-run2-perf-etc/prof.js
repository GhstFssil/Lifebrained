const path=require('path');const h=require(path.resolve(process.argv[2],'tests/helpers.js'));const M=require('../2026-12-12-perf-etc/bigstate.js');
h.run(process.argv[2],async t=>{
  const page=await t.open(M.big(),{tab:'tasks',scheme:'light'});
  const cdp=await page.ctx.newCDPSession(page);await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:100});
  for(const sel of (process.env.SELS||'[data-act="tfilter"][data-f="logs"]').split('|')){
  await cdp.send('Profiler.start');
  await page.evaluate(s=>{for(let i=0;i<5;i++)document.querySelector(s).click()},sel);
  const {profile}=await cdp.send('Profiler.stop');
  const byId={};profile.nodes.forEach(n=>byId[n.id]=n);const parent={};profile.nodes.forEach(n=>(n.children||[]).forEach(c=>parent[c]=n.id));
  const cnt={};profile.samples.forEach((s,i)=>{cnt[s]=(cnt[s]||0)+(profile.timeDeltas[i]||0)});
  const tot={},self={};for(const id in cnt){const s=byId[id].callFrame.functionName||'(anon)';self[s]=(self[s]||0)+cnt[id];const seen=new Set();let x=+id;while(x!=null&&byId[x]){const nm=byId[x].callFrame.functionName||'(anon)';if(!seen.has(nm)){seen.add(nm);tot[nm]=(tot[nm]||0)+cnt[id]}x=parent[x]}}
  const f=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,16).map(([k,v])=>k+' '+(v/5000).toFixed(1)).join(', ');
  console.log(sel,'\n TOTAL/redraw:',f(tot),'\n SELF:',f(self));}
});
