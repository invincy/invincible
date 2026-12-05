const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),server=http.createServer((req,res)=>{try{const f=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!f.startsWith(root+path.sep))throw Error();res.setHeader('Content-Type',/\.m?js$/.test(f)?'text/javascript':'text/html');res.end(fs.readFileSync(f));}catch{res.statusCode=404;res.end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;try{
 browser=await chromium.launch({headless:true});const p=await browser.newPage();await p.goto('http://127.0.0.1:'+server.address().port+'/creator/map-markers.js');
 const results=await p.evaluate(async()=>{
  const {drawDefaultLabels}=await import('/creator/map-labels.js'),{drawDocumentary}=await import('/creator/map-documentary.js'),{createDefaultMap,CLASSIC_PRESENTATION}=await import('/creator/map-defaults.js');
  const results=[];for(const classic of [true,false]){
   const spec=createDefaultMap();if(classic)spec.presentation=structuredClone(CLASSIC_PRESENTATION);
   const target={id:'company',kind:'label',classification:'illustrative',name:'Bombay',position:[77,29],visible:true,opacity:1,color:'#F4F6FA',sceneId:'a',offset:0,duration:4,scale:1,rotation:0,altitude:0,fontSize:38,role:'primary',priority:80,markerStyle:'city',markerEmblem:'eic',labelPlacement:'right',labelCardColor:'#18365A',labelBorderColor:'#BA3042'};
   const competitor={...target,id:'other',name:'A different location',position:[78,29],offset:.8,duration:3,priority:100};delete competitor.labelPlacement;delete competitor.markerEmblem;
   spec.events=[];spec.features.features=[];spec.visual.layers=[target,competitor];const project={scenes:[{id:'a',duration:4}],historicalMap:spec};
   const draw=(time,dx)=>{const canvas=document.createElement('canvas');canvas.width=1920;canvas.height=1080;const ctx=canvas.getContext('2d'),map={project:pos=>({x:400+dx+(pos[0]===78?50:0),y:500})};
    const placed=(classic?drawDefaultLabels:drawDocumentary)(ctx,{map,project,spec,time,width:1920,height:1080}),label=placed.find(r=>r.text.toLowerCase()==='bombay');if(!label)throw Error('Authored Company label disappeared.');
    const pixels=ctx.getImageData(370+dx,470,60,60).data;let red=0,white=0,navy=0;for(let i=0;i<pixels.length;i+=4){if(pixels[i]>100&&pixels[i]>pixels[i+1]*1.3)red++;if(pixels[i]>210&&pixels[i+1]>210&&pixels[i+2]>210)white++;if(pixels[i+2]>pixels[i]*1.8&&pixels[i+2]>40)navy++;}
    return {xOffset:label.x-(400+dx),yOffset:label.y-500,w:label.w,h:label.h,fontSize:label.fontSize,red,white,navy};};
   results.push([draw(.4,0),draw(1.2,20),draw(2.3,-30),draw(.4,0)]);
  }return results;
 });for(const frames of results){const first=frames[0];for(const frame of frames){for(const key of ['xOffset','yOffset','w','h','fontSize'])assert.equal(frame[key],first[key],key);assert.ok(frame.red>5);assert.ok(frame.white>5);assert.ok(frame.navy>100);}assert.equal(first.xOffset,48);assert.equal(first.fontSize,38);}
 console.log('Company labels retain size and anchor offset while the camera moves, other labels appear and time is scrubbed; native badge contains navy, white and red.');
}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
