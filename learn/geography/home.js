document.title='Geography · Learn';document.body.className='geography geography-home';
const host=document.querySelector('#lesson');host.className='geo-library';host.dataset.ready='true';
host.innerHTML=`<header class="library-bar"><a href="./">Learn</a><a href="?part=1">History</a></header><div class="library-title"><span>VISUAL LEARNING</span><h1>Geography</h1></div><section class="topic-library" aria-label="Geography topics"><a id="monsoonTopic" class="topic-cover" href="?subject=geography&topic=monsoon" aria-label="Open Indian Monsoon"><img src="./geography/images/coastal-landscape-v2.webp" alt="Rendered warm coastline and blue sea"><div class="topic-copy"><span>ATMOSPHERE</span><h2>Indian Monsoon</h2><p>From rising air to India’s rains.</p><span class="topic-action">Start learning <i aria-hidden="true">↗</i></span></div></a><article class="topic-cover planned" aria-label="The Himalayas, next topic"><img src="./geography/images/himalayas-cover-v1.webp" alt="Illustrated Himalayan mountains and river valley"><div class="topic-copy"><span>LANDFORMS</span><h2>The Himalayas</h2><p>Mountains that shape a subcontinent.</p><span class="topic-upcoming">Next topic</span></div></article></section><footer class="library-footer"><span>Atmosphere</span><span>Landforms</span><span>Rivers</span><span>Oceans</span><span>Climate</span></footer>`;
let opening=false;
document.querySelector('#monsoonTopic').onclick=async event=>{
 if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
 event.preventDefault();if(opening)return;opening=true;const url=new URL(location.href);url.searchParams.set('subject','geography');url.searchParams.set('topic','monsoon');url.searchParams.set('autoplay','1');history.pushState(null,'',url);
 const style=document.createElement('link');style.rel='stylesheet';style.href=new URL('./lesson.css?v=2026121208',import.meta.url).href;document.head.append(style);
 await new Promise(resolve=>{style.onload=resolve;style.onerror=resolve;});
 await import('./lesson.js?v=2026121208');
};
window.addEventListener('popstate',()=>location.reload());
