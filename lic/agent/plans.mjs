// The catalogue only filters links. No customer data or plan calculations live here.
const search=document.getElementById('planSearch');
const cards=[...document.querySelectorAll('.plan-card')];
const status=document.getElementById('planResultCount');
const empty=document.getElementById('noPlans');
const words=value=>value.toLocaleLowerCase('en-IN').trim().split(/\s+/).filter(Boolean);
function filterPlans(){
 const query=words(search.value);let count=0;
 for(const card of cards){const text=card.dataset.search.toLocaleLowerCase('en-IN');card.hidden=!query.every(word=>text.includes(word));if(!card.hidden)count++;}
 empty.hidden=count!==0;status.textContent=count+' '+(count===1?'plan':'plans')+(query.length?' found':' available');
}
search.addEventListener('input',filterPlans);
document.getElementById('clearPlanSearch').addEventListener('click',()=>{search.value='';filterPlans();search.focus();});
document.getElementById('catalogSearch').hidden=false;
filterPlans();
