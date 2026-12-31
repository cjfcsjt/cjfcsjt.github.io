(()=>{
const $=id=>document.getElementById(id), lang=$('lang'), root=document.documentElement;
// Retired insight links point to the unified view.
const retired=hash=>/^#(?:insights-(?:flow|shift)|multistage)$/.test(hash);
const entry=new URL(location.href);
if(retired(entry.hash)){
 entry.hash='insights';
 history.replaceState(history.state,'',entry)
}
if(entry.searchParams.has('insight')){
 entry.searchParams.delete('insight');
 if(!entry.hash)entry.hash='insights';
 try{history.replaceState(history.state,'',entry)}catch{}
}
// A direct link can be restored before the overview above it has finished layout.
if(['#insights','#reassessment','#taylor'].includes(entry.hash)){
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
 const currentPart=['taylor','reassessment'].map($).find(el=>{const r=el.getBoundingClientRect();return r.top<innerHeight*.45&&r.bottom>innerHeight*.45});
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
  const slider = plot.querySelector('.gain-slider');
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  const language = () => !slide && document.documentElement.lang === 'en';
  const clamp = n => Math.max(0, Math.min(1, n));
  const smooth = x => x * x * (3 - 2*x);
  const stepDuration = 1950, returnStart = stepDuration*4;
  const gradientStart = returnStart+1800, retestStart = gradientStart+5500, graphStart = retestStart+4000;
  const half = 4550, hold = 1700, finish = graphStart+2*half+hold;
  let elapsed = media.matches ? finish : 0;
  let intent = !media.matches, active = false, lastTime = null, raf = 0, manual = false;

  function traceGraph(t, force = false) {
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
    const n = elapsed / stepDuration;
    const showing = elapsed >= graphStart;
    const scene = showing ? 'compare' : elapsed >= retestStart ? 'retest' : elapsed >= gradientStart ? 'gradient' : elapsed >= returnStart ? 'return' : 'flow';
    if (scene !== panel.dataset.scene) panel.dataset.scene = scene;
    stages.forEach((step, i) => {
      step.toggleAttribute('data-lit',n>=i);
      step.toggleAttribute('data-current',n>=i && n<i+1);
      step.toggleAttribute('data-passed',n>=i+1);
      step.style.setProperty('--advance',smooth(clamp((n-i-.36)/.64)));
    });
    panel.style.setProperty('--trace', 1-smooth(clamp((elapsed-returnStart)/1700)));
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
    if (panel.dataset.best) traceGraph(Number(slider.value)/1000,true);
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
    const picker=panel.querySelector('.method-switch');
    if (picker) {
      const buttons=picker.querySelectorAll('button[data-method]');
      const views=panel.querySelectorAll('[data-training-view]');
      const anchors=['.op-loop','.rounds','.taylor','.op-gain'].map(s=>panel.querySelector(s));
      function chooseMethod(method, fromClick) {
        if (panel.dataset.training===method) return;
        // Keep the current part in view when switching in the middle of a derivation.
        const anchor=fromClick && anchors.find(el=>{
          const r=el.getBoundingClientRect();
          return r.top<innerHeight*.45 && r.bottom>innerHeight*.45;
        });
        const y=anchor && anchor.getBoundingClientRect().top;
        panel.dataset.training=method;
        for (const btn of buttons) btn.setAttribute('aria-pressed',String(btn.dataset.method===method));
        for (const view of views) view.hidden=view.dataset.trainingView!==method;
        if (!fromClick) return;
        const url=new URL(location.href);
        url.searchParams.set('method',method);
        try { history.replaceState(history.state,'',url) } catch {}
        if (anchor) window.scrollBy({top:anchor.getBoundingClientRect().top-y,behavior:'instant'});
        if (!manual && !media.matches && panel.querySelector('.op-loop').getBoundingClientRect().bottom>0) startOver();
      }
      for (const btn of buttons) btn.addEventListener('click',()=>chooseMethod(btn.dataset.method,true));
      chooseMethod(new URL(location.href).searchParams.get('method')==='rl'?'rl':'sft',false);
      picker.hidden=false;
    }
  }
  media.addEventListener('change',()=>{if(media.matches){intent=false;manual=true;elapsed=finish;render();sync();}});
  controls.hidden=false; slider.hidden=false; panel.dataset.ready='';
  localize(); render(); sync();
})();


// Geometric illustration only. Neither vector is estimated from the demonstration batch.
;(() => {
  const view = document.querySelector('.alignment-view');
  if (!view) return;
  const select = q => view.querySelector(q);
  const range = select('#direction-angle');
  const arrow=select('.sample-arrow'), drop=select('.drop'), arc=select('.arc');
  const projection=select('.projection'), tip=select('.projection-tip');
  function draw() {
    const degrees=Number(range.value), angle=degrees*Math.PI/180;
    const cosine=degrees===90 ? 0 : Math.cos(angle);
    const sign=cosine===0 ? 'zero' : cosine>0 ? 'positive' : 'negative';
    const px=186+148*cosine, py=160-148*Math.sin(angle);
    arrow.setAttribute('transform','rotate('+(-degrees)+' 186 160)');
    arc.setAttribute('d','M186 160H234A48 48 0 0 0 '+(186+48*cosine)+' '+(160-48*Math.sin(angle))+'Z');
    drop.setAttribute('d','M'+px+' '+py+'V166');
    projection.setAttribute('d','M186 170H'+px);
    tip.setAttribute('cx',px);
    view.dataset.sign=sign;
    select('.angle-value').textContent=degrees+'°';
    const value=(cosine<0?'−':cosine>0?'+':'')+Math.abs(cosine).toFixed(2);
    select('.dot-value').textContent=value;
    for(const tag of view.querySelectorAll('[data-angle]')) tag.hidden=tag.dataset.angle!==sign;
    const lang=document.documentElement.lang==='en'?'en':'zh-Hans';
    const desc=select('[data-angle="'+sign+'"] [lang="'+lang+'"]').textContent;
    range.setAttribute('aria-valuetext', degrees+'°, '+(lang==='en'?'dot product ':'内积 ')+value+', '+desc);
  }
  range.addEventListener('input',draw);
  range.addEventListener('keydown',e=>{if(/^(Arrow|Home|End|Page)/.test(e.key)) e.stopPropagation()});
  new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  draw();
})();