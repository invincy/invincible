export const colours = {Pink:'#f779b1',Blue:'#53aaff',Mint:'#50d5ae',Lavender:'#b59bff',Amber:'#ffbf55',Coral:'#ff887a'};
export const validColour=value=>Object.values(colours).includes(value);
export const stages = ['New','Contacted','Interested','Quote sent','Converted','Lost'];
export function assignee(space,uid,me){
  const role=space.members?.[uid], chosen=space.memberProfiles?.[uid]?.colour;
  return {
    name: !uid?'Unassigned':uid===me?'Me':space.memberProfiles?.[uid]?.name||'Former member',
    color: !role?'#94a3b8':validColour(chosen)?chosen:space.shared && uid===space.ownerUid?'#f779b1':'#53aaff'
  };
}
export function leadDraft(input){
  const lead={};
  for(const [key,max] of Object.entries({name:150,phone:30,need:500,plan:150,budget:60,premium:60,stage:30})){
    lead[key]=String(input[key]??'').trim();
    if(lead[key].length>max)throw Error('Please shorten '+key);
  }
  if(!lead.name||!stages.includes(lead.stage))throw Error('Enter a name and select a valid stage.');
  return lead;
}
export const closed=stage=>stage==='Converted'||stage==='Lost';
