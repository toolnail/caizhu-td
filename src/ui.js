const iconPaths={
 heart:'<path d="M24 43C20 40 3 29 3 16.5C3 3 18 2 24 11C31 2 45 3 45 16.5C45 28 31 39 24 43Z" fill="#f84949" stroke="#6a2514" stroke-width="3.5"/><path d="M5 19Q10 27 24 33Q36 29 43 17Q42 27 24 41Q8 30 5 19" fill="#d62835"/><path d="M10 16Q11 10 16 11" fill="none" stroke="#fff6d2" stroke-width="4.5" stroke-linecap="round"/>',
 coin:'<circle cx="24" cy="26" r="20.8" fill="#e88b0b" stroke="#733209" stroke-width="3.2"/><circle cx="24" cy="22" r="20.2" fill="#ffdf31" stroke="#793707" stroke-width="3"/><circle cx="24" cy="22" r="14.8" fill="#ffb819" stroke="#e68a0b" stroke-width="2.1"/><path d="M24 9.8L28 17.1L36.8 19L30.6 24.5L31.9 33.1L24 29.3L16 33.1L17.3 24.5L11.1 19L19.7 17Z" fill="#fff082" stroke="#e18a0c" stroke-width="1.55"/><path d="M8 18Q10 10 19 7" fill="none" stroke="#ffffab" stroke-width="3.6"/><path d="M6 6L8 11L13 13L8 15L6 20L4 15L-1 13L4 11Z" fill="#fff8c7"/>',
 star:'<path d="M24 3Q26 3 33 15L46 18L36 30L38 44L24 38L10 44L12 30L2 18L16 15Z" fill="currentColor" stroke="#874410" stroke-width="3"/><path d="M16 16L26 10L22 20L10 23Z" fill="#fffbbb" opacity=".75"/>',
 map:'<path d="M3 10L16 5L32 11L44 5L46 38L32 44L16 38L2 43Z" fill="#fff0bc" stroke="#683117" stroke-width="4"/><path d="M17 7L31 13V41L17 36Z" fill="#e7b265"/><path d="M5 26L14 21V35L5 38ZM34 24L42 13V35L34 38Z" fill="#98cc40"/><path d="M8 32Q17 14 31 28" fill="none" stroke="#a4531d" stroke-dasharray="3 5" stroke-width="3"/><path d="M33 28C29 24 23 19 23 13C23 1 43 1 43 13C43 19 37 24 33 28Z" fill="#ff6443" stroke="#8e3018" stroke-width="2.5"/><circle cx="33" cy="13" r="4" fill="#fff5bc"/>',
 leaf:'<path d="M40 45Q27 37 4 36Q6 18 30 25Q13 12 17 3Q37 1 40 26Q43 15 49 17Q50 31 40 45Z" fill="#76c735" stroke="#4c4513" stroke-width="3"/><path d="M40 40L23 10Q32 16 40 40M36 37Q23 26 10 32" fill="#c9f64d"/><path d="M13 10L11 15L18 16L12 19L11 26L8 19L2 17L8 15L9 9Z" fill="#ffef66"/>',
 down:'<path d="M4 14L24 36L44 14Z" stroke="#613113" stroke-width="8" fill="#fff0ad"/>',
 right:'<path d="M13 6L33 24L13 42" stroke="#fff4bc" stroke-width="8" fill="none"/>',
 play:'<path d="M10 7Q10 3 15 5L42 21Q46 24 42 27L14 43Q10 45 10 41Z" stroke="#743017" stroke-width="4.6" fill="#fffdf1"/>',
 shirt:'<path d="M3 14L17 4C19 12 29 12 31 4L45 14L39 24L34 21V42H14V21L9 24Z" stroke="#355413" stroke-width="3.5" fill="#fff9e7"/>',
 flag:'<path d="M10 45V4" stroke="#fff9cf" stroke-width="5"/><path d="M11 8C20 2 31 16 42 7L40 28C29 36 23 22 11 28Z" fill="#ffda65" stroke="#fff2a7" stroke-width="2"/>',
 pause:'<rect x="7" y="6" width="13" height="36" rx="4" fill="#fff9e4" stroke="#713014" stroke-width="4"/><rect x="28" y="6" width="13" height="36" rx="4" fill="#fff9e4" stroke="#713014" stroke-width="4"/>',
 volume:'<path d="M3 17H12L24 6V42L12 31H3Z" fill="#83431b" stroke="#673114" stroke-width="3"/><path d="M31 14Q39 24 31 34M37 8Q52 24 37 40" fill="none" stroke="#773817" stroke-width="4.3"/>',
 mute:'<path d="M3 17H12L24 6V42L12 31H3Z" fill="#83431b" stroke="#673114" stroke-width="3"/><path d="M31 17L44 31M44 17L31 31" fill="none" stroke="#b53a21" stroke-width="5"/>',
 check:'<path d="M6 24L19 38L43 10" fill="none" stroke="currentColor" stroke-width="9"/>',
 cross:'<path d="M11 11L37 37M11 37L37 11" fill="none" stroke="currentColor" stroke-width="9"/>',
 next:'<path d="M3 7L24 22L24 7L46 24L24 41V26L3 41Z" fill="#fff9de" stroke="#764522" stroke-width="3.5"/>',
 retry:'<path d="M12 14C24 -1 45 11 42 28C38 46 10 47 6 28M10 4V17H23" stroke="currentColor" stroke-width="6.5" fill="none"/>',
 upgrade:'<path d="M24 3L46 26H34V43H14V26H2Z" fill="#fff499" stroke="#454f12" stroke-width="4"/>',
 lock:'<path d="M13 24V15C13 -1 35 -1 35 15V24" fill="none" stroke="currentColor" stroke-width="6"/><rect x="6" y="19" width="36" height="26" fill="currentColor" rx="6"/><circle cx="24" cy="31" r="4" fill="#ffeaba"/>',
 expand:'<path d="M6 19V6H19M29 6H42V19M42 29V42H29M19 42H6V29" stroke="currentColor" stroke-width="6" fill="none"/>',
 aim:'<circle cx="24" cy="24" r="15.5" fill="none" stroke="currentColor" stroke-width="4.5"/><path d="M24 1V14M24 34V47M1 24H14M34 24H47" stroke="currentColor" stroke-width="5"/><circle cx="24" cy="24" r="4" fill="currentColor"/>'
};
const ico=key=>'<svg class="ico" viewBox="0 0 48 48" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+iconPaths[key]+'</svg>';
const pic=(key,cl='')=>'<img draggable="false" alt="" class="'+cl+'" data-img="'+key+'">';
const html=(el,body)=>{
 el.innerHTML=body;
 for(let img of el.querySelectorAll('[data-img]'))img.src=ASSETS[img.dataset.img];
};
const show=(el,flag=true)=>el.classList.toggle('hidden',!flag);
const money=n=>ico('coin')+'<span>'+n+'</span>';
const iconBtn=(id,key,name,round=true,extra='')=>'<button id="'+id+'" aria-label="'+name+'" class="'+(round?'round ':'')+extra+'" data-help="'+name+'">'+(key?ico(key):'')+'</button>';
const keycap=k=>'<span class="key">'+k+'</span>';
const heroOpened=i=>i<3||clearedMaps()>=i-2;
function initHUD(){
 html($('hud'),
   '<div class="cap">'+
   '<div id="hearts" class="res">'+ico('heart')+'<div class="value"><span id="hp"></span><b> / 12</b></div></div>'+
   '<div id="coins" class="res">'+ico('coin')+'<span class="value" id="balance"></span></div>'+
   '<button id="avatar" aria-label="宝宝衣柜" data-help="给乖巧宝宝换装"><img id="portrait" alt="" draggable="false"><i class="ward">'+ico('shirt')+'</i></button></div>'+
   '<button id="maps" class="wood" data-help="更换地图和难度" aria-label="选择地图和难度">'+ico('map')+'<span class="stroke mapname" id="stageTitle"></span><span class="tri">'+ico('down')+'</span><span class="leafL">'+ico('leaf')+'</span><span class="leafR">'+ico('leaf')+'</span></button>'+
   '<button id="wave" data-help="查看出场顺序" aria-label="波次情报"></button>'+
   '<div class="tools"><button id="guide" class="round" data-help="玩法与图鉴" aria-label="玩法与图鉴">'+pic('book')+'</button>'+
   iconBtn('volume','volume','声音开关　M')+
   '<button id="speed" class="round" data-help="切换速度　F" aria-label="切换游戏速度"><span id="speedNum"></span></button>'+
   iconBtn('pause','pause','暂停与设置　空格')+'</div>'+
   '<div class="skills">'+SKILLS.map((q,i)=>'<button class="spell" id="spell'+i+'" aria-label="'+q.name+'">'+pic(i?'comet':'ice')+keycap(q.key)+'<span class="cool"></span><span class="name stroke">'+q.name+'</span></button>').join('')+'</div>'+
   '<div id="belt" class="wood">'+TOWERS.map((q,i)=>'<button class="card" id="card'+i+'" data-card="'+i+'" style="--tint:'+q.bg+'" aria-label="'+q.name+' '+q.cost[0]+' 金">'+
      '<span class="art">'+pic('tower'+i)+'</span>'+keycap(i+1)+'<span class="name">'+q.name+'</span><span class="cost">'+money(q.cost[0])+'</span></button>').join('')+'</div>'+
   '<div id="action"><button id="preview" aria-label="来袭菜猪情报" data-help="查看本波菜猪"></button><button id="go"></button></div>'+
   '<div id="coach" class="hidden">点<b> ＋ </b>建塔，保护我！</div><div id="monitor" class="hidden"></div>');
 $('avatar').onclick=()=>wardrobe();
 $('maps').onclick=()=>levelMenu();
 $('guide').onclick=()=>guide();
 $('wave').onclick=$('preview').onclick=()=>waveInfo();
 $('pause').onclick=()=>pauseGame();
 $('volume').onclick=()=>toggleSound();
 $('speed').onclick=()=>changeSpeed();
 $('go').onclick=()=>go();
 TOWERS.forEach((q,k)=>{
   let b=$('card'+k);
   b.addEventListener('pointerdown',e=>beginDrag(e,k));
   b.onclick=e=>{if(!noClick())cardPress(k)};
   b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!drag?.active){hoverCard=k;towerTip(k,b)}};
   b.onpointerleave=()=>{hoverCard=-1;hideTip()}
 });
 for(let [k,q] of SKILLS.entries()){
   let b=$('spell'+k);b.onclick=()=>doSkill(k);
   b.onpointerenter=e=>{
     if(e.pointerType!=='mouse')return;
     const cd=num(q.cd*(game.hero===4?.8:1)*10)/10;
     tipAt(b,'<strong>'+q.name+'　'+q.key+'</strong>'+q.desc.replace('3 秒',game.hero===4?'4 秒':'3 秒')+'<div class="accent">战斗中冷却 '+cd+' 秒</div>')
   };b.onpointerleave=hideTip
 }
 for(let b of $('hud').querySelectorAll('[data-help]')){
   b.onpointerenter=e=>{
     if(e.pointerType!=='mouse'||drag)return;
     const text=b.id==='avatar'?'<strong>乖巧宝宝 · '+HERO[game.hero].name+'</strong>'+HERO[game.hero].brief+'，点击查看衣柜':b.id==='maps'?'<strong>'+game.m.name+' · '+MODES[game.mode].name+'</strong>'+game.m.intro+'<div class="accent">点击选择地图和难度</div>':b.dataset.help;
     tipAt(b,text)
   };b.onpointerleave=hideTip
 }
}
let hudKey='',actionKey='',siteKey='',monitorKey='',lastGold=0;
function refreshHUD(force=false){
 const g=game;
 if(force)hudKey=actionKey=siteKey=monitorKey='';
 if(uiDirty||force){
   uiDirty=false;
   const a=[g.stage,g.wave,g.play,g.hero,g.endless,g.gold,g.hp,picked,select,aim,prefs.speed,prefs.audio,hint,g.count(5)].join(':');
   if(hudKey!==a){
     $('hp').textContent=g.hp;$('hp').style.color=g.hp<5?'#ff9c98':'';
     $('balance').textContent=g.gold;
     if(g.gold!==lastGold&&!force&&!prefs.reduce)$('balance').animate([{scale:1.18,color:'#ffffd6'},{scale:1}],{duration:210});lastGold=g.gold;
     if($('portrait').dataset.hero!==String(g.hero)){$('portrait').src=ASSETS['baby'+g.hero];$('portrait').dataset.hero=g.hero}
     $('stageTitle').textContent=g.m.name;
     $('wave').innerHTML=ico('flag')+(g.endless?'无尽':'第')+' <b>'+g.shownWave+'</b> / '+(g.endless?'∞':g.m.waves)+' 波';
     $('speedNum').textContent=prefs.speed+'×';
     $('volume').innerHTML=ico(prefs.audio?'volume':'mute');
     for(let k=0;k<TOWERS.length;k++){
       const el=$('card'+k);
       el.classList.toggle('poor',!g.canBuy(k));
       el.classList.toggle('chosen',picked===k);
       el.classList.toggle('hot',!!(g.sites[select]&&!g.sites[select].t&&g.canBuy(k)));
       el.setAttribute('aria-pressed',String(picked===k))
     }
     const p=g.goal;
     show($('coach'),hint&&g.stage===0&&!g.wave&&picked<0&&select<0&&!g.focusLive);
     $('coach').style.cssText='left:'+(p.x-110)+'px;top:'+(p.y-235)+'px';
     $('spell1').classList.toggle('chosen',aim);hudKey=a;
     if(select>=0&&g.sites[select]?.t)refreshPanel();
   }
   const sk=g.stage+'.'+g.play+'.'+g.sites.map(s=>s.o?'o'+s.o.k:s.t?'t'+s.t.k:'-').join('')+g.hero;
   if(siteKey!==sk){siteKey=sk;makeSites()}
 }
 const wait=Math.ceil(autoTimer),remain=g.plan.events.length-g.pointer+g.foes.length;
 const key=[g.stage,g.wave,g.play,g.endless,remain,prefs.auto,wait].join('.');
 if(key!==actionKey){
   actionKey=key;
   const gbtn=$('go'),ready=g.play==='ready';
   const auto=prefs.auto;
   let word=(g.wave===0?'开始战斗':'下一波');
   if(!ready)word=auto?'自动出战 ✓':'自动出战';
   if(ready&&autoTimer>0)word=wait+' 秒后出战';
   gbtn.innerHTML=ico(!ready?'next':'play')+'<span class="stroke">'+word+'</span>';
   gbtn.className=(ready?'':'playing')+(auto?' auto':'');
   gbtn.setAttribute('aria-label',ready?'开始第 '+g.shownWave+' 波':auto?'关闭自动出战':'开启自动出战');
   if(ready){
     const pigs=g.plan.types.slice(0,4);
     html($('preview'),'<span>'+(g.plan.boss?'首领波':'来袭')+'</span>'+pigs.map(i=>pic('pig'+i)).join('')+(g.plan.types.length>4?'…':'')+ico('right'));
   }else{
     $('preview').innerHTML='<span>剩余菜猪</span><b class="amount">'+Math.max(0,remain)+'</b>'+ico('right')
   }
 }
 for(let i=0;i<2;i++){
   const val=g.cd[i],e=$('spell'+i),c=e.querySelector('.cool');
   e.classList.toggle('wait',val>0);
   if(val>0){
     if(c.textContent!==String(Math.ceil(val)))c.textContent=Math.ceil(val);
     c.style.setProperty('--s',100*val/(SKILLS[i].cd*(g.hero===4?.8:1))+'%')
   }
 }
 if(select>=0&&g.sites[select]?.t&&confirmSell>=0&&performance.now()>sellUntil)refreshPanel(true);
 const u=g.focusLive?g.focus:null,monitor=$('monitor');
 let stat='';
 if(u){
   const q=u.object?OBJS[u.k]:PIGS[u.type];
   stat='集火 · '+q.name+'　'+Math.ceil(u.hp)+' / '+Math.ceil(u.max)+(u.object?'　+'+q.gold+' 金':'')
 }else if(pinned()>=0){
   const lane=pinned(),entries=g.plan.events.filter(a=>a.route===lane);
   stat='路线 '+(lane+1)+'　·　'+entries.length+' 只菜猪'+(entries.some(a=>a.type===8)?'　·　首领出没！':'')+(routePin<0?'　·　点击猪洞固定路线':'')
 }
 else if(aim)stat='点选落点，召唤糖果流星';
 else if(picked>=0&&!drag?.active)stat=TOWERS[picked].name+' · 选择一个 ＋ 塔位';
 else if(select!==-1&&g.sites[select]&&!g.sites[select].t)stat='选好塔位了，点击下方炮塔建造';
 if(stat!==monitorKey){
   monitorKey=stat;show(monitor,!!stat);
   if(stat){
     monitor.innerHTML='<span>'+stat+'</span><button id="release">取消</button>';
     $('release').onclick=()=>{game.focus=null;clearSelection()}
   }
 }else if(!stat)show(monitor,false)
}
function makeSites(){
 const p=game.goal;
 let els=game.sites.map(s=>{
   const name=s.o?'清理'+OBJS[s.o.k].name:s.t?'调整'+TOWERS[s.t.k].name:'建造炮塔';
   return '<button style="left:'+(s.x-41)+'px;top:'+(s.y-(s.t?70:s.o?57:36))+'px;height:'+(s.t?100:s.o?85:73)+'px" aria-label="'+name+'，位置 '+(s.i+1)+'" data-site="'+s.i+'"></button>';
 }).join('');
 els+='<button aria-label="给乖巧宝宝换装" style="left:'+(p.x-60)+'px;top:'+(p.y-125)+'px;width:120px;height:151px;" id="baby"></button>';
 if(game.play==='ready'){
   for(let [i,r] of game.m.paths.entries())els+='<button style="left:'+(r.first.x-68)+'px;top:'+(r.first.y-100)+'px;width:168px;height:124px" data-lane="'+i+'" aria-label="查看路线 '+(i+1)+'"></button>';
 }
 html($('fieldButtons'),els);
 for(let b of $('fieldButtons').querySelectorAll('[data-lane]')){
   let k=+b.dataset.lane;
   b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!drag)hoverLane=k};
   b.onpointerleave=()=>{hoverLane=-1};
   b.onclick=()=>{if(!noClick())toggleLane(k)}
 }
 for(let b of $('fieldButtons').querySelectorAll('[data-site]')){
   let i=+b.dataset.site;
   b.onpointerenter=e=>{
     hoverSite=i;
     const s=game.sites[i];
     if(!drag&&!aim&&e.pointerType==='mouse'&&s.o){
       const q=OBJS[s.o.k];
       tipAt(b,'<strong>'+q.name+'　+'+q.gold+' 金</strong>'+(game.canReach(s.o)?'点击集火，清掉后解锁塔位':'先在旁边建塔，再点这里清理'))
     }
   };
   b.onpointerleave=()=>{if(hoverSite===i)hoverSite=-1;hideTip()};
   b.onclick=e=>{if(noClick())return;if(aim)castAtEvent(e,game.sites[i]);else sitePress(i)}
 }
 $('baby').onclick=e=>{if(noClick())return;if(aim)castAtEvent(e,p);else wardrobe()};
}
let toastUntil=0;
function message(msg,time=2,bad=false){
 let b=$('msg');b.innerHTML=msg;b.classList.toggle('danger',bad);show(b);
 toastUntil=performance.now()+time*1000;
}
function hideTip(){show($('tip'),false)}
function tipAt(b,txt){
 if(modal||drag?.active)return;
 let tip=$('tip');tip.innerHTML=txt;show(tip);
 const co=b.getBoundingClientRect(),p=toLocal(co.x+co.width*.5,co.y+co.height*.5);
 const hh=(portrait?co.width:co.height)/uiScale;
 const top=p.y>H*.5?p.y-hh*.5-tip.offsetHeight-21:p.y+hh*.5+19;
 tip.style.top=cap(top,10,H-tip.offsetHeight-12)+'px';
 tip.style.left=cap(p.x-tip.offsetWidth*.5,12,W-tip.offsetWidth-12)+'px'
}
function towerTip(k,b){
 const q=TOWERS[k],r=game.range(k,0);
 const detail=k===5&&game.count(5)>=2?'每张地图限建 2 罐':game.gold<q.cost[0]?'还差 '+(q.cost[0]-game.gold)+' 金币':'攻击 '+q.dmg[0]+'　射程 '+r+'　间隔 '+q.rate[0]+' 秒';
 tipAt(b,'<strong>'+q.name+' · '+q.tag+'</strong>'+q.effect[0]+'<div class="accent">'+detail+'</div>')
}
