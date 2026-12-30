'use strict';
const $=id=>document.getElementById(id);
const icons={
 book:'<path d="M12 5.5C9.2 3.8 5.7 3.8 2 4.8v14c3.7-1 7.2-1 10 .7 2.8-1.7 6.3-1.7 10-.7v-14c-3.7-1-7.2-1-10 .7Zm0 0v14"/>',
 film:'<rect x="2" y="4" width="20" height="16" rx="4"/><path d="M10 8.7v6.6l5.2-3.3Z" fill="currentColor" stroke-linejoin="round"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 compare:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M12 4v16M6 10h2m8 4h2"/>',
 prev:'<path d="m15 5-7 7 7 7"/>',next:'<path d="m9 5 7 7-7 7"/>',
 play:'<path d="M6 4.7v14.6c0 1 .9 1.4 1.8.9l12-7.2q1.5-1 0-2l-12-7.2Q6 3 6 4.7Z" fill="currentColor" stroke="none"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
 expand:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/>',
 close:'<path d="m5 5 14 14M19 5 5 19"/>',
 link:'<path d="m10 14 4-4m-5.5 1-3 3a4.5 4.5 0 0 0 6.4 6.4l3.2-3.2M15.5 13l3-3a4.5 4.5 0 0 0-6.4-6.4L8.9 6.8"/>',
 restart:'<path d="M4 10a8 8 0 1 1 1.5 7M4 4v6h6"/>'
};
const svg=k=>'<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="none">'+icons[k]+'</svg>';
function label(el,icon,txt,only=false){el.innerHTML=svg(icon)+(only?'':txt); el.setAttribute('aria-label',txt);el.title=txt}
document.querySelectorAll('[data-ico]').forEach(el=>el.insertAdjacentHTML('afterbegin',svg(el.dataset.ico)));
let current='',media=[],playing=false,raf=0,runID=0,resume=false,manual=false,wantsPlay=false,visible=false;
const screens=$('screens'),track=$('progress');
const setPressed=(el,on)=>el.setAttribute('aria-pressed',on?'true':'false');
function ratio(v){return v.duration?v.currentTime/v.duration:0}
function total(){return Math.max(...media.map(v=>v.duration||0))}
function position(){return media.length?ratio(media[0]):0}
function numeral(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
function drawTime(p){
 p=Math.min(1,Math.max(0,p||0));
 if(!manual)track.value=Math.round(1000*p);
 track.style.setProperty('--played',100*p+'%');
 const d=total();
 $('time').textContent=examples[current]?.align?Math.round(100*p)+'%':numeral(p*d)+' / '+numeral(d);
 syncInstruction(p);
}
function seek(p){
 for(const v of media)if(Number.isFinite(v.duration))v.currentTime=Math.min(v.duration-.001,Math.max(0,v.duration*p));
 drawTime(p);
}
function adjust(){
 let d=total();if(!d)return;
 for(const v of media)if(v.duration)v.playbackRate=Math.max(.1,+$('speed').value*v.duration/d);
}
function halt(){
 runID++;playing=false;cancelAnimationFrame(raf);
 media.forEach(v=>v.pause());label($('toggle'),'play','Play videos',true)
}
function poll(){
 if(!playing)return;
 let p=position();
 if(p>=.999||media[0].ended){seek(0);start();return}
 for(let i=1;i<media.length;i++){
  const v=media[i];
  if(v.readyState>=2&&!v.seeking&&Math.abs(ratio(v)-p)*total()>.09)v.currentTime=v.duration*p;
  if(v.paused&&!v.ended&&p<.99)v.play().catch(()=>{});
 }
 drawTime(p);raf=requestAnimationFrame(poll);
}
function start(){

 cancelAnimationFrame(raf);let id=++runID;
 if(position()>.997)seek(0);
 adjust();playing=true;label($('toggle'),'pause','Pause videos',true);
 Promise.all(media.map(v=>v.play())).then(()=>{
  if(id!==runID)return;
  if(!playing)return;
  adjust();poll();
 }).catch(e=>{if(id===runID){halt();if(e.name==='NotSupportedError')$('error').textContent='This browser could not decode the video.'}});
}
function playGroup(){wantsPlay=true;start()}
function toggle(){if(playing){wantsPlay=false;halt()}else playGroup()}
$('toggle').onclick=toggle;
$('restart').onclick=()=>{seek(0);playGroup()};
$('speed').onchange=adjust;
track.addEventListener('pointerdown',()=>{manual=true;resume=playing;halt()});
track.addEventListener('input',()=>{seek(+track.value/1000)});
function release(){if(!manual)return;manual=false;seek(+track.value/1000);if(resume)start()}
window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);track.onchange=release;

