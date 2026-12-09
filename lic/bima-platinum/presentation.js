/** LIC Bima Platinum: existing chart story and a focused product reveal. */
// Pages 1–3 use the supplied filenames and media-duration progress in syncChart.
// Page 5 is the five-stage journey; the previous selection page was removed.
const STORY_SCENES = {
  1: {
    src: 'assets/audio/newpage1.mp3',
    script: 'आपका business ही आपका main growth engine है। यहीं से आपकी income और wealth grow होती है।',
    cues: [{ start: 0, focus: 'business' }]
  },
  2: {
    src: 'assets/audio/newpage2.mp3',
    script: 'Business में पैसा लगाइए growth के लिए। लेकिन अगर आपकी बाकी savings भी Share Market में जाएँ, तो overall volatility और बढ़ जाती है।',
    cues: []
  },
  3: {
    src: 'assets/audio/newpage3.mp3',
    script: 'इसलिए अपनी personal savings का एक हिस्सा stability के लिए अलग रखिए। एक stable या guaranteed structure आपके overall finances में predictability जोड़ता है।',
    cues: [{ start: 0, focus: 'platinum' }]
  },
  4: {
    src: 'assets/audio/page4.mp3',
    script: 'यहीं Bima Platinum आपकी financial journey में stability जोड़ता है। यह आपके portfolio के एक हिस्से को guaranteed और predictable structure देने के लिए बनाया गया है।',
    cues: []
  },
  5: { src: null, script: '', cues: [] },
  6: { src: null, script: '', cues: [] }
};

// Original supplied portraits: concern for volatility, reassurance for stability.
const STORY_ADVISORS = { 2: 'assets/advisor-concerned-19292.jpg', 3: 'assets/advisor-reassuring-19294.jpg' };

const JOURNEY_STEPS = [
  { id:'ppt', title:'Premium Paying Period', visual:'pay', audio:'assets/audio/page6-step1.mp3', fallbackDuration:3600, script:'सबसे पहले आप चुनते हैं कि premium कितने साल pay करना है।' },
  { id:'additions', title:'Guaranteed Additions', visual:'build', audio:'assets/audio/ga-simple.mp3', fallbackDuration:7100, script:'आपके plan की इस rate से, हर साल अब तक pay किए गए कुल Annualized Premiums पर Guaranteed Additions जुड़ते हैं।' },
  { id:'income', title:'Regular Income', visual:'income', audio:'assets/audio/page6-step3.mp3', fallbackDuration:4300, script:'Premium period पूरा होने के बाद हर साल Basic Sum Assured का 10% Regular Income मिलता है।' },
  { id:'booster', title:'70% Booster', visual:'booster', audio:'assets/audio/page6-step4.mp3', fallbackDuration:3600, script:'इसके अलावा plan में 70% का Booster Income Benefit भी मिलता है।' },
  { id:'maturity', title:'Maturity', visual:'maturity', audio:'assets/audio/page6-step5.mp3', fallbackDuration:3900, script:'और policy के अंत में Basic Sum Assured के साथ accrued Guaranteed Additions मिलते हैं।' }
];
const COMPOSITION_EXPORT=new URLSearchParams(window.location.search).get('render')==='video'&&window.parent!==window&&(()=>{try{return window.parent.location.origin===window.location.origin;}catch{return false;}})();
const BENEFITS = globalThis.BimaPlatinumBenefits;
const SHARING = globalThis.BimaSharing;

