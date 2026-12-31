(()=>{
const $=id=>document.getElementById(id), lang=$('lang'), root=document.documentElement;
// Retired insight links point to the unified view.
const retired=hash=>/^#(?:insights-(?:flow|shift)|multistage)$/.test(hash);
const entry=new URL(location.href);
if(retired(entry.hash) || entry.hash==='#budget'){
 entry.hash=entry.hash==='#budget'?'reassessment':'insights';
 history.replaceState(history.state,'',entry)
}
if(entry.searchParams.has('insight')){
 entry.searchParams.delete('insight');
 if(!entry.hash)entry.hash='insights';
 try{history.replaceState(history.state,'',entry)}catch{}
}
// Deep links to an example should reveal it, while the talk starts with it folded.
function revealCase(){
 if(location.hash==='#training-references')$('training-references').open=true;
 if(location.hash==='#coefficients')$('coefficients').open=true;
}
revealCase();
window.addEventListener('hashchange',revealCase);
$('coefficients').addEventListener('toggle',event=>{
 const example=event.target;
 if(example.open&&example.getBoundingClientRect().top>innerHeight*.45)
   example.scrollIntoView({block:'start',behavior:'instant'});
});
if(['#insights','#node-workflow','#node-decision','#reassessment','#training-graph','#training-references','#taylor','#coefficients','#budget'].includes(entry.hash)){
 window.addEventListener('pageshow',event=>{
  if(!event.persisted)requestAnimationFrame(()=>{
   if(location.hash===entry.hash)$(entry.hash.slice(1)).scrollIntoView({block:'start',behavior:'instant'})
  })
 },{once:true})
}
const isEN=()=>root.lang==='en', t=(a,b)=>isEN()?b:a;
const locale=()=>{
 lang.setAttribute('aria-label',t('Switch to English','切换至中文'));
 for(const a of document.querySelectorAll('.work-link')){
   a.title=t(a.dataset.cn,a.dataset.en);
   a.setAttribute('aria-description',a.title)
 }
 $('directory').title=t('项目目录','Project index')+' (G)';
};
lang.onclick=()=>{
 const u=new URL(location.href);
 const section=$('insights'), rect=section.getBoundingClientRect();
 const currentPart=['coefficients','node-workflow','training-graph','taylor','reassessment'].map($).find(el=>{const r=el.getBoundingClientRect();return r.top<innerHeight*.45&&r.bottom>innerHeight*.45});
 const keepInsight=(rect.top<innerHeight*.4&&rect.bottom>innerHeight*.4)||
   (location.hash==='#insights'&&rect.top>=0&&rect.top<innerHeight);
 if(isEN()){root.lang='zh-Hans';u.searchParams.delete('lang')}else{root.lang='en';u.searchParams.set('lang','en')}
 history.replaceState(null,'',u);locale();
 if(keepInsight)requestAnimationFrame(()=>(currentPart||section).scrollIntoView({block:'start',behavior:'instant'}))
};
const sections=[...document.querySelectorAll('.chapter')],buttons=[...document.querySelectorAll('.chapters a')];
function highlight(){
 $('back-overview').hidden=scrollY<110;
 const active=sections.findIndex(el=>{
  const rect=el.getBoundingClientRect(),mark=innerHeight*.27;
  return rect.top<=mark&&rect.bottom>mark
 });
 buttons.forEach((el,i)=>{if(i===active)el.setAttribute('aria-current','location');else el.removeAttribute('aria-current')});
}
document.addEventListener('scroll',highlight,{passive:true});
window.addEventListener('resize',highlight);window.addEventListener('pageshow',highlight);highlight();
function oldPage(){
 if(retired(location.hash)){
  history.replaceState(history.state,'','#insights');$('insights').scrollIntoView({block:'start'});return
 }
 const old=location.hash.match(/^#p(\d+)$/i);
 if(!old)return;
 const number=Number(old[1]);
 const p=({14:6,15:7,16:9,17:9,18:10,19:10,20:10,21:10,22:10,23:11,24:11,25:12,26:12,27:10,28:10,29:10,30:10,31:10,32:10})[number]||number;
 const row=document.querySelector('article[data-p="'+p+'"] a');
 if(row){location.replace('#'+row.closest('article').id);return}
 const dest=p===2?'insights':p===8?'physical':p===13?'discussion':'top';
 history.replaceState(null,'','#'+dest);$(dest).scrollIntoView()
}
window.addEventListener('hashchange',oldPage);
locale();oldPage()
})();

// A single timeline for the policy update and the comparison at a fixed starting policy.
;(() => {
  const panel = document.getElementById('rs-improver');
  if (!panel) return;
  const slide = panel.closest('#research-map');
  const host = slide || panel.closest('#insights');
  const controls = host.querySelector('.gain-controls');
  const play = controls.querySelector('.gain-play');
  const restart = controls.querySelector('.gain-restart');
  const stages = Array.from(panel.querySelectorAll('.cycle-stage'));
  const preference = host.querySelector('.pref-picker');
  const choices = preference.querySelectorAll('button[data-pref]');
  const variants = panel.querySelectorAll('[data-policy]');
  // Each variant uses the same task score. The cost plot is schematic.
  for (const choice of choices) {
    choice.addEventListener('click', () => {
      if (choice.getAttribute('aria-pressed') === 'true') return;
      for (const button of choices) button.setAttribute('aria-pressed', String(choice===button));
      for (const text of variants) text.hidden = text.dataset.policy !== choice.dataset.pref;
    });
  }
  preference.hidden = false;
  const plot = panel.querySelector('.obj-plot');
  const feedbackGraph = plot.closest('.feedback-graph');
  const slider = plot.querySelector('.gain-slider');
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const language = () => !slide && document.documentElement.lang === 'en';
  const clamp = n => Math.max(0, Math.min(1, n));
  const smooth = x => x * x * (3 - 2*x);
  // The graph view illustrates a retry before the single parameter update.
  // The standalone slide has its own four-step timeline.
  const stepDuration = 1950, returnStart = stepDuration*(feedbackGraph?2:4);
  const secondPass = returnStart + 1650;
  const creditStart = feedbackGraph ? secondPass + 2*stepDuration + 1250 : 2*stepDuration;
  const gradientStart = feedbackGraph ? creditStart+2*stepDuration : returnStart+1800;
  const retestStart = gradientStart+(feedbackGraph?0:5500), graphStart = retestStart+(feedbackGraph?1500:4000);
  const half = 4550, hold = 1700, finish = feedbackGraph ? graphStart : graphStart+2*half+hold;
  let elapsed = media.matches ? finish : 0;
  let intent = !media.matches, active = false, lastTime = null, raf = 0, manual = false;

  function traceFeedback(t) {
    // Each half of the illustration is a cubic with linear x. These heights
    // follow the actual SVG paths. The drawing has no empirical cutoffs.
    const arc=smooth(2*Math.min(t,1-t));
    const ca=176-146*arc, pr=42+122*arc;
    const region=Math.abs(ca-pr)<8?'tie':ca<pr?'mixed':t<.5?'low':'high';
    const route=region==='tie'?'':region==='mixed'?'update':'next';
    const box=feedbackGraph.closest('.validation');
    slider.value=String(Math.round(t*1000));
    plot.style.setProperty('--position',100*t+'%');
    plot.style.setProperty('--ca',100*ca/210+'%');
    plot.style.setProperty('--pr',100*pr/210+'%');
    feedbackGraph.dataset.regionActive=region;
    box.dataset.explained=route;
    for(const note of feedbackGraph.querySelectorAll('[data-region]'))note.hidden=note.dataset.region!==region;
    for(const button of feedbackGraph.querySelectorAll('[data-band]'))
      button.setAttribute('aria-pressed',String(button.dataset.band===region));
    for(const button of box.querySelectorAll('[data-eval-path]'))
      button.setAttribute('aria-pressed',String(button.dataset.evalPath===route));
    const description=language()?{low:'Mostly failures',mixed:'Mixed outcomes',high:'Mostly correct',tie:'Similar returns'}
      :{low:'几乎全错',mixed:'有成有败',high:'几乎全对',tie:'两条路径收益接近'};
    slider.setAttribute('aria-valuetext',description[region]+(route?' · '+(route==='next'?'Collect first':'Train first'):''));
  }
  function traceGraph(t, force = false) {
    if(feedbackGraph)return traceFeedback(t);
    // The x control points in both SVG cubics are evenly spaced, so t=x/width.
    const y = smooth(t);
    const status = Math.abs(t-.5) < .016 ? 'tie' : t < .5 ? 'pre' : 'post';
    if (panel.dataset.best !== status || force) {
      panel.dataset.best = status;
      const label = panel.querySelector('[data-winner="'+status+'"]');
      const translated = label.querySelector(language() ? '[lang="en"]' : '[lang="zh-Hans"]');
      slider.setAttribute('aria-valuetext', (translated || label).textContent);
    }
    plot.style.setProperty('--position', 100*t+'%');
    plot.style.setProperty('--pre', 100*(34 + 120*y)/186+'%');
    plot.style.setProperty('--post', 100*(82 + 24*y)/186+'%');
    const val = String(Math.round(t*1000));
    if (slider.value !== val) slider.value = val;
  }
  function render() {
    let n = elapsed / stepDuration;
    if(feedbackGraph) {
      if (elapsed>=creditStart) n=2+(elapsed-creditStart)/stepDuration;
      else if (elapsed>=secondPass) n=Math.min(2,(elapsed-secondPass)/stepDuration);
      else n=Math.min(2,n);
    }
    const showing = elapsed >= graphStart;
    const scene = feedbackGraph
      ? (showing ? 'compare' : elapsed>=retestStart ? 'retest' : elapsed>=creditStart ? 'apply'
          : elapsed>=creditStart-1250 ? 'admit' : elapsed>=secondPass ? 'retry'
          : elapsed>=returnStart ? 'return' : 'flow')
      : showing ? 'compare' : elapsed >= retestStart ? 'retest' : elapsed >= gradientStart ? 'gradient' : elapsed >= returnStart ? 'return' : 'flow';
    if (scene !== panel.dataset.scene) panel.dataset.scene = scene;
    const checking=feedbackGraph && (scene==='return'||scene==='admit');
    stages.forEach((step, i) => {
      step.toggleAttribute('data-lit',n>=i && (!checking || i<2));
      step.toggleAttribute('data-current',!checking && n>=i && n<i+1);
      step.toggleAttribute('data-passed',n>=i+1);
      step.style.setProperty('--advance',smooth(clamp((n-i-.36)/.64)));
    });
    panel.style.setProperty('--trace', 1-smooth(clamp((elapsed-returnStart)/1700)));
    // The web chart is driven by checkpoint selection, independently of playback.
    if (feedbackGraph) return;
    if (showing) {
      const d = elapsed-graphStart;
      const t = d < half ? .09+.41*smooth(clamp(d/half)) :
                .5+.41*smooth(clamp((d-half-hold)/half));
      traceGraph(t);
    } else if (panel.dataset.best) {
      delete panel.dataset.best;
      slider.value = '500';
      slider.removeAttribute('aria-valuetext');
    }
  }
  function visible() {
    return active && !document.hidden && (!slide || (slide.classList.contains('active') &&
      !document.getElementById('rationale').hidden && !document.body.classList.contains('grid-open')));
  }
  function tick(now) {
    raf = 0;
    if (!intent || !visible()) return;
    if (lastTime !== null) elapsed = Math.min(finish,elapsed + Math.max(0,now-lastTime));
    lastTime = now;
    render();
    if (elapsed >= finish) {intent=false;sync();return}
    raf = requestAnimationFrame(tick);
  }
  function sync() {
    const run = intent && visible();
    play.toggleAttribute('data-playing',run);
    if (run && !raf) {lastTime = null;raf = requestAnimationFrame(tick)}
    if (!run && raf) {cancelAnimationFrame(raf);raf=0;lastTime=null}
  }
  function startOver() {
    elapsed=0;lastTime=null;intent=true;manual=false;render();sync();
  }
  function showProcess() {
    if(slide || active) return;
    panel.querySelector('.op-loop').scrollIntoView({block:'center',behavior:media.matches?'instant':'smooth'});
    intent=false;
  }
  play.addEventListener('click', () => {
    showProcess();
    if (!intent && elapsed >= finish) return startOver();
    intent=!intent; manual=!intent;
    sync();
  });
  restart.addEventListener('click',()=>{showProcess();startOver()});
  function scrub() {
    const t = Number(slider.value)/1000;
    if(feedbackGraph)return traceFeedback(t);
    intent=false; manual=true; sync();
    // Positions outside the automatic sweep still allow manual comparison.
    const f = clamp(t <= .5 ? (t-.09)/.41 : (t-.50)/.41);
    const inverse = .5-Math.sin(Math.asin(1-2*f)/3);
    elapsed=graphStart+(t>.5 ? half+hold : 0)+half*inverse;
    render(); traceGraph(t);
  }
  slider.addEventListener('input',scrub);
  slider.addEventListener('keydown', e=>{
    if (/^(Arrow|Home|End|Page)/.test(e.key)) e.stopPropagation();
  });
  // Coordinates use the rendered box, including the slide player's CSS scale.
  // Native range input remains available for keyboard and accessibility actions.
  function seekPointer(event) {
    const r = slider.getBoundingClientRect();
    if (r.width<1) return;
    slider.value = String(Math.round(1000*clamp((event.clientX-r.left)/r.width)));
    scrub();
  }
  slider.addEventListener('pointerdown',event=>{
    if(!event.isPrimary || event.button!==0) return;
    event.preventDefault();
    slider.focus({preventScroll:true});
    slider.setPointerCapture(event.pointerId);
    seekPointer(event);
  });
  slider.addEventListener('pointermove',event=>{
    if(slider.hasPointerCapture(event.pointerId)) seekPointer(event);
  });
  slider.addEventListener('pointerup',event=>{
    if(slider.hasPointerCapture(event.pointerId)) {
      seekPointer(event);
      slider.releasePointerCapture(event.pointerId);
    }
  });
  function localize() {
    slider.setAttribute('aria-label',language()?'Solver capability':'Solver 能力');
    if (panel.dataset.best || feedbackGraph) traceGraph(Number(slider.value)/1000,true);
  }
  let started = false;
  const observer = new IntersectionObserver(entries=>{
    const entry=entries[entries.length-1];
    if (!slide && !started && entry.isIntersecting && entry.intersectionRatio >= .2) {
      started=true;
      observer.unobserve(entry.target);
      observer.observe(panel);
    }
    active=entry.isIntersecting && entry.intersectionRatio >= (started ? .02 : .2);
    sync();
  },{threshold:[0,.02,.2]});
  observer.observe(slide ? panel : panel.querySelector(".op-loop"));
  document.addEventListener('visibilitychange',sync);
  if(slide){
    const layout=new MutationObserver(()=>{
      if(!slide.classList.contains('active') && !manual && !media.matches){
        intent=true;elapsed=0;render();
      }
      sync();
    });
    layout.observe(slide,{attributes:true,attributeFilter:['class']});
    layout.observe(document.getElementById('rationale'),{attributes:true,attributeFilter:['hidden']});
    layout.observe(document.body,{attributes:true,attributeFilter:['class']});
  } else {
    new MutationObserver(localize).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    const picker = panel.querySelector('.method-switch');
    if (picker) {
      const bar = panel.querySelector('.gain-heading');
      const columns = panel.querySelector('.method-columns');
      const axes = [
        {key:'turn', param:'turn', view:'turnView',buttons:panel.querySelectorAll('[data-turn]'),views:panel.querySelectorAll('[data-turn-view]')},
        {key:'method',param:'method',view:'trainingView',buttons:panel.querySelectorAll('[data-method]'),views:panel.querySelectorAll('[data-training-view]')}
      ];
      const markers=columns.querySelectorAll('[data-follow],[data-route]');
      const keyOf=el=>el.dataset.route||el.dataset.follow;
      const prompt=document.createElement('div');
      prompt.className='mobile-phase';
      prompt.setAttribute('aria-live','polite');
      let fromWorkflow=false, lastPrompt='';
      function visibleCopy(node) {
        const copy=node.cloneNode(true);
        copy.querySelectorAll('[hidden]').forEach(x=>x.remove());
        return copy;
      }
      function explain(){
        const signature=[pin,fromWorkflow,panel.dataset.turns,panel.dataset.training,language()].join('/');
        if(signature===lastPrompt)return;
        lastPrompt=signature;
        if(!pin){prompt.remove();return}
        prompt.className='mobile-phase';
        if(pin==='update'||pin==='next'){
          const next=pin==='next';
          const row=columns.querySelector(fromWorkflow?'.feedback-branches':'.q-value[data-route="'+pin+'"]');
          prompt.dataset.term=next?'1':'4';
          if(fromWorkflow){
            prompt.classList.add('mirror-equation');
            const eq='.q-value[data-route="'+pin+'"] .op-math,'+(next?'#proposal-eq .op-math':'.formula-line:is([data-follow="3"],[data-follow="4"]) .op-math');
            prompt.replaceChildren(...Array.from(columns.querySelectorAll(eq),visibleCopy));
          }else if(next){
            prompt.classList.add('mirror-plan');
            const gate=visibleCopy(columns.querySelector('.next-branch .route-chain'));
            prompt.replaceChildren(gate,...Array.from(columns.querySelectorAll('.proposal-plan p'),visibleCopy));
          }else{
            prompt.replaceChildren(...stages.slice(2).map(x=>visibleCopy(x.querySelector('.op-annotation'))));
          }
          if(row.nextElementSibling!==prompt)row.after(prompt);
          return;
        }
        const row=columns.querySelector('.formula-line[data-follow="'+pin+'"]');
        prompt.dataset.term=pin;
        const note=stages[Number(pin)-1].querySelector('.op-annotation');
        if(['1','2','3'].includes(pin)){
          // Keep the math typeset beside the active formula on narrow screens.
          const sample=note.querySelector('[data-training-view]:not([hidden]) [data-turn-view]:not([hidden])');
          prompt.replaceChildren(...Array.from(sample.children,visibleCopy));
        }else prompt.textContent=note.innerText;
        if(row.nextElementSibling!==prompt)row.after(prompt);
      }
      new MutationObserver(explain).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
      let pin='', hover='';
      function mark() {
        explain();
        const timed=panel.dataset.scene==='return'?'next':panel.dataset.scene==='admit'?'update':columns.querySelector('[data-current]')?.dataset.step;
        const current=hover||pin||timed||'';
        if (columns.dataset.highlight!==current) columns.dataset.highlight=current;
        columns.dataset.branch=['3','4','update'].includes(current)?'update':current==='next'?'next':'';
        for (const el of markers) el.setAttribute('aria-pressed',String(pin===keyOf(el)));
      }
      new MutationObserver(mark).observe(columns,{subtree:true,attributes:true,attributeFilter:['data-current']});
      new MutationObserver(mark).observe(panel,{attributes:true,attributeFilter:['data-scene']});
      const stageOf=e=>e?.closest?.('[data-route]')||e?.closest?.('[data-step],[data-term]');
      const hoverStep=e=>{
        if(e.pointerType!=='mouse')return;
        const el=stageOf(e.type==='pointerout'?e.relatedTarget:e.target);
        const next=el?.dataset.route||el?.dataset.step||el?.dataset.term||'';
        if(hover!==next){hover=next;mark()}
      };
      columns.addEventListener('pointerover',hoverStep);
      columns.addEventListener('pointerout',hoverStep);
      // Selecting a path in the derivation points to a matching case on the graph.
      const why=panel.querySelector('#taylor');
      const evaluation=panel.querySelector('#reassessment');
      function showHorizon(route){
        if(!why)return;
        why.dataset.explained=route;
        for(const n of why.querySelectorAll('[data-horizon]'))n.hidden=n.dataset.horizon!==route;
        for(const b of why.querySelectorAll('[data-show-path]'))
          b.setAttribute('aria-pressed',String(b.dataset.showPath===route));
        if(feedbackGraph && evaluation.dataset.explained!==route)
          traceFeedback(route==='next' ? .12 : .5);
        const url=new URL(location.href);
        if(route==='next')url.searchParams.set('path','retry');
        else url.searchParams.delete('path');
        if(feedbackGraph?.dataset.regionActive==='high')url.searchParams.set('band','high');
        else url.searchParams.delete('band');
        if(url.href!==location.href)try{history.replaceState(history.state,'',url)}catch{}
      }
      for(const el of markers)el.addEventListener('click',()=>{
        pin=pin===keyOf(el)?'':keyOf(el);
        fromWorkflow=!!el.closest('.op-loop');
        hover='';
        if(pin){
          showHorizon(pin==='next'?'next':'update');
          manual=true;intent=false;
          elapsed=pin==='next'?returnStart:pin==='update'?creditStart-1:
            Number(pin)>=3?creditStart+(Number(pin)-3)*stepDuration:(Number(pin)-1)*stepDuration;
          render();sync();
        }else{
          manual=media.matches;intent=!manual;
          if(manual)elapsed=finish;
          render();sync();
        }
        mark();
      });
      function tracePath(route){
        const head=columns.querySelector('.branch-head[data-route="'+route+'"]');
        if(pin!==route)head.click();
        else showHorizon(route);
      }
      function linkRoute(anchor,route){
        if(!route)return;
        const top=anchor.getBoundingClientRect().top;
        tracePath(route);
        const dy=anchor.getBoundingClientRect().top-top;
        if(Math.abs(dy)>.5)window.scrollBy({top:dy,behavior:'instant'});
      }
      for(const b of panel.querySelectorAll('[data-show-path],[data-eval-path]'))b.addEventListener('click',()=>{
        linkRoute(b,b.dataset.showPath || b.dataset.evalPath);
      });
      if(feedbackGraph){
        for(const b of feedbackGraph.querySelectorAll('[data-band]'))b.addEventListener('click',()=>{
          traceFeedback({low:.12,mixed:.5,high:.88}[b.dataset.band]);
          linkRoute(b,evaluation.dataset.explained);
        });
        const commitCurve=()=>linkRoute(plot,evaluation.dataset.explained);
        slider.addEventListener('change',commitCurve);
        slider.addEventListener('pointerup',commitCurve);
      }
      function unpin(){pin='';hover='';mark()}
      for(const el of [play,restart])el.addEventListener('click',unpin,true);
      columns.addEventListener('keydown',e=>{if(e.key==='Escape' && pin){unpin(); if(!media.matches)startOver()}});
      function choose(axis,requested,write) {
        const {key,param,view,views,buttons}=axis;
        if(key==='method' && requested==='rl')requested='reinforce';
        const value=[...buttons].some(b=>b.dataset[key]===requested)?requested:buttons[0].dataset[key];
        const state=key==='method'?'training':'turns';
        if(panel.dataset[state]===value)return;
        const anchor=write&&['.acquire-rule','.budget-values','.inner-objective','.op-loop','.worked-example','.training-dag','.taylor','.validation'].map(s=>panel.querySelector(s)).find(el=>{
          const r=el.getBoundingClientRect();
          return r.top<bar.getBoundingClientRect().bottom+48 && r.bottom>innerHeight*.33;
        });
        const y=anchor&&anchor.getBoundingClientRect().top;
        panel.dataset[state]=value;
        for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset[key]===value));
        for(const item of views)item.hidden=item.dataset[view]!==value;
        if(!write)return;
        const url=new URL(location.href);
        url.searchParams.set(param,value);
        try{history.replaceState(history.state,'',url)}catch{}
        if(anchor)window.scrollBy({top:anchor.getBoundingClientRect().top-y,behavior:'instant'});
        if(!manual && !media.matches && columns.getBoundingClientRect().bottom>0)startOver();
        mark();
      }
      const params=new URL(location.href).searchParams;
      for(const axis of axes){
        for(const b of axis.buttons)b.addEventListener('click',()=>choose(axis,b.dataset[axis.key],true));
        choose(axis,params.get(axis.param),false);
        axis.buttons[0].closest('.axis').hidden=false;
      }
      if(params.get('pref')==='success')choices[0].click();
      if(['next','retry'].includes(params.get('path'))){
        if(feedbackGraph && params.get('band')==='high')traceFeedback(.88);
        tracePath('next');
      }
      for(const b of choices)b.addEventListener('click',()=>{
        const url=new URL(location.href);
        url.searchParams.set('pref',b.dataset.pref);
        try{history.replaceState(history.state,'',url)}catch{}
      });
      mark();
    }
  }
  media.addEventListener('change',()=>{if(media.matches){intent=false;manual=true;elapsed=finish;render();sync();}});
  controls.hidden=false; slider.hidden=false; panel.dataset.ready='';
  localize(); render(); sync();
})();

