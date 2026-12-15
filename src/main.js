const SAVE='GardenPiglets.v2',REC='GardenPiglets.profile.v2';
function getLocal(key){
 try{return JSON.parse(localStorage.getItem(key))}catch{return null}
}
function setLocal(key,value){
 try{if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}
}
let profile=getLocal(REC)||{},prefs=Object.assign({audio:true,music:true,speed:1,auto:false,reduce:window.matchMedia('(prefers-reduced-motion:reduce)').matches},profile.prefs);
if(![1,2,3].includes(prefs.speed))prefs.speed=1;
const records=profile.records||{};
let autoTimer=-1,uiScale=1,portrait=false,prevFrame=0,suppress=0,dirtySave=false,savedTime=0,credit='';
const recKey=(s,d)=>s+'-'+d;
function storePrefs(){profile.prefs=prefs;profile.records=records;setLocal(REC,profile)}
function clearedMaps(){return STAGES.reduce((n,s,i)=>n+Number(MODES.some((_,k)=>records[recKey(i,k)]?.stars>0)),0)}
function saveGame(){
 if(!game)return;
 dirtySave=false;savedTime=performance.now();
 const data=game.play==='ready'||game.play==='win'?game.snapshot():game.startSnap;
 setLocal(SAVE,data)
}
function onEvent(ev,data){
 animEvent(ev,data);
 if(!['fire','arc','frost','splash','pop','daze','poof','aura','shower'].includes(ev))uiDirty=true;
 if(ev==='start'){
   autoTimer=-1;hint=false;
   saveGame();sound(data.boss?'boss':'wave');
   message('第 <b>'+data.wave+'</b> 波'+(data.boss?' · 南瓜大王出动！':'　菜猪来啦！'),1.42);
 }else if(ev==='round'){
   autoTimer=prefs.auto?4:-1;
   message('第 '+game.wave+' 波守住了！　<b>+'+data.reward+' 金</b>'+(game.plan.boss?'　下波有首领':''));
   sound('clear');
   if(game.endless)saveRecord(false);
   if(aim||drag)clearSelection();saveGame()
 }else if(ev==='end'){
   clearSelection();endTimer=.88;
   autoTimer=-1;credit='';
   if(data.win||game.endless)saveRecord(data.win);
   if(data.win){
     for(let i=0;i<(prefs.reduce?14:85);i++)makeFx('confetti',1.5+Math.random()*1.2,{x:W*.5+(Math.random()-.5)*1150,y:100*Math.random(),dx:(Math.random()-.5)*500,dy:Math.random()*430-160,a:Math.random()*4,w:Math.random()*10,col:['#ffcc41','#e76aff','#87dff4','#fff9c4','#ff5749'][i%5]});
   }
   saveGame();sound(data.win?'win':'lose')
 }else if(ev==='leak')uiDirty=true;
 else if(!game.combat&&['gold','build','upgrade','sell','clear'].includes(ev))dirtySave=true;
}
function saveRecord(win){
 const n=clearedMaps(),k=recKey(game.stage,game.mode);
 const r=records[k]||{stars:0,high:0};
 if(win)r.stars=Math.max(r.stars||0,game.stars);
 if(game.endless)r.high=Math.max(r.high||0,game.wave-(game.play==='loss'?1:0));
 records[k]=r;storePrefs();
 if(n<3&&clearedMaps()>n)credit='新装扮解锁 · '+HERO[n+3].name
}
function adopt(g,fresh=false){
 game=g;game.fx=onEvent;
 effects=[];shake=0;baseFlash=0;simAccumulator=0;endTimer=-1;autoTimer=-1;hint=game.stage===0&&!game.wave&&!game.built&&!profile.learned;
 modal='';dialogParent='';show($('veil'),false);$('veil').innerHTML='';
 hideTip();show($('msg'),false);clearSelection();
 hoverSite=-1;hoverCard=-1;drag=null;
 setGeometry();refreshHUD(true);drawScene();if(fresh)saveGame();
}
function newRun(stage=game.stage,diff=game.mode){
 adopt(new Battle(stage,diff,game.hero,onEvent),true);sound('wave')
}
function clearSelection(){
 picked=select=routePin=hoverLane=-1;aim=false;drag=null;hoverCard=-1;
 $('gameSub').innerHTML='';hideTip();uiDirty=true;
}
function changeSpeed(){
 prefs.speed=prefs.speed%3+1;uiDirty=true;sound('tap');storePrefs()
}
function toggleSound(){
 prefs.audio=!prefs.audio;uiDirty=true;
 if(prefs.audio){initSound();sound('tap')}
 updateAudio();storePrefs()
}
function go(){
 if(modal||game.finished)return;
 if(game.combat){
   prefs.auto=!prefs.auto;autoTimer=-1;message(prefs.auto?'自动出战已开启，每波间隔 4 秒':'已关闭自动出战');
   storePrefs();sound('tap');return;
 }
 clearSelection();show($('msg'),false);
 game.start()
}
function noClick(){return performance.now()<suppress||!!modal||game.finished}
function showShortfall(k){
 if(k===5&&game.count(5)>=2)message('蜂蜜罐最多建 2 座，光环不叠加',1.7,true);
 else message('还差 '+Math.max(0,TOWERS[k].cost[0]-game.gold)+' 金币',1.4,true);
 sound('error')
}
function purchase(i,k){
 if(!game.canBuy(k)){showShortfall(k);return}
 if(game.buy(i,k)){
   clearSelection();show($('msg'),false);hint=false;
   if(!profile.learned){profile.learned=true;storePrefs()}
 }
}
function cardPress(k){
 if(game.finished||modal)return;
 hideTip();hint=false;uiDirty=true;
 if(!game.canBuy(k)){showShortfall(k);return}
 if(select>=0&&!game.sites[select].t&&!game.sites[select].o){purchase(select,k);return}
 const prev=picked;clearSelection();picked=prev===k?-1:k;game.focus=null;sound('select')
}
function sitePress(i){
 if(game.finished||modal)return;
 let s=game.sites[i];hint=false;hideTip();uiDirty=true;
 if(s.o){
   clearSelection();
   if(!game.canReach(s.o)){message('附近没有炮塔能打到它，先在旁边建一座吧',2);return}
   game.lock(s.o);return
 }
 game.focus=null;
 if(picked>=0&&!s.t){purchase(i,picked);return}
 const prev=select;clearSelection();
 if(prev===i)return;
 select=i;sound('select');if(s.t)openTower(i)
}
function beginDrag(e,k){
 if(e.button!==0||modal||!game.canBuy(k)||game.finished)return;
 mouse=toLocal(e.clientX,e.clientY);
 drag={k,from:mouse,id:e.pointerId,active:false};
}
function toLocal(x,y){
 let a=x-innerWidth*.5,b=y-innerHeight*.5;
 return portrait?{x:W*.5+b/uiScale,y:H*.5-a/uiScale}:{x:W*.5+a/uiScale,y:H*.5+b/uiScale}
}
function inSite(p,includeLocked=false){
 let best=-1,close=58**2;
 for(let s of game.sites){
   if((s.t||s.o)&&!includeLocked)continue;
   let d=(s.x-p.x)**2+(s.y-(s.t?25:s.o?15:0)-p.y)**2;
   if(d<close){close=d;best=s.i}
 }
 return best
}
function castAtEvent(e,fallback){
 const p=e?.detail?toLocal(e.clientX,e.clientY):fallback;
 if(!p)return;
 if(game.cast(1,cap(p.x,45,W-45),cap(p.y,96,641)))clearSelection();
 else message('等菜猪冒头再放技能吧',1.2);
}
function doSkill(i){
 if(modal||game.finished)return;
 hideTip();
 if(game.cd[i]>0){message('技能还需冷却 '+Math.ceil(game.cd[i])+' 秒',1.24);return}
 if(!game.combat||!game.foes.length){message(SKILLS[i].desc+'，菜猪出现时可用',2);return}
 let was=aim;clearSelection();game.focus=null;
 if(!i)game.cast(0);
 else{aim=!was;mouse={x:W*.5,y:375};sound('select')}
}
function clickMap(e){
 if(noClick())return;
 const p=toLocal(e.clientX,e.clientY);
 if(aim){castAtEvent(e,p);return}
 let closest=null,dmin=Infinity;
 for(const n of game.foes){
   const d=Math.hypot(n.x-p.x,n.y-18-p.y);
   if(d<(n.boss?59:40)&&d<dmin){closest=n;dmin=d}
 }
 if(closest){clearSelection();game.lock(closest);return}
 const idx=inSite(p);
 if(picked>=0&&idx>=0){sitePress(idx);return}
 if(!game.combat){
   const lane=gateAt(p);
   if(lane>=0){toggleLane(lane);return}
 }
 clearSelection();game.focus=null;
}
function toggleLane(i){
 const prev=routePin;
 clearSelection();game.focus=null;routePin=prev===i?-1:i;
 if(routePin>=0){hint=false;sound('select')}
}
function setupInput(){
 world.onpointerleave=()=>{hoverLane=-1};
 document.addEventListener('pointerdown',e=>{
   initSound();
   if(e.target.closest('button')&&!e.target.closest('#fieldButtons'))sound('tap');
   if(e.button===2){clearSelection();game.focus=null}
 },{capture:true});
 $('game').addEventListener('contextmenu',e=>{e.preventDefault();clearSelection();game.focus=null});
 document.addEventListener('pointermove',e=>{
   if(modal)return;
   mouse=toLocal(e.clientX,e.clientY);
   if(drag&&drag.id===e.pointerId){
     if(!drag.active&&dist2(mouse,drag.from)>11**2){
       let d=drag;clearSelection();drag=d;drag.active=true;picked=drag.k;game.focus=null;hint=false;
     }
     if(drag.active)hoverSite=inSite(mouse)
   }else if(e.target===world){
     hoverSite=picked>=0?inSite(mouse):-1;
     let hand=game.foes.some(a=>Math.hypot(mouse.x-a.x,mouse.y-a.y+18)<42);
     hoverLane=e.pointerType==='mouse'?gateAt(mouse):-1;
     if(hoverLane>=0)hand=true;
     world.style.cursor=aim?'crosshair':hand||hoverSite>=0?'pointer':'default'
   }
 });
 document.addEventListener('pointerup',e=>{
   if(!drag||drag.id!==e.pointerId)return;
   let d=drag;drag=null;
   if(d.active){
     suppress=performance.now()+160;
     let p=toLocal(e.clientX,e.clientY),i=inSite(p);hoverSite=-1;
     if(i>=0)purchase(i,d.k);
     else clearSelection()
   }
 },true);
 document.addEventListener('pointercancel',()=>{if(drag)clearSelection()});
 world.addEventListener('click',clickMap);
 window.addEventListener('resize',setGeometry);
 document.addEventListener('keydown',e=>{
   if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
   let k=e.key.toLowerCase();initSound();
   if(k==='escape'){e.preventDefault();if(modal){backDialog();return}if(aim||picked>=0||select>=0||routePin>=0||game.focus){clearSelection();game.focus=null}else pauseGame();return}
   if((modal==='support'||modal==='supportZoom')&&k!=='tab')return;
   if(k==='m'){toggleSound();if(modal==='pause')pauseMenu();return}
   if(k===' '||k==='p'){e.preventDefault();if(!modal||modal==='pause')pauseGame();return}
   if(modal){if(k==='tab')trapFocus(e);return}
   if(game.finished)return;
   if(k>='1'&&k<='6'&&k.length===1){cardPress(+k-1);return}
   if(k==='q')doSkill(0);if(k==='e')doSkill(1);
   if(k==='f')changeSpeed();
   if(k==='u'&&select>=0&&game.sites[select]?.t)upgradeSite(select);
   if(k==='enter'&&!document.activeElement?.matches('button')){e.preventDefault();if(!game.combat)go()}
   if(k==='b')guide();
 });
 window.addEventListener('pagehide',saveGame);
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden){
     if(game.combat&&!modal)pauseGame(true);
     else if(game.finished&&endTimer>0){endTimer=-1;endScreen()}
     saveGame();prevFrame=0
   }
   updateAudio();
 });
}
function loop(now){
 const dt=prevFrame?Math.min(.1,(now-prevFrame)/1000):.016;
 prevFrame=now;
 if(!modal){
   visual+=dt*(prefs.reduce?.42:1);
   if(!game.finished){
     simAccumulator+=dt*prefs.speed;
     while(simAccumulator>=STEP&&!game.finished){
       game.step();simAccumulator-=STEP
     }
     if(autoTimer>0&&game.play==='ready'){
       autoTimer-=dt;
       if(autoTimer<=0)go()
     }
   }else if(endTimer>0){
     endTimer-=dt;
     if(endTimer<=0)endScreen()
   }
   const delta=dt*(1+.45*(prefs.speed-1));
   if(select>=0&&game.sites[select]?.t&&Math.floor(visual*4)!==Math.floor((visual-dt)*4))refreshPanel()
   for(let f of effects)f.life+=delta;
   effects=effects.filter(f=>f.life<f.duration);
   baseFlash=Math.max(0,baseFlash-delta);
   shake=Math.max(0,shake-delta);
   refreshHUD();drawScene();
   if(dirtySave&&now-savedTime>800)saveGame()
 }
 if(toastUntil&&now>toastUntil){show($('msg'),false);toastUntil=0}
 pumpMusic();
 requestAnimationFrame(loop)
}
// Only the hosted edition loads the four large backgrounds on demand.
// The offline HTML and Android package still contain every map.
const hostedMaps = !ASSETS.field.startsWith('data:');
const pendingMaps = new Map();
function loadBackdrop(name){
 if(images[name])return Promise.resolve();
 if(pendingMaps.has(name))return pendingMaps.get(name);
 const retry=new Image();
 retry.src=ASSETS[name];
 const job=retry.decode().then(()=>{
   images[name]=retry;
   if(game?.m.bg===name){initBackdrop();drawScene()}
 }).catch(()=>{
   // An offline or slow connection can still play on the illustrated path.
 }).finally(()=>pendingMaps.delete(name));
 pendingMaps.set(name,job);
 return job
}
async function boot(){
 const keys=Object.keys(ASSETS).filter(key=>!hostedMaps||!STAGES.some(m=>m.bg===key));
 if(hostedMaps){
   loadBackdrop((STAGES[getLocal(SAVE)?.stage]||STAGES[0]).bg);
   window.addEventListener('online',()=>{if(game)loadBackdrop(game.m.bg)})
 }
 await Promise.all(keys.map(async key=>{
   const img=new Image();img.src=ASSETS[key];await img.decode();images[key]=img
 }));
 initHUD();setupInput();
 let saved=getLocal(SAVE),fresh;
 if(saved)try{fresh=Battle.resume(saved,onEvent)}catch{saved=null;setLocal(SAVE,null)}
 adopt(fresh||new Battle(0,1,0,onEvent));
 show($('intro'),false);
 if(fresh?.play==='win')endScreen();
 else if(fresh&&(game.wave||game.built||game.clears))message('已恢复进度 · 第 '+game.shownWave+' 波准备中',2.6);
 requestAnimationFrame(loop)
}
boot().catch(e=>{console.error(e);$('intro').innerHTML='<b>菜园加载失败</b><span>请用新版 Edge、Chrome 或 Safari 重新打开文件</span>'});
