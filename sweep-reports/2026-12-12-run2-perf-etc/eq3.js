/* toLocaleDateString vs cached Intl.DateTimeFormat for slice 2's option sets */
const sets=[{month:'long',year:'numeric'},{weekday:'long',month:'long',day:'numeric'},{weekday:'long'},{month:'long',day:'numeric'},{weekday:'short',month:'short',day:'numeric'},{weekday:'narrow'},{month:'narrow'},{month:'short'}];
let n=0,bad=0;for(const o of sets){const f=new Intl.DateTimeFormat('en-US',o);for(let d=0;d<8000;d++){const x=new Date(2020,0,1+d);n++;if(x.toLocaleDateString('en-US',o)!==f.format(x))bad++}}
console.log('compared',n,'differences',bad);