// A unit-vector illustration of c <gradient J, g>. It uses no measured training data.
;(() => {
  const view = document.querySelector('.alignment-view');
  if (!view) return;
  const select = q => view.querySelector(q);
  const angle = select('#direction-angle'), weight = select('#token-weight');
  const arrow=select('.sample-arrow'), drop=select('.drop'), arc=select('.arc');
  const projection=select('.projection'), tip=select('.projection-tip');
  const signed = x => (x>0?'+':x<0?'−':'')+Math.abs(x).toFixed(2);
  function draw() {
    const degrees=Number(angle.value), radians=degrees*Math.PI/180, c=Number(weight.value);
    const cosine=degrees===90?0:Math.cos(radians), projectionValue=c*cosine;
    const sign=projectionValue===0?'zero':projectionValue>0?'positive':'negative';
    const px=186+148*cosine,py=160-148*Math.sin(radians);
    arrow.setAttribute('transform','rotate('+(-degrees)+' 186 160)');
    arc.setAttribute('d','M186 160H234A48 48 0 0 0 '+(186+48*cosine)+' '+(160-48*Math.sin(radians))+'Z');
    drop.setAttribute('d','M'+px+' '+py+'V160');
    const cx=186+148*projectionValue;
    projection.setAttribute('d','M186 177H'+cx);
    tip.setAttribute('cx',cx);
    view.dataset.sign=sign;
    select('.angle-value').textContent=degrees+'°';
    select('.weight-value').textContent=signed(c);
    select('.dot-value').textContent=projectionValue!==0&&Math.abs(projectionValue)<.005
      ?(projectionValue>0?'+':'−')+Math.abs(projectionValue).toFixed(4):signed(projectionValue);
    for (const tag of view.querySelectorAll('[data-angle]')) tag.hidden=tag.dataset.angle!==sign;
    const en=document.documentElement.lang==='en';
    angle.setAttribute('aria-valuetext',degrees+'°');
    weight.setAttribute('aria-valuetext',(en?'Weight ':'权重 ')+signed(c));
  }
  for (const slider of [weight,angle]){
    slider.addEventListener('input',draw);
    slider.addEventListener('keydown',e=>{if(/^(Arrow|Home|End|Page)/.test(e.key))e.stopPropagation()});
  }
  new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  draw();
})();

