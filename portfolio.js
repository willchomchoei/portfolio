const projects=[
 {id:'the-knowledge-playground',year:2026,cover:'./knowledge-harbour.webp',title:'The Knowledge Playground',category:'Architecture',location:'Blackwattle Bay, Sydney Fish Market, Australia',materials:'concrete steel'},
 {id:'the-chair',cover:'./chair-02.webp',year:2026,title:'The Chair',category:'Furniture',materials:'reused metal steel handrail',location:'Sydney Fish Market Australia'},
 {id:'425-telopea',cover:'./telopea/courtyard.jpg',year:2026,title:'425 Telopea',category:'Architecture',location:'Telopea'},
 {id:'the-vertical-spine',year:2025,cover:'./vertical-spine.webp',title:'The Vertical Spine: From Ground to Sky',category:'Architecture'},
 {id:'mama-bao',cover:'./mama-bao/tote.webp',year:2024,title:'Mama bao',category:'Graphic Design',location:'Chinatown Bangkok Thailand'},
 {id:'fale-o-tala',year:2023,cover:'./fale-o-tala.webp',title:'Fale O Tala',category:'Architecture',location:'Salani Utulaelae Samoa'},
 {id:'little-forest',location:'Papamoa, New Zealand',year:2023,cover:'./little-forest.webp',title:'Little Forest',category:'Architecture'},
 {id:'kokohinau-station',cover:'./kokohinau-cover.webp',year:2022,title:'Kokohinau Station',category:'Architecture'}
];
const main=document.getElementById('main');
let filter='all';
let gridScroll=0;
let lastView='grid';
const navButtons=[...document.querySelectorAll('[data-filter]')];
function projectLink(p){return './projects/'+p.id+'/';}
function landingView(){
 document.body.dataset.view='landing';
 document.title='wcurates';
 lastView='landing';
 window.scrollTo(0,0);
}
const lookup=document.querySelector('#lookup');
const toggle=document.querySelector('#search-toggle');
const box=document.querySelector('#search-box');
const normalize=value=>value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function matches(p,query){
 const text=normalize([p.title,p.materials,p.location].join(' '));
 return normalize(query).trim().split(/\s+/).every(word=>text.includes(word));
}
function indexView(searching=false){
 document.body.dataset.view='index';
 const list=projects.filter(p=>searching?matches(p,lookup.value):filter==='all'||p.category===filter);
 main.innerHTML='<div class="page-header" aria-live="polite"><h1>'+ (searching?'Search results':filter==='all'?'Selected projects':filter) +'</h1><p>'+list.length+' '+(list.length===1?'project':'projects')+'</p></div><div class="grid">'+list.map(p=>'<a class="project" href="'+projectLink(p)+'" aria-label="View '+p.title+(p.comingSoon?', coming soon':'')+'"><span class="image" aria-hidden="true">'+(p.cover?'<img src="'+p.cover+'" alt="">':p.comingSoon?'<span class="coming-soon">Coming soon</span>':'')+'</span><div class="project-caption"><h2>'+p.title+'</h2><span class="category">'+p.category+'</span></div></a>').join('')+'</div>';
 if(!list.length)main.insertAdjacentHTML('beforeend','<p class="empty-state">'+(searching?'No matching projects.':filter==='Publication'?'No publications yet.':'No graphic design projects yet.')+'</p>');
 
 navButtons.forEach(b=>b.setAttribute('aria-pressed',!searching&&b.dataset.filter===filter?'true':'false'));
 if(lastView==='detail')requestAnimationFrame(()=>window.scrollTo(0,gridScroll));
 lastView='grid';
}
const telopeaSets={
 master:{title:'Master Plans',scale:'1:400 at A1',plans:['Ground Floor','Typical Floor'].map((label,i)=>({label,src:'./telopea/d'+(110+i)+'.webp',alt:label+' Master Plan — 1:400 at A1'}))},
 building:{title:'Building Plans',scale:'1:100 at A1',plans:['B1 · Existing','B1 · Proposed','B5 · Individual','B5 · Collective'].map((label,i)=>({label,src:'./telopea/d'+(112+i)+'.webp',alt:label+' Plan — 1:100 at A1'}))},
 units:{title:'Unit Types',plans:[['1br','1BR'],['2br','2BR'],['3br','3BR'],['collective','1BR Collective']].map(([file,label])=>({label,src:'./telopea/unit-'+file+'.webp',alt:'Typical '+label+' Unit'}))}
};
function telopeaViewer(group){
 const {title,scale,plans}=telopeaSets[group];
 return `<div class="gallery knowledge-sections roof-feature">
    <figure class="community-view telopea-plans" data-series="${group}">
      <figcaption><div class="plan-caption"><span>${title}${scale?' — '+scale:''}</span>
        <span class="plan-controls" role="group" aria-label="${title}"><span class="count">1 / ${plans.length}</span><button data-step="-1" aria-label="Previous plan">←</button><button class="playback">Pause</button><button data-step="1" aria-label="Next plan">→</button></span></div>
        <div class="levels" role="group" aria-label="${title}">${clusterControls(plans.map(p=>p.label),'telopea')}</div>
      </figcaption>
      <button class="drawing" data-group="${group}" aria-haspopup="dialog"><img src="${plans[0].src}" width="2805" height="3560" loading="lazy" alt="${plans[0].alt}"></button>
    </figure>
  </div>`;
}
const communityPlans=[
 ['whare-matua','Whare Matua & Kīhini'],['awheawea','Awheawea'],['garden','Kāri Huawhenua'],
 ['playground','Papa Tākaro · Playground'],['tiaki','Tiaki'],['huamanu','Whare Huamanu / Whare Horoi Kākahu / Ruma Ako'],
 ['exercise','Pāhake Hei Mahi Pāka'],['court','Papa Tākaro · Sports Court'],['park','Pāka']
].map(([file,label])=>({src:'./community/'+file+'.webp',label,alt:label+' — 1:100'}));
const clusterNames=['Pukepoto / Whānāriki / Kura','Kārerarera / Kehu'];
const clusterLevels=['Ground','First','Roof'];
const clusterPlans=['cluster','a-first','a-roof','b-ground','b-first','b-roof'].map((file,i)=>({
 src:'./kokohinau-'+file+'.webp',
 alt:clusterNames[Math.floor(i/3)]+' — '+clusterLevels[i%3]+(i%3===2?' Plan':' Floor Plan')
}));
function clusterControls(labels,group){
 return labels.map((label,i)=>'<button type="button" data-'+group+'="'+i+'" aria-pressed="'+(i===0)+'">'+label+'</button>').join('');
}
const base=new URL(document.baseURI);
const go=path=>location.assign(new URL(path,base));
const legacy={'#projects':'projects/','#search':'projects/?search=','#about':'about/','#publication':'publication/','#contact':'contact/','#project/the-chair/process':'projects/the-chair/process/'};
for(const p of projects)legacy['#project/'+p.id]=projectLink(p);
function redirectOldLink(){
 const target=legacy[location.hash];
 if(target)location.replace(new URL(target,base));
}
redirectOldLink();
window.addEventListener('hashchange',redirectOldLink);
const onIndex=document.body.dataset.view==='index';
function updateIndex(){
 const params=new URLSearchParams(location.search);
 const searching=params.has('search');
 filter=projects.some(p=>p.category===params.get('category'))?params.get('category'):'all';
 lookup.value=params.get('search')||'';
 box.hidden=!searching;
 toggle.setAttribute('aria-expanded',String(searching));
 if(searching||filter!=='all'||main.dataset.filtered)indexView(searching);
 main.dataset.filtered='true';
 if(searching)lookup.focus({preventScroll:true});
}
function selectView(query){
 const path='projects/'+query;
 if(!onIndex)return go(path);
 history.pushState(null,'',new URL(path,base));
 updateIndex();
 window.scrollTo(0,0);
}
if(onIndex){
 updateIndex();
 window.addEventListener('popstate',updateIndex);
 main.addEventListener('click',e=>{
  const card=e.target.closest('a.project');
  if(card&&location.search)card.href=new URL(card.href.split('?')[0]+'?from='+encodeURIComponent(location.search),base);
 });
}
const back=main.querySelector('.detail-return');
const from=new URLSearchParams(location.search).get('from');
if(back&&from&&/^\?(search|category)=/.test(from)){
 back.href=new URL('projects/'+from,base);
 if(from.startsWith('?search='))back.textContent='Back to search';
}
toggle.onclick=()=>selectView(box.hidden?'?search=':'');
lookup.oninput=()=>{
 history.replaceState(null,'',new URL('projects/?search='+encodeURIComponent(lookup.value),base));
 indexView(true);window.scrollTo(0,0);
};
function showResults(){main.focus({preventScroll:true});window.scrollTo(0,0)}
document.querySelector('#show-results').onclick=showResults;
lookup.onkeydown=e=>{
 if(e.key==='Escape'&&!lookup.value){selectView('');toggle.focus()}
 if(e.key==='Enter')showResults();
};
navButtons.forEach(button=>button.onclick=e=>{
 if(button.tagName==='A'){if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault()}
 const f=button.dataset.filter;
 if(f==='Publication')return go('publication/');
 selectView(f==='all'?'':'?category='+encodeURIComponent(f));
});