const assetVersion=id=>id.startsWith('honey')?'?v=curtain':'';
const photo=id=>'assets/'+(/^(gull|rod)-/.test(id)?'fig4/':'posters/')+id+'.jpg'+assetVersion(id);
const movie=id=>'assets/'+(/^(gull|rod)-/.test(id)?'fig4/':'video/')+id+'.mp4'+assetVersion(id);
const groupOf=key=>Object.keys(groups).find(group=>groups[group][1].includes(key));
const categories=$('categories'),thumbs=$('thumbs'),viewer=$('viewer'),clip=$('clip');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const landing='funnel';
let previousGroup, previousFilter, resumeAfterClose=false;
const dataset=$('dataset');
const byDataset=new Map([['All benchmarks',groups.single[1]]]);
for(const key of groups.single[1]){
  const name=examples[key].set;
  if(!byDataset.has(name))byDataset.set(name,[]);
  byDataset.get(name).push(key);
}
for(const [name,keys] of byDataset) dataset.add(new Option(name+' ('+keys.length+')',name));
const shownKeys=group=>group==='single'?byDataset.get(dataset.value):groups[group][1];
dataset.onchange=()=>{
  const keys=shownKeys('single');
  const dest=keys.includes(current)?current:keys[0];
  if(dest===current)renderLibrary(current); else location.hash='video-'+dest;
};


const shortLabels = {single:'Single',multi:'Multi',checks:'Checks',diagnosis:'Diagnostics',failures:'Failures'};
categories.innerHTML=Object.entries(groups).map(([g,[title,keys]])=>
  '<a data-group="'+g+'" href="#video-'+keys[0]+'" aria-label="'+title+'">'+
  '<span>'+title+'</span><span class="compact">'+shortLabels[g]+'</span><small>'+keys.length+'</small></a>').join('');

function selectItem(list,active){
  for(const el of list.children){
    if(el===active)el.setAttribute('aria-current','true');
    else el.removeAttribute('aria-current');
  }
  if(list.scrollWidth>list.clientWidth)list.scrollLeft=active.offsetLeft-(list.clientWidth-active.offsetWidth)/2;
  if(list.scrollHeight>list.clientHeight){
    if(active.offsetTop<list.scrollTop)list.scrollTop=active.offsetTop;
    else if(active.offsetTop+active.offsetHeight>list.scrollTop+list.clientHeight)
      list.scrollTop=active.offsetTop+active.offsetHeight-list.clientHeight;
  }
}