document.addEventListener('DOMContentLoaded', () => {
  const stageContainer = document.getElementById('stageContainer');
  const anniversary = new URLSearchParams(window.location.search).get('scenario') === 'anniversary';
  document.body.dataset.scenario = anniversary ? 'anniversary' : 'business';
  const motion = window.createBimaMotion?.(stageContainer,{anniversary});
  const storyScenes=anniversary?{...STORY_SCENES,4:{...STORY_SCENES[4],src:'assets/audio/anniversary-reveal-limited.mp3',script:'एक gift, जो आने वाले सालों की planning से जुड़ा है। LIC का Bima Platinum। यह limited-period plan, केवल इकतीस मार्च, दो हज़ार सत्ताईस तक उपलब्ध है। अब समझिए, इस plan में आपको क्या मिलता है।'}}:STORY_SCENES;
  const anniversaryPremiumScript='इस plan में premium, तय Premium Paying Term तक pay किए जाते हैं। आज का यह commitment, आपके साथ के आने वाले सालों की तैयारी है।';
  const anniversaryAudio=['anniversary-premium-explained','ga-simple','anniversary-income','anniversary-booster','anniversary-maturity'];
  const anniversaryTitles=['आज का commitment','Guaranteed Additions','हर साल, एक छोटा सफ़र','वो बड़ा सफ़र','अगला सपना, साथ'];
  const journeySteps=JOURNEY_STEPS.map((step,index)=>anniversary?{...step,script:index===0?anniversaryPremiumScript:step.script,audio:`assets/audio/${anniversaryAudio[index]}.mp3`,fallbackDuration:[8100,7100,14000,16000,12000][index]}:step);

  const anniversaryOpening = document.getElementById('anniversaryOpening');
  const anniversaryVideo = document.getElementById('anniversaryVideo');
  const anniversaryStatus = document.getElementById('anniversaryStatus');
  const scenarioUrl = new URL('presentations.html', window.location.href);
  for (const key of ['view','age','ppt','term','bsa','mode','channel','existing']) {
    const value = new URLSearchParams(window.location.search).get(key);
    if (value !== null) scenarioUrl.searchParams.set(key, value);
  }
  if (anniversary) scenarioUrl.searchParams.set('scenario','anniversary');
  document.getElementById('anniversaryScenarios').href = scenarioUrl.href;
  const scenarioBack = document.querySelector('#layerNav > a');
  scenarioBack.href = scenarioUrl.href;
  scenarioBack.title = 'Choose a Bima Platinum scenario';
  scenarioBack.setAttribute('aria-label', 'Choose a Bima Platinum scenario');
  const deviceFrame = document.getElementById('deviceFrame');
  const viewportWrapper = document.querySelector('.app-viewport-wrapper');
  if (viewportWrapper) {
    // Embedded phone browsers can report a layout viewport taller than the
    // visible screen. Clamp the scene to the visible viewport, not vh/dvh alone.
    const fitVisibleViewport = () => {
      const viewport = window.visualViewport;
      const unzoomed = !viewport || Math.abs(viewport.scale - 1) < .01;
      const top = unzoomed && viewport ? Math.max(0, viewport.offsetTop) : 0;
      const heights = [window.innerHeight - top, document.documentElement.clientHeight - top];
      if (viewport && unzoomed) heights.push(viewport.height);
      const height = Math.floor(Math.min(...heights.filter(value => Number.isFinite(value) && value > 0)));
      if (!Number.isFinite(height)) return;
      viewportWrapper.style.setProperty('--presentation-height', `${height}px`);
      viewportWrapper.style.setProperty('--presentation-top', `${top}px`);
    };
    fitVisibleViewport();
    window.addEventListener('resize', fitVisibleViewport);
    window.addEventListener('orientationchange', fitVisibleViewport);
    window.visualViewport?.addEventListener('resize', fitVisibleViewport);
    window.visualViewport?.addEventListener('scroll', fitVisibleViewport);
    window.addEventListener('pageshow', fitVisibleViewport);
  }

  const stagePreviewModal = document.getElementById('stagePreviewModal');
  const previewDismissBtn = document.getElementById('previewDismissBtn');
  const ctaForwardBtn = document.getElementById('ctaForwardBtn');
  const advisorAudioBtn = document.getElementById('advisorAudioBtn');
  const advisorAudioIcon = document.getElementById('advisorAudioIcon');
  const advisorAudioLabel = document.getElementById('advisorAudioLabel');
  const sceneTwoDialogueBtn = document.getElementById('sceneTwoDialogueBtn');
  const sceneTwoAudioLabel = document.getElementById('sceneTwoAudioLabel');
  const audioStatus = document.getElementById('audioStatus');
  const sceneTwoAudioStatus = document.getElementById('sceneTwoAudioStatus');
  const storyChart = document.getElementById('storyChart');
  const businessEvents = [...document.querySelectorAll('#storyChart .business-event')];
  const businessPath = document.querySelector('#storyChart .scenario-business');
  // Find each event on the actual, unmodified curve. The same arc-length fraction
  // controls the drawing and the label reveal, including pause, seek and replay.
  businessEvents.forEach(event => {
    const length = businessPath.getTotalLength();
    const x = Number(event.dataset.graphX);
    let low = 0, high = length;
    for (let i = 0; i < 24; i++) {
      const mid = (low + high) / 2;
      if (businessPath.getPointAtLength(mid).x < x) low = mid;
      else high = mid;
    }
    const distance = (low + high) / 2;
    const point = businessPath.getPointAtLength(distance);
    event.dataset.reveal = String(distance / length);
    const dot = event.querySelector('circle');
    dot.setAttribute('cx', point.x);
    dot.setAttribute('cy', point.y);
    event.querySelector('.event-connector').setAttribute('d',
      `M${point.x} ${point.y} L${event.dataset.labelX} ${event.dataset.labelY}`);
  });
  // Keep annotations readable in CSS pixels without enlarging or moving the graph.
  if (businessEvents.length && typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => {
      const matrix = businessPath.getScreenCTM();
      if (matrix?.a > 0) storyChart.style.setProperty('--event-font-size', `${9 / matrix.a}px`);
    }).observe(storyChart);
  }
  const firstScene = document.querySelector('.layer-stage-3d');
  const sceneThreeStatus = document.getElementById('sceneThreeStatus');
  const inspectorFab = document.getElementById('inspectorFab');
  const inspectorPanel = document.getElementById('inspectorPanel');
  const toggle3DExploded = document.getElementById('toggle3DExploded');
  const toggleDeviceFrame = document.getElementById('toggleDeviceFrame');
  const layerCheckboxes = document.querySelectorAll('.layer-toggle-input');
  document.addEventListener('lic:share-open',()=>{anniversaryVideo.pause();if(currentPage===6)boosterStory.pause();else if(currentPage===5)pauseJourney();else if(audioElement)audioElement.pause();});
  const shareView = SHARING.read(window.location.search);
  document.body.dataset.shared=String(shareView.shared);
  const selectedParams=new URLSearchParams(window.location.search);
  const hasProfile=['age','ppt','term','bsa','mode','channel','existing'].some(key=>selectedParams.has(key));
  selectedParams.set('view','shared');
  let selectedPolicy = shareView.shared ? shareView.result : hasProfile ? SHARING.read(selectedParams.toString()).result : BENEFITS.calculate({...BENEFITS.defaults});
  window.BimaPlanContext={getProfile:()=>selectedPolicy};
  const exampleSelection = document.getElementById('policyExampleSelection');
  const shareHost=document.getElementById('policyShareTools');
  const shareTools=null;
  const videoHost=document.getElementById('policyVideoTools');
  const videoTools=null;
  if(shareView.shared) {
    document.title='Your Bima Platinum plan';
    for(const link of document.querySelectorAll('a[href="/invincible/"]')) {
      link.href=selectedPolicy?SHARING.url(selectedPolicy):'index.html'+window.location.search;
      link.setAttribute('aria-label','Restart presentation');
    }
  }
  let compositionProgress=null;
  let currentPage = 1;
  let automaticStory = true;
  let audioEvents = null;
  const storyModeButtons = [document.getElementById('storyModeToggleOne'), document.getElementById('storyModeToggle')];
  let audioElement = null;
  let audioAttempt = 0;
  let playbackWanted = false;
  let playbackState = 'idle';
  let chartComplete = false;
  let narrationComplete = false;
  let chartFrame = null;
  const journeyPage = document.getElementById('planJourneyPage');
  const journeyControls = document.getElementById('journeyControls');
  const journeyNodes = [...document.querySelectorAll('[data-journey-step]')];
  const journeyToggle = document.getElementById('journeyPlayPause');
  const journeyReplay = document.getElementById('journeyReplay');
  const journeyNext = document.getElementById('sceneTwoNextBtn');
  let journeyStep = -1;
  let journeyAutoplay = false;
  let journeyComplete = false;
  let journeyAudio = null;
  let journeyEvents = null;
  let journeyTimer = null;
  let journeyLoadTimer = null;
  let journeyDeadline = 0;
  let journeyRemaining = 0;
  let journeyMode = 'fallback';
  let journeyGeneration = 0;
  const boosterPage = document.getElementById('boosterPage');
  const boosterControls = document.getElementById('boosterControls');
  const boosterStory = window.createBimaBoosterStory(boosterPage,document.getElementById('boosterPlayPause'),document.getElementById('boosterVoiceStatus'));
  let endingOpen=false;
  const explorer=COMPOSITION_EXPORT?null:window.mountBimaExplore?.(document.getElementById('bimaExploreHost'),{
    getResult:()=>selectedPolicy,
    presentation:true,
    onOpen(){anniversaryVideo.pause();if(currentPage===6)boosterStory.pause();else if(currentPage===5)pauseJourney();else audioElement?.pause();endingOpen=true;document.body.classList.add('bima-explore-active');updateSceneStrips();},
    onClose(){endingOpen=false;document.body.classList.remove('bima-explore-active');updateSceneStrips();}
  });
  boosterPage.addEventListener('bima:booster-complete',()=>{if(currentPage===6&&!COMPOSITION_EXPORT)explorer?.open();});

  const sceneRoute = (anniversary ? [{id:'opening',label:'Anniversary promise'},{id:'p4',label:'Bima Platinum'}] : [1,2,3,4].map(page=>({id:'p'+page,label:['Business','Market fluctuations','Stability','Bima Platinum'][page-1]}))).concat(journeySteps.map((step,index)=>({id:'j'+index,label:step.title})),{id:'p6',label:'Booster choices'},explorer?[{id:'explore',label:'Explore your plan'}]:[]);
  const stripHosts=COMPOSITION_EXPORT?[]:['.stage-footer','.scene-two-footer','.anniversary-opening-footer'].map(selector=>document.querySelector(selector));
  if(explorer){const footer=explorer.element.querySelector('[data-explorer-navigation]');footer.hidden=false;stripHosts.push(footer);}
  const sceneStrips = stripHosts.map(host=>{
    const root=document.createElement('nav');host.appendChild(root);
    return window.createLICSceneNavigation({root,onSelect(id){
      if(id==='explore')explorer?.open();else if(id==='opening')showAnniversary();else if(id.startsWith('j'))showPage(5,false,null,Number(id.slice(1)));else showPage(Number(id.slice(1)),false);
      const scope=endingOpen?explorer.element:stageContainer;
      [...scope.querySelectorAll('.lic-scene-navigation [aria-current="step"]')].find(button=>!button.closest('[inert],[hidden]'))?.focus({preventScroll:true});
    }});
  });
  if(!COMPOSITION_EXPORT)document.body.classList.add('lic-scene-controls');
  function updateSceneStrips(){
    const active=endingOpen?'explore':anniversary&&!anniversaryOpening.hidden?'opening':currentPage===5?'j'+Math.max(0,journeyStep):'p'+currentPage;
    sceneStrips.forEach(strip=>strip.update(sceneRoute,active));
    if(COMPOSITION_EXPORT)return;
    const at=sceneRoute.findIndex(step=>step.id===active),counter=`${at+1} / ${sceneRoute.length}`;
    const openingCounter=document.querySelector('#layerNav .stage-counter-text');
    if(openingCounter)openingCounter.textContent=counter;
    document.getElementById('storyStageCounter').textContent=counter;
    document.getElementById('storyStageBadge').setAttribute('aria-label',`Scene ${at+1} of ${sceneRoute.length}`);
    document.getElementById('storyProgress').style.width=`${(at+1)/sceneRoute.length*100}%`;
  }

  function clearJourneyRun() {
    journeyGeneration++;
    journeyEvents?.abort();
    journeyEvents = null;
    clearTimeout(journeyTimer);
    clearTimeout(journeyLoadTimer);
    journeyTimer = journeyLoadTimer = null;
    if (journeyAudio) { journeyAudio.pause(); journeyAudio.currentTime = 0; journeyAudio = null; }
  }
  function stopJourney() {
    clearJourneyRun();
    journeyAutoplay = false;
    journeyStep = -1;
    journeyComplete = false;
  }
  function updateJourneyControls() {
    journeyPage.dataset.paused = String(!journeyAutoplay || journeyComplete);
    journeyPage.dataset.complete = String(journeyComplete);
    journeyToggle.innerHTML = journeyAutoplay ? '<span class="advisor-audio-icon" aria-hidden="true">⏸</span><span>Pause Story</span>' : '<span class="advisor-audio-icon" aria-hidden="true">▶</span><span>Auto Play Story</span>';
    if (journeyComplete) journeyToggle.innerHTML = '<span class="advisor-audio-icon" aria-hidden="true">↻</span><span>Replay journey</span>';
    journeyToggle.setAttribute('aria-label', journeyComplete ? 'Replay journey' : journeyAutoplay ? 'Pause story' : 'Resume story');
    journeyToggle.setAttribute('aria-pressed', String(journeyAutoplay));
    journeyToggle.title = journeyComplete ? 'Replay journey' : journeyAutoplay ? 'Pause story' : 'Resume story';
    journeyReplay.hidden = true;
    document.getElementById('journeyProgress').textContent = journeyStep < 0 ? '0 of 5' : `${journeyStep + 1} of 5`;
    if (currentPage === 5) document.getElementById('storyNextLabel').textContent = journeyComplete ? 'अब Booster की choice देखें' : 'Tap to reveal next benefit';
    journeyNext.disabled = false;
  }
  function renderJourneyStep() {
    const step = journeySteps[journeyStep];
    if (!selectedPolicy) return;
    const {ppt,installment,period,ga,gaRate,regular,booster,boosterYear,term,maturity} = selectedPolicy;
    const gaPercent=(gaRate/10).toLocaleString('en-IN',{maximumFractionDigits:3});
    const money = BENEFITS.money;
    const descriptions = [
      `${ppt} years · ${money(installment)}/${period}`,
      `${gaPercent}% GA rate · ${money(ga)} total`,
      `${money(regular)}/year · 10% BSA · year ${ppt} end से`,
      `${money(booster)} · year ${boosterYear} के end पर`,
      `Year ${term} · ${money(maturity)}`
    ];
    journeyNodes.forEach((node,index)=>{
      node.classList.toggle('is-active',index===journeyStep);
      node.classList.toggle('is-complete',journeyComplete || index<journeyStep);
      node.setAttribute('aria-current',index===journeyStep?'step':'false');
      node.setAttribute('aria-expanded',String(index===journeyStep));
      const body=document.getElementById(`journeyStageBody${index}`);
      body.textContent=descriptions[index];
      body.hidden=index!==journeyStep;
    });
    journeyPage.style.setProperty('--journey-progress',`${Math.max(0,journeyStep)*25}%`);
    journeyPage.dataset.visual=step?.visual || 'intro';
    journeyPage.dataset.advisor=journeyStep>=3?'celebrate':'explain';
    document.getElementById('anniversaryBeatTitle').textContent=anniversary?anniversaryTitles[journeyStep]||'':'';
    const context = document.getElementById('anniversaryGoalContext');
    context.hidden = !anniversary || !step;
    if (anniversary && step) {
      context.textContent = [
        `${ppt} years · ${money(installment)}/${period} · साथ के कल की तैयारी।`,
        `हर साल की additions, आपके आने वाले कल के लिए।`,
        `${money(regular)}/year · Policy years ${ppt}–${term-1} · पहली Income पर age ${selectedPolicy.age+ppt} · trip budget में मदद कर सकता है।`,
        `${money(booster)} · Policy year ${boosterYear} end · age ${selectedPolicy.age+boosterYear} · बड़े travel goal की ओर।`,
        `${money(maturity)} · Policy year ${term} end · age ${selectedPolicy.age+term} · अगला goal साथ चुनें।`
      ][journeyStep];
    }
    const root=document.getElementById('journeyFinancialGraph');
    if(step) window.renderBimaFinancialJourney?.(root,{
      step:journeyStep,ppt,premium:selectedPolicy.annualPremium,age:selectedPolicy.age,boosterYear,
      baseSA:selectedPolicy.bsa,term,ga,gaRate,installment,period
    });
    else if(root)root.textContent='Select a stage to explore the policy journey';
    motion?.scene(5,journeyStep,(step?.fallbackDuration||8000)/1000);
    if (journeyComplete) motion?.seek((step?.fallbackDuration||8000)/1000);
    updateJourneyControls();
    updateSceneStrips();
  }
  function completeJourney() {
    clearJourneyRun();
    journeyAutoplay = false;
    journeyComplete = true;
    renderJourneyStep();
    if(automaticStory&&!COMPOSITION_EXPORT&&currentPage===5)showPage(6,false,audioElement);
  }
  function scheduleJourneyFallback(delay, generation) {
    if (!journeyAutoplay || currentPage !== 5) return;
    journeyMode = 'fallback';
    motion?.seek((journeySteps[journeyStep]?.fallbackDuration||8000)/1000);
    journeyRemaining = delay;
    journeyDeadline = Date.now() + delay;
    journeyTimer = setTimeout(() => {
      if (generation === journeyGeneration && currentPage === 5) advanceJourney();
    }, delay);
  }
  function advanceJourney() {
    if (journeyStep === journeySteps.length - 1) completeJourney();
    else startJourneyStep(journeyStep + 1);
  }
  let journeyPreloaded = false;
  function preloadJourney() {
    if (journeyPreloaded || COMPOSITION_EXPORT || !document.head) return;
    journeyPreloaded = true;
    const sources=new Set([...journeySteps.map(step=>step.audio),...window.BimaBoosterRecordings(anniversary).map(clip=>'assets/audio/'+clip.file)]);
    for (const src of sources) {
      const link = document.createElement('link');
      link.rel = 'prefetch'; link.href = src; link.as = 'audio';
      document.head.append(link);
    }
  }
  function startJourneyStep(index, manual = false) {
    preloadJourney();
    clearJourneyRun();
    journeyStep = index;
    if (manual) journeyAutoplay = true;
    journeyPage.dataset.manual = String(manual);
    journeyComplete = false;
    renderJourneyStep();
    if (currentPage !== 5) return;
    const generation = journeyGeneration;
    const step = journeySteps[index];
    const fallback = () => {
      if (generation !== journeyGeneration || currentPage !== 5 || journeyMode === 'fallback') return;
      clearTimeout(journeyLoadTimer);
      if (journeyAudio) { journeyAudio.pause(); journeyAudio = null; }
      journeyMode = 'fallback';
      journeyRemaining = step.fallbackDuration;
      scheduleJourneyFallback(step.fallbackDuration, generation);
    };
    journeyMode = 'loading';
    const audio = audioElement || new Audio();
    audioElement = audio;
    audio.preload = 'auto';
    audio.src = step.audio;
    journeyAudio = audio;
    journeyEvents = new AbortController();
    const options = {signal:journeyEvents.signal};
    audio.addEventListener('ended', () => { if (generation === journeyGeneration && journeyAutoplay) advanceJourney(); }, options);
    audio.addEventListener('error', fallback, options);
    for (const event of ['playing','pause','timeupdate','seeked','loadedmetadata','durationchange']) audio.addEventListener(event,followChartAudio,options);
    journeyLoadTimer = setTimeout(fallback, 2200);
    audio.play().then(() => {
      if (generation !== journeyGeneration) return;
      clearTimeout(journeyLoadTimer);
      journeyMode = 'audio';
      if (!journeyAutoplay && !manual) audio.pause();
    }).catch(error=>{if(error.name!=='AbortError')fallback();});
  }
  function pauseJourney() {
    journeyAutoplay = false;
    clearTimeout(journeyLoadTimer);journeyLoadTimer=null;
    if (journeyAudio) journeyAudio.pause();
    if (journeyTimer) {
      journeyRemaining = Math.max(0, journeyDeadline - Date.now());
      clearTimeout(journeyTimer);
      journeyTimer = null;
    }
    followChartAudio();
    updateJourneyControls();
  }
  function resumeJourney() {
    if (journeyComplete) { journeyAutoplay = true; startJourneyStep(0); return; }
    journeyAutoplay = true;
    if (journeyStep < 0) startJourneyStep(0);
    else if (journeyMode === 'loading') startJourneyStep(journeyStep);
    else if (journeyMode === 'audio' && journeyAudio) journeyAudio.play().catch(() => scheduleJourneyFallback(journeySteps[journeyStep].fallbackDuration, journeyGeneration));
    else if (journeyMode === 'fallback') scheduleJourneyFallback(journeyRemaining || journeySteps[journeyStep].fallbackDuration, journeyGeneration);
    updateJourneyControls();
  }

  function syncChart() {
    if (currentPage <= 3) {
      const duration = audioElement?.duration;
      const progress = compositionProgress!==null?compositionProgress:chartComplete ? 1 : Number.isFinite(duration) && duration > 0
        ? Math.min(audioElement.currentTime / duration, 1) : 0;
      // Keep the completed earlier lines. Only the new allocation draws.
      const start = currentPage === 1 ? .03 : currentPage === 2 ? .16 : .1;
      const end = .9;
      const reveal = Math.max(0, Math.min((progress - start) / (end - start), 1));
      const focus = currentPage === 1 ? 'business' : currentPage === 2 ? 'market' : 'platinum';
      storyChart.setAttribute('data-focus', focus);
      storyChart.setAttribute('data-playback', playbackState);
      storyChart.style.setProperty('--narration-reveal', String(1 - reveal));
      storyChart.style.setProperty('--volatility-opacity', String(currentPage === 2 ? Math.sin(Math.PI * reveal) * .65 : 0));
      storyChart.setAttribute('data-settled', String(reveal === 1));
      businessEvents.forEach(event => {
        event.classList.toggle('is-visible', currentPage === 1 && reveal >= Number(event.dataset.reveal));
      });
      return;
    }
    let cue = null;
    if (audioElement && ['playing', 'paused'].includes(playbackState)) {
      for (const candidate of storyScenes[currentPage].cues) {
        if (audioElement.currentTime >= candidate.start) cue = candidate;
      }
    }
    storyChart.setAttribute('data-focus', cue ? cue.focus : '');
    storyChart.setAttribute('data-playback', playbackState);
    // pathLength=1 already exists on all three original paths. Draw once per
    // spoken cue; pausing/seek/resume follows media time rather than a timer.
    const remaining = cue ? 1 - Math.min(Math.max(audioElement.currentTime - cue.start, 0) / 1.4, 1) : 0;
    storyChart.style.setProperty('--narration-reveal', String(remaining));
  }

  function followChartAudio() {
    if (chartFrame !== null) window.cancelAnimationFrame?.(chartFrame);
    chartFrame = null;
    syncChart();
    const media=currentPage===5?journeyAudio:audioElement;
    if (motion && media && Number.isFinite(media.duration)) motion.seek(media.currentTime,media.duration);
    if (!COMPOSITION_EXPORT && currentPage <= 5 && media && !media.paused && !media.ended) {
      chartFrame = window.requestAnimationFrame?.(followChartAudio) ?? null;
    }
  }

  function updateAudioUI(state) {
    playbackState = state;
    const label = state === 'playing' ? 'Pause audio' : state === 'paused' ? 'Resume audio' : state === 'loading' ? 'Loading audio…' : anniversary ? 'हमारे plan की कहानी' : 'Advisor की बात सुनें';
    for (const [button, text] of [[advisorAudioBtn, advisorAudioLabel], [sceneTwoDialogueBtn, sceneTwoAudioLabel]]) {
      text.textContent = label;
      button.setAttribute('aria-busy', String(state === 'loading'));
      button.setAttribute('aria-pressed', String(state === 'playing'));
      button.setAttribute('aria-label', `${state === 'playing' ? 'Pause' : state === 'paused' ? 'Resume' : 'Hear'} Scene ${currentPage} ${anniversary?'anniversary':'advisor'} recording`);
      button.classList.remove('is-playing', 'is-paused');
      if (state === 'playing') button.classList.add('is-playing');
      if (state === 'paused') button.classList.add('is-paused');
    }
    const icon = state === 'playing' ? '⏸' : state === 'loading' ? '…' : '▶';
    advisorAudioIcon.textContent = icon;
    document.getElementById('sceneTwoAudioIcon').textContent = icon;
    followChartAudio();
  }

  function stopAllAudio() {
    audioAttempt++;
    audioEvents?.abort();
    audioEvents = null;
    chartComplete = false;
    narrationComplete = false;
    playbackWanted = false;
    const previous = audioElement;
    audioElement = null; // Ignore late media events from the departing page.
    if (previous) { previous.pause(); previous.currentTime = 0; }
    updateAudioUI('idle');
    audioStatus.textContent = '';
    sceneTwoAudioStatus.textContent = '';
  }

  async function toggleAudioPlayback(continuation = null) {
    if (!storyScenes[currentPage].src || playbackState === 'loading') return;
    if (playbackState === 'playing') { audioElement.pause(); return; }
    const attempt = ++audioAttempt;
    const page = currentPage;
    const status = page === 1 ? audioStatus : sceneTwoAudioStatus;
    status.textContent = '';
    playbackWanted = true;
    if (!audioElement) {
      const audio = continuation || new Audio(storyScenes[page].src);
      if (continuation) audio.src = storyScenes[page].src;
      audioElement = audio;
      const events = new AbortController();
      audioEvents = events;
      const listen = (event, handler) => audio.addEventListener(event, handler, {signal:events.signal});
      audio.preload = 'none';
      const isCurrent = () => audioElement === audio && audioEvents === events && currentPage === page && playbackWanted;
      listen('playing', () => { if (isCurrent()) updateAudioUI('playing'); });
      listen('pause', () => { if (isCurrent() && !audio.ended) updateAudioUI('paused'); });
      listen('ended', () => {
        if (!isCurrent()) return;
        playbackWanted = false;
        narrationComplete = true;
        if (page <= 3) chartComplete = true;
        audio.currentTime = 0;
        updateAudioUI('idle');
        if (automaticStory && (page <= 3 || (page === 4 && selectedPolicy))) showPage(page + 1, false, audio);
      });
      for (const event of ['timeupdate', 'seeked', 'loadedmetadata', 'durationchange']) listen(event, () => { if (isCurrent()) syncChart(); });
      listen('error', () => {
        if (!isCurrent()) return;
        playbackWanted = false;
        updateAudioUI('idle');
        motion?.seek(1.5);
        status.textContent = 'इस scene की नई recording अभी जोड़नी है।';
      });
    }
    const audio = audioElement;
    narrationComplete = false;
    if (currentPage <= 3 && chartComplete) { chartComplete = false; audio.currentTime = 0; }
    updateAudioUI('loading');
    try {
      await audio.play();
      if (attempt !== audioAttempt && audioElement !== audio) { audio.pause(); audio.currentTime = 0; }
    } catch (error) {
      if (attempt !== audioAttempt) return;
      playbackWanted = false;
      updateAudioUI('idle');
      motion?.seek(1.5);
      status.textContent = error.name === 'NotAllowedError' ? 'Audio सुनने के लिए play पर tap करें।' : 'इस scene की नई recording अभी जोड़नी है।';
    }
  }

  function showAnniversary(focus = false) {
    endingOpen=false;document.body.classList.remove('bima-explore-active');explorer?.close();
    stopJourney(); stopAllAudio(); boosterStory.stop();
    currentPage = 1;
    stageContainer.dataset.storyStep = 'anniversary';
    stageContainer.classList.remove('scene-two-open');
    stagePreviewModal.classList.remove('active');
    stagePreviewModal.inert = firstScene.inert = true;
    anniversaryOpening.hidden = false;
    motion?.scene(0);
    if (!anniversaryVideo.getAttribute('src')) anniversaryVideo.src = 'assets/anniversary-opening.mp4';
    anniversaryVideo.currentTime = 0;
    anniversaryStatus.textContent = '';
    updateSceneStrips();
    if (focus) document.getElementById('anniversaryContinue').focus();
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      anniversaryVideo.play().catch(() => { if (!anniversaryOpening.hidden) anniversaryStatus.textContent = 'Tap Play to begin.'; });
    }
  }
  anniversaryVideo.addEventListener('ended', () => showPage(4));
  const anniversaryPlayPause=document.getElementById('anniversaryPlayPause');
  function updateOpeningPlayback(){if(!anniversaryPlayPause)return;const playing=!anniversaryVideo.paused&&!anniversaryVideo.ended;anniversaryPlayPause.dataset.playing=String(playing);anniversaryPlayPause.setAttribute('aria-pressed',String(playing));anniversaryPlayPause.setAttribute('aria-label',playing?'Pause anniversary opening':'Play anniversary opening');}
  anniversaryPlayPause?.addEventListener('click',()=>{if(anniversaryVideo.paused)anniversaryVideo.play().catch(()=>{anniversaryStatus.textContent='Opening unavailable · choose the next scene below.';});else anniversaryVideo.pause();});
  anniversaryVideo.addEventListener('play', () => { anniversaryStatus.textContent = ''; updateOpeningPlayback(); });
  anniversaryVideo.addEventListener('pause',updateOpeningPlayback);
  anniversaryVideo.addEventListener('ended',updateOpeningPlayback);
  anniversaryVideo.addEventListener('error', () => { anniversaryStatus.textContent = 'Opening could not load. Continue to your plan.'; });
  document.getElementById('anniversaryContinue').addEventListener('click', () => showPage(4));

  function showPage(page, focus = true, continuation = null, journeyTarget = null) {
    if (!storyScenes[page]) return;
    endingOpen=false;document.body.classList.remove('bima-explore-active');explorer?.close();
    if (anniversary && page < 4 && !COMPOSITION_EXPORT) { showAnniversary(focus); return; }
    anniversaryVideo.pause();
    anniversaryOpening.hidden = true;
    if (page >= 5 && !selectedPolicy) return;
    const returningFromBooster = currentPage === 6 && page === 5;
    const reusableAudio = continuation || audioElement;
    boosterStory.stop();
    if(page===4)preloadJourney();
    stopJourney();
    stopAllAudio();
    currentPage = page;
    if (STORY_ADVISORS[page]) {
      const presenter = document.getElementById('storyPresenter');
      presenter.src = STORY_ADVISORS[page];
      presenter.alt = page === 2 ? 'Advisor explaining fluctuations with a concerned expression' : 'Advisor introducing stability with a reassuring expression';
    }
    stageContainer.setAttribute('data-story-step', String(page));
    motion?.scene(page);
    const isReveal = page === 4;
    exampleSelection.hidden = !isReveal;
    shareHost.hidden = !isReveal || shareView.shared;
    videoHost.hidden = !isReveal || shareView.shared;
    document.getElementById('policyCalculatorLink').hidden = !isReveal || !selectedPolicy;
    const isJourney = page === 5;
    const isBooster = page === 6;
    document.getElementById('productReveal').hidden = !isReveal;
    journeyPage.hidden = !isJourney;
    boosterPage.hidden = !isBooster;
    boosterControls.hidden = !isBooster;
    journeyControls.hidden = !isJourney;
    sceneTwoDialogueBtn.hidden = isJourney || isBooster;
    document.getElementById('incomeNavBrand').hidden = !isJourney && !isBooster;
    document.getElementById('presenterChartHost').hidden = page >= 4;
    storyChart.hidden = page >= 4;
    document.getElementById('revealCtaIntro').hidden = !isReveal;

    storyChart.setAttribute('data-step', String(page));
    const host = document.getElementById(page === 1 ? 'sceneOneChartHost' : 'presenterChartHost');
    host.appendChild(storyChart); // Move the actual original figure; never clone paths.
    document.getElementById('balanceChartTitle').textContent = page === 1 ? 'Profit potential. Natural fluctuations.' : page === 2 ? 'Growth allocations' : 'Different roles for your savings';
    document.getElementById('balancePlotTitle').textContent = page === 1 ? 'Business growth engine' : page === 2 ? 'Business with added Share Market volatility' : 'Business growth with a stability bucket';
    document.getElementById('balancePlotDesc').textContent = page === 1
      ? 'Illustrative business income fluctuations. Expansion and economic growth may support income; competition, recession and war may reduce it. These are possible influences, not historical data or guaranteed outcomes.'
      : page === 2
        ? 'Business stays visible as a separate Share Market allocation adds another source of fluctuation. Neither asset is described as bad. Illustrative concept, not projected returns.'
        : 'Business and Share Market stay visible. A gently rising gold Stable Allocation adds stability to part of personal savings. Independent illustrative paths, not combined portfolio returns or projected performance.';
    document.getElementById('balanceChartCaption').textContent = page === 1
      ? 'Illustrative business journey'
      : 'Illustrative financial journey';
    firstScene.inert = page !== 1;
    stagePreviewModal.inert = page === 1;
    if (page === 1) {
      stagePreviewModal.classList.remove('active');
      stageContainer.classList.remove('scene-two-open');
      if (focus) ctaForwardBtn.focus();
    } else {
      stagePreviewModal.classList.add('active');
      stageContainer.classList.add('scene-two-open');
      document.getElementById('storyStageBadge').setAttribute('aria-label', `Scene ${page} of 6`);
      document.getElementById('storyStageCounter').textContent = `${page} / 6`;
      document.querySelector('.scene-two-nav').setAttribute('aria-label', `Scene ${page} navigation`);
      document.getElementById('storyProgress').style.width = `${page / 6 * 100}%`;
      document.getElementById('storyEyebrow').textContent = page === 2 ? 'GROWTH + VOLATILITY' : page === 3 ? 'GROWTH + STABILITY' : page === 4 ? 'THE STABILITY LAYER' : page === 6 ? 'BOOSTER INCOME' : 'THE FIVE-STEP JOURNEY';
      const title = document.getElementById('stagePreviewTitle');
      title.textContent = page === 2 ? 'When everything fluctuates…' : page === 3 ? 'Add Stability' : page === 4 ? 'अब Growth के साथ Stability' : page === 5 ? 'How Bima Platinum Works' : 'Your booster. Your choice.';
      previewDismissBtn.setAttribute('aria-label', `Back to Scene ${page - 1}`);
      if(anniversary){
        const displayPage=page-2;
        document.getElementById('storyStageBadge').setAttribute('aria-label',`Scene ${displayPage} of 4`);
        document.getElementById('storyStageCounter').textContent=`${displayPage} / 4`;
        document.getElementById('storyProgress').style.width=`${displayPage/4*100}%`;
        document.getElementById('storyEyebrow').textContent=page===4?'AN ANNIVERSARY PROMISE':page===5?'OUR SHARED FUTURE':'OUR BIGGER JOURNEY';
        title.textContent=page===4?'आज का gift. कल का साथ।':page===5?'साथ के सफ़र की planning।':'बड़ा सफ़र कब?';
        previewDismissBtn.setAttribute('aria-label',page===4?'Replay the anniversary opening':'Back to the previous anniversary scene');
      }

      journeyNext.hidden = isBooster;
      document.getElementById('storyNextLabel').textContent = page === 2 ? 'अब Stability कैसे मिलेगी?' : page === 3 ? 'Stability का अगला कदम' : page === 4 ? 'Plan समझें' : page === 6 ? 'Replay explanation' : 'अब Booster की choice देखें';
      sceneThreeStatus.hidden = true;
      stagePreviewModal.scrollTop = 0;
      if (focus) previewDismissBtn.focus();
      if (isJourney) {
        audioElement = reusableAudio;
        if (returningFromBooster && journeyTarget===null) {journeyStep=4;journeyComplete=true;journeyAutoplay=false;renderJourneyStep();}
        else if(!COMPOSITION_EXPORT){journeyAutoplay = true;startJourneyStep(journeyTarget??0);}
      } else journeyNext.disabled = isReveal && !selectedPolicy;
      if (isBooster) {boosterStory.start(selectedPolicy,{audio:reusableAudio,autoplay:!COMPOSITION_EXPORT});audioElement=boosterStory.audio;}
    }
    advisorAudioBtn.title = storyScenes[1].script;
    sceneTwoDialogueBtn.title = storyScenes[page].script;
    updateAudioUI('idle');
    updateSceneStrips();
    if (!COMPOSITION_EXPORT && !isJourney && !isBooster) toggleAudioPlayback(continuation);
  }

  function updateStoryMode() {
    storyModeButtons.forEach(button => {
      button.textContent = automaticStory ? 'Auto' : 'Manual';
      button.setAttribute('aria-pressed', String(automaticStory));
      button.setAttribute('aria-label', automaticStory ? 'Automatic scene progression enabled. Switch to manual.' : 'Manual scene progression enabled. Switch to automatic.');
    });
  }
  storyModeButtons.forEach(button => button.addEventListener('click', () => {
    automaticStory = !automaticStory;
    updateStoryMode();
    if (automaticStory && (currentPage <= 3 || (currentPage === 4 && selectedPolicy)) && narrationComplete) showPage(currentPage + 1, false, audioElement);
  }));
  updateStoryMode();
  advisorAudioBtn.addEventListener('click', () => toggleAudioPlayback());
  sceneTwoDialogueBtn.addEventListener('click', () => toggleAudioPlayback());
  journeyNodes.forEach(node => node.addEventListener('click', () => startJourneyStep(Number(node.dataset.journeyStep), true)));
  journeyToggle.addEventListener('click', () => journeyAutoplay ? pauseJourney() : resumeJourney());
  journeyReplay.addEventListener('click', () => { journeyAutoplay = true; startJourneyStep(0); });
  ctaForwardBtn.addEventListener('click', () => showPage(2));
  previewDismissBtn.addEventListener('click', () => showPage(currentPage - 1));
  journeyNext.addEventListener('click', () => {
    if (currentPage >= 2 && currentPage < 5) showPage(currentPage + 1);
    else if (currentPage === 5 && !journeyComplete) advanceJourney();
    else if (currentPage === 5) showPage(6);
    else if (currentPage === 6) boosterStory.replay();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { anniversaryVideo.pause(); if (currentPage === 6) boosterStory.pause(); else if (currentPage === 5) pauseJourney(); else stopAllAudio(); }
  });
  window.addEventListener('pagehide', () => { anniversaryVideo.pause(); stopAllAudio(); stopJourney(); boosterStory.stop(); });
  function updatePolicy(result) {
    selectedPolicy = result;
    shareTools?.update();
    videoTools?.update();
    if (currentPage === 4) journeyNext.disabled = !result;
    const link = document.getElementById('policyCalculatorLink');
    link.hidden = currentPage !== 4 || !result;
    if (result) {
      document.getElementById('revealGaRate').textContent=(result.gaRate/10).toLocaleString('en-IN',{maximumFractionDigits:3})+'% GA rate';
      link.href = SHARING.url(result,'calculator.html');
    }
  }
  SHARING.summary(exampleSelection,selectedPolicy);
  updatePolicy(selectedPolicy);
  showPage(!selectedPolicy || (anniversary && COMPOSITION_EXPORT) ? 4 : 1, false);
  document.body.dataset.presentationReady = 'true';
  if(COMPOSITION_EXPORT){
    document.documentElement.dataset.compositionExport='true';
    const exportStyle=document.createElement('style');exportStyle.textContent='.stage-footer,.nav-btn,.story-mode-toggle,.lic-share-trigger,#sceneTwoDialogueBtn,#sceneTwoNextBtn,#journeyControls,#boosterControls,#revealCtaIntro,#policyCalculatorLink{visibility:hidden!important}';document.head.append(exportStyle);
    window.LICPresentationComposition={
      root:stageContainer,
      setScene(page,step=-1){
        compositionProgress=0;showPage(page,false);clearJourneyRun();
        if(page===5){
          journeyAutoplay=true;journeyComplete=false;
          if(step>0){journeyStep=step-1;renderJourneyStep();}
          else{journeyNodes.forEach(node=>node.classList.remove('is-active','is-complete'));}
          for(const animation of stageContainer.getAnimations({subtree:true})){if(Number.isFinite(animation.effect.getComputedTiming().endTime)){animation.finish();animation.pause();}}
          journeyNodes.forEach(node=>window.getComputedStyle(node).backgroundColor);
          journeyStep=step;renderJourneyStep();
        }
        if(page===6)boosterStory.setPhase(step);
        return stageContainer;
      },
      seek(seconds,duration){compositionProgress=Math.max(0,Math.min(1,seconds/duration));syncChart();for(const animation of stageContainer.getAnimations({subtree:true})){animation.pause();animation.currentTime=seconds*1000;}if(currentPage===6)boosterStory.seek(seconds,duration);motion?.seek(seconds,duration);},
      stop(){stopJourney();stopAllAudio();boosterStory.stop();motion?.destroy();}
    };
  }


  // Developer Tooling: Layer Inspector
  const urlParams = new URLSearchParams(window.location.search);
  const isDevMode = !shareView.shared && (urlParams.has('dev') || window.location.hash === '#dev');
  if (isDevMode) {
    document.body.classList.add('dev-mode');
  }

  if (inspectorFab && inspectorPanel) {
    inspectorFab.addEventListener('click', () => {
      inspectorPanel.classList.toggle('active');
    });

    document.addEventListener('click', (e) => {
      if (!inspectorPanel.contains(e.target) && !inspectorFab.contains(e.target)) {
        inspectorPanel.classList.remove('active');
      }
    });
  }

  // Toggle individual layers live
  layerCheckboxes.forEach(cb => {
    cb.addEventListener('change', () => {
      const targetLayerId = cb.dataset.target;
      const layerEl = document.getElementById(targetLayerId);
      if (layerEl) {
        layerEl.classList.toggle('layer-hidden', !cb.checked);
      }
    });
  });

  // Toggle 3D Exploded Layer Mode
  if (toggle3DExploded) {
    toggle3DExploded.addEventListener('click', () => {
      stageContainer.classList.toggle('exploded-view');
      const isExploded = stageContainer.classList.contains('exploded-view');
      toggle3DExploded.textContent = isExploded ? '📐 Normal View' : '✨ 3D Exploded Layers';
    });
  }

  // Toggle Mobile Frame vs Fullscreen Edge-to-Edge
  if (toggleDeviceFrame) {
    toggleDeviceFrame.addEventListener('click', () => {
      deviceFrame.classList.toggle('mode-fullscreen');
      const isFull = deviceFrame.classList.contains('mode-fullscreen');
      toggleDeviceFrame.textContent = isFull ? '📱 Mobile Frame Mode' : '🖥️ Fullscreen Edge-to-Edge';
    });
  }

  // Secret triple-click on stage indicator (1 / 5) to toggle dev mode
  let clickCount = 0;
  const stageBadge = document.querySelector('.nav-stage-badge');
  if (stageBadge) {
    stageBadge.addEventListener('click', () => {
      if(shareView.shared)return;
      clickCount++;
      if (clickCount >= 3) {
        document.body.classList.toggle('dev-mode');
        if (inspectorPanel) inspectorPanel.classList.toggle('active');
        clickCount = 0;
      }
      setTimeout(() => { clickCount = 0; }, 1000);
    });
  }

  // Keyboard navigation & accessibility
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' && stagePreviewModal.classList.contains('active')) {
      const focusable = Array.from(stagePreviewModal.querySelectorAll('button, a[href], input, select, iframe')).filter(el => !el.disabled && !el.hidden && !el.closest('[hidden]'));
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    } else if (e.key === 'Escape') {
      anniversaryVideo.pause();
      stopAllAudio();
      if (inspectorPanel) inspectorPanel.classList.remove('active');
      if (currentPage > 1) showPage(currentPage - 1);
    } else if (e.key === ' ' && document.activeElement === document.body && !stagePreviewModal.classList.contains('active')) {
      // Spacebar toggles audio
      e.preventDefault();
      if (!anniversaryOpening.hidden) { if (anniversaryVideo.paused) anniversaryVideo.play().catch(() => {}); else anniversaryVideo.pause(); }
      else toggleAudioPlayback();
    } else if (!shareView.shared && (e.key === 'd' || e.key === 'D')) {
      // Toggle developer mode
      if (!['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
        document.body.classList.toggle('dev-mode');
        if (inspectorPanel) inspectorPanel.classList.toggle('active');
      }
    }
  });
});
