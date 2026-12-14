// Build: node_modules/.bin/esbuild learn/geography/earth-source.js --bundle --format=esm --minify --outfile=learn/geography/earth.mjs
// One live Earth scene is shared by narrated Watch and direct Explore.
import * as T from 'three';
import {seasonalState,nearestPressureBelt,jetState} from './atmosphere-model.js';
import {parcelAt,FLIGHT_SECONDS} from './coriolis/model.js';
const DEG=Math.PI/180, R=6371000;
export function earthPoint(lat,lon,r=1){return new T.Vector3(r*Math.cos(lat*DEG)*Math.cos(lon*DEG),r*Math.sin(lat*DEG),-r*Math.cos(lat*DEG)*Math.sin(lon*DEG));}
const lerp=(a,b,t)=>a+(b-a)*t;
const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
export function mountEarthScene(host,{onGesture=()=>{}}={}){
 host.innerHTML='<div class="earth-scene"><div class="earth-labels"></div><div class="earth-cue"></div><div class="earth-note">Drag to rotate</div></div>';
 const box=host.firstElementChild,labels=box.querySelector('.earth-labels'),cue=box.querySelector('.earth-cue'),note=box.querySelector('.earth-note');
 let renderer;
 try{renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});}catch(error){box.innerHTML='<div class="earth-unavailable">This device could not start the globe. Try another browser.</div>';throw error;}
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.outputColorSpace=T.SRGBColorSpace;box.prepend(renderer.domElement);renderer.domElement.setAttribute('aria-label','Interactive Earth and atmospheric circulation');renderer.domElement.setAttribute('role','img');
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.1,100);camera.position.z=4.3;
 const earth=new T.Group();scene.add(earth);const overlay=new T.Group();earth.add(overlay);
 const geometry=new T.SphereGeometry(1,96,64),mat=new T.MeshPhongMaterial({color:0xffffff,shininess:4,specular:0x173c50});
 const globe=new T.Mesh(geometry,mat);earth.add(globe);
 scene.add(new T.AmbientLight(0xcfe8ff,1.65));const light=new T.DirectionalLight(0xffffff,2.1);light.position.set(-3,4,6);scene.add(light);
 const atmosphere=new T.Mesh(new T.SphereGeometry(1.035,64,48),new T.ShaderMaterial({transparent:true,side:T.BackSide,depthWrite:false,uniforms:{},vertexShader:'varying vec3 n;varying vec3 v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n;varying vec3 v;void main(){float a=pow(1.-abs(dot(normalize(n),normalize(v))),2.4);gl_FragColor=vec4(.14,.58,.9,a*.5);}'}));earth.add(atmosphere);
 let textureReady=false,textureError=false,disposed=false;
 new T.TextureLoader().load(new URL('./images/earth-blue-marble.webp',import.meta.url).href,texture=>{if(disposed){texture.dispose();return;}texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());mat.map=texture;mat.needsUpdate=true;textureReady=true;if(current)draw(current);},undefined,()=>{textureError=true;note.textContent='Earth imagery unavailable';});
 let width=1,height=1,view={lat:12,lon:65,zoom:1},current=null,key='',chapter='',drag=null,pins=[],streams=[],parcel=null,moveArrow=null,forceArrow=null;
 const disposable=[];
 function material(color,opacity=.8){const m=new T.LineBasicMaterial({color,transparent:true,opacity,depthTest:true});disposable.push(m);return m;}
 function line(points,color,opacity=.7){const g=new T.BufferGeometry().setFromPoints(points),m=material(color,opacity),l=new T.Line(g,m);disposable.push(g);overlay.add(l);return l;}
 function path(coords,color,{alt=.025,opacity=.75,arrows=2,speed=.035,thickness=.0025}={}){
  const pts=coords.map(([lat,lon,a])=>earthPoint(lat,lon,1+(a??alt)));const curve=new T.CatmullRomCurve3(pts);const g=new T.TubeGeometry(curve,Math.max(32,coords.length*9),thickness,4,false),m=new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false});disposable.push(g,m);overlay.add(new T.Mesh(g,m));
  const heads=[];for(let i=0;i<arrows;i++){let a=new T.ArrowHelper(new T.Vector3(0,1,0),new T.Vector3(),.065,color,.032,.021);overlay.add(a);heads.push(a);}streams.push({curve,heads,speed});return curve;
 }
 function pin(text,lat,lon,alt=.04){const el=document.createElement('span');el.className='earth-pin';el.textContent=text;labels.append(el);pins.push({el,point:earthPoint(lat,lon,1+alt)});}
 function band(lat,color,opacity=.16,minLon=-180,maxLon=180,half=2,outline=true){const points=[];for(let lon=minLon;lon<=maxLon;lon+=2)points.push(earthPoint(lat,lon,1.012));if(outline)line(points,color,.65);const vertices=[];for(let lon=minLon;lon<maxLon;lon+=3){let a=earthPoint(lat-half,lon,1.008),b=earthPoint(lat+half,lon,1.008),c=earthPoint(lat+half,lon+3,1.008),d=earthPoint(lat-half,lon+3,1.008);for(const p of [a,b,d,b,c,d])vertices.push(p.x,p.y,p.z);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));const m=new T.MeshBasicMaterial({color,transparent:true,opacity,side:T.DoubleSide,depthWrite:false});overlay.add(new T.Mesh(g,m));disposable.push(g,m);}
 function anomaly(lat,start,end,color,half=6){
  const size=64,data=new Uint8Array(size*size*4);for(let y=0;y<size;y++)for(let x=0;x<size;x++){const i=(y*size+x)*4,r2=((x-size/2)/(size/2))**2+((y-size/2)/(size/2))**2;data[i]=(color>>16)&255;data[i+1]=(color>>8)&255;data[i+2]=color&255;data[i+3]=Math.round(Math.max(0,1-r2)**1.5*150);}
  const texture=new T.DataTexture(data,size,size);texture.colorSpace=T.SRGBColorSpace;texture.needsUpdate=true;const g=new T.PlaneGeometry(1,1,32,16),uv=g.attributes.uv,pos=g.attributes.position;for(let i=0;i<pos.count;i++){const p=earthPoint(lat+(uv.getY(i)*2-1)*half,lerp(start,end,uv.getX(i)),1.012);pos.setXYZ(i,p.x,p.y,p.z);}pos.needsUpdate=true;g.computeBoundingSphere();const m=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,side:T.DoubleSide});overlay.add(new T.Mesh(g,m));disposable.push(g,m,texture);
 }
 function spot(lat,lon,color,r=.05){const g=new T.SphereGeometry(r,20,12),m=new T.MeshBasicMaterial({color,transparent:true,opacity:.38,depthWrite:false});let o=new T.Mesh(g,m);o.position.copy(earthPoint(lat,lon,1.002));overlay.add(o);disposable.push(g,m);}
 function clear(){overlay.traverse(o=>{if(o.type==='ArrowHelper'){o.line.material.dispose();o.cone.material.dispose();}});overlay.clear();for(const d of disposable)d.dispose();disposable.length=0;labels.replaceChildren();pins=[];streams=[];parcel=null;moveArrow=null;forceArrow=null;}
 function latgrid(){for(const lat of [-60,-30,0,30,60]){const p=[];for(let l=-180;l<=180;l+=3)p.push(earthPoint(lat,l,1.002));line(p,0x98cae5,lat===0?.25:.09);}}
 function cell(a,b,lon,color){path([[a,lon,.025],[lerp(a,b,.25),lon,.025],[b,lon,.025],[b,lon,.16],[lerp(a,b,.5),lon,.17],[a,lon,.16],[a,lon,.025]],color,{arrows:4,speed:.022,thickness:.0023,opacity:.7});}
 function clouds(lat,min,max){for(let lon=min;lon<=max;lon+=3.5)spot(lat+Math.sin(lon*.4)*1.3,lon,0xcce8f2,.025);}
 function summerFlow({bay=true,pressure=false,trough=false,retreat=false}={}){
  if(retreat){path([[26,84],[20,85],[14,86],[8,82]],0x8ee8f0,{arrows:4});path([[16,87],[12,84],[10,80]],0x80c8ff,{arrows:3});pin('Northeast winds',21,85);pin('Bay moisture',10,88);return;}
  path([[-26,57],[-15,47],[-4,44],[6,51],[11,62],[16,72]],0x7ce4f4,{arrows:7,thickness:.004,speed:.045});
  path([[1,62],[6,68],[11,74],[17,76],[24,77]],0x8fdcff,{arrows:4,thickness:.003});
  if(bay){path([[1,82],[9,88],[18,90],[24,90],[26,84],[27,78]],0x97eafa,{arrows:6,thickness:.0035});}
  if(trough){path([[28,69,.014],[27,77,.014],[25,85,.014],[22,90,.014]],0xffb579,{arrows:0,thickness:.006,opacity:.8});}
  if(pressure){spot(28,70,0xff8f5c,.09);spot(-28,57,0x68c9ff,.09);pin('L · Monsoon trough',29,74);pin('H · Mascarene',-28,57);}
 }
 function rebuild(s){
  clear();latgrid();cue.textContent=s.cue||'';renderer.domElement.setAttribute('aria-label',(s.cue||'Earth and atmospheric circulation')+'. Drag or use arrow keys to rotate.');note.textContent=s.note||'Drag to rotate · schematic airflow';
  if(s.chapter==='coriolis'){
   view.lat=s.latitude;view.lon=65;view.zoom=1.7;
   const points=Array.from({length:81},(_,i)=>{let p=parcelAt({...s,seconds:FLIGHT_SECONDS*i/80});return local(p,s.latitude);});
   line(points,0xffbd7c,.95);
   if(s.toggle){const straight=Array.from({length:21},(_,i)=>local(parcelAt({...s,rotating:false,seconds:FLIGHT_SECONDS*i/20}),s.latitude));line(straight,0x83cfee,.4);}
   const g=new T.SphereGeometry(.014,16,12),m=new T.MeshBasicMaterial({color:0xffd5a0});parcel=new T.Mesh(g,m);overlay.add(parcel);disposable.push(g,m);
   moveArrow=new T.ArrowHelper(new T.Vector3(0,1,0),new T.Vector3(),.14,0x7ce7ff,.045,.025);forceArrow=new T.ArrowHelper(new T.Vector3(1,0,0),new T.Vector3(),.1,0xffa65b,.04,.025);overlay.add(moveArrow,forceArrow);
   pin(s.latitude>0?'Northern Hemisphere':s.latitude<0?'Southern Hemisphere':'Equator',s.latitude-12,65);
   pin(!s.rotating||s.latitude===0?'No horizontal deflection':s.latitude>0?'Right of travel':'Left of travel',s.latitude+12,65);
   note.textContent='Local model · path ×8 · 3 hours compressed';
  }else if(s.chapter==='belts'){
   const phase=s.phase;note.textContent='Drag to rotate · height exaggerated';
   view.lat=(s.latitude??30)*.2;for(const lat of phase===0?[0]:phase===1?[0,30,-30]:[-84,-60,-30,0,30,60,84])band(lat,Math.abs(lat)<3||Math.abs(lat)===60?0xffaf76:0x72c9ff,.16);
   if(phase>=1&&phase<3){for(const lon of [-25,95])for(const sign of [-1,1]){cell(sign*30,0,lon,0xf5b77f);if(phase>=2){cell(sign*30,sign*60,lon,0x8cd9e6);cell(sign*86,sign*60,lon,0xb7c7ec);}}}
   if(phase>=3){for(let lon=-160;lon<200;lon+=40)for(const sign of [-1,1]){path([[sign*27,lon],[sign*14,lon-10],[sign*3,lon-22]],0xffc28b,{arrows:2});path([[sign*34,lon],[sign*45,lon+15],[sign*57,lon+30]],0x92e5ef,{arrows:2});path([[sign*81,lon],[sign*73,lon-8],[sign*63,lon-18]],0xbdc9ed,{arrows:2});}}
   if(s.toggle){const selected=s.latitude??30,candidates=phase===0?[0]:phase===1?[0,30,-30]:[selected,selected===0?30:0,selected===0?-30:selected>0?Math.max(0,selected-30):Math.min(0,selected+30)];for(const [i,lat] of [...new Set(candidates)].entries()){const belt=nearestPressureBelt(lat);pin(Math.abs(lat)+'°'+(lat>0?'N':lat<0?'S':'')+' · '+belt.name,lat,view.lon+(i-1)*12);}}else{const lat=s.latitude??30,abs=Math.abs(lat);spot(lat,view.lon,abs<15||(abs>=45&&abs<75)?0xffaf76:0x72c9ff,.045);const sign=lat<0?-1:1;if(phase===0)pin('Equator · rising air',0,view.lon);else if(phase===1)pin('Hadley cell',sign*15,view.lon);else{const names=phase===2?['Hadley cell','Ferrel cell','Polar cell']:['Trade winds','Westerlies','Polar easterlies'];for(const [i,name] of names.entries())pin(name,sign*[15,45,75][i],view.lon+(i-1)*8); }}
  }else if(s.chapter==='seasons'){
   const m=s.month,{solarLatitude:subsolar,itczLatitude:itcz}=seasonalState(m);line([earthPoint(-90,0,1.2),earthPoint(90,0,1.2)],0x99b5ca,.5);
   band(subsolar,0xffcb7e,.10,-180,180,1);spot(subsolar,70,0xffce8a,.10);
   if(s.toggle){band(itcz,0xffa76b,.25,35,115,3);clouds(itcz,40,110);for(let lon=45;lon<110;lon+=18){path([[itcz+20,lon+14],[itcz+10,lon+6],[itcz,lon]],0x91e1f6,{arrows:2});path([[itcz-20,lon+14],[itcz-10,lon+6],[itcz,lon]],0x91e1f6,{arrows:2});}pin('ITCZ · convergence',itcz,78,.10);}
   pin(months[m-1]+' · seasonal heating',subsolar,47,.10);note.textContent='Indian Ocean sector · approximate seasonal positions';
  }else if(s.chapter==='india'){
   summerFlow({bay:s.phase>=2,pressure:s.toggle,trough:true});if(s.phase===0&&!s.toggle){spot(28,70,0xff8f5c,.09);spot(-28,57,0x68c9ff,.09);}if(!s.toggle&&s.phase>0){pin('Arabian Sea flow',6,62);if(s.phase>=2)pin('Bay of Bengal flow',17,93);}
  }else if(s.chapter==='jets'){
   if(s.phase===0){summerFlow({bay:s.toggle});pin('Somali jet · 1–1.5 km',3,48);pin('Moisture → India',15,70);}
   else if(s.phase===1){if(s.toggle)summerFlow();const lat=jetState(1,s.month).latitude;path([[lat,25,.16],[lat+1,50,.16],[lat,80,.16],[lat-1,110,.16],[lat,130,.16]],0xffcb8c,{arrows:9,thickness:.005,speed:.06});pin('Westerly jet · west → east',lat,80,.20);pin(s.month>=5&&s.month<=9?'Summer · north of Himalayas':'Winter · south of Himalayas',lat-9,80);}
   else {path([[13,120,.20],[14,102,.20],[14,83,.20],[12,64,.20],[10,44,.20],[10,20,.20]],0xffacb9,{arrows:9,thickness:.005,speed:.06});pin('Tropical easterly jet · east → west',14,82,.24);if(s.toggle)summerFlow();spot(30,90,0xffbd7f,.08);pin('Upper-level Tibetan high',32,90,.13);}
   note.textContent='Height exaggerated · upper and lower flows are distinct';
  }else if(s.chapter==='rain'){
   summerFlow({bay:true,trough:false,retreat:s.phase===2});
   if(s.phase===0){path([[12,65,.02],[13,71,.025],[14,74,.04],[15,75,.15],[16,78,.04]],0x93e2fa,{arrows:4,thickness:.004});clouds(15,73,76);path([[9,77,.015],[14,75,.018],[20,73,.015]],0xf0dcb7,{arrows:0,thickness:.004});pin('Western Ghats · lift & rain',17,75,.16);pin('Leeward rain shadow',17,80);}
   else if(s.phase===1){const lat=s.toggle?30:25;path([[lat+1,70,.02],[lat,80,.02],[lat-1,90,.02]],0xffb879,{arrows:0,thickness:.008});clouds(lat,73,91);if(!s.toggle){path([[22,88,.03],[23.5,87,.03],[23.5,85.5,.03],[22,84.5,.03],[20.5,85.5,.03],[20.5,87,.03],[22,88,.03]],0xb9e6fa,{arrows:4,thickness:.003,speed:.04});}pin(s.toggle?'Foothill shift · break over central India':'Monsoon trough · active phase',lat,80,.12);}
   else {if(s.toggle)clouds(10,79,82);pin('Southeast coast · rain',10,79,.12);}
  }else if(s.chapter==='variability'){
   if(s.phase===0){view.lon=205;view.lat=10;view.zoom=1;if(s.factor!==0)anomaly(0,185,275,s.factor<0?0x63beff:0xff9d68,7);pin(s.factor===0?'ENSO · neutral':s.factor<0?'La Niña · cooler Pacific':'El Niño · warmer Pacific',5,-140,.10);pin('Changes monsoon odds',25,85,.06);}
   else if(s.phase===1){view.lon=78;view.lat=12;view.zoom=1.2;if(s.factor!==0){anomaly(0,50,70,s.factor<0?0x70c5ff:0xffac7a,8);anomaly(-5,90,110,s.factor<0?0xffac7a:0x70c5ff,5);}pin(s.factor===0?'West · no contrast':s.factor<0?'West · cooler anomaly':'West · warmer anomaly',2,58,.10);pin(s.factor===0?'East · no contrast':s.factor<0?'East · warmer anomaly':'East · cooler anomaly',-7,101,.10);pin(s.factor===0?'Neutral IOD':s.factor<0?'Negative IOD':'Positive IOD',24,80);}
   else{view.lon=78;view.lat=12;view.zoom=1.6;summerFlow({bay:true,trough:true});clouds(24,73,92);pin('Heat → pressure → wind',33,78,.1);pin('Moisture + lift → rain',12,77,.1);}
   note.textContent='Schematic anomalies · probabilities, not a rainfall forecast';
  }
 }
 // A tangent-plane displacement is magnified for visibility; f-plane dynamics
 // remain local. Never interpret this as an exact global parcel trajectory.
 function local(p,lat){return earthPoint(lat+p.y/R/DEG*8,65+p.x/(R*Math.max(.5,Math.cos(lat*DEG)))/DEG*8,1.035);}
 function draw(s){if(disposed)return;current=s;const newChapter=s.chapter!==chapter;if(newChapter){chapter=s.chapter;view={lat:s.chapter==='belts'?8:12,lon:s.chapter==='belts'?35:78,zoom:['india','jets','rain'].includes(s.chapter)?1.8:1};}
  const nextKey=JSON.stringify([s.chapter,s.phase,s.latitude,s.heading,s.rotating,s.toggle,s.month,s.factor]);if(nextKey!==key){key=nextKey;rebuild(s);}
  if(s.guided&&!s.reduced&&s.chapter==='variability'&&s.phase===0){const u=Math.max(0,Math.min(1,s.time/2));view.lon=78+127*u*u*(3-2*u);}
  // Follow the narrated route. Keep the last camera pose on handoff.
  if(s.guided&&!s.reduced&&Number.isFinite(s.fraction)){
   const u=.5-.5*Math.cos(Math.PI*s.fraction),swell=Math.sin(u*Math.PI);
   if(s.chapter==='belts'){view.lon=35+14*swell;view.zoom=1+.10*swell;}
   if(s.chapter==='seasons'){view.lon=78-12*swell;view.zoom=1+.12*swell;}
   if(s.chapter==='india'){view.lon=78+(s.phase===2?10:-12)*swell;view.lat=12-10*swell;view.zoom=1.8+.15*swell;}
   if(s.chapter==='jets'){view.lat=12+(s.phase===1?15:0)*swell;view.lon=78+(s.phase===0?-16:0)*swell;}
   if(s.chapter==='rain'){view.lat=12+(s.phase===1?12:0)*swell;view.zoom=1.8+.2*swell;}
   if(s.chapter==='variability'&&s.phase===2)view.zoom=1.6-.55*u;
  }
  const fit=s.chapter==='belts'&&(s.phase===0||s.phase===3)||s.chapter==='variability'&&s.phase===0?1.05:1.2;camera.position.z=fit/Math.sin(Math.atan(Math.tan(17.5*DEG)*Math.min(1,width/Math.max(1,height))))/.88;
  earth.rotation.set(view.lat*DEG,(-90-view.lon)*DEG,s.chapter==='seasons'?-23.44*DEG:0);earth.scale.setScalar(view.zoom);
  if(parcel){const prog=s.progress??((s.time||0)%12)/12,p=parcelAt({...s,seconds:FLIGHT_SECONDS*prog}),pos=local(p,s.latitude);parcel.position.copy(pos);const delta=local({x:p.x+p.u*300,y:p.y+p.v*300},s.latitude).sub(pos);moveArrow.position.copy(pos);moveArrow.setDirection(delta.normalize());moveArrow.setLength(.15,.045,.026);forceArrow.position.copy(pos);forceArrow.visible=Math.abs(p.f)>1e-10;const a=local({x:p.x+p.ax*300000,y:p.y+p.ay*300000},s.latitude).sub(pos);if(a.length())forceArrow.setDirection(a.normalize());}
  for(const stream of streams)stream.heads.forEach((head,i)=>{const t=((s.reduced?0:s.time||0)*stream.speed+i/stream.heads.length)%1;head.position.copy(stream.curve.getPointAt(t));head.setDirection(stream.curve.getTangentAt(t).normalize());});
  scene.updateMatrixWorld(true);camera.updateMatrixWorld();const placed=[];for(const p of pins){const world=earth.localToWorld(p.point.clone()),normal=world.clone().normalize(),toCamera=camera.position.clone().sub(world).normalize(),pos=world.clone().project(camera);const x=(pos.x+1)*width/2,y=(1-pos.y)*height/2;const front=normal.dot(toCamera)>.08;p.el.hidden=!front||x<0||x>width||y<30||y>height-130;if(p.el.hidden)continue;const w=p.el.offsetWidth,h=p.el.offsetHeight;let px=Math.max(w/2+10,Math.min(width-w/2-10,x)),py=y;for(let n=0;n<6;n++){const hit=placed.find(r=>Math.abs(px-r.x)<(w+r.w)/2+6&&Math.abs(py-r.y)<(h+r.h)/2+7);if(!hit)break;py=hit.y+(h+hit.h)/2+10;}if(py>height-140)py=y-45;p.el.style.left=px+'px';p.el.style.top=py+'px';const dx=x-px,dy=y-py,length=Math.hypot(dx,dy);p.el.style.setProperty('--leader-length',length>12?length+'px':'0px');p.el.style.setProperty('--leader-angle',Math.atan2(dy,dx)+'rad');placed.push({x:px,y:py,w,h});}
  renderer.render(scene,camera);box.dataset.chapter=s.chapter;box.dataset.phase=s.phase;box.dataset.month=s.month;box.dataset.texture=textureReady?'ready':textureError?'error':'loading';box.dataset.view=view.lon.toFixed(2);box.dataset.time=String(s.time||0);
 }
 function resize(){const w=host.clientWidth,h=host.clientHeight;if(w<2||h<2){renderer.setSize(1,1);return;}width=w;height=h;renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(1600000/Math.max(1,width*height))));renderer.setSize(width,height);camera.aspect=width/Math.max(1,height);camera.position.z=1.2/Math.sin(Math.atan(Math.tan(17.5*DEG)*Math.min(1,width/Math.max(1,height))))/.88;camera.updateProjectionMatrix();if(current)draw(current);}
 const observer=new ResizeObserver(resize);observer.observe(host);
 renderer.domElement.addEventListener('pointerdown',e=>{if(!current)return;onGesture();drag={x:e.clientX,y:e.clientY,lon:view.lon,lat:view.lat};renderer.domElement.setPointerCapture(e.pointerId);});
 renderer.domElement.addEventListener('pointermove',e=>{if(!drag)return;view.lon=drag.lon-(e.clientX-drag.x)*.25;view.lat=Math.max(-65,Math.min(65,drag.lat+(e.clientY-drag.y)*.2));if(current)draw(current);});
 renderer.domElement.addEventListener('pointerup',()=>{drag=null;});renderer.domElement.addEventListener('pointercancel',()=>{drag=null;});
 renderer.domElement.tabIndex=0;renderer.domElement.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();onGesture();view.lon+=(e.key==='ArrowLeft'?-8:e.key==='ArrowRight'?8:0);view.lat=Math.max(-65,Math.min(65,view.lat+(e.key==='ArrowUp'?8:e.key==='ArrowDown'?-8:0)));if(current)draw(current);});
 resize();return{draw,isReady:()=>textureReady,destroy(){disposed=true;observer.disconnect();clear();geometry.dispose();mat.map?.dispose();mat.dispose();atmosphere.geometry.dispose();atmosphere.material.dispose();renderer.dispose();box.remove();}};
}
