(()=>{
const root=document.getElementById('ted-notes'),p=root.querySelector('.td'),repo='https://github.com/Ted0924/tech-blog';
const paths={
home:'M3 10 12 3l9 7v10H3z M9 20v-7h6v7',
book:'M12 6c-3-3-7-3-10-2v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2v15',
mark:'M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4z',
bot:'M5 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2 M12 7V3H9 M8 13v2m8-2v2M1 12v3m22-3v3',
graph:'M9 2h6v5H9zM2 16h6v5H2zM16 16h6v5h-6zM12 7v5M5 16v-4h14v4',
tool:'M13 6l5 5M5 20l-1-1a2 2 0 0 1 0-3l7-7a6 6 0 0 1 8-7l-4 4 3 3 4-4a6 6 0 0 1-7 8l-7 7a2 2 0 0 1-3 0z',
layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
test:'M4 20V5m0 15h17M8 15l4-5 3 3 6-8',
code:'M7 6l-5 6 5 6M17 6l5 6-5 6M14 3l-4 18',
cache:'M4 6c0-5 16-5 16 0S4 11 4 6v12c0 5 16 5 16 0V6M4 12c0 5 16 5 16 0',
bug:'M5 10a7 7 0 0 1 14 0v4a7 7 0 1 1-14 0zM5 10h14M12 10v11M7 5 4 2m13 3 3-3M2 8l3 3M22 8l-3 3M2 15h3m14 0h3M3 21l4-3m10 0 4 3',
back:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',down:'M5 9l7 7 7-7',arrow:'M4 12h16m-6-6 6 6-6 6',external:'M6 18 18 6M7 6h11v11',
sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1 1m14 14 1 1M4 20l1-1M19 5l1-1',moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11z',
menu:'M3 6h18M3 12h18M3 18h18',find:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
git:'M9 22v-3a3 3 0 0 1 1-2c-5-.5-7-2.4-7-6.6A5 5 0 0 1 4.5 7c-.2-1-.4-2.4.3-4 2 0 3.3.8 4.1 1.4 2-.6 4.2-.6 6.2 0C16 3.8 17.4 3 19.2 3c.7 1.6.5 3 .3 4a5 5 0 0 1 1.5 3.4c0 4.2-2 6.1-7 6.6a3 3 0 0 1 1 2v3M9 20c-5 1-5-3-7-3'
};
const ic=k=>'<svg class="sym" aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>';
const logo='<svg viewBox="0 0 34 36" aria-hidden="true"><path fill="var(--hue)" d="M2 7 17 0l15 7-15 8zM2 12l12 6v17L2 28zm18 6 12-6v16l-12 7z"/><path d="M8 8l9-4 9 4-9 4z" fill="var(--paper2)"/></svg>';
function btn(icon,attr,name){return '<button type="button" class="ico" '+attr+' aria-label="'+name+'" title="'+name+'">'+ic(icon)+'</button>'}

 p.innerHTML='<button class="backdrop" data-menu aria-label="收起导航"></button><aside class="left"><button class="logo" data-cat="home">'+logo+'Ted’s Notes</button><nav class="links" aria-label="博客分类"></nav><div style="flex:1"></div><a class="who" target="_blank" rel="noopener" href="https://github.com/Ted0924"><div class="avatar">T</div><span>Ted0924<small>GitHub 主页</small></span>'+ic('external')+'</a></aside><main class="work"><header class="bar"><button class="ico mobile" data-menu aria-label="展开导航">'+ic('menu')+'</button><div class="crumb"></div><label class="find">'+ic('find')+'<input type="search" placeholder="搜索问题" aria-label="搜索问题"><span class="key">/</span></label><span class="split"></span><button class="ico theme" data-theme aria-label="切换主题"></button><a class="ico githubhead" target="_blank" rel="noopener" href="'+repo+'" aria-label="GitHub 仓库">'+ic('git')+'</a></header><div class="canvas" aria-live="polite"></div></main>';
const src=root.querySelector('#library').content;
const chapters=[...src.querySelectorAll('section[data-topic]')].map(n=>n.dataset.topic);
const items=[...src.querySelectorAll('article')].map((el,i)=>({title:el.dataset.q,content:el.innerHTML,body:el.textContent,c:Math.floor(i/10)}));
const deep=[...root.querySelector('#ted-main-source').content.querySelectorAll('section[data-title]')];
items.push({title:'两个 Worker 都显示 completed，为什么一个失败了？',content:deep[0].innerHTML,c:17},{title:deep[11].dataset.title,content:deep[11].innerHTML,c:17});
for(let j=1;j<=10;j++){items[169+j].content=deep[j].innerHTML;items[169+j].body=deep[j].textContent;}
const groups=[['AI 与大模型',[0,1,2,3,4,5]],['工程与实践',[6,7,8,9]]];
chapters[8]='角色分工与协作';chapters[16]='代码实现与故障定位';
const topics=[['bot','Agent 架构',[0,3]],['layers','模型与提示词',[1,2]],['graph','多智能体协作',[8,9]],['tool','工具调用与 MCP',[4,5]],['book','RAG 与上下文',[7,6]],['test','模型与系统评测',[12]],['code','并发与性能',[10,11]],['cache','系统设计与权限',[15,13]],['bug','手写与排障',[16]],['layers','项目实战',[14,17]]];
const series=c=>Array.from({length:10},(_,j)=>c*10+j),all=topics.flatMap(t=>t[2].flatMap(series));
const picks=[0,30,50,34,71,80,170,40,61,90,122,151,140,12,101,94,74,41,119,117,172,70,15,37,133,164,149,179];
const tag=['Agent 架构','模型基础','提示词','任务规划','工具调用','MCP 与 A2A','上下文','RAG 检索','多智能体','开发框架','异步编程','性能优化','系统评测','安全权限','Agentic RAG','系统设计','手写与排障','Deep Research'];
const find=p.querySelector('input'),nav=p.querySelector('nav'),canvas=p.querySelector('.canvas'),theme=p.querySelector('.theme'),crumb=p.querySelector('.crumb');
const defaults=()=>({cat:'home',open:null,q:'',page:0,stars:[],closed:[],mode:'light'});
let s=defaults();
const pad=x=>String(x).padStart(2,'0');
const unit=c=>'c'+c;
function groupId(c){return topics.findIndex(x=>x[2].includes(c))}
function nameOf(cat){return ({home:'博客首页',all:'面试指南',star:'我的收藏'})[cat]||topics[cat]?.[1]||chapters[Number(cat.slice(1))]}
const storageKey='ted0924.tech-blog.v1';
const knownCategories=new Set(['home','star','all',...topics.map((_,i)=>String(i)),...chapters.map((_,i)=>unit(i))]);
function questionUrl(id){
 if(id===180)return '#/deep-research';
 if(id===181)return '#/deep-research/summary';
 return '#/question/'+(id+1);
}
function locationKey(){
 if(s.open!==null)return questionUrl(s.open);
 if(s.q)return '#/search';
 const base=s.cat==='home'?'home':s.cat==='all'?'guide':s.cat==='star'?'favorites':s.cat.startsWith('c')?'chapter/'+(Number(s.cat.slice(1))+1):'category/'+(Number(s.cat)+1);
 return '#/'+base+(s.page?'/page/'+(s.page+1):'');
}
function setTitle(){
 const title=s.open!==null?items[s.open].title:s.q?'搜索':s.cat==='home'?'Agent 开发面试指南':nameOf(s.cat);
 document.title=title+' · Ted’s Notes';
}
function savePreferences(){
 try{localStorage.setItem(storageKey,JSON.stringify({stars:s.stars,closed:s.closed,mode:s.mode}))}catch{}
}
function keep(replace=false){
 const hash=locationKey();
 const method=replace||hash===location.hash?'replaceState':'pushState';
 history[method]({cat:s.cat,page:s.page,q:s.q,open:s.open},'',hash);
 setTitle();
}
function loadRoute(){
 const route=location.hash.slice(2).split('/');
 const saved=history.state;
 let cat='home',page=0,open=null,q='';
 if(route[0]==='guide')cat='all';
 if(route[0]==='favorites')cat='star';
 const index=Number(route[1])-1;
 if(route[0]==='chapter'&&chapters[index])cat=unit(index);
 if(route[0]==='category'&&topics[index])cat=String(index);
 if(route[0]==='question'&&all.includes(index))open=index;
 if(route[0]==='deep-research')open=route[1]==='summary'?181:180;
 if(open!==null)cat=unit(items[open].c);
 const at=route.indexOf('page');
 if(at!==-1&&Number.isInteger(Number(route[at+1])))page=Math.max(0,Number(route[at+1])-1);
 if(saved&&knownCategories.has(saved.cat)&&saved.open===open){
  cat=saved.cat;page=saved.page;q=saved.q;
 }
 Object.assign(s,{cat,page,open,q});
 find.value=q;
 p.classList.remove('menu');
 showRoute();
 setTitle();
}
function navHTML(){
 const active=s.open!==null?String(groupId(items[s.open].c)):s.cat.startsWith('c')?String(groupId(+s.cat.slice(1))):s.cat;
 const entry=(id,icon,title,count)=>'<button class="nv" data-cat="'+id+'" aria-current="'+(active===String(id)&&!s.q)+'">'+ic(icon)+'<span>'+title+'</span>'+(count!=null?'<span class="meta-num">'+count+'</span>':'')+'</button>';
 let html=entry('home','home','博客首页')+entry('all','book','面试指南',all.length)+entry('star','mark','我的收藏',s.stars.length);
 groups.forEach(([title,keys],i)=>{
  const show=!s.closed.includes(i);
  html+='<button class="groupname" data-group="'+i+'" aria-expanded="'+show+'">'+title+ic('down')+'</button>';
  if(show)keys.forEach(k=>{const [icon,name,ids]=topics[k];html+=entry(k,icon,name,ids.length*10)});
 });
 return html;
}
const mark=i=>'<button class="ico '+(s.stars.includes(i)?'saved':'')+'" aria-pressed="'+s.stars.includes(i)+'" data-star="'+i+'" aria-label="'+(s.stars.includes(i)?'取消收藏':'收藏')+items[i].title+'">'+ic('mark')+'</button>';
const row=(id,n,withTag=true)=>'<div class="topic"><button class="openq" data-go="'+id+'"><span class="num">'+pad(n)+'</span><span>'+items[id].title+'</span></button>'+(withTag?'<button class="tag" data-cat="'+unit(items[id].c)+'">'+tag[items[id].c]+'</button>':'')+mark(id)+'</div>';
const bar=p.querySelector('.bar');
let reader=null;
const chapterOrder=topics.flatMap(topic=>topic[2]);
const questionNumber=i=>i===180?'开篇':i===181?'小结':pad(i%10+1);
function readSection(i){
 const item=items[i];
 const label=i<180?'第 '+questionNumber(i)+' 题':questionNumber(i);
 const action=i<180?mark(i):'<span class="date">Ted0924 · 2026.12.23</span>';
 return '<article class="reading '+(i===180?'intro':'')+'" data-question="'+i+'" aria-labelledby="heading-'+i+'">'+
   '<div class="readhead"><button class="kicker jump" data-cat="'+unit(item.c)+'">'+chapters[item.c]+'　/　'+label+'</button>'+action+'</div>'+
   '<h1 id="heading-'+i+'">'+item.title+'</h1><div class="bodytext">'+item.content+'</div></article>';
}
function read(id){
 const c=items[id].c,order=c===17?[180,...series(c),181]:series(c);
 const next=chapterOrder[chapterOrder.indexOf(c)+1];
 const tail=next===undefined?'<button class="trans" data-cat="all">全部专题'+ic('next')+'</button>':
  '<button class="trans" data-chapter="'+next+'">下一篇 · '+chapters[next]+ic('next')+'</button>';
 const footer='<div class="readfoot"><button class="trans" data-jump="'+order[0]+'">回到篇首</button>'+tail+'</div>';
 const links=order.map(i=>'<a class="tocbtn" data-jump="'+i+'" href="'+questionUrl(i)+'"><span>'+questionNumber(i)+'</span><span>'+items[i].title+'</span></a>').join('');
 const rail='<nav class="chapter-rail" aria-label="本篇目录"><h2>本篇目录</h2>'+links+'</nav>';
 const options=order.map(i=>'<option value="'+i+'">'+questionNumber(i)+' · '+items[i].title+'</option>').join('');
 crumb.innerHTML='<button class="return-link" data-back aria-label="返回目录">'+ic('back')+'<span>返回目录</span></button><b>'+chapters[c]+'</b>'+
  '<label class="compact-index"><span></span>'+ic('down')+'<select aria-label="本篇目录">'+options+'</select></label>';
 canvas.innerHTML='<div class="readgrid"><div class="chapter-body">'+order.map(readSection).join('')+footer+'</div>'+rail+'</div>';
 if(c===17){
  const logs=canvas.querySelectorAll('.intro pre code');
  logs[1].innerHTML='<span class="widecode">'+logs[1].innerHTML+'</span><span class="smallcode">task.state / metadata.runtimeStatus<br>Worker A   completed   completed<br>Worker B   completed   failed</span>';
 }
 reader={c,order,sections:[...canvas.querySelectorAll('[data-question]')],
  rail:canvas.querySelector('.chapter-rail'),links:[...canvas.querySelectorAll('.chapter-rail a')],
  picker:crumb.querySelector('select'),caption:crumb.querySelector('.compact-index span')};
 reader.picker.addEventListener('change',()=>jumpTo(Number(reader.picker.value)));
}
function highlight(id){
 const {links,order,rail,picker,caption}=reader;
 const active=links[order.indexOf(id)];
 for(const link of links)link.setAttribute('aria-current',link===active?'location':'false');
 picker.value=String(id);
 caption.textContent='目录 · '+questionNumber(id);
 // Reveal the active link in a short sidebar without scrolling the document.
 if(rail.clientHeight){
  const top=active.offsetTop-rail.querySelector('h2').offsetHeight;
  const bottom=active.offsetTop+active.offsetHeight;
  if(top<rail.scrollTop)rail.scrollTop=top;
  else if(bottom>rail.scrollTop+rail.clientHeight)rail.scrollTop=bottom-rail.clientHeight;
 }
}
function jumpTo(id,fromHistory=false){
 if(!reader||!reader.order.includes(id))return;
 s.open=id;
 const pos=reader.order.indexOf(id);
 const target=reader.sections[pos];
 const y=pos===0?0:window.scrollY+target.getBoundingClientRect().top-bar.offsetHeight-12;
 window.scrollTo(0,y);
 // Several short final sections can share the last available scroll position.
 reader.pinnedY=window.scrollY;
 highlight(id);
 if(!fromHistory)keep();
}
let frame=0;
function syncScroll(){
 frame=0;
 if(!reader||window.scrollY===reader.pinnedY)return;
 reader.pinnedY=null;
 const bottom=window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-2;
 const threshold=bar.offsetHeight+Math.min(100,window.innerHeight*.13);
 let idx=reader.order.length-1;
 if(!bottom)while(idx>0&&reader.sections[idx].getBoundingClientRect().top>threshold)idx--;
 const current=reader.order[idx];
 if(current===s.open)return;
 s.open=current;
 highlight(current);
 keep(true);
}
function onScroll(){
 if(reader&&!frame)frame=requestAnimationFrame(syncScroll);
}
function showRoute(){
 if(s.open===null||reader?.c!==items[s.open].c)paint();
 if(s.open!==null)jumpTo(s.open,true);
 else window.scrollTo(0,0);
}
const norm=x=>x.toLowerCase().replace(/[\s_-]+/g,'');
const head=(title,desc)=>'<div class="cathead"><div class="kicker">Ted’s Notes</div><h2>'+title+'</h2><p>'+desc+'</p></div>';
function directory(){
 const blocks=topics.map(([,title,ids])=>'<section class="unit"><div class="part"><strong>'+title+'</strong></div>'+ids.map(c=>'<button class="tocbtn" data-cat="'+unit(c)+'">'+chapters[c]+'<span class="qty">10 题</span>'+ic('next')+'</button>').join('')+'</section>').join('');
 canvas.innerHTML=head('Agent 开发面试指南','18 个专题，180 道面试问答')+'<div class="index">'+blocks+'</div>';
}
function showList(){
 const home=s.cat==='home'&&!s.q,cat=s.cat,one=cat.startsWith('c'),section=+cat.slice(1),ids=topics[cat]?.[2];
 if(cat==='all'&&!s.q){directory();return}
 const results=s.q?all.filter(i=>norm(items[i].title+chapters[items[i].c]+items[i].body).includes(norm(s.q))):home?picks:cat==='star'?s.stars:one?series(section):ids.flatMap(series);
 const count=results.length,size=home?7:10,pages=Math.max(1,Math.ceil(count/size));s.page=Math.min(pages-1,s.page);
 let top;
 if(home)top='<div class="hero"><div class="kicker">Agent 开发面试指南　/　01</div><h1>从 Deep Research 拆解 <br>10 道 Agent 面试题</h1><div class="dek">两个 Worker 都显示 completed，为什么一个失败了？</div><div class="action"><button class="go" data-go="180">开始阅读 '+ic('arrow')+'</button><div class="date">2026.12.23</div></div></div>';
 else if(s.q)top=head('搜索结果','在全部专题的题目和正文中查找');
 else if(cat==='star')top=head('我的收藏','收藏的面试问题');
 else if(one)top=head(chapters[section],topics[groupId(section)][1]+'　/　Agent 开发面试指南');
 else top=head(nameOf(cat),ids.map(c=>chapters[c]).join('　·　'));
 const sectionName=home?'按问题阅读':s.q?'匹配结果':ids?chapters[ids[s.page]]:cat==='star'?'收藏列表':'本篇目录';
 const shownCount=ids&&!s.q?10:count;
 const pager=pages===1?'':'<div class="pager"><span style="margin-right:5px">'+(s.page+1)+' / '+pages+'</span>'+btn('back','data-page="-1" '+(!s.page?'disabled':''),'上一页')+btn('next','data-page="1" '+(s.page===pages-1?'disabled':''),'下一页')+'</div>';
 const start=s.page*size;
 let list=results.slice(start,start+size).map((i,j)=>row(i,start+j+1,!!s.q||home||cat==='star')).join('');
 if(!s.q&&((one&&section===17)||ids?.[s.page]===17)){
  list='<button class="tocbtn" data-go="180">开篇　两个 Worker 都显示 completed，为什么一个失败了？</button>'+list+'<button class="tocbtn" data-go="181">小结　'+items[181].title+'</button>';
 }
 if(!count)list='<div class="empty">'+(s.q?'没有匹配的问题，试试“检索”或“并发”。':'点击问题右侧的书签，就能在这里找到它。')+'</div><h2 class="readmore">推荐阅读</h2>'+picks.slice(0,7).map((i,j)=>row(i,j+1)).join('');
 canvas.innerHTML=top+'<div class="titleline"><h2>'+sectionName+'<small>'+(home?'精选 ':'')+shownCount+' 题</small></h2>'+pager+'</div>'+list+'<div class="endrow"><span>18 个专题 · 180 题</span><button data-cat="all" class="trans">查看完整目录 '+ic('arrow')+'</button></div>';
 if(home)canvas.querySelector('.hero').append(root.querySelector('#ted-illustration').content.cloneNode(true));
}
function paint(){
 reader=null;
 p.classList.toggle('is-reading',s.open!==null);
 p.style.colorScheme=s.mode;
 nav.innerHTML=navHTML();
 theme.innerHTML=ic(s.mode==='dark'?'sun':'moon');theme.setAttribute('aria-label',s.mode==='dark'?'切换浅色':'切换深色');
 const here=s.open!==null?chapters[items[s.open].c]:s.q?'搜索结果':s.cat==='home'?'首页':nameOf(s.cat);
 crumb.innerHTML='<button data-cat="home">博客</button>'+ic('next')+'<b>'+here+'</b>';
 if(s.open!==null)read(s.open);else showList();
 p.querySelectorAll('button,a,summary').forEach(el=>el.classList.add('cursor-interaction'));
}
find.addEventListener('input',()=>{s.q=find.value.trim();s.page=0;s.open=null;showRoute();keep(true)});
p.addEventListener('click',e=>{
 const jump=e.target.closest('[data-jump]');
 if(jump){
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();jumpTo(Number(jump.dataset.jump));return;
 }
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const d=b.dataset;
 if('menu' in d){p.classList.toggle('menu');return}
 if('group' in d){const i=+d.group;s.closed=s.closed.includes(i)?s.closed.filter(v=>i!==v):[...s.closed,i];nav.innerHTML=navHTML();savePreferences();return}
 if('theme'in d){
  s.mode=s.mode==='dark'?'light':'dark';
  p.style.colorScheme=s.mode;
  theme.innerHTML=ic(s.mode==='dark'?'sun':'moon');
  theme.setAttribute('aria-label',s.mode==='dark'?'切换浅色':'切换深色');
  savePreferences();return;
 }
 if('star'in d){
  const id=+d.star;s.stars=s.stars.includes(id)?s.stars.filter(v=>v!==id):[id,...s.stars];
  savePreferences();
  if(reader){nav.innerHTML=navHTML();b.outerHTML=mark(id)}
  else {paint();keep(true)}
  return;
 }
 if('chapter' in d){const c=+d.chapter;s.cat=unit(c);s.q='';find.value='';s.page=0;s.open=c===17?180:c*10}
 if('cat'in d){s.cat=d.cat;s.page=0;s.q='';find.value='';s.open=null}
 if('page'in d)s.page+=+d.page;
 if('go'in d)s.open=+d.go;
 if('back'in d){if(s.open!==null&&s.cat==='home'&&!s.q&&!picks.includes(s.open))s.cat=unit(items[s.open].c);s.open=null;}
 p.classList.remove('menu');
 showRoute();
 keep();
});
document.addEventListener('keydown',e=>{if(e.key==='/'&&e.target!==find){e.preventDefault();find.focus()}if(e.key==='Escape')p.classList.remove('menu')});
try{
 const v=JSON.parse(localStorage.getItem(storageKey)||'{}');
 if(Array.isArray(v.stars))s.stars=[...new Set(v.stars.filter(i=>all.includes(i)))];
 if(Array.isArray(v.closed))s.closed=v.closed.filter(i=>i===0||i===1);
 if(v.mode==='dark')s.mode='dark';
}catch{}
history.scrollRestoration='manual';
window.addEventListener('scroll',onScroll,{passive:true});
window.addEventListener('resize',()=>{if(reader){reader.pinnedY=null;onScroll();highlight(s.open)}});
window.addEventListener('popstate',loadRoute);
loadRoute();
keep(true);
})();
