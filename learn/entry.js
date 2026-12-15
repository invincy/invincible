// Geography stays public and independent of History’s private media/account client.
const params=new URL(location.href).searchParams;
if(params.get('subject')==='geography'){
 const monsoon=params.get('topic')==='monsoon';
 const geminids=params.get('topic')==='geminids',comets=params.get('topic')==='comets';
 const orbit=params.get('topic')==='orbit';
 if(geminids||comets||orbit){
  const target=new URL(orbit?'./geography/orbit/':comets?'./geography/comets/':'./geography/geminids/',import.meta.url);
  for(const [key,value] of params)if(!['subject','topic'].includes(key))target.searchParams.append(key,value);
  target.hash=location.hash;location.replace(target.href);
 }else{
 const style=document.createElement('link');style.rel='stylesheet';style.href=new URL(monsoon?'./geography/lesson.css?v=2026121504':'./geography/home.css?v=2026121301',import.meta.url).href;
 const styled=new Promise(resolve=>{style.onload=resolve;style.onerror=resolve;});document.head.append(style);await styled;
 try{if(monsoon&&!params.has('stage'))await import('./geography/chapters.js?v=2026121514');else if(monsoon)await import('./geography/lesson.js?v=2026121514');else await import('./geography/home.js?v=2026121504');}
 catch(error){const host=document.querySelector('#lesson');host.dataset.ready='true';host.textContent='Geography could not load. Please refresh to try again.';console.error(error);}
 }
}else await import('./presentation.js?v=2026121203');

