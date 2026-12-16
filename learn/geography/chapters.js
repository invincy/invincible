import {chapters} from './course.js?v=2026121623';
const host=document.querySelector('#lesson');
document.title='Indian Monsoon · Geography';
document.body.className='geography';
host.className='contents';
host.dataset.ready='true';
host.innerHTML=`<div><a href="?subject=geography">‹ &nbsp; Geography</a>
<h1>Indian Monsoon</h1>
<nav aria-label="Choose a chapter">${chapters.map((c,i)=>`<a href="?subject=geography&topic=monsoon&stage=${i+1}&autoplay=1"><small>0${i+1}</small>${c.title}<b>▷</b></a>`).join('')}</nav></div>`;
host.querySelector('nav').onclick=async e=>{
 const link=e.target.closest('a');
 if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();
 history.pushState(null,'',link.href);
 window.addEventListener('popstate',()=>location.reload());
 await import('./lesson.js?v=2026121623');
};
