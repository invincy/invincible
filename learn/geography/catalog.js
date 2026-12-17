// Public editorial catalog. Only explicitly approved public content belongs here.
// No Creator draft IDs, private signed URLs, account data or remote input.
export const TOPICS=Object.freeze([
 {id:'monsoonTopic',category:'Atmosphere',title:'Indian Monsoon',description:'From rising air to India’s rains.',image:'./geography/images/coastal-landscape-v2.webp',alt:'Rendered warm coastline and blue sea',href:'?subject=geography&topic=monsoon',action:'8 chapters',label:'Open Indian Monsoon'},
 {id:'geminidsTopic',category:'Astronomy',title:'Geminids',description:'The science of shooting stars.',image:'./geography/geminids/assets/cover.webp',alt:'Meteor streaks across a dark sky',href:'./geography/geminids/?autoplay=1',action:'Start learning',label:'Open Geminids meteor shower'},
 {id:'cometsTopic',category:'Astronomy',title:'Comet Tails',description:'Why they point away from the Sun.',image:'./geography/comets/assets/share.jpg',alt:'Comet with two luminous tails',href:'./geography/comets/',action:'Start learning',label:'Open Comet Tails'},
 {id:'orbitTopic',category:'Astronomy',title:'Satellite Orbits',description:'Why GPS satellites keep falling but never hit Earth.',image:'./geography/orbit/cover.webp',alt:'Navigation satellite above Earth',href:'./geography/orbit/',action:'Start learning',label:'Open Satellite Orbits'},
 {id:'himalayasTopic',category:'Landforms',title:'The Himalayas',description:'Mountains that shape a subcontinent.',image:'./geography/images/himalayas-cover-v1.webp',alt:'Illustrated Himalayan mountains and river valley',action:'Next topic',label:'The Himalayas, next topic'}
].map(Object.freeze));

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const publicImage=path=>/^\.\/geography\/[a-z\d/_-]+\.(webp|jpg|jpeg|png)$/i.test(path)&&!path.includes('..');
const publicLesson=path=>/^\?subject=geography&topic=[a-z-]+$/.test(path)||/^\.\/geography\/[a-z\d-]+\/(?:\?autoplay=1)?$/.test(path);

// A new topic only needs a reviewed catalog entry and public cover/lesson URL.
export function topicCard(topic){
 if(!publicImage(topic.image)||topic.href&&!publicLesson(topic.href))throw Error('Learn cards require explicitly public Geography paths.');
 const copy=`<img src="${esc(topic.image)}" alt="${esc(topic.alt)}"><div class="topic-copy"><span>${esc(topic.category.toUpperCase())}</span><h2>${esc(topic.title)}</h2><p>${esc(topic.description)}</p><span class="${topic.href?'topic-action':'topic-upcoming'}">${esc(topic.action)}${topic.href?' <i aria-hidden="true">↗</i>':''}</span></div>`;
 const attrs=`id="${esc(topic.id)}" aria-label="${esc(topic.label)}"`;
 return topic.href?`<a ${attrs} class="topic-cover" href="${esc(topic.href)}">${copy}</a>`:`<article ${attrs} class="topic-cover planned">${copy}</article>`;
}