function renderLibrary(key){
  const ex=examples[key], group=groupOf(key);
  if(group!=='single'||!shownKeys(group).includes(key))dataset.selectedIndex=0;
  const keys=shownKeys(group);
  dataset.hidden=group!=='single';
  $('library').dataset.group=group;
  if(previousGroup!==group||previousFilter!==dataset.value){
    selectItem(categories,categories.querySelector('[data-group="'+group+'"]'));
    thumbs.innerHTML=keys.map(k=>'<a data-key="'+k+'" href="#video-'+k+'">'+
      '<img alt="" loading="lazy" src="'+photo(examples[k].source)+'"><span>'+examples[k].name+'</span></a>').join('');
    thumbs.scrollTop=thumbs.scrollLeft=0;
    previousGroup=group;
    previousFilter=dataset.value;
  }
  selectItem(thumbs,thumbs.querySelector('[data-key="'+key+'"]'));
  $('origin').textContent=sourceLabel(key);
  $('caseTitle').textContent=ex.title;
  $('index').textContent=(keys.indexOf(key)+1)+' / '+keys.length;
}
function choose(key){
  if(key===current)return;
  if(!current)wantsPlay=!reduced.matches;
  resumeAfterClose=false;
  if(viewer.open)viewer.close();
  if(inputViewer.open)inputViewer.close();
  manual=false;
  halt();
  for(const v of media){
    v.onerror=v.onloadedmetadata=null;
    v.removeAttribute('src');
    v.load();
  }
  current=key;
  const ex=examples[key];
  renderLibrary(key);
  $('error').textContent='';


  screens.dataset.count=ex.clips.length;
  screens.innerHTML=ex.clips.map(([id,method])=>{
    const ours=method.startsWith(phys)||method.startsWith('Later')||method.startsWith('Final');
    return '<div class="screen"><video muted playsinline preload="metadata" poster="'+photo(id)+
      '" src="'+movie(id)+'" aria-label="'+method+' · '+ex.title+'"></video>'+
      '<span class="tag'+(ours?' ours':'')+'">'+method+'</span>'+
      '<button class="expand" title="Enlarge '+method+'" aria-label="Enlarge '+method+'">'+svg('expand')+'</button></div>';
  }).join('');
  media=[...screens.querySelectorAll('video')];
  for(const [i,v] of media.entries()){
    v.muted=true;
    v.onclick=toggle;
    v.parentElement.querySelector('button').onclick=()=>enlarge(v,ex.clips[i][1]);
    v.onloadedmetadata=()=>{adjust();drawTime(position())};
    v.onerror=()=>{$('error').textContent='Could not load '+ex.clips[i][1]+'.'};
  }
  showInstruction(key);
  requestAnimationFrame(()=>{if(key===current)selectItem(thumbs,thumbs.querySelector('[data-key="'+key+'"]'))});
  drawTime(0);
  updatePlayback();
}

