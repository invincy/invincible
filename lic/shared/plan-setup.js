/* One sender-side setup form. Birth dates stay in memory; only calculated age is shared. */
(function(root){
 'use strict';
 const day=86400000;
 function today(){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const get=k=>Number(parts.find(p=>p.type===k).value);return new Date(Date.UTC(get('year'),get('month')-1,get('day')));}
 function birthAge(value,asOf=today()){
  const raw=String(value).trim();let d,m,y,match;
  if((match=/^(\d{4})-(\d{2})-(\d{2})$/.exec(raw)))[,y,m,d]=match;
  else if((match=/^(\d{2})(\d{2})(\d{4})$/.exec(raw)))[,d,m,y]=match;
  else if((match=/^(\d{1,2})[\/ .-](\d{1,2})[\/ .-](\d{4})$/.exec(raw)))[,d,m,y]=match;
  else throw Error('Enter DOB as DDMMYYYY or DD/MM/YYYY.');
  [d,m,y]=[d,m,y].map(Number);const dob=new Date(Date.UTC(y,m-1,d));
  if(y<1900||dob.getUTCFullYear()!==y||dob.getUTCMonth()!==m-1||dob.getUTCDate()!==d||dob>asOf)throw Error('Enter a valid past date of birth.');
  const birthday=year=>new Date(Date.UTC(year,m-1,Math.min(d,new Date(Date.UTC(year,m,0)).getUTCDate())));
  let completed=asOf.getUTCFullYear()-y;if(asOf<birthday(asOf.getUTCFullYear()))completed--;
  const last=birthday(y+completed),next=birthday(y+completed+1);
  return {completed,nearest:completed+(next-asOf<asOf-last?1:0),days:Math.floor((asOf-dob)/day)};
 }
 function mount(host,{profile,fields,normalize=p=>p,validate,onChange=()=>{},ids={},minAge=18,maxAge=65}){
  let current={...profile},result=null,error='',ageMode='age',ageInfo=null;
  host.classList.add('lic-plan-setup');host.innerHTML='';
  const ageBox=document.createElement('section');ageBox.className='lic-setup-age';
  ageBox.innerHTML='<div class="lic-age-tabs" role="group" aria-label="Enter age or date of birth"><button type="button" data-age-mode="age" aria-pressed="true">Age</button><button type="button" data-age-mode="dob" aria-pressed="false">Date of birth</button></div>';
  const grid=document.createElement('div');grid.className='lic-setup-grid';
  const controls=new Map();
  function makeField(field,parent){
   const label=document.createElement('label');label.className='lic-setup-field';
   const text=document.createElement('span');text.textContent=field.label;
   const input=document.createElement(field.options?'select':'input');input.name=field.key;input.setAttribute('aria-label',field.label);input.id=ids[field.key]||'planSetup-'+field.key;input.required=field.type!=='checkbox';
   if(!field.options){input.type=field.type||'number';if(input.type==='number')input.inputMode='numeric';}
   label.append(text,input);parent.append(label);controls.set(field.key,{input,label,text});return input;
  }
  const age=makeField({key:'age',label:'Entry age',min:minAge,max:maxAge},ageBox);age.value=current.age;age.min=minAge;age.max=maxAge;age.step=1;
  const dob=makeField({key:'dob',label:'Date of birth',type:'text'},ageBox);dob.placeholder='DDMMYYYY';dob.inputMode='numeric';dob.autocomplete='off';dob.maxLength=10;controls.get('dob').label.hidden=true;dob.required=false;
  const ageNote=document.createElement('p');ageNote.className='lic-setup-hint';ageNote.setAttribute('aria-live','polite');ageBox.append(ageNote);
  const advanced=document.createElement('details');advanced.className='lic-setup-advanced';advanced.innerHTML='<summary>More options</summary>';const extraGrid=document.createElement('div');extraGrid.className='lic-setup-grid';advanced.append(extraGrid);
  const descriptors=fields(current);for(const f of descriptors)makeField(f,f.advanced?extraGrid:grid);
  const status=document.createElement('p');status.className='lic-setup-error';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  host.append(ageBox,grid);if(descriptors.some(f=>f.advanced))host.append(advanced);host.append(status);
  function refresh(){
   for(const f of fields(current)){
    const c=controls.get(f.key);c.label.hidden=Boolean(f.hidden);c.input.disabled=Boolean(f.hidden||f.disabled);c.input.required=!c.input.disabled&&f.type!=='checkbox';
    if(f.options){const signature=JSON.stringify(f.options);if(c.input.dataset.options!==signature){c.input.replaceChildren(...f.options.map(v=>{const [value,label]=Array.isArray(v)?v:[v,String(v)+' years'];const o=document.createElement('option');o.value=value;o.textContent=label;return o;}));c.input.dataset.options=signature;}}
    else for(const k of ['min','max','step'])if(f[k]!==undefined)c.input[k]=f[k];
    if(f.type==='checkbox')c.input.checked=Boolean(current[f.key]);else c.input.value=String(current[f.key]);
   }
  }
  function update(key){
   result=null;error='';ageInfo=null;
   try{
    ageInfo=ageMode==='dob'?birthAge(dob.value):null;
    current.age=ageInfo?ageInfo.nearest:Number(age.value);
    if(!Number.isInteger(current.age)||current.age<minAge||current.age>maxAge||ageMode==='age'&&age.value==='')throw Error('Choose an eligible entry age.');
    if(ageInfo&&ageInfo.completed<minAge)throw Error('Completed age must be at least '+minAge+' years.');
    if(key&&key!=='age'&&key!=='dob'){const c=controls.get(key);current[key]=c.input.type==='checkbox'?c.input.checked:c.input.tagName==='SELECT'&&!fields(current).find(f=>f.key===key).numeric?c.input.value:Number(c.input.value);}
    current=normalize({...current},key,ageInfo);refresh();
    for(const {input} of controls.values())if(!input.disabled&&input.required&&!input.checkValidity())throw Error(input.name==='dob'?'Enter a valid date of birth.':'Check '+input.previousElementSibling.textContent+'.');
    result=validate({...current},ageInfo);
   }catch(e){error=e.message;}
   age.value=current.age;
   ageNote.textContent=ageInfo?'Entry age '+ageInfo.nearest+' · completed age '+ageInfo.completed+' · nearer birthday':ageMode==='dob'?'DDMMYYYY · e.g. 21051993':'Age at nearer birthday · confirm with the LIC quote';
   status.textContent=error;host.dataset.valid=String(Boolean(result));onChange(result,{...current},error);
   return result;
  }
  for(const [key,c] of controls){c.input.addEventListener(c.input.tagName==='SELECT'?'change':'input',()=>update(key));}
  for(const b of ageBox.querySelectorAll('[data-age-mode]'))b.onclick=()=>{ageMode=b.dataset.ageMode;for(const t of ageBox.querySelectorAll('button'))t.setAttribute('aria-pressed',String(t===b));controls.get('age').label.hidden=ageMode!=='age';age.disabled=ageMode!=='age';controls.get('dob').label.hidden=ageMode!=='dob';dob.disabled=ageMode!=='dob';dob.required=ageMode==='dob';update('age');(ageMode==='age'?age:dob).focus();};
  dob.disabled=true;refresh();update();
  return {getResult:()=>result,getProfile:()=>({...current}),validate:()=>update(),getError:()=>error};
 }
 root.LICPlanSetup={mount,birthAge,today};
})(globalThis);
