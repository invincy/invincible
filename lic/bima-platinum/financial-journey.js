/* A progressively revealed symbolic timeline using the shared selected policy.
 * No income deferral. The path is not an account value. */
(function () {
  'use strict';
  const money = n => '₹' + Math.round(n).toLocaleString('en-IN');
  const text = (x,y,value,size=18) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}">${value}</text>`;
  const stack = (x,y,n=3) => `<g transform="translate(${x} ${y})">${Array.from({length:n},(_,i)=>`<path d="M-14 ${-i*7}v5a14 5 0 0 0 28 0v-5" fill="url(#journeyCoin)" stroke="#f6c348"/><ellipse cy="${-i*7}" rx="14" ry="5" fill="#ffe698" stroke="#e8af30"/>`).join('')}</g>`;
  const arrow = (x,fromY,toY,kind) => {
    const head=toY>fromY?-7:7;
    return `<path class="journey-cash-arrow ${kind}" data-from-y="${fromY}" data-to-y="${toY}" d="M${x} ${fromY}V${toY}m-6 ${head} 6 ${-head} 6 ${head}" fill="none" stroke="${kind==='premium-in'?'#55c8f0':'#ffe39a'}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  };
  const bag = `<g transform="translate(548 192)"><path d="M-9-29l-7-13 16 4 16-4-7 13q27 26 21 45-30 15-60 0-6-19 21-45" fill="url(#journeyCoin)" stroke="#ffdc75"/><path d="M-11-28h22" stroke="#8b5816" stroke-width="4"/><text y="10" text-anchor="middle" fill="#70450e" font-size="29">₹</text></g>`;
  window.renderBimaFinancialJourney = function(root,data) {
    if (!root || !data) return;
    const {step,ppt,premium,age,boosterYear,baseSA=300000,term=30}=data;
    if (![step,ppt,premium,age,boosterYear,baseSA,term].every(Number.isFinite) || premium<=0) { root.textContent='Premium illustration unavailable'; return; }
    const ga=data.ga ?? premium*.07*ppt*(ppt+1)/2;
    const gaRate=Number.isFinite(data.gaRate)?data.gaRate:null;
    const gaPercent=gaRate===null?null:(gaRate/10).toLocaleString('en-IN',{maximumFractionDigits:3});
    const installment=data.installment ?? premium, period=data.period ?? 'year';
    const stage=Math.max(0,Math.min(4,Math.trunc(step)));
    const phase=[0,0,1,2,3][stage];
    // One linear year scale: GA shares PPT; Booster is exactly five years later.
    const yearX=year=>24+546*year/term;
    const pptX=yearX(ppt),boosterX=yearX(boosterYear),premiumWidth=pptX-24,incomeWidth=boosterX-pptX;
    const incomeX=f=>pptX+incomeWidth*f;
    const endPoints=[[pptX,160],[boosterX,160],[boosterX,100],[570,45]];
    const revealWidths=[pptX+18,pptX+18,boosterX+18,boosterX+28,600];
    const [endX]=endPoints[phase];
    const areaTop='M24 205 '+endPoints.slice(0,phase+1).map(([x,y])=>`L${x} ${y}`).join(' ');
    // Vertical heights are symbolic; horizontal distance follows actual policy years.
    const bars=Array.from({length:ppt},(_,i)=>{
      const h=18+42*(i+1)/ppt, x=25+i*(premiumWidth-5)/ppt;
      return `<rect x="${x}" y="${218-h}" width="${Math.max(2,(premiumWidth-5)/ppt-1.5)}" height="${h}" rx="2" fill="url(#journeyBlue)"/>`;
    }).join('');
    const paths=[`M24 205L${pptX} 160`,`M${pptX} 160H${boosterX}`,`M${boosterX} 160V100`,`M${boosterX} 100L570 45`];
    const premiumStack=(fraction,n)=>stack(24+premiumWidth*fraction,212,n);
    const incomeStacks=[.1,.3,.5,.7,.9].map(f=>`<g transform="translate(${incomeX(f)} 212) scale(.6)">${stack(0,0,2)}</g>`).join('');
    const icons=[premiumStack(.12,1)+premiumStack(.36,2),premiumStack(.6,3)+premiumStack(.84,4),incomeStacks+[.3,.5,.7].map(f=>arrow(incomeX(f),187,101,'income-out')).join(''),stack(boosterX,212,7),stack(504,212,9)+bag];
    const labels=['Premium',gaPercent===null?'Additions':`GA · ${gaPercent}%`,'Income · 10% BSA','Booster · 70% BSA','Maturity'];
    const amounts=[money(installment)+'/'+({year:'yr','half-year':'6mo',quarter:'qtr',month:'mo'}[period]),money(ga),money(baseSA*.1)+'/yr',money(baseSA*.7),money(baseSA+ga)];
    const descriptions=[`Pay ${money(installment)} per ${period} for ${ppt} years.`, `Guaranteed Additions ${money(ga)}.${gaPercent===null?'':` Applicable GA rate ${gaPercent}% of cumulative annualized premiums paid, accrued at policy year-end during PPT.`}`, `Income ${money(baseSA*.1)} at each year-end from year ${ppt} through ${term-1}.`, `Booster ${money(baseSA*.7)} at year ${boosterYear}.`, `Maturity ${money(baseSA+ga)} at year ${term}.`];
    root.dataset.stage=String(stage);
    root.dataset.age=String(age);
    root.dataset.ppt=String(ppt);
    root.dataset.bsa=String(baseSA);
    root.dataset.term=String(term);
    root.innerHTML=`<svg class="financial-journey-svg" viewBox="0 -14 600 274" role="img" aria-labelledby="journeyPlotTitle journeyPlotDesc">
        <title id="journeyPlotTitle">Your five-stage benefit journey</title>
        <desc id="journeyPlotDesc">${descriptions.slice(0,stage+1).join(' ')} Premium arrows point down into the plan; income arrows point up toward the policyholder. Additions accrue within the premium-paying period. Horizontal spacing is proportional to policy years; vertical heights are symbolic, not account values.</desc>
        <defs><clipPath id="journeyReveal"><rect class="journey-reveal" x="0" y="-14" height="259" width="${revealWidths[stage]}" style="--reveal-from:${stage?revealWidths[stage-1]:0}px;--reveal-to:${revealWidths[stage]}px"/></clipPath><linearGradient id="journeyBlue" x2="0" y2="1"><stop stop-color="#24b8ef"/><stop offset="1" stop-color="#07517e"/></linearGradient><linearGradient id="journeyCoin"><stop stop-color="#ffe596"/><stop offset=".5" stop-color="#edb22b"/><stop offset="1" stop-color="#bc7417"/></linearGradient><linearGradient id="journeyWash" x2="0" y2="1"><stop stop-color="#0c93ca" stop-opacity=".65"/><stop offset="1" stop-color="#0b5b94" stop-opacity=".08"/></linearGradient></defs>
        <g class="journey-revealed-plot" clip-path="url(#journeyReveal)">
        <path class="journey-area" d="${areaTop}L${endX} 220H24Z" fill="url(#journeyWash)"/>
        <path class="journey-axis" d="M24 220H${endX}" stroke="#477391"/>
        ${bars}
        ${[.2,.5,.8].map(f=>arrow(24+premiumWidth*f,135-25*f,205-45*f-6,'premium-in')).join('')}
        ${stage>=1?`<g class="journey-ga-accrual" aria-hidden="true">${Array.from({length:ppt},(_,i)=>{const h=18+42*(i+1)/ppt,x=25+i*(premiumWidth-5)/ppt;return `<rect x="${x}" y="${218-h}" width="${Math.max(2,(premiumWidth-5)/ppt-1.5)}" height="4" rx="1" fill="#f4d477"/>`;}).join('')}</g>`:''}
        ${paths.slice(0,phase+1).map((d,i)=>`<path class="journey-path ${i===phase?'is-current':''}" d="${d}" fill="none" stroke="#f4d477" stroke-width="5" stroke-linecap="round"/>`).join('')}
        ${icons.slice(0,stage+1).map((icon,i)=>`<g class="journey-money ${i===stage?'is-current':''}">${icon}</g>`).join('')}
        <g fill="#f0e7d1" font-family="system-ui,sans-serif" font-weight="600">
          ${text(24+premiumWidth/2,88,'Premiums')}${text(24+premiumWidth/2,109,`Years 1–${ppt}`,16)}
          ${stage>=2?text(incomeX(.5),44,'Annual income')+text(incomeX(.5),65,`From year ${ppt} end`,16):''}
          ${stage>=3?text(boosterX,10,'70% booster')+text(boosterX,31,`Year ${boosterYear}`,16):''}
          ${stage>=4?text(548,8,'Maturity',17)+text(548,28,`Year ${term}`,16):''}
        </g>
        ${[[24+premiumWidth*.45,184.75],[incomeX(.5),160],[boosterX,100],[570,45]].slice(0,phase+1).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6" fill="#ffe99c" stroke="#dbac3f" stroke-width="2"/>`).join('')}
        <g class="journey-year-ticks" fill="#bed0df" font-family="system-ui,sans-serif" font-size="13">${[0,ppt,...(stage>=2?[boosterYear]:[]),...(stage>=4?[term]:[])].map(year=>`<g data-policy-year="${year}" transform="translate(${yearX(year)} 220)"><path d="M0 0v5" stroke="#7b9cb3"/><text y="23" text-anchor="${year===0?'start':year===term?'end':'middle'}">${year===0?'Year 0':year}</text></g>`).join('')}</g>
        </g>
        ${stage===1?`<g class="journey-ga-focus" transform="translate(${(pptX+594)/2-390} 0)" fill="#ffe4a1" font-family="system-ui,sans-serif" text-anchor="middle"><text x="390" y="42" font-size="17">Guaranteed Additions</text>${gaPercent===null?'':`<text class="journey-ga-percent" x="390" y="94" font-size="30" font-weight="700">${gaPercent}%</text><text x="390" y="119" font-size="15" fill="#d4e0ea">on total Annualized</text><text x="390" y="139" font-size="15" fill="#d4e0ea">Premiums paid so far</text>`}<text class="journey-ga-amount" x="390" y="185" font-size="27" font-weight="700">${money(ga)}</text><text x="390" y="212" font-size="14" fill="#d4e0ea">Total additions · ${ppt} premium years</text></g>`:''}
      </svg>
      <div class="benefit-journey-legend">${labels.slice(0,stage+1).map((label,i)=>`<div class="${i===stage?'is-current':''}"><b>${label}</b><strong>${amounts[i]}</strong></div>`).join('')}</div>
      `;
  };
})();
