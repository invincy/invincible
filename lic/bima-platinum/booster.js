/* Recorded Booster choice narration. Media time owns motion; projected values
 * remain illustrative and use the existing selected-policy model. */
(function(global) {
  'use strict';
  const model=global.BimaPlatinumBenefits;
  global.BimaBoosterRecordings=anniversary=>[
    {phase:'due',file:anniversary?'anniversary-booster.mp3':'page6-step4.mp3',durationSeconds:anniversary?15.184833333333334:6.896327},
    {phase:'grow',file:'booster-choices.mp3',durationSeconds:7.9154583333333335},
    {phase:'finish',file:'booster-growth.mp3',durationSeconds:11.483541666666667}
  ];
  global.createBimaBoosterStory=function(root,button,status) {
    const anniversary=global.document?.body?.dataset?.scenario==='anniversary';
    const clips=global.BimaBoosterRecordings(anniversary);
    let policy,projection,generation=0,timer=null,loadTimer=null,deadline=0,remaining=0,index=0,running=false,paused=false,pendingPhaseEnd=false;
    let media=null,events=null,frame=null,mode='idle',playAttempt=0;
    const money=model.money;
    function updateButton() {
      button.textContent=running?(paused?'Resume explanation':'Pause explanation'):'Replay explanation';
      button.setAttribute('aria-pressed',String(running&&!paused));
      root.dataset.paused=String(paused);root.dataset.audio='recorded';
    }
    function render() {
      const r=policy,p=projection,rateLabel=(p.annualRate*100).toFixed(2);
      const formatDate=value=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(value+'T00:00:00Z'));
      const dueFrom=formatDate(model.accumulationReference.dueFrom),dueThrough=formatDate(model.accumulationReference.dueThrough);
      const points=p.points.map(point=>{
        const x=35+530*point.month/p.completedMonths;
        const y=175-125*(point.value-p.principal)/(p.value-p.principal);
        return [x,y];
      });
      const path=points.map(([x,y],i)=>`${i?'L':'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ');
      root.innerHTML=`<div class="booster-hero"><div><span class="booster-seal">70% Booster</span><p>Year ${r.boosterYear} के end पर</p><strong>${money(r.booster)}</strong><p>ले सकते हैं।<br>या compound होने दें।</p></div><img src="${anniversary?'assets/anniversary/couple-travel.webp':'assets/advisor-anniversary.webp'}" alt="" width="760" height="759"></div>
        <div class="booster-options"><article><h3>${anniversary?'Travel budget में लें':'Receive it'}</h3><strong>${money(r.booster)}</strong><p>At year ${r.boosterYear}</p></article><article class="booster-grow-option"><h3>${anniversary?'अगला goal, साथ':'Let it grow'}</h3><strong id="boosterProjectedValue">${money(p.value)}</strong><p>Illustrative · at year ${r.term}</p></article></div>
        <figure class="booster-chart"><figcaption>${anniversary?'अगले shared goal की तैयारी':'Booster को grow होने दें'}</figcaption><strong class="booster-grown-value">${money(p.value)}</strong><svg viewBox="0 0 600 245" role="img" aria-labelledby="boosterPlotTitle boosterPlotDesc"><title id="boosterPlotTitle">Illustrative booster accumulation</title><desc id="boosterPlotDesc">${money(r.booster)} due at year ${r.boosterYear}, illustrated at ${rateLabel}% annual effective interest for ${r.term-r.boosterYear} years, becomes ${money(p.value)} at year ${r.term}. Projection uses an illustrative assumed rate; the policy rate is set when the Booster is due. Regular income and base maturity benefits are separate.</desc><defs><linearGradient id="boosterWash" x2="0" y2="1"><stop stop-color="#e5bd58" stop-opacity=".4"/><stop offset="1" stop-color="#e5bd58" stop-opacity="0"/></linearGradient><clipPath id="boosterClip"><rect class="booster-reveal" x="0" y="0" width="600" height="245"/></clipPath></defs>
        <path d="M35 195H565M35 175H565" fill="none" stroke="#59728a" stroke-dasharray="4 5"/>
        <g clip-path="url(#boosterClip)"><path d="${path}V195H35Z" fill="url(#boosterWash)"/><path d="${path}" stroke="#f5d382" stroke-width="5" fill="none" stroke-linecap="round"/>${points.filter((_,i)=>i===0||i===points.length-1||i%Math.max(1,Math.floor(points.length/4))===0).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6" fill="#ffe5a3" stroke="#ba8e31" stroke-width="2"/>`).join('')}</g>
        <g fill="#d4e0ea" font-family="system-ui,sans-serif" font-size="28"><text x="35" y="234">Year ${r.boosterYear}</text><text x="565" y="234" text-anchor="end">Year ${r.term}</text></g></svg><p>${r.term-r.boosterYear} years · ${rateLabel}% p.a. assumed</p></figure>
        <p class="booster-narration" aria-live="polite"></p>
        <p class="booster-explanation">Booster को अपने अगले goal की तैयारी में लगाएँ।</p>
        <p class="booster-rate-note"><strong>Illustration · ${rateLabel}% p.a. reference</strong><br>Applicable rate is set when the Booster is due.</p>
        <details class="booster-conditions"><summary>How the option works</summary><p>Reference window: benefits due ${dueFrom}–${dueThrough}.</p><p>शुरुआत में decide करना ज़रूरी नहीं। Booster due होने से कम से कम 3 महीने पहले written request दें; कोई policy loan outstanding नहीं होना चाहिए।</p><p>Compounding booster की due date से शुरू होती है। Applicable rate 5-year semi-annual G-Sec yield minus 1 percentage point है और उस deferred benefit के लिए fixed रहती है। Calculation completed months के लिए होती है।</p><p>पूरा accumulated booster maturity से पहले भी withdraw कर सकते हैं। Regular income और base maturity अलग हैं; इस example में सिर्फ booster defer किया गया है। Policy loan लेने से deferral प्रभावित हो सकती है।</p><a href="https://licindia.in/documents/20121/1860176/Final_Policy%2BDocument%2BLIC%27s%2BBima%2BPlatinum.pdf/9235a4a2-d3c7-0c4c-72e2-6c6f05c22603?t=1788330356571">LIC policy · Part D, clause 10</a></details>`;
    }
    function clearRun() {
      generation++;playAttempt++;events?.abort();events=null;clearTimeout(timer);clearTimeout(loadTimer);timer=loadTimer=null;
      if(frame!==null)global.cancelAnimationFrame?.(frame);frame=null;
      if(media){media.pause();media.currentTime=0;}
    }
    function stop() {clearRun();running=false;paused=false;mode='idle';updateButton();}
    function seek(seconds,duration) {
      const length=Number.isFinite(duration)&&duration>0?duration:clips[index].durationSeconds;
      const at=Math.max(0,Math.min(Number.isFinite(seconds)?seconds:0,length));
      root.dataset.mediaTime=String(at);
      root.style.setProperty('--booster-reveal-width',(index===2?45+555*at/length:45)+'px');
    }
    function sync() {
      if(frame!==null)global.cancelAnimationFrame?.(frame);frame=null;
      if(media)seek(media.currentTime,media.duration);
      if(running&&!paused&&mode==='recorded'&&!media.paused&&!media.ended)frame=global.requestAnimationFrame?.(sync)??null;
    }
    function describePhase() {
      root.dataset.phase=clips[index].phase;root.dataset.complete='false';root.dataset.fallback='false';seek(0,clips[index].durationSeconds);
      root.querySelector('.booster-narration').textContent=[
        `70% of Basic Sum Assured · ${money(policy.booster)} at year ${policy.boosterYear}.`,
        'Receive your Booster or let it compound towards your next goal.',
        `${policy.term-policy.boosterYear} years of illustrative growth · assumed rate ${(projection.annualRate*100).toFixed(2)}% p.a.`
      ][index];
    }
    function schedule(delay,token) {
      remaining=delay;deadline=Date.now()+delay;
      timer=setTimeout(()=>{timer=null;if(token===generation&&!paused)next();},delay);
    }
    function next() {
      if(index===clips.length-1){
        seek(clips[index].durationSeconds,clips[index].durationSeconds);running=false;paused=false;root.dataset.complete='true';updateButton();
        root.dispatchEvent?.(new CustomEvent('bima:booster-complete',{bubbles:true}));return;
      }
      index++;playPhase();
    }
    function unavailable(token) {
      if(token!==generation||mode==='fallback')return;
      events?.abort();events=null;clearTimeout(loadTimer);loadTimer=null;
      media?.pause();mode='fallback';
      if(frame!==null)global.cancelAnimationFrame?.(frame);frame=null;
      status.textContent='Recording unavailable · animation only';
      root.dataset.fallback='true';
      seek(clips[index].durationSeconds,clips[index].durationSeconds);
      if(!paused)schedule(clips[index].durationSeconds*1000,token);
    }
    function playPhase() {
      clearRun();const token=generation;
      describePhase();mode='loading';status.textContent='Loading recording…';updateButton();
      media??=new global.Audio();media.pause();media.src='assets/audio/'+clips[index].file;media.currentTime=0;media.playbackRate=1;
      events=new AbortController();const options={signal:events.signal};
      const current=()=>token===generation;
      for(const event of ['timeupdate','seeked','pause','loadedmetadata','durationchange'])media.addEventListener(event,()=>{if(current())sync();},options);
      media.addEventListener('playing',()=>{if(!current())return;if(paused){media.pause();return;}clearTimeout(loadTimer);loadTimer=null;mode='recorded';status.textContent='Recorded narration · Hindi + English';sync();},options);
      media.addEventListener('ended',()=>{if(current()&&running){if(paused)pendingPhaseEnd=true;else next();}},options);
      media.addEventListener('error',()=>unavailable(token),options);
      loadTimer=setTimeout(()=>unavailable(token),10000);
      const attempt=++playAttempt;
      const failed=error=>{
        if(!current()||attempt!==playAttempt)return;
        if(error?.name==='NotAllowedError'){
          clearTimeout(loadTimer);loadTimer=null;paused=true;mode='blocked';status.textContent='Tap Play to hear narration';updateButton();
        }else unavailable(token);
      };
      try{Promise.resolve(media.play()).catch(failed);}catch(error){failed(error);}
    }
    function replay() {stop();index=0;pendingPhaseEnd=false;running=true;playPhase();}
    function toggle() {
      if(!running){replay();return;}
      paused=!paused;
      if(mode==='fallback'){
        if(paused){remaining=Math.max(0,deadline-Date.now());clearTimeout(timer);timer=null;}
        else schedule(remaining||clips[index].durationSeconds*1000,generation);
      }else if(paused){playAttempt++;clearTimeout(loadTimer);loadTimer=null;media?.pause();sync();}
      else if(pendingPhaseEnd){pendingPhaseEnd=false;next();}
      else if(mode==='blocked'){playPhase();}
      else {
        const token=generation,attempt=++playAttempt;
        if(mode==='loading')loadTimer=setTimeout(()=>unavailable(token),10000);
        const failed=()=>{if(attempt===playAttempt)unavailable(token);};
        try{Promise.resolve(media.play()).catch(failed);}catch{failed();}
      }
      updateButton();
    }
    button.addEventListener('click',toggle);
    return {
      start(result,{audio=null,autoplay=true}={}){
        stop();if(audio)media=audio;policy=result;projection=model.boosterProjection(result,model.accumulationReference.annualRate);render();
        if(autoplay)replay();else{index=0;describePhase();}
      },
      setPhase(phase){stop();index=Math.max(0,Math.min(clips.length-1,phase));describePhase();},
      seek,stop,replay,pause(){if(running&&!paused)toggle();},get audio(){return media;}
    };
  };
})(globalThis);
