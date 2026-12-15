const {chromium}=require('playwright'),{spawn,execFileSync}=require('child_process'),fs=require('fs'),{once}=require('events');
const ff=(...args)=>execFileSync('ffmpeg',['-y','-loglevel','error',...args],{maxBuffer:16000000});
(async()=>{
 const browser=await chromium.launch(),page=await browser.newPage({viewport:{width:1280,height:720}});
 try{
 const errors=[];page.on('pageerror',e=>{errors.push(e);console.error(e)});
 await page.goto('http://127.0.0.1:8123/learn/?subject=geography&topic=monsoon');
 await page.waitForSelector('.chapter-card, a[href*="stage="]',{timeout:5000}).catch(()=>{});
 await page.evaluate(async()=>{
 document.body.className='geography';document.head.insertAdjacentHTML('beforeend','<style>.rain-cue{display:none}body{margin:0}</style>');document.body.innerHTML='<div id="host" style="position:absolute;inset:0"></div><div class="focus-line"></div>';
 const {mountCirculationScene}=await import('./geography/scene.js'),{mountRainScene}=await import('./geography/rain-scene.js'),{direct}=await import('./geography/direction.js'),{lessonTimeline,watchState}=await import('./geography/model.js'),{chapters,chapterWatchState,chapterRecordings}=await import('./geography/course.js'),{mountWeather}=await import('./geography/weather.js');
 const globe=mountWeather(document.body),host=document.getElementById('host');await globe.ready;
 window.start=async i=>{
 const ch=chapters[i],rows=await chapterRecordings(ch),timeline=lessonTimeline(rows);
 const scene=i===0?mountCirculationScene(host):i===6?mountRainScene(host):null;
 host.hidden=false;await Promise.all([...document.images].map(x=>x.decode()));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 window.paint=t=>{
 let s=direct(i?chapterWatchState(ch,timeline,t):watchState(timeline,t),i,timeline,t),lift=i===6&&s.phase===0&&s.fraction<.79;
 globe.canvas.hidden=!i||lift;host.hidden=!!i&&!lift;
 const f=document.querySelector('.focus-line');f.textContent=s.focus;f.style.opacity=i&&!lift?0:s.fade;
 if(!i||lift){scene.draw(s,{});return ''}
 globe.draw(s);return globe.canvas.toDataURL('image/jpeg',.92).split(',')[1]
 };
 return {rows,d:timeline.duration,id:ch.id};
 };
 });
const shots=[];
 for(let i=0;i<8;i++){
 const {rows}=await page.evaluate(i=>window.start(i),i);
 let start=0;
 for(let row of rows){
 const t=start+row.durationSeconds*.71;start+=row.durationSeconds;
 const pic=await page.evaluate(t=>window.paint(t),t);
 shots.push(pic?Buffer.from(pic,'base64'):await page.screenshot({type:'jpeg',quality:91}));
 }
 }
 const jpg=await page.evaluate(async shots=>{
 const c=document.createElement('canvas');c.width=1280;c.height=1440;const ctx=c.getContext('2d');
 for(let [i,s] of shots.entries()){let img=new Image();img.src='data:image/jpeg;base64,'+s;await img.decode();ctx.drawImage(img,i%4*320,Math.floor(i/4)*180,320,180)}
 return c.toDataURL('image/jpeg',.83).split(',')[1]
 },shots.map(b=>b.toString('base64')));
 for(let line of jpg.match(/.{1,4000}/g))console.log('REVIEW '+line)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