const planSets={
 gf:['GF_A_1-250.webp','GF_B_1-250.png','GF_C_1-250.webp'],
 lgf:['LGF_1-250_01.webp','LGF_1-250_02.png','LGF_1-250_03.png']
};
const seriesCleanup=[];
const seriesData=new WeakMap();
function setupSeries(figure){
 const img=figure.querySelector('img'),toggle=figure.querySelector('.playback'),count=figure.querySelector('.count');
 const labels=figure.querySelectorAll('.levels button');
 const title=img.alt,slides=(figure.dataset.series==='community'?communityPlans:telopeaSets[figure.dataset.series]?.plans)??[{src:img.src,alt:title},...planSets[figure.dataset.series].map((file,i)=>({src:'./plans/'+file,alt:title+' · Detail '+(i+1)+' of 3'}))];
 const state={slides,index:0};
 seriesData.set(figure,state);
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let paused=motion.matches,visible=false,timer,preload,transition;
 function schedule(){
   clearTimeout(timer);
   toggle.textContent=paused?'Play':'Pause';
   if(paused||!visible||viewer.open||document.hidden||transition)return;
   preload=new Image();
   preload.src=slides[(state.index+1)%slides.length].src;
   timer=setTimeout(()=>{if(!viewer.open&&!document.hidden)advance(1)},4000);
 }
 function advance(step){
   clearTimeout(timer);
   transition?.cancel();
   transition=null;
   img.onload=img.onerror=null;
   const next=(state.index+step+slides.length)%slides.length;
   const slide=slides[next];
   function swap(){
     state.index=next;
     labels.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===next)));
     count.textContent=(next+1)+' / '+slides.length;
     img.alt=slide.alt;
     img.src=slide.src;
   }
   if(motion.matches||!img.complete||!img.naturalWidth){
     swap();
     schedule();
     return;
   }
   transition=img.animate([{opacity:1},{opacity:0}],{duration:750,easing:'ease-in-out',fill:'forwards'});
   transition.onfinish=()=>{
     img.onload=img.onerror=()=>{
       img.onload=img.onerror=null;
       transition.cancel();
       transition=img.animate([{opacity:0},{opacity:1}],{delay:120,duration:900,easing:'ease-in-out',fill:'backwards'});
       transition.onfinish=()=>{transition=null;schedule()};
     };
     swap();
   };
 }
 labels.forEach((b,i)=>b.onclick=()=>{
   paused=true;
   toggle.textContent='Play';
   advance(i-state.index);
 });
 toggle.onclick=()=>{paused=!paused;schedule()};
 figure.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{paused=true;toggle.textContent='Play';advance(Number(b.dataset.step))});
 const observer=new IntersectionObserver(entries=>{visible=entries[entries.length-1].intersectionRatio>=.25;schedule()},{threshold:0.25});
 observer.observe(img);
 document.addEventListener('visibilitychange',schedule);
 viewer.addEventListener('close',schedule);
 seriesCleanup.push(()=>{clearTimeout(timer);transition?.cancel();img.onload=img.onerror=null;observer.disconnect();document.removeEventListener('visibilitychange',schedule);viewer.removeEventListener('close',schedule)});
}
const towerPlans=['GF.webp','1F.png','2F.png','3F.webp','4F.png','5F.webp','6F.webp','ROOF.webp'].map((file,i)=>({
 src:'./plans/TOWER_1_250_'+file,alt:'Tower · '+(i===0?'Ground Floor':i===7?'Roof':'Level 0'+i)
}));
const viewer=document.querySelector('.viewer');
const stage=viewer.querySelector('.drawing-stage');
const artwork=stage.querySelector('img');
const [prevArt,nextArt,minus,plus,closeArt]=viewer.querySelectorAll('button');
let drawings,activeArt,scale;
function zoomTo(value,x=.5,y=.5){
 scale=Math.max(1,Math.min(4,value));
 minus.disabled=scale===1;
 plus.disabled=scale===4;
 artwork.style.setProperty('--scale',scale);
 artwork.classList.toggle('enlarged',scale>1);
 stage.scrollLeft=artwork.clientWidth*x-stage.clientWidth/2;
 stage.scrollTop=artwork.clientHeight*y-stage.clientHeight/2;
}
function showArt(index){
 activeArt=(index+drawings.length)%drawings.length;
 const source=drawings[activeArt];
 artwork.src=source.src;
 artwork.alt=source.alt;
 viewer.querySelector('strong').textContent=source.alt.replace(' component drawing','');
 zoomTo(1);
}
main.addEventListener('click',e=>{
 const option=e.target.closest('.cluster-view .levels button');
 if(option){
   const figure=option.closest('figure');
   option.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===option)));
   const type=Number(figure.querySelector('[data-cluster][aria-pressed=true]').dataset.cluster);
   const floor=Number(figure.querySelector('[data-level][aria-pressed=true]').dataset.level);
   const plan=clusterPlans[type*3+floor];
   const img=figure.querySelector('img');
   img.alt=plan.alt;
   img.src=plan.src;
   return;
 }
 const level=e.target.closest('[data-floor]');
 if(level){
   const tower=level.closest('.tower'),img=tower.querySelector('img');
   if(level.getAttribute('aria-pressed')==='true')return;
   tower.querySelectorAll('[data-floor]').forEach(b=>b.setAttribute('aria-pressed',String(b===level)));
   const plan=towerPlans[Number(level.dataset.floor)];
   img.onload=()=>{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)img.animate([{opacity:.5},{opacity:1}],{duration:220})};
   img.alt=plan.alt;
   img.src=plan.src;
   return;
 }
 const button=e.target.closest('.drawing');
 if(!button)return;
 const group=button.dataset.group;
 let start;
 if(group==='clusters'){
   drawings=clusterPlans;
   start=drawings.findIndex(plan=>plan.src===button.querySelector('img').getAttribute('src'));
 }else if(group==='tower'){
   drawings=towerPlans;
   start=Number(button.closest('.tower').querySelector('[aria-pressed=true]').dataset.floor);
 }else if(group){
   const series=seriesData.get(button.closest('figure'));
   drawings=series.slides;
   start=series.index;
 }else{
   drawings=[...main.querySelectorAll('.drawing img')];
   start=drawings.indexOf(button.querySelector('img'));
 }
 viewer.showModal();
 showArt(start);
 closeArt.focus();
});
prevArt.onclick=()=>showArt(activeArt-1);
nextArt.onclick=()=>showArt(activeArt+1);
minus.onclick=()=>zoomTo(scale/2);
plus.onclick=()=>zoomTo(scale*2);
closeArt.onclick=()=>viewer.close();
artwork.onclick=e=>zoomTo(scale===1?2:1,e.offsetX/artwork.clientWidth,e.offsetY/artwork.clientHeight);
stage.onclick=e=>{if(e.target===stage)viewer.close()};
viewer.onkeydown=e=>{
 if(e.key==='ArrowLeft')prevArt.click();
 if(e.key==='ArrowRight')nextArt.click();
};

main.querySelectorAll('[data-series]').forEach(setupSeries);