// The diagram is a worked graph, independent of the method used in the equation explorer.
;(() => {
  const graph = document.getElementById('training-graph');
  if (!graph) return;
  const all = selector => graph.querySelectorAll(selector);
  const defaults = {model:'ab',data:'a',feedback:'b'};
  const sources = {...defaults};
  const params = new URL(location.href).searchParams;
  const valid = item => ['a','b','ab'].includes(item);
  for(const lane of Object.keys(sources)){
    const requested = params.get('dag-'+lane);
    if (valid(requested)) sources[lane] = requested;
  }
  const flows=Array.from(all('[data-dag-flow]'));
  let flow=flows.find(b=>b.dataset.dagFlow===params.get('dag-flow'))?.dataset.dagFlow||'sft';
  function render(node,write=true){
    for(const b of flows)b.setAttribute('aria-pressed',String(b.dataset.dagFlow===flow));
    for(const copy of all('[data-c-view]'))copy.hidden=copy.dataset.cView!==flow;
    for(const name of all('.dag-c-name')){
      name.textContent=flow.toUpperCase();
      name.classList.toggle('dag-c-long',flow==='reinforce');
    }
    for(const button of all('[data-dag-node]'))
      button.setAttribute('aria-pressed',String(button.dataset.dagNode===node));
    for(const panel of all('[data-dag-focus]'))
      panel.hidden = panel.dataset.dagFocus!==node;
    for(const edge of all('[data-dag-edge]')){
      const [lane,source]=edge.dataset.dagEdge.split('-');
      edge.toggleAttribute('hidden',!sources[lane].includes(source));
    }
    for(const button of all('[data-dag-source]')){
      const [lane,source]=button.dataset.dagSource.split('-');
      button.setAttribute('aria-pressed',String(sources[lane]===source));
    }
    for(const copy of all('[data-dag-copy]')){
      const [lane,source]=copy.dataset.dagCopy.split('-');
      copy.hidden = sources[lane]!==source;
    }
    if(!write)return;
    const link=new URL(location.href);
    for (const [key,value] of Object.entries({...sources,node})){
      if(value===(defaults[key]||'c'))link.searchParams.delete('dag-'+key);
      else link.searchParams.set('dag-'+key,value);
    }
    if(flow==='sft')link.searchParams.delete('dag-flow');
    else link.searchParams.set('dag-flow',flow);
    link.hash='training-graph';
    try{history.replaceState(history.state,'',link)}catch{}
  }
  for(const button of all('[data-dag-node]'))
    button.addEventListener('click',()=>render(button.dataset.dagNode));
  for(const button of all('[data-dag-source]')){
    button.addEventListener('click',()=>{
      const [lane,source]=button.dataset.dagSource.split('-');
      sources[lane]=source;
      render('c');
    });
  }
  for(const b of flows)b.addEventListener('click',()=>{flow=b.dataset.dagFlow;render('c')});
  graph.querySelector('.dag-reset').addEventListener('click',()=>{
    flow='sft'; Object.assign(sources,defaults);
    render('c');
  });
  const node=params.get('dag-node');
  render(['a','b'].includes(node)?node:'c',false);
})();


