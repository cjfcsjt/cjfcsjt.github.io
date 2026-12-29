const reel=['gull','leap','top','funnel','savanna','magnet','storm','splash','beach'];
const lead=$('leader');
let heroIndex=0, heroIntent=!reduced.matches, heroVisible=false;
function heroAuto(){
  if(!heroIntent||!heroVisible||viewer.open||inputViewer.open||document.hidden)lead.pause();
  else lead.play().catch(()=>{if(lead.paused)label($('hero-play'),'play','Play video',true)});
}
lead.onplay=()=>label($('hero-play'),'pause','Pause video',true);
lead.onpause=()=>label($('hero-play'),'play','Play video',true);
$('dots').innerHTML=reel.map((key,i)=>'<button aria-label="'+examples[key].title+'" data-pos="'+i+'"></button>').join('');
const step=n=>(n+reel.length)%reel.length;
function hero(n){
  heroIndex=step(n);
  const k=reel[heroIndex],c=examples[k];
  lead.pause();
  lead.muted=true;
  lead.setAttribute('aria-label',c.title);
  lead.poster=photo(c.source);
  lead.src=movie(c.source);
  $('hero-input').textContent=prompts[k].turns?'All turns':'Prompt';
  $('hero-input').onclick=()=>openPrompt(k,true);
  function refreshLabel(){
    const t=activeTurn(k,ratio(lead));
    const next=t?'Turn '+t.turn+'  ·  '+(commands[t.action]||t.action):c.set+'  ·  Single-turn';
    if($('feature-type').textContent!==next)$('feature-type').textContent=next;
  }
  lead.ontimeupdate=refreshLabel;
  refreshLabel();
  $('feature-title').textContent=c.title;
  label($('showcase'),'compare','Compare methods');
  for(const dx of [1,-1]){
    const b=document.querySelector(dx===1?'.next':'.previous');
    const other=examples[reel[step(heroIndex+dx)]];
    b.querySelector('img').src=photo(other.source);
    b.setAttribute('aria-label','Show '+other.title);
    b.onclick=()=>hero(heroIndex+dx);
  }
  [...$('dots').children].forEach((b,i)=>{setPressed(b,i===heroIndex); b.onclick=()=>hero(i)});
  heroAuto();
}
$('hero-play').onclick=()=>{heroIntent=lead.paused; heroAuto()};
lead.onclick=$('hero-play').onclick;
$('hero-big').onclick=()=>enlarge(lead,examples[reel[heroIndex]].title);
$('showcase').onclick=()=>{
  const key=reel[heroIndex];
  if(location.hash==='#video-'+key)showComparisons();
  else location.hash='video-'+key;
};
let finger;
$('theater').addEventListener('touchstart',e=>{finger=e.touches[0].clientX},{passive:true});
$('theater').addEventListener('touchend',e=>{
  let dx=e.changedTouches[0].clientX-finger;
  if(Math.abs(dx)>55)hero(heroIndex-Math.sign(dx));
},{passive:true});
new IntersectionObserver(([entry])=>{
  heroVisible=entry.isIntersecting && entry.intersectionRatio>=.16;
  heroAuto();
},{threshold:[0,.16]}).observe(lead);
document.addEventListener('visibilitychange',heroAuto);
hero(0);
