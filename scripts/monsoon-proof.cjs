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
 const fps=24,enc=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','picture.mp4'],{stdio:['pipe','inherit','inherit']});
 let start=0,j=0;
 fs.writeFileSync('mix.raw','');
 for(let i=0;i<8;i++){
 const {rows,d,id}=await page.evaluate(i=>window.start(i),i);
 console.log(id,start,d);
 for(let r of rows){
 const path='learn/geography/'+(i?id+'/':'')+'audio/'+r.file;
 if(require('crypto').createHash('sha256').update(fs.readFileSync(path)).digest('hex')!==r.sha256)throw Error(path);
 const raw=ff('-i',path,'-ac','1','-ar','24000','-f','s16le','-'),buf=Buffer.alloc(Math.round(r.durationSeconds*24000)*2);
 raw.copy(buf,0,Math.round((r.trimStart||0)*24000)*2);fs.appendFileSync('mix.raw',buf)
 }
 for(;j<Math.round((start+d)*fps);j++){
 const pic=await page.evaluate(t=>window.paint(t),Math.max(0,j/fps-start));
 const buf=pic?Buffer.from(pic,'base64'):await page.screenshot({type:'jpeg',quality:92});
 if(!enc.stdin.write(buf))await once(enc.stdin,'drain');
 if(j%384===140)fs.writeFileSync('frame'+String(j).padStart(6,'0')+'.jpg',buf)
 }
 start+=d
 }
 enc.stdin.end();if((await once(enc,'exit'))[0]||errors.length)throw Error('render failure');
 if(Math.abs(start-500.32533)>.01)throw Error(String(start));
 ff('-i','picture.mp4','-f','s16le','-ar','24000','-ac','1','-i','mix.raw','-c:v','copy','-c:a','aac','-b:a','112k','-movflags','+faststart','Indian_Monsoon_PC_V3.mp4');
 ff('-pattern_type','glob','-i','frame*.jpg','-vf','scale=320:180,tile=4x8','-frames:v','1','proof.jpg');
 console.log('Verified frames',j,'seconds',start)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
