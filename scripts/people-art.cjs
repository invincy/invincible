// Original transparent cutouts. Run from repo root with Playwright Chromium.
const fs=require('node:fs'),dir='creator/asset-libraries/';
(async()=>{
 const b=await require('playwright').chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE});
 const page=await b.newPage();
 const result=await page.evaluate(()=>{
 const out={};
 for(const pose of ['observe','point','walk','guide','spear','standard','shield'])for(const flip of [false,true]){
 const a=document.createElement('canvas');a.width=576;a.height=768;
 const c=a.getContext('2d');c.scale(3,3);if(flip){c.translate(192,0);c.scale(-1,1)}
 c.lineCap=c.lineJoin='round';
 function draw(d,color,w){const p=new Path2D(d);c.fillStyle=c.strokeStyle=color;if(w){c.lineWidth=w;c.stroke(p)}else c.fill(p)}
 function dot(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 const ivory='#fff2d6',gold='#efb866',ink='#16253a',teal='#42d4c3',blue='#237f90',red='#c34938',dark='#752e32';
 if(['observe','point','walk','guide'].includes(pose)){
 const walk=pose==='walk',guide=pose==='guide',point=pose==='point';
 const stroke=(path,color,w)=>{draw(path,ink,w+5);draw(path,color,w)};
 stroke(walk?'M87 145L66 191L30 220L38 230':guide?'M87 147L72 193L71 232H83':'M87 146L74 192L68 232H81',blue,14);
 stroke(walk?'M88 145L120 180L133 230L147 228':'M88 147L105 188L114 232H127',ivory,15);
 stroke(walk?'M92 91L57 109L42 141':guide?'M91 93L61 118L76 141':'M87 94L62 118L72 146',blue,12);
 stroke(walk?'M95 90L87 149':'M87 88L87 149',teal,27);
 stroke(point?'M90 95L123 93L158 66L170 63':guide?'M91 96L122 122L156 109L165 102':walk?'M97 95L117 119L147 97':'M89 95L120 122L113 51',ivory,12);
 const x=walk?102:89;dot(x,50,24,ink);dot(x,50,21,ivory);dot(x+11,48,3,ink);
 if(pose==='observe'){stroke('M103 48L143 31',ink,11);draw('M129 30L145 23L152 38L135 45Z',gold)}
 }else{
 const flag=pose==='standard',shield=pose==='shield';
 draw('M69 146L93 157L70 194L49 229L61 234Q64 241 48 240L28 237L49 187Z',dark);
 draw('M86 147L108 149L122 184L126 227L145 233Q149 240 134 240H109L108 195L83 174Z',ink);
 draw('M53 189L68 195L49 228L33 224Z M109 193L123 190L126 223L110 224Z',red);
 draw('M70 91Q46 89 24 74L41 99L19 105Q38 114 71 106Z',red);
 draw('M71 83L95 83L108 105L99 132L122 167Q83 185 42 161L66 127L59 99Z',ink);
 draw('M66 125L101 126L106 135L63 134Z',gold);
 draw('M78 135L66 163L57 160L71 136Z M95 135L104 166L112 163L100 136Z',red);
 draw('M70 53L101 51L103 62L109 69L103 70L102 80L87 79L87 89L69 85Z',ivory);
 draw('M66 65Q56 39 82 36Q101 35 104 58L86 62L81 82L65 89Z',red);
 draw('M62 57Q77 42 101 46M66 64L102 54',gold,4);
 draw('M89 70Q96 75 104 72Q103 85 95 85L86 79Z',ink);
 dot(99,64,1.6,ink);
 draw('M97 97L116 119L141 104',ink,16);draw('M120 116L141 104',ivory,9);
 if(!shield){
 draw('M134 232L146 28',ink,7);draw('M134 232L146 28',gold,3);
 if(flag){draw('M145 28C111 5 87 46 33 20L52 40L28 56Q59 66 92 53Q126 40 144 62Z',red);draw('M143 33Q126 22 95 35T49 32',gold,3);dot(146,23,6,gold)}
 else draw('M147 6L137 29L145 39L155 29Z',ivory);
 }else{draw('M134 111L165 44Q168 73 141 115Z',ivory);draw('M128 100L149 110',gold,5)}
 dot(141,105,7,ivory);
 const x=shield?97:67;dot(x,126,39,ink);dot(x,126,36,gold);dot(x,126,33,dark);dot(x,126,28,red);dot(x,126,11,ink);dot(x,126,8,gold);
 for(let i=0;i<8;i++)dot(x+22*Math.cos(i*Math.PI/4),126+22*Math.sin(i*Math.PI/4),2.3,ivory);
 }
 out[pose+'-'+(flip?'left':'right')]=a.toDataURL().split(',')[1];
 }return out});
 await b.close();
 const assets=Object.entries(result).map(([key,data])=>{
 const file='artwork/people-'+key+'.png';fs.writeFileSync(dir+file,Buffer.from(data,'base64'));
 return {id:'people-'+key,name:key.replace('-',' · facing '),type:'image',url:'https://invincy.github.io/invincible/'+dir+file,credit:'Original Invincible illustration. Generic educational symbol. Clothing, equipment and colors do not establish time period or affiliation.'};
 });
 fs.writeFileSync(dir+'people-v1.json',JSON.stringify({format:'invincible-map-assets',version:1,name:'People and infantry',assets},null,2)+'\n');
})();
