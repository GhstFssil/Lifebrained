const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
const r=await p.evaluate(()=>{let bad=0,n=0;const F=[0,2].map(m=>new Intl.NumberFormat('en-US',{minimumFractionDigits:m,maximumFractionDigits:2}));
for(let i=0;i<400000;i++){const a=Math.round((i*7.31+(i%13)*1e5)*100)/100;const m=Math.round(a*100)%100?2:0;n++;if(F[m?1:0].format(a)!==a.toLocaleString('en-US',{minimumFractionDigits:m,maximumFractionDigits:2}))bad++}
for(const a of [0,0.01,0.1,0.005,1e9,123456789.99,1.005,2.675]){const m=Math.round(a*100)%100?2:0;n++;if(F[m?1:0].format(a)!==a.toLocaleString('en-US',{minimumFractionDigits:m,maximumFractionDigits:2}))bad++}
return n+' compared, '+bad+' differ'});console.log(r);await b.close()})();