function jump(offset){
  const keys=shownKeys(groupOf(current));
  location.hash='video-'+keys[(keys.indexOf(current)+offset+keys.length)%keys.length];
}
$('prev').onclick=()=>jump(-1);
$('next').onclick=()=>jump(1);
// Each complete WBench sequence starts with 124 frames and adds 119 per turn.
// For excerpts, use only the original turns visible in the clip.
const inputViewer=$('prompt-viewer');
const commands={
  W:'Move forward',S:'Move backward',A:'Move left',D:'Move right',
  'W+down':'Move forward and tilt down','W+up':'Move forward and tilt up',
  fp_to_tp:'Switch to third-person view',tp_to_fp:'Return to first-person view'
};
function sourceLabel(key){
  const d=prompts[key];
  return examples[key].set+(d.id?' · '+(d.turns?'Case ':'')+d.id:'');
}
function sequence(d){
  if(!d.turns)return [];
  const shown=d.excerptTurns?d.turns.filter(t=>d.excerptTurns.includes(t.turn)):d.turns;
  const frames=124+119*(shown.length-1);
  return shown.map((t,i)=>({...t,start:d.starts?d.starts[i]:i?(124+119*(i-1))/frames:0}));
}
const timelines=Object.fromEntries(Object.entries(prompts).map(([k,d])=>[k,sequence(d)]));
function activeTurn(key,p){
  const list=timelines[key];
  for(let i=list.length-1;i>=0;i--)if(p+1e-6>=list[i].start)return list[i];
  return list[0];
}
function instruction(t){
  return commands[t.action]?t.action+' · '+commands[t.action]:t.action;
}
function activeInstruction(key,p){
  const t=activeTurn(key,p);
  return t?'Turn '+t.turn+' · '+instruction(t):'';
}
let lastCue;
function syncInstruction(p){
  const t=activeTurn(current,p);
  if(!t||lastCue===t)return;
  lastCue=t;
  $('cue').textContent='Turn '+t.turn;
  $('instruction-value').textContent=instruction(t);
  for(const b of $('turns').children)setPressed(b,Number(b.dataset.turn)===t.turn);
}
function showInstruction(key){
  const d=prompts[key],list=timelines[key];
  lastCue=null;
  $('instruction').classList.toggle('sequence',!!d.turns);
  $('input-details').querySelector('span').textContent=d.turns?'All turns':d.excerpt?'Full prompt':'Details';
  $('input-details').onclick=()=>openPrompt(key,false);
  $('turns').replaceChildren();
  // Reserve room for the longest command so playback never moves the video grid.
  const longest=list.map(instruction).sort((a,b)=>b.length-a.length)[0];
  $('reserve').textContent=longest||'';
  if(!d.turns){
    $('cue').textContent=d.excerpt?'Prompt excerpt':'Prompt';
    $('instruction-value').textContent=d.excerpt||d.prompt;
    return;
  }
  if(list.length>1)for(const t of list){
    const b=document.createElement('button');
    b.dataset.turn=t.turn;
    b.textContent='Turn '+t.turn;
    b.title=instruction(t);
    b.setAttribute('aria-label',b.textContent+' · '+b.title);
    b.onclick=()=>goToTurn(t);
    $('turns').append(b);
  }
  syncInstruction(0);
}
function goToTurn(t){
  const key=current;
  const ready=()=>{if(current===key){seek(t.start);playGroup()}};
  if(media.every(v=>Number.isFinite(v.duration)))ready();
  else Promise.all(media.map(v=>Number.isFinite(v.duration)?null:new Promise(resolve=>v.addEventListener('loadedmetadata',resolve,{once:true})))).then(ready);
}
function addText(parent,tag,text){
  const el=document.createElement(tag);
  el.textContent=text;
  parent.append(el);
  return el;
}
function openPrompt(key,featured){
  const d=prompts[key],body=$('input-body');
  const video=featured?lead:media[0];
  const active=activeTurn(key,ratio(video));
  const heading=sourceLabel(key)+(d.turns?'':d.input==='i2v'?' · Image to video':' · Text to video');
  $('input-set').textContent=heading;
  $('input-title').textContent=examples[key].title;
  body.replaceChildren();
  if(d.turns){
    addText(body,'h4','Turn instructions');
    if(d.excerptTurns)addText(body,'p','This clip shows '+(d.excerptTurns.length===1?'turn '+d.excerptTurns[0]:'parts of turns '+d.excerptTurns.join(' and '))+'.');
    for(const t of d.turns){
      const cue=timelines[key].find(item=>item.turn===t.turn);
      const row=addText(body,cue?'button':'div','');
      row.className='input-turn';
      addText(row,'b','Turn '+t.turn);
      addText(row,'span',t.prompt?t.action+' · '+t.prompt:instruction(t));
      if(cue){
        if(active===cue)row.setAttribute('aria-current','true');
        row.insertAdjacentHTML('beforeend',svg('play'));
        row.onclick=()=>{
          inputViewer.close();
          if(featured){lead.currentTime=lead.duration*cue.start;heroIntent=true;heroAuto()}
          else goToTurn(cue);
        };
      }
    }
    const scene=addText(body,'details','');
    addText(scene,'summary','Initial scene and viewpoint');
    for(const s of [d.scene,d.subject,d.view])if(s)addText(scene,'p',s);
    if(d.condensed)addText(body,'p','Turn markers are approximate for condensed clips.').className='source-note';
  }else{
    addText(body,'h4','Benchmark prompt');
    addText(body,'p',d.prompt);
    if(d.render){
      const detail=addText(body,'details','');
      addText(detail,'summary','PhysRSI render prompt');
      addText(detail,'p',d.render);
    }
  }
  inputViewer.showModal();
  body.scrollTop=0;
  updatePlayback();
  heroAuto();
}
$('input-close').onclick=()=>inputViewer.close();
inputViewer.onclick=e=>{if(e.target===inputViewer)inputViewer.close()};
inputViewer.onclose=()=>{updatePlayback();heroAuto()};

let expanded;
function enlarge(v,name){
  expanded=v;
  resumeAfterClose=!v.paused;
  if(media.includes(v))halt();
  else v.pause();
  $('clipName').textContent=name;
  const key=media.includes(v)?current:reel[heroIndex];
  const refresh=()=>{ $('clip-turn').textContent=activeInstruction(key,ratio(clip)); };
  clip.ontimeupdate=refresh;
  $('clip-turn').textContent=activeInstruction(key,ratio(v));
  clip.poster=v.poster;
  clip.src=v.src;
  clip.currentTime=v.currentTime;
  clip.playbackRate=media.includes(v)?+$('speed').value:1;
  viewer.showModal();
  if(resumeAfterClose)clip.play().catch(()=>{});
}
$('close').onclick=()=>viewer.close();
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
viewer.onclose=()=>{
  if(Number.isFinite(clip.duration)&&expanded?.src===clip.src){
    if(media.includes(expanded))seek(ratio(clip));
    else expanded.currentTime=clip.currentTime;
  }
  clip.ontimeupdate=null;
  clip.pause();
  clip.removeAttribute('src');
  clip.load();
  expanded=null;
  updatePlayback();
  heroAuto();
};

