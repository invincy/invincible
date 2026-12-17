import {TOPICS,topicCard} from './catalog.js?v=2026121701';

document.title='Geography · Learn';document.body.className='geography geography-home';
const host=document.querySelector('#lesson');host.className='geo-library';host.dataset.ready='true';
host.innerHTML=`<header class="library-bar"><a href="?subject=geography">Invincible Learn</a></header><div class="library-title"><span>VISUAL LEARNING</span><h1>Geography</h1></div><section class="topic-library" aria-label="Geography topics">${TOPICS.map(topicCard).join('')}</section><footer class="library-footer"><span>Atmosphere</span><span>Landforms</span><span>Rivers</span><span>Oceans</span><span>Climate</span></footer>`;
