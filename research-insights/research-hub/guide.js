(()=>{
"use strict";
const {key,mode,depth}=document.currentScript.dataset;
const data={"list": [{"id": "autogui", "s": 0, "group": "Digital World", "section": "digital", "name": "AutoGUI", "a": "CUA · 控件功能标注", "b": "CUA · Function annotation"}, {"id": "uipro", "s": 0, "group": "Digital World", "section": "digital", "name": "UIPro", "a": "CUA · 动作预测", "b": "CUA · Action prediction"}, {"id": "foveaui-v2", "s": 0, "group": "Digital World", "section": "digital", "name": "FoveaUI", "a": "CUA · 按需放大", "b": "CUA · Adaptive zoom"}, {"id": "dr-scaling", "s": 0, "group": "Digital World", "section": "digital", "name": "DR-scaling", "a": "Deep Research · 搜索策略", "b": "Deep Research · Search policies"}, {"id": "warmup-and-merge", "s": 0, "group": "Digital World", "section": "digital", "name": "Warm-up and Merge", "a": "Multimodal Reasoning · 过程监督", "b": "Multimodal Reasoning · Process supervision"}, {"id": "rua", "s": 1, "group": "Physical World", "section": "physical", "name": "Tri-Bézier", "a": "RUA · 机器人轨迹规划", "b": "RUA · Robot trajectory planning"}, {"id": "physrsi", "s": 1, "group": "Physical World", "section": "physical", "name": "PhysRSI", "a": "物理视频生成 · 程序自改进", "b": "Physical video generation · Self-improvement"}, {"id": "code-centric-rsi", "s": 2, "group": "Survey", "section": "survey", "name": "Code-Centric RSI", "a": "递归自改进 · 机制分析", "b": "Recursive self-improvement · Mechanisms"}, {"id": "dual-bench", "s": 3, "group": "Benchmark", "section": "benchmark", "name": "Dual Bench", "a": "智能体与世界模型 · 错误归因", "b": "Agents and world models · Error attribution"}]};
const rows=data.list, root=document.documentElement, params=new URLSearchParams(location.search);
const home=key==='home', pad=home?'':'../'.repeat(Number(depth)||1);
const src='';
const index=rows.findIndex(row=>row.id===key), local=rows[index];
const fromHome=p=>pad+src+(en()?'?lang=en':'')+'#'+p;
function en(){
 if(key==='physrsi')return new URLSearchParams(location.search).get('lang')==='en';
 return root.lang==='en';
}
const t=(a,b)=>en()?b:a;
function href(row,section=''){
 const p=new URLSearchParams('talk=1');

 if(en())p.set('lang','en');else if(row.id==='code-centric-rsi')p.set('lang','zh');
 return pad+row.id+'/index.html?'+p.toString()+section
}
function updateLinks(){
 if(home){
   document.querySelectorAll('a[data-project]:not(.work-link)').forEach(a=>{a.href=href(rows.find(r=>r.id===a.dataset.project),a.hash)});
   return
 }
 document.querySelectorAll('a.talk').forEach(a=>{
    a.hidden=false;
    a.href=fromHome(key);
    for(const span of a.querySelectorAll('span[lang]'))span.textContent=span.lang==='en'?'Project summary':'返回简介';
 });
 if(['uipro','autogui','foveaui-v2'].includes(key)){
   for(const a of document.querySelectorAll('a.other')){
     if(!/\/(uipro|autogui)\//.test(a.href))continue;
     const r=rows[key==='uipro'?0:1];
     a.href=href(r)
   }
 }
}
updateLinks();
const mount=document.createElement('div');
mount.id='talk-guide';
const shell=mount.attachShadow({mode:'open'});
document.body.append(mount);
const symbol=name=>{
 const d={
   grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
   left:'M20 12H4m7-7-7 7 7 7',right:'M4 12h16m-7-7 7 7-7 7',
   notes:'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3',close:'M6 6l12 12M6 18 18 6',
   home:'M3 11l9-8 9 8v10h-6v-7H9v7H3z',up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',
   check:'M4 12l5 5L20 6'
 }[name];
 return '<svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'
};
shell.innerHTML="<style>:host{all:initial;display:block;font:500 15px/1.42 \"DM Sans\",DM,-apple-system,BlinkMacSystemFont,\"PingFang SC\",\"Microsoft YaHei\",sans-serif;--ink:#162440;--accent:#2653c7;color:var(--ink);color-scheme:light}\n*{box-sizing:border-box}\na,button{cursor:pointer;text-decoration:none;color:inherit;background:none;border:0;font:inherit;padding:0;display:flex;align-items:center;gap:9px;transition:color .15s}\na:hover,button:hover{color:var(--accent)}\nsvg{flex:none}\n:focus-visible{outline:2px solid #dd9559;outline-offset:3px}\n.rail{position:fixed;z-index:1100;inset:auto 0 0;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;min-height:52px;background:#112241;color:white;padding:0 max(22px,calc((100% - 1250px)/2)) env(safe-area-inset-bottom,0px);border-top:1px solid #ffffff1a;font-size:14px}\n.rail a,.rail button{min-height:50px;font-weight:560;white-space:nowrap}\n.rail a:hover,.rail button:hover{color:#ffc395}\n.rail .prev{justify-self:start;color:#d3def2}\n.rail .next{justify-self:end;color:#c7d8ff}\n.center{display:flex;align-items:center;gap:22px}\n.center b{width:1px;height:16px;background:#ffffff36}\n.counter{font:500 13px ui-monospace,monospace;color:#b4c7ed;margin-left:6px}\ndialog{border:none;border-radius:17px;box-shadow:0 16px 100px #0b173c3d;width:min(94vw,585px);margin:auto;max-height:min(90dvh,860px);background:#ffffff;color:#162440;padding:0}\ndialog[open]{display:flex;flex-direction:column}\ndialog::backdrop{background:#08163087;backdrop-filter:blur(5px)}\n.head,.foot{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:20px 27px;flex:none}\n.head{border-bottom:1px solid #d7e0ef}.head button{padding:7px}\nh2,h3,p{margin:0}\nh2{font:660 24px/1.3 \"Newsreader\",Georgia,\"PingFang SC\",serif;letter-spacing:-.025em}\n.scroll{overflow:auto;overscroll-behavior:contain;padding:8px 28px 16px}\nh3{font-size:14px;color:#2653c7;font-weight:620;margin:18px 0 4px}\nh3 a{display:inline-flex}\nh3[data-section=physical]{color:#ae421f}\nh3[data-section=survey]{color:#6943ad}\nh3[data-section=benchmark]{color:#006d61}\n.row{display:grid;grid-template-columns:24px 1fr auto 22px;gap:10px;padding:10px 0;font-size:16px;border-bottom:1px solid #dee4ef}\n.row small{font:500 12px ui-monospace,monospace;color:#576987}\n.row strong{font-weight:610}\n.row span{font-size:13px;color:#506282}\n.row[aria-current]{color:var(--accent)}\n.foot{border-top:1px solid #d7e0ef;font-size:14px;color:#334b72;padding-block:15px}\n.prose{font-size:17px;line-height:1.78;padding:10px 0 6px;color:#243653}\n.prose p+p{margin-top:15px}\n@media(max-width:810px){\n .rail{padding-inline:15px;font-size:13px}\n .center{gap:14px}\n .prev-name,.wide{display:none}\n .counter{margin:0}\n}\n@media(max-width:590px){\n .rail{grid-template-columns:auto 1fr auto;gap:13px;min-height:48px}\n .rail a,.rail button{min-height:46px;gap:6px}\n .center{gap:12px;justify-content:center}\n .rail .next span{max-width:29vw;overflow:hidden;text-overflow:ellipsis}\n .counter{font-size:12px}\n .center b{height:12px}\n .row{font-size:15px;grid-template-columns:20px 1fr 18px;padding-block:11px}\n .row span{display:none}\n .scroll{padding-inline:20px}\n .head,.foot{padding:13px 20px}\n .prose{font-size:16px}\n}\n@media print{:host{display:none!important}}\n\n@media(min-width:591px) and (max-height:795px){\n .head{padding:11px 24px}.foot{padding-block:12px}\n .row{padding:7px 0}.row strong{font-size:15.5px}\n h3{margin:11px 0 3px}\n .scroll{padding-block:5px 12px}\n}\n\n.rail .overview-link{color:#c1d6ff;font-weight:640;gap:7px}\n.rail .overview-link:hover{color:white;text-decoration:underline;text-underline-offset:4px}\n@media(max-width:690px){\n .rail .next span{max-width:23vw;overflow:hidden;text-overflow:ellipsis}\n .center{gap:9px}\n}\n@media(max-width:500px){\n .rail{padding-inline:10px;gap:7px;grid-template-columns:1fr auto 1fr}\n .rail .next span{display:none}\n .rail .next,.rail .prev{justify-content:center;min-width:32px}\n .rail .overview-link{gap:5px}\n .center{gap:9px}\n .counter{font-size:11px}\n}\n@media(max-width:365px){\n .center{gap:6px}\n .rail .overview-link svg{display:none}\n .rail .next,.rail .prev{min-width:21px}\n}\n\n.rationale-link{display:flex;align-items:center;gap:10px;font-size:16px;font-weight:650;padding:10px 0;border-bottom:1px solid #d0ddee}\n.rationale-link svg:last-child{margin-left:auto}\n.sources{border-top:1px solid #d0ddee;margin:15px 0 6px;padding-top:14px;color:#506282;font-size:14px}\n.sources a{color:#194da3;margin-top:5px}\n\n      @media(max-width:460px){.row{grid-template-columns:19px 1fr 20px;gap:6px}.row span{display:none}.scroll{padding:6px 18px 14px}.head,.foot{padding:13px 18px}}\n    </style>"+'<div id="tray"></div><dialog id="talk-window" aria-labelledby="topic"></dialog>';
const find=sel=>shell.querySelector(sel);
const box=find('#talk-window'),tray=find('#tray');
const entryLabel=row=>row.name;
const atInsights=()=>{
 if(!home)return false;
 const {top,bottom}=document.getElementById('insights').getBoundingClientRect();
 return top<innerHeight*.32&&bottom>innerHeight*.32
};
const where=()=>{
 if(!home)return index;
 if(scrollY<40)return -1;
 if(document.getElementById('discussion').getBoundingClientRect().top<innerHeight*.56)return rows.length-1;
 const pos=rows.findIndex(r=>r.id===location.hash.slice(1));
 if(pos>=0){
   const rect=document.getElementById(rows[pos].id).getBoundingClientRect();
   if(rect.top>=0&&rect.top<innerHeight*.55)return pos
 }
 return rows.findLastIndex(row=>document.getElementById(row.id).getBoundingClientRect().top<104);
};
function destination(direction){
 if(home) {
   const pos=where();
   if(atInsights()){
    const onPlan=document.getElementById('multistage').getBoundingClientRect().top<innerHeight*.33;
    return onPlan?(direction>0?'#'+rows[0].id:'#insights'):(direction>0?'#multistage':'#top')
   }
   if(pos<0)return direction>0?'#insights':'#top';
   return direction<0?(pos?'#'+rows[pos-1].id:'#insights'):(pos===rows.length-1?'#discussion':'#'+rows[pos+1].id)
 }
 if(direction===-1&&index===0)return fromHome(key);
 if(direction===1&&index===rows.length-1)return fromHome('discussion');
 return href(rows[index+direction])
}
function bar(){
 if(home)return;
 const prev=index?entryLabel(rows[index-1]):t('AutoGUI 简介','AutoGUI summary');
 const next=index===rows.length-1?t('讨论','Discussion'):entryLabel(rows[index+1]);
 const current=String(index+1).padStart(2,'0');
 tray.innerHTML='<div class="rail" role="navigation" aria-label="'+t('演讲导航','Talk navigation')+'">'+
 '<a class="prev" href="'+destination(-1)+'" aria-label="'+t('上一项 ','Previous ')+prev+'" title="'+prev+' · Shift + ←">'+symbol('left')+'<span class="prev-name">'+prev+'</span></a>'+
 '<div class="center"><a class="overview-link" href="'+fromHome('top')+'">'+symbol('home')+'<span>'+t('返回总览','Back to overview')+'</span></a><b></b>'+
 '<button id="menu" aria-haspopup="dialog" title="'+t('项目目录','Project index')+' (G)">'+symbol('grid')+'<span class="wide">'+t('目录','Index')+'</span><span class="counter">'+current+' / 09</span></button></div>'+
 '<a class="next" href="'+destination(1)+'" aria-label="'+t('下一项 ','Next ')+next+'" title="'+next+' · Shift + →"><span>'+next+'</span>'+symbol('right')+'</a></div>';
 find('#menu').onclick=()=>open('index');
}
function open(type){
 const heading=t('项目目录','Project index');
 let text='';
 {
  text+='<a class="rationale-link" href="'+(home?'#insights':fromHome('insights'))+'">'+symbol('notes')+t('研究思路','Research insights')+symbol('right')+'</a>';
  for(let i=0;i<rows.length;i++){
    let row=rows[i];
    if(!i||rows[i-1].group!==row.group){
      text+='<h3 data-section="'+row.section+'"><a href="'+(home?'#'+row.section:fromHome(row.section))+'">'+row.group+(row.s<2?t(' 后训练',''):'')+'</a></h3>'
    }
    text+='<a class="row" href="'+(home?'#'+row.id:href(row))+'" '+(key===row.id?'aria-current="page"':'')+'><small>'+String(i+1).padStart(2,'0')+'</small><strong>'+row.name+'</strong><span>'+t(row.a,row.b)+'</span>'+symbol(row.id===key?'check':'right')+'</a>'
  }
 }
 box.innerHTML='<div class="head"><h2 id="topic">'+heading+'</h2><button aria-label="'+t('关闭','Close')+'">'+symbol('close')+'</button></div><div class="scroll">'+text+'</div>'+
 '<div class="foot"><a href="'+(home?'#top':fromHome('top'))+'">'+symbol('home')+t('返回总览','Back to overview')+'</a></div>';
 find('.head button').onclick=()=>box.close();
 for(const a of box.querySelectorAll('a'))a.onclick=()=>box.close();
 box.dataset.view=type;
 if(!box.open)box.showModal();
 find('.scroll').scrollTop=0;
}
box.addEventListener('click',e=>{if(e.target===box){const r=box.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close()}});
function sync(){updateLinks();bar()}
if(home){
 document.getElementById('directory').onclick=()=>open('index');
}else{
 document.body.insertAdjacentHTML('beforeend','<div aria-hidden="true" style="height:calc(58px + env(safe-area-inset-bottom,0px));pointer-events:none"></div>');
}
sync();
new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['lang']});
window.addEventListener('pageshow',sync);window.addEventListener('talk-language',sync);
window.addEventListener('keydown',e=>{
 if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||e.defaultPrevented||e.isComposing)return;
 const target=e.composedPath()[0];
 if(target.matches?.('input,select,textarea,[contenteditable=true]')||document.querySelector('dialog[open]')||document.fullscreenElement)return;
 const k=e.key.toLowerCase();
 if(k==='g'){
    const wish='index';
    e.preventDefault();e.stopPropagation();
    if(box.open&&box.dataset.view===wish)box.close();else open(wish);
 }
 if(box.open){if(k.startsWith('arrow')||k===' ')e.stopPropagation();return;}
 if((k==='arrowright'||k==='arrowleft')&&(e.shiftKey||home)){
    e.preventDefault();e.stopPropagation();location.assign(destination(k==='arrowright'?1:-1))
 }
},true);
})();