let copyTimer;
$('copy').onclick=async()=>{
  const link=location.href.split('#')[0]+'#video-'+current;
  try{
    await navigator.clipboard.writeText(link);
    const status=$('copy').querySelector('span');
    clearTimeout(copyTimer);
    status.textContent='Copied';
    copyTimer=setTimeout(()=>status.textContent='Copy link',1700);
  }catch{window.prompt('Copy video link',link)}
};

document.addEventListener('keydown',e=>{
  if(viewer.open||inputViewer.open||e.metaKey||e.altKey||e.ctrlKey||e.target.matches('input,select,button,a'))return;
  if(!visible && !heroVisible)return;
  if(e.code==='Space'){e.preventDefault(); if(visible)toggle();else $('hero-play').click()}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    const delta=e.key==='ArrowLeft'?-1:1;
    if(visible)jump(delta);
    else hero(heroIndex+delta);
  }
});
function updatePlayback(){
  if(wantsPlay && visible && !document.hidden && !viewer.open && !inputViewer.open && !manual){
    if(!playing)start();
  }else if(playing)halt();
}
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting&&entry.intersectionRatio>=.1;
  updatePlayback();
},{threshold:[0,.1]}).observe(screens);
const sections=document.querySelectorAll('.sections a[href^="#"]');
const paperLink=document.querySelector('.arxiv');
const preprint=document.querySelector('meta[name="arxiv-url"]').content.trim();
if(preprint){
  paperLink.href=preprint;
  paperLink.removeAttribute('aria-disabled');
  paperLink.removeAttribute('aria-label');
}
const sectionTargets=Array.from(sections,link=>document.querySelector(link.hash));
let currentSection;
function markCurrentSection(){
  const marker=Math.min(innerHeight*.35,300);
  let active=0;
  for(let i=1;i<sectionTargets.length;i++){
    if(sectionTargets[i].getBoundingClientRect().top<=marker)active=i;
  }
  if(active===currentSection)return;
  currentSection=active;
  sections.forEach((link,i)=>{
    if(i===active)link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll',markCurrentSection,{passive:true});
window.addEventListener('resize',markCurrentSection);
markCurrentSection();
document.addEventListener('visibilitychange',updatePlayback);
function showComparisons(initial=false){
  $('videos').scrollIntoView({block:'start',behavior:initial||reduced.matches?'instant':'smooth'});
}
// A repeated link still needs to scroll if the visitor read back up the page.
$('overview').addEventListener('click',e=>{
  const link=e.target.closest('a');
  if(link && link.hash===location.hash && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey){
    e.preventDefault();
    showComparisons();
  }
});
// Keep previously shared video links pointed at the same gallery slots.
const replacements=new Map([
  ['pool','funnel'], ['slope','magnet'], ['prism','top'], ['hourglass','honey'],
  ['sandcastle','rocket'], ['mirror','induction'], ['hydraulic','shower'], ['hurdles','volcano']
]);
function followHash(initial=false){
  const oldKey=location.hash.slice(7);
  const key=replacements.get(oldKey) ?? oldKey;
  if(key!==oldKey && location.hash.startsWith('#video-'))history.replaceState(null,'','#video-'+key);
  const linked=location.hash.startsWith('#video-')&&Object.hasOwn(examples,key);
  if(!current || linked)choose(linked?key:landing);
  if(linked && (initial || !visible || screens.getBoundingClientRect().top<0 || $('categories').getBoundingClientRect().top<0 || $('videos').getBoundingClientRect().top>100)){
    requestAnimationFrame(()=>showComparisons(initial));
  }
}
window.addEventListener('hashchange',()=>followHash());
followHash(true);
