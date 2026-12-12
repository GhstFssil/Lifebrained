const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
const r=await p.evaluate(()=>{const O=[{month:'short',day:'numeric'},{month:'short',day:'numeric',year:'numeric'},{month:'short',year:'numeric'},{month:'long'},{weekday:'long'},{weekday:'short'}];let bad=0,n=0;
for(const o of O){const f=new Intl.DateTimeFormat('en-US',o);for(let i=-3000;i<3000;i++){const d=new Date(2026,0,1+i);n++;if(f.format(d)!==d.toLocaleDateString('en-US',o))bad++}}return n+' compared, '+bad+' differ'});
console.log(r);await b.close()})();
