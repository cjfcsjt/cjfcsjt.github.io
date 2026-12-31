'use strict';
const {config, papers, satellites} = window.HUB_DATA;
const $ = id => document.getElementById(id);
const root = document.documentElement;
const params = new URLSearchParams(location.search);
let zh = params.get('lang') === 'zh';
let stage = 'all';
let world = 'all';
const t = (en, cn) => zh ? cn : en;
const open = new Set();
const stages = [
  ['proposal', '§3', 'Proposal', '提案', 'Which parts of the Solver and the Improver can change?', '求解器和改进者的哪些部分可以修改？'],
  ['attribution', '§4', 'Attribution', '归因', 'Which changes account for a gain or a regression?', '哪些修改促成了性能提升或导致了退步？'],
  ['internalization', '§5', 'Internalization', '内化', 'How does experience become a method the next round can reuse?', '怎样将经验转化为下一轮能复用的方法？'],
  ['constellation', '§6', 'Candidate Evaluation', '候选方案评估', 'How can we test a revised Solver or Improver in each environment?', '如何在不同环境中检验修改后的求解器或改进者？']
];
const filters = [
  ['all','All papers','全部文献'], ...stages.slice(0,3).map(([id,n,en,cn])=>[id,n+' '+en,n+' '+cn]),
  ['eval_protocols','§7 Evaluation of RSI','§7 RSI 评估'], ['surveys','Related surveys','相关综述']
];
const overviewRoutes = {proposal:'proposal',attribution:'attribution',internalization:'internalization',evaluation:'eval_protocols'};
const worlds = [['all','All domains','全部领域'],['Digital','Digital world','数字世界'],['Physical','Physical world','物理世界']];
let timer;
function notify(message) {
  $('toast').textContent = message;
  clearTimeout(timer);
  timer = setTimeout(()=>$('toast').textContent='', 2300);
}
function element(tag, text, cls) {
  const node = document.createElement(tag);
  if(text != null) node.textContent = text;
  if(cls) node.className = cls;
  return node;
}
function link(text, url) {
  const a = element('a',text);
  a.href=url;
  if (/^https:/.test(url)) { a.target='_blank'; a.rel='noopener'; }
  return a;
}
function byline() {
  $('authors').replaceChildren(...config.authors.map(a=>{
    const author=element('span',a.name);
    author.append(element('sup',a.affils));
    return author;
  }));
  const abbrs=['PolyU','HKUST','NUS','Ohio State','Zhejiang University','Tsinghua University','SJTU','SUSTech'];
  $('affiliations').replaceChildren(...config.affiliations.map((a,i)=>{
    const name=element('abbr',zh?a.zh:abbrs[i]||a.en);
    name.title=a.en;
    const affil=element('span');
    affil.append(element('sup',a.id),name);
    return affil;
  }));
}
function tabs(id, items, value, onSelect) {
  const parent=$(id);
  parent.replaceChildren(...items.map(([key,en,cn])=>{
    const btn=element('button',t(en,cn));
    btn.type='button';
    btn.setAttribute('aria-pressed',key===value);
    btn.onclick=()=>{
      parent.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===btn));
      onSelect(key);
    };
    return btn;
  }));
}
function renderStages() {
  // The loop runs in execution order. The literature tabs keep the paper's section order.
  const executionOrder = ['proposal', 'constellation', 'attribution', 'internalization'];
  const links = executionOrder.map(key => stages.find(([id]) => id === key));
  $('stageLinks').replaceChildren(...links.map(([id,n,en,cn,q,qcn])=>{
    const row=link('', '#'+id);
    row.className='stage';
    row.append(element('span',n),element('b',t(en,cn)),element('p',t(q,qcn)));
    return row;
  }));
}
function renderDomains() {
  const cards=satellites.filter(s=>world==='all'||s.world===world).map(s=>{
    const card=element('article',null,'domain');
    const image=element('img');
    image.src='thumbs/'+s.thumb;
    image.loading='lazy';
    image.alt='';
    const title=t(s.title_en,s.title_zh);
    const site=link('',domainUrl(s));
    site.setAttribute('aria-label',title);
    site.append(image);
    const label=element('p',s.sec+'  ·  '+(s.world==='Digital'?t('Digital','数字世界'):t('Physical','物理世界')));
    const h3=element('h3');
    h3.append(link(title,domainUrl(s)));
    card.append(site,label,h3);
    return card;
  });
  $('satGrid').replaceChildren(...cards);
}
const ordered=papers.slice().sort((a,b)=>b.date.localeCompare(a.date));
function filtered() {
  const words=$('search').value.toLowerCase().trim().split(/\s+/);
  return ordered.filter(p=>{
    if(stage!=='all'&&p.stage!==stage) return false;
    const text=[p.title,p.short_name,p.authors,p.summary,p.subtopic,p.loop_depth,p.date,p.arxiv_id].join(' ').toLowerCase();
    return words.every(w=>text.includes(w));
  });
}
function renderPapers() {
  const items=filtered();
  $('count').textContent=t(items.length+(items.length===1?' paper':' papers'),items.length+' 篇');
  $('bibExport').disabled=$('texExport').disabled=!items.length;
  if(!items.length) {
    $('mechList').replaceChildren(element('p',t('No matching papers. Try another keyword or section.','未找到匹配的文献，请更换关键词或章节。'),'empty'));
    return;
  }
  $('mechList').replaceChildren(...items.map(p=>{
    const entry=element('article',null,'entry');
    const details=element('details',null,'paper');
    details.open=open.has(p.id);
    details.ontoggle=()=>{if(details.isConnected) details.open?open.add(p.id):open.delete(p.id)};
    const summary=element('summary');
    summary.append(element('b',p.short_name),element('small',[p.date,p.subtopic,p.loop_depth].join('  ·  ')),element('span',p.title));
    const body=element('div',null,'details');
    body.append(element('p',p.authors+(p.arxiv_id?'  ·  arXiv '+p.arxiv_id:'')),element('p',p.summary));
    if(p.reality_check && p.reality_note) body.append(element('p',p.reality_note));
    const copy=element('button',t('Copy BibTeX','复制 BibTeX'));
    copy.onclick=()=>copyText(p.bibtex,'BibTeX');
    body.append(copy);
    details.append(summary,body);
    const paper=link(t('Paper ↗','论文 ↗'),p.paper_url);
    paper.setAttribute('aria-label',p.short_name+' · '+t('Paper','论文'));
    entry.append(details,paper);
    return entry;
  }));
}
function renderFilters() {
  tabs('stageTabs',filters,stage,key=>{stage=key;renderPapers()});
  tabs('worldTabs',worlds,world,key=>{world=key;renderDomains()});
}
function navigate() {
  const id=location.hash.slice(1);
  let dest=id;
  if (id === 'reuse') {
    document.querySelector('#loop-beats button:last-child').click();
    $('stages').scrollIntoView();
    $('pause-duration').focus({preventScroll:true});
    return;
  }
  if (id === 'replay') {
    // Start from the working version. The reader can revert only the check.
    document.querySelector('#loop-beats button:nth-child(3)').click();
    const revised = document.querySelector('#replay button:last-child');
    revised.click();
    $('stages').scrollIntoView();
    revised.focus({preventScroll:true});
    return;
  }
  if(Object.hasOwn(overviewRoutes,id)) {
    stage=overviewRoutes[id];
    $('search').value='';
    renderFilters();
    renderPapers();
    dest='mechanisms';
  } else if(id==='mechanisms') {
    stage='all';
    $('search').value='';
    renderFilters();
    renderPapers();
  } else if(id==='constellation') {
    world='all';
    renderFilters();
    renderDomains();
  }
  const section=$(dest);
  if(section) section.scrollIntoView();
}
function display() {
  root.lang=zh?'zh':'en';
  document.title=zh?'以代码为中心的递归自我改进 · 数字与物理世界中的机制、应用与评估':config.survey_title;
  $('title').innerHTML=zh?'<span>以代码为中心的</span>递归自我改进':'<span>Code-Centric</span> Recursive Self-Improvement';
  document.querySelectorAll('[data-zh]').forEach(n=>{
    if(!n.dataset.en) n.dataset.en=n.textContent;
    n.textContent=t(n.dataset.en,n.dataset.zh);
  });
  $('teaser').alt=t('The Solver and Improver co-evolve through code and feedback from digital and physical tasks.', '求解器与改进者借助代码和数字、物理环境中的任务反馈共同演化。');
  $('langBtn').textContent=t('中文','EN');
  $('langBtn').lang=t('zh','en');
  $('search').placeholder=t('Search titles, authors, and methods','搜索论文标题、作者或方法');
  $('search').setAttribute('aria-label',$('search').placeholder);
  $('themeBtn').setAttribute('aria-label',t('Dark mode','深色模式'));
  $('worldTabs').setAttribute('aria-label',t('Domains','应用领域'));
  $('stageTabs').setAttribute('aria-label',t('Filter papers','按章节筛选文献'));
  byline();
  renderStages();
  renderDomains();
  renderFilters();
  renderPapers();
}
function theme(dark) {
  root.dataset.theme=dark?'dark':'light';
  $('themeBtn').setAttribute('aria-pressed',dark);
}
function citation() {
  return ['@misc{code_centric_rsi_2026,','  title = {'+config.survey_title+'},',
    '  author = {'+config.authors.map(a=>a.name).join(' and ')+'},',
    '  year = {2026},','  url = {https://cjfcsjt.github.io/Awesome-Code-Centric-RSI/}','}'].join('\n');
}
function showCitation(text,format) {
  $('citeTitle').textContent=format;
  $('citeText').textContent=text;
  $('copyBtn').textContent=t('Copy','复制');
  if(!$('citation').open) $('citation').showModal();
}
async function copyText(text,format) {
  try {
    await navigator.clipboard.writeText(text);
    if($('citation').open) $('copyBtn').textContent=t('Copied','已复制');
    else notify(t('Copied ','已复制 ')+format);
  } catch {
    showCitation(text,format);
    const range=document.createRange();
    range.selectNodeContents($('citeText'));
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    $('copyBtn').textContent=t('Press Ctrl/Cmd + C','请按 Ctrl/Cmd + C');
  }
}
function latexTable() {
  const esc=s=>s.replace(/[&%#_{}$]/g,'\\$&');
  const rows=filtered().map(p=>esc(p.short_name)+'~\\citep{'+p.id+'} & '+esc(p.subtopic)+' & '+esc(p.loop_depth)+' \\\\');
  return ['\\begin{tabular}{lll}','\\toprule','Work & Mechanism & Depth \\\\','\\midrule',...rows,'\\bottomrule','\\end{tabular}'].join('\n');
}
$('langBtn').onclick=()=>{
  zh=!zh;
  const url=new URL(location.href);
  if(zh) url.searchParams.set('lang','zh');
  else url.searchParams.delete('lang');
  try { history.replaceState(null,'',url) } catch {}
  display();
};
$('themeBtn').onclick=()=>{
  theme(root.dataset.theme!=='dark');
  try{localStorage.setItem('rsi_theme',root.dataset.theme)}catch{}
};
$('search').oninput=renderPapers;
$('citeBtn').onclick=()=>showCitation(citation(),'BibTeX');
$('copyBtn').onclick=()=>copyText($('citeText').textContent,$('citeTitle').textContent);
$('closeBtn').onclick=()=>$('citation').close();
$('bibExport').onclick=()=>copyText(filtered().map(p=>p.bibtex).join('\n\n'),'BibTeX');
$('texExport').onclick=()=>copyText(latexTable(),'LaTeX');
let saved;
try{saved=localStorage.getItem('rsi_theme')}catch{}
theme((params.get('theme')||saved)==='dark');
display();
addEventListener('hashchange',navigate);
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(a&&a.hash===location.hash) {e.preventDefault();navigate()}
});
if(location.hash) requestAnimationFrame(navigate);
const links=[...document.querySelectorAll('nav a')];
function current() {
  const active=links.filter(a=>$(a.hash.slice(1)).getBoundingClientRect().top<innerHeight*.29).pop();
  links.forEach(a=>a===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
}
addEventListener('scroll',current,{passive:true});
current();