// Matched, illustrative alternatives. A node costs one unit. Both continuations use GRPO.
;(()=>{
 const plan=document.getElementById('node-decision');
 if(!plan)return;
 const initial=new URL(location.href).searchParams;
 const cases=[
   {base:40,sft:[44,47],grpo:[41,43]},
   {base:60,sft:[63,64],grpo:[62,67]}
 ];
 const demo=plan.querySelector('.nd-demo');
 const entry=plan.querySelector('.nd-inside');
 const set=(k,n)=>plan.querySelector('[data-estimate="'+k+'"]').textContent=n;
 let state=initial.get('signal')==='rare'?0:1;
 let budget=initial.get('horizon')==='1'?0:1;
 let best='grpo';
 function draw(write){
   for(const [axis,v] of [['state',state],['budget',budget]]){
     for(const b of plan.querySelectorAll('[data-plan-'+axis+']'))
       b.setAttribute('aria-pressed',String(Number(b.getAttribute('data-plan-'+axis))===v));
   }
   demo.dataset.length=String(budget+1);
   const scores=cases[state];
   best=scores.grpo[budget]>scores.sft[budget]?'grpo':'sft';
   plan.querySelectorAll('[data-nd-state]').forEach(p=>p.hidden=Number(p.dataset.ndState)!==state);
   plan.querySelectorAll('[data-nd-reason]').forEach(p=>p.hidden=p.dataset.ndReason!==String(state)+budget);
   set('base',scores.base);
   for(const k of ['sft','grpo']){
     set(k+'-1',scores[k][0]);set(k+'-2',scores[k][1]);
     set(k+'-gain','+'+(scores[k][budget]-scores.base));
     plan.querySelector('.nd-'+k).classList.toggle('is-best',k===best);
   }
   set('choice',best.toUpperCase());
   if(write){
     const url=new URL(location.href);
     if(state===0)url.searchParams.set('signal','rare');else url.searchParams.delete('signal');
     if(budget===0)url.searchParams.set('horizon','1');else url.searchParams.delete('horizon');
     url.hash='insights';
     try{history.replaceState(history.state,'',url)}catch{}
   }
 }
 plan.querySelectorAll('[data-plan-state]').forEach(b=>b.addEventListener('click',()=>{state=Number(b.dataset.planState);draw(true)}));
 plan.querySelectorAll('[data-plan-budget]').forEach(b=>b.addEventListener('click',()=>{budget=Number(b.dataset.planBudget);draw(true)}));
 draw(false);
 const openStage=(key,target)=>{
   const selector=target==='node-workflow'?'[data-method="'+key+'"]':'[data-dag-flow="'+key+'"]';
   const button=document.querySelector(selector);
   if(!button)return;
   button.click();
   const u=new URL(location.href);u.hash=target;
   try{history.replaceState(history.state,'',u)}catch{}
   document.getElementById(target).scrollIntoView({block:'start',behavior:'instant'});
 };
 const clickTo=(a,action)=>a.addEventListener('click',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
   e.preventDefault();action();
 });
 clickTo(entry,()=>openStage(best,'node-workflow'));
 for(const a of document.querySelectorAll('#node-workflow a[href="#training-graph"]'))
  clickTo(a,()=>openStage(document.querySelector('[data-method][aria-pressed="true"]').dataset.method,'training-graph'));
 clickTo(document.querySelector('.dag-open-node'),()=>openStage(document.querySelector('[data-dag-flow][aria-pressed="true"]').dataset.dagFlow,'node-workflow'));
})();
