const SAVE='GardenPiglets.v3',REC='GardenPiglets.profile.v2';
function getLocal(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
function setLocal(k,value){try{localStorage.setItem(k,JSON.stringify(value));return true}catch{return false}}
let profile=getLocal(REC)||{},records=profile.records||{};
let prefs=Object.assign({audio:true,music:true,speed:1,reduce:matchMedia('(prefers-reduced-motion:reduce)').matches},profile.prefs,{auto:profile.autoV3??true});
if(![1,2,3].includes(prefs.speed))prefs.speed=1;
let game=null,me=0,net=null,modal='',drag=null,mouse={x:-100,y:-100},aim='',routePin=-1,bridgePin=-1;
let group=HOME_GROUP,picked=-1,selected=0,point=null,portrait=false,uiScale=1,outer=0,prevFrame=0,lastRender=0,accumulator=0;
let autoTimer=0,endTime=0,toastUntil=0,suppress=0,longTimer=0,saveAt=0,receiveAt=0,tweenDuration=100;
function storePrefs(){
 profile.prefs=prefs;profile.records=records;profile.autoV3=prefs.auto;profile.hero=menuHero;
 setLocal(REC,profile);
}
function validSave(){
 try{return Battle.resume(getLocal(SAVE))}catch{return null}
}
function saveGame(){
 if(!game||game.duo)return;
 const state=game.play==='ready'||game.play==='win'?game.snapshot():game.startSnap;
 if(state&&!setLocal(SAVE,state))message('本机无法写入存档，关闭页面后进度可能丢失',2.7,true);
 saveAt=0;
}
// The original four maps used numbered sockets. Migrate the wave and its budget
// once, place equivalent towers on nearby grass, keep the old key intact.
function migrateSave(){
 if(getLocal(SAVE))return;
 const s=getLocal('GardenPiglets.v2');
 if(s?.rev!==2||!Array.isArray(s.board)||s.stage<0||s.stage>3)return;
 const old=[
  [[333,277],[454,277],[647,179],[647,324],[646,475],[449,480],[201,511],[843,262],[845,413],[846,577],[991,275],[1051,475],[1187,475],[1224,211]],
  [[169,375],[390,222],[386,480],[495,272],[491,562],[702,275],[759,478],[979,296],[975,174],[991,476],[1216,291],[1214,458],[728,374],[975,588]],
  [[245,378],[342,253],[340,489],[553,266],[552,476],[700,260],[720,482],[854,264],[895,469],[1093,242],[1049,476],[1172,479],[1180,331]],
  [[260,276],[356,476],[359,277],[545,169],[543,472],[730,287],[740,476],[911,273],[915,466],[1044,278],[1157,475],[1237,260],[550,280],[643,476]]
 ];
 try{
   const g=new Battle(s.stage,s.mode,s.hero);
   for(const field of ['hp','wave','endless','kills','built','damage','battleTime'])g[field]=s[field];
   g.players[0].gold=s.gold;g.players[0].cd=s.cd.slice();
   s.board.forEach((a,i)=>{
     if(a?.t==null)return;
     const [x,y]=old[s.stage][i],k=[0,1,2,3,TYPES.garlic,TYPES.sun][a.t];
     // A full legacy board has more plants than the new opening has beds.
     // Preserve all paid towers by clearing a nearby ordinary patch if necessary.
     const ordered=plots(g.m).slice().sort((b,c)=>dist2(b,{x,y})-dist2(c,{x,y}));
     const loc=ordered.find(p=>{
       const block=g.section(p.x,p.y);
       return (!block||block.feature>0&&!isCamp(block))&&
         !g.sites.some(s=>!s.object&&s.x===p.x&&s.y===p.y);
     });
     if(!loc)throw Error('旧进度没有合适的空地');
     const block=g.section(loc.x,loc.y);
     if(block)g.sites.splice(g.sites.indexOf(block),1);
     const t=newSite(++g.serial,loc.x,loc.y,k,0);
     t.total=TOWERS[k].cost.slice(0,a.l+1).reduce((u,v)=>u+v,0);
     t.l=a.l;t.hits=a.hits||0;g.sites.push(t);
   });
   if(s.won)g.play='win';g.updateAura();const snap=g.snapshot();Battle.resume(snap);
   setLocal(SAVE,snap);
 }catch{/* malformed legacy saves stay untouched */}
}
function message(text,secs=1.8,error=false){
 const m=$('msg');m.textContent=text;m.className=(error?'error ':'')+(modal||!game?'over':'');m.hidden=false;
 toastUntil=performance.now()+secs*1000;$('game').classList.add('showing-notice');
}
function onEvent(ev){
 animEvent(ev);
 if(game?.cart)roadEvent(ev);
 if(['round','start','end','build','sell','upgrade','gold','leak','gift','clear'].includes(ev.kind))hudDirty=true;
 if(ev.kind==='start'){
   autoTimer=0;
   if(!game.duo)saveGame();
   sound(ev.boss?'boss':'wave');
   if(ev.boss||!game.duo||ev.wave===1)message(ev.boss?'第 '+ev.wave+' 波 · '+CAST[ev.skin].name+'出动！':'第 '+ev.wave+' 波 · 抢蛋队来啦！',1.28);
 }else if(ev.kind==='round'){
   autoTimer=prefs.auto?3:0;message('第 '+ev.wave+' 波守住了！　+'+ev.reward+' 金',1.7);
   sound('clear');saveGame();if(game.endless)recordResult();
 }else if(ev.kind==='end'){
   if(!game.duo)finishUI();sound(ev.win?'win':'lose');
 }else if(ev.kind==='gift')message(ev.owner===me?'已送给同伴 50 金币':'同伴送来了 50 金币！',1.6);
 else if(ev.kind==='ping'&&ev.owner!==me)message('同伴标记了一处位置',1.2);
 else if(!game.duo&&!game.combat&&['gold','build','sell','upgrade','clear'].includes(ev.kind))saveAt=performance.now()+290;
}
function clearSelection(){
 picked=-1;selected=0;routePin=-1;bridgePin=-1;aim='';point=null;drag=null;
 if($('foldout'))$('foldout').hidden=true;
 hideTip();hudDirty=true;$('panel').hidden=true;clearTimeout(longTimer);
}
function setGeometry(){
 const w=innerWidth,h=innerHeight;portrait=w<h;
 uiScale=portrait?Math.min(h/W,w/H):Math.min(w/W,h/H);
 const margin=Math.round(cap((Math.max(w,h)/uiScale-W)*.5,0,360));
 const orientationChanged=portrait!==$('game').classList.contains('upright');
 const resized=outer!==margin||orientationChanged;outer=margin;
 const shell=$('game');
 shell.style.width=(W+2*outer)+'px';
 shell.style.setProperty('--outer',outer+'px');
 shell.classList.toggle('upright',portrait);
 const oldStyle=handheld;
 setupBoardLayout();
 const changed=resized||oldStyle!==handheld;
 $('game').style.transform='translate(-50%,-50%) rotate('+(portrait?90:0)+'deg) scale('+uiScale+')';
 const want=cameraPixels();
 if(changed||Math.abs(want-resolution)>.02){
   resolution=want;
   if(game?.ford){fordGround(game);fordDraw();return}
   if(game){bakeGround(game.m);if(changed){panelSignature=lastWaveLabel='';renderHUD()}drawScene()}
 }
}
function toUI(x,y){
 let a=x-innerWidth*.5,b=y-innerHeight*.5;
 return portrait?{x:W*.5+b/uiScale,y:H*.5-a/uiScale}:{x:W*.5+a/uiScale,y:H*.5+b/uiScale};
}
function adopt(g){
 game=g;game.fx=onEvent;if(!g.duo){me=0;menuHero=g.hero;menuStage=g.stage;menuMode=g.mode;menuEscort=!!g.cart}
 $('home').hidden=true;$('battle').hidden=false;$('msg').hidden=true;
 group=HOME_GROUP;autoTimer=0;accumulator=0;endTime=0;saveAt=0;receiveAt=0;effects=[];heroJump=0;
 closeModal();clearSelection();panelSignature='';calloutState='';$('callout').hidden=true;
 bakeGround(g.m);renderHUD();drawScene();
 if(!g.duo)saveGame();
 if(g.finished)endTime=performance.now()+50;
}
function newRun(){
 adopt(new Battle(menuStage,menuMode,menuHero,onEvent,false,Math.floor(Math.random()*2**30),menuEscort));
 sound('wave');
}
function go(){
 if(!game||game.duo||modal||game.finished)return;
 if(game.combat){
   prefs.auto=!prefs.auto;storePrefs();hudDirty=true;message(prefs.auto?'单机自动接波已开启':'单机自动接波已关闭');return;
 }
 clearSelection();game.start();
}
function act(cmd){
 if(!game||game.finished&&cmd.op!=='again')return false;
 if(game.duo){net?.send(cmd);return true}
 const err=game.act(0,cmd);
 if(err){message(err,1.55,true);sound('error');return false}
 if(!game.combat)saveAt=performance.now()+290;
 hudDirty=true;return true;
}
function toggleSound(){
 prefs.audio=!prefs.audio;if(prefs.audio){initSound();sound('tap')}
 updateAudio();storePrefs();
 document.querySelectorAll('[data-do=sound]').forEach(b=>b.innerHTML=ico(prefs.audio?'sound':'mute',27));
}
function changeSpeed(){
 if(!game||game.duo)return;
 prefs.speed=prefs.speed%3+1;$('hud').querySelector('.speed').textContent=prefs.speed+'×';storePrefs();
}
function pointError(k){
 const err=game.buyError(k,me);
 if(err){message(err,1.5,true);sound('error');return true}return false;
}
function groundPoint(pos){
 const p=gridAt(pos.x,pos.y);
 return p?{x:p.x,y:p.y}:{x:pos.x,y:pos.y};
}
function purchase(k,pt,keep=false){
 if(pointError(k))return;
 const {x,y}=groundPoint(pt);const err=game.placeError(x,y,me);
 if(err){
   const site=game.section(x,y);
   if(site)focusFeature(site);else message(err,1.25,true);return;
 }
 if(act({op:'plant',k,x,y})){
   clearSelection();
   if(keep&&!game.buyError(k,me))picked=k;
 }
}
function card(k){
 hideTip();
 if(picked===k){clearSelection();sound('select');return}
 if(pointError(k))return;
 if(point){purchase(k,point);return}
 clearSelection();picked=k;sound('select');
}
function doSkill(k){
 if(!game||game.finished||modal)return;
 const p=game.players[me];
 if(p.cd[k]>0){message('还需 '+Math.ceil(p.cd[k])+' 秒',1.15);return}
 if(!game.combat||!game.foes.length){message(SKILLS[k].desc+'，等敌人出现再用',1.6);return}
 const prev=aim;clearSelection();
 if(k){
   aim=prev==='cast'?'':'cast';
   // A tap only previews the threatened area. The next tap confirms it.
   const marked=game.foes.filter(e=>e.hp>0).sort((a,b)=>Number(game.willCombo(b,me))-Number(game.willCombo(a,me))||a.left-b.left)[0];
   mouse=marked?{x:marked.x,y:marked.y}:{x:W*.5,y:364};
 }else act({op:'cast',k:0});
}
function selectSite(site){
 const prev=selected;clearSelection();selected=prev===site.id?0:site.id;sound('select');refreshHUD(true);
}
function focusFeature(site){
 const already=game.focusFor(me)===site;
 clearSelection();
 if(already){act({op:'focus',id:0});return}
 if(!game.shooters(me,site).length){
   selected=site.id;
   message(FEATURES[site.feature].name+' · 射程不够，先在附近放一座塔',1.7,true);
   sound('error');refreshHUD(true);return;
 }
 if(act({op:'focus',id:site.id})){
   selected=site.id;sound('select');refreshHUD(true);
 }
}
function worldPress(pt,shift=false){
 if(!game||game.finished||modal)return;
 if(!$('foldout').hidden){$('foldout').hidden=true;return}
 if(aim){
   const cmd=aim==='cast'?{op:'cast',k:1,...pt}:{op:'ping',...pt};act(cmd);clearSelection();return;
 }
 const cell=gridAt(pt.x,pt.y);
 const site=cell&&(game.section(cell.x,cell.y)||game.sites.find(s=>!s.object&&s.x===cell.x&&s.y===cell.y));
 if(picked>=0){if(cell)purchase(picked,cell,shift);else clearSelection();return}
 // The bell stays on the road so it never steals taps from adjacent grass.
 if(game.cart&&overBell(pt)){clearSelection();act({op:'bell'});return}
 // A bare cell remains tappable even when no card is selected.
 if(cell&&!site&&!game.placeError(cell.x,cell.y)){
   if(game.zone&&game.zone.cells[cell.index]!==me){
     clearSelection();message('这里归队友，你负责'+regionName(game,me),1.2);return;
   }
   const same=point?.x===cell.x&&point?.y===cell.y;
   clearSelection();if(!same)point=cell;
   sound('select');refreshHUD(true);return;
 }
 // A badge tap opens the matching panel, never spends on first touch.
 const affordable=game.sites.find(t=>game.canUpgrade(t,me)&&near(pt,upgradeMarker(t),handheld?22:18));
 if(affordable){selectSite(affordable);return}
 if(game.cart){
   if(groundError(game.m,pt.x,pt.y)&&Math.hypot(game.goal.x-pt.x,game.goal.y-18-pt.y)<49){
     clearSelection();act({op:'bell'});return;
   }
 }
 // A tall hood can overlap a tower on the verge. The tile under the
 // tower and the runner's feet on the road must both stay tappable.
 if(site&&!site.object){selectSite(site);return}
 let foe=null,best=Infinity;
 for(const e of game.foes){
   if(Math.abs(e.x-pt.x)>74)continue;
   const y=enemyY(e),dy=pt.y-cap(pt.y,y,e.y+8),range=Math.max(24,enemySize(e)*.42);
   const gap=(pt.x-e.x)**2+dy*dy,score=gap+.12*(pt.y-y)**2;
   if(gap<range*range&&score<best){foe=e;best=score}
 }
 if(foe){clearSelection();act({op:'focus',id:foe.id});return}
 if(site){focusFeature(site);return}
 for(const s of game.sites)if(s.object&&s.feature===6&&tunnelVisible(s)){
   const z=game.land.parcels[s.zone],path=game.m.paths[z.route];
   if(near(pt,path.at(z.d),36)||near(pt,path.at(z.exit),36)){focusFeature(s);return}
 }
 const bridge=game.crossings.find(b=>onBridge(b,pt));
 if(bridge){
   const prev=bridgePin;clearSelection();bridgePin=prev===bridge.index?-1:bridge.index;
   sound('select');refreshHUD(true);return;
 }
 const route=game.m.paths.findIndex(a=>Math.hypot(a.first.x-pt.x,a.first.y-22-pt.y)<39);
 if(route>=0){const prev=routePin;clearSelection();routePin=prev===route?-1:route;return}
 const hadSelection=!!selected||point||routePin>=0||bridgePin>=0;
 clearSelection();
 if(!hadSelection&&game.focusFor(me))act({op:'focus',id:0});
}
function tweenFrames(old,fresh){
 const now=performance.now();tweenDuration=cap(now-receiveAt,35,140);receiveAt=now;
 if(old.cart&&fresh.cart&&old.cart.stop===fresh.cart.stop&&Math.abs(fresh.cart.d-old.cart.d)<80)fresh.cart.tween=[old.cart.d,fresh.cart.d];
 for(const key of ['foes','missiles','sites','fields']){
   const prev=new Map(old[key].map(e=>[e.id,e]));
   for(const e of fresh[key]){
     const a=prev.get(e.id);
     if(!a||e.object||dist2(a,e)>130**2)continue;
     // A tunnel is instantaneous, even when the exit is
     // just across a narrow strip of grass from the entrance.
     if(key==='foes'&&(a.r!==e.r||Math.abs(e.d-a.d)>125))continue;
     const data=[];
     for(const k of key==='foes'?['d','flank','march','hop','pulse','glide','charge','dash','hit','drop','bite']:key==='sites'?['wind','aim','jump']:['x','y','age','angle']){
       let start=a[k],end=e[k];
       if(k==='angle'||k==='aim')start=end-Math.atan2(sin(end-start),cos(end-start));
       if(key==='sites'&&e.shots!==a.shots)continue;
       if(['hop','pulse','glide','charge','dash','hit'].includes(k)&&end-start>.14)continue;
       data.push([k,start,end]);
     }
     e.tween=data;
   }
 }
}
function interpolate(now){
 const t=cap((now-receiveAt)/tweenDuration,0,1);
 if(game.cart?.tween){
   const a=game.cart;a.d=lerp(a.tween[0],a.tween[1],t);game.goal=game.way.track.at(a.d);
   if(t>=1)a.tween=null;
 }
 for(const list of [game.foes,game.missiles,game.sites,game.fields])for(const e of list)if(e.tween){
   for(const [k,a,b] of e.tween)e[k]=lerp(a,b,t);
   if(list===game.foes)Object.assign(e,roadPose(game.way.paths[e.r],e.d,e.flank));
   if(t>=1)e.tween=null;
 }
}
async function action(key){
 const [a,value]=key.split(':'),n=Number(value);
 if(a.startsWith('ford')){fordAction(a,n);return}
 switch(a){
 case 'sound':toggleSound();return;
 case 'sky':profile.dayScene=!profile.dayScene;storePrefs();showHome();return;
 case 'album':menuFord=true;fairAlbum();return;
 case 'postcard':fairPostcard(n);return;
 case 'savePrint':fairSave(n);return;
 case 'lobby':lobby();return;
 case 'digit':enterDigit(value);return;
 case 'create':case 'join':case 'nearby':connectRoom(a);return;
 case 'rejoin':connectRoom('resume');return;
 case 'copyCode':copyValue(net.code);return;
 case 'copyLink':copyValue(inviteURL(net.code,linkIndex));return;
 case 'nextIP':linkIndex=(linkIndex+1)%(net.localLinks||ROOM_SERVER.links).length;waitingRoom();return;
 case 'settings':settingsMenu();return;
 case 'back':backDialog();return;
 case 'pause':pauseMenu();return;
 case 'leave':confirmLeave();return;
 case 'leaveNow':leaveRoom();return;
 case 'again':act({op:'again'});return;
 case 'home':showHome();return;
 case 'pref':
   if(value==='audio')toggleSound();else{prefs[value]=!prefs[value];storePrefs();updateAudio()}
   $('game').classList.toggle('less-motion',!!prefs.reduce);
   if(modal==='settings')settingsMenu();else pauseMenu();return;
 case 'full':
   try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
   catch{message('浏览器没有允许全屏，可以横屏游玩',2,true);return}
   setGeometry();if(modal==='pause')pauseMenu();else settingsMenu();return;
 case 'exitApp':window.gardenExit();return;
 case 'support':backTo=modal;supportMenu();return;
 case 'soundtrack':
   backTo=modal;previewTune=game?.stage??HOME_TUNE;musicPage=Math.floor((game?.stage||0)/8);
   musicMenu();return;
 case 'musicPage':musicPage=n;musicMenu();return;
 case 'preview':
   if(!prefs.audio||!prefs.music){message('请先开启声音和背景音乐',1.6,true);return}
   previewTune=n;musicMenu();return;
 case 'zoomSupport':modal='zoomSupport';$('veil').innerHTML=btn('back','<img alt="Ada 的微信赞赏码" src="'+SUPPORT_IMAGE+'">','big-code','点击返回');return;
 case 'scenario':{
   if(modal==='lobby')menuFord=n===2;
   if(n!==2)menuEscort=!!n;
   if(modal==='lobby')lobby($('roomCode')?.value||'');else stageMenu();return;
 }
 case 'solo':{
   const saved=validSave();menuStage=game?.stage??saved?.stage??menuStage;menuMode=game?.mode??saved?.mode??menuMode;
   stageMenu();return;
 }
 case 'choose':menuStage=n;stageMenu();return;
 case 'diff':menuMode=n;stageMenu();return;
 case 'random':menuStage=(menuStage+1+Math.floor(Math.random()*(STAGES.length-1)))%STAGES.length;stageMenu();return;
 case 'page':menuStage=(menuStage+6*n+STAGES.length)%STAGES.length;stageMenu();return;
 case 'newRun':confirmSolo();return;
 case 'forceRun':newRun();return;
 case 'resume':case 'retry':{
   const s=validSave();
   if(s)adopt(s);else if(a==='retry'&&game.startSnap)adopt(Battle.resume(game.startSnap));
   else message('未能恢复单机进度',1.8,true);return;
 }
 case 'endless':if(game.toEndless())adopt(game);return;
 case 'nextStage':menuStage=(game.stage+1)%STAGES.length;newRun();return;
 case 'guide':openGuide();return;
 case 'bookTab':bookTab=n;bookPage=n===0?HOME_GROUP:0;bookItem=bookPage*6;guide();return;
 case 'bookItem':if(bookTab===1&&bookItem===n){startVisitorTrial(n);return}if(!bookTab&&bookItem===n){startTrial(n);return}bookItem=n;guide();return;
 case 'trial':startTrial(n);return;
 case 'visitorTrial':startVisitorTrial(n);return;
 case 'trialLevel':startTrial(bookItem,n);return;
 case 'trialNext':
   if(trial?.star)startVisitorTrial(PARADE_ORDER[(PARADE_ORDER.indexOf(bookItem)+n+PARADE_ORDER.length)%PARADE_ORDER.length]);
   else startTrial((bookItem+n+TOWERS.length)%TOWERS.length,trial?.level??0);
   return;
 case 'bookPage':bookPage=n;bookItem=bookNumber(browseEntries()[0]);guide();return;
 case 'counter':case 'readPlant':if(a==='readPlant'){backTo='';$('foldout').hidden=true;}bookTab=0;bookItem=n;bookPage=Math.floor(n/6);guide();return;
 case 'usePlant':if(pointError(n))return;closeModal();clearSelection();group=Math.floor(n/6);renderCards();card(n);return;
 case 'wardrobe':backTo=modal;outfitPage=Math.floor(menuHero/9);wardrobe();return;
 case 'outfitPage':outfitPage=n;wardrobe();return;
 case 'outfit':
   if(!game?.duo&&game?.combat&&backTo!=='stages'){message('当前对局不能更换装扮');return}
   if(!unlocked(n)){message('通关 '+(n-2)+' 张不同地图后解锁');return}
   menuHero=n;storePrefs();
   if(game&&!game.finished&&backTo!=='stages'){
     if(game.duo)act({op:'look',k:n});
     else{
       game.hero=n;game.players[0].look=n;
       if(game.perkId===12&&!game.meal&&!game.wave){game.meal=true;game.players[0].gold+=90}
       game.updateAura();saveGame();
     }
     if(!game.ford){renderHUD();drawScene()}
   }
   wardrobe();return;
 case 'go':go();return;
 case 'groups':case 'buddy':showRack(a==='buddy');return;
 case 'fold':$('foldout').hidden=true;return;
 case 'tab':if(game.duo)return;{
   const pt=point;clearSelection();point=pt;group=n;renderCards();return;
 }
 case 'card':card(n);return;
 case 'skill':doSkill(n);return;
 case 'gift':act({op:'gift'});return;
 case 'tripHelp':if(game?.cart){backTo='';bookTab=4;guide()}return;
 case 'ping':{const prev=aim;clearSelection();aim=prev==='ping'?'':'ping';return}
 case 'speed':changeSpeed();return;
 case 'clear':clearSelection();return;
 case 'sell':case 'upgrade':
   if(selected&&act({op:a,id:selected})&&a==='sell')clearSelection();return;
 }
}
function keyPress(e){
 if(e.repeat||e.altKey||e.metaKey||e.ctrlKey)return;
 const k=e.key.toLowerCase();
 if((k==='enter'||k===' ')&&e.target.dataset?.do==='tripHelp'&&!modal){e.preventDefault();action('tripHelp');return}
 if(game?.ford&&!modal){
   if(k==='escape'){e.preventDefault();fordBack()}
   else if(/^[1-4]$/.test(k))fordChoose(Number(k)-1);
   else if(k==='m')toggleSound();
   else if(k==='p'||k===' '){e.preventDefault();fordPause()}
   else if(k==='b')fordAction('fordRules');
   else if(k==='enter'&&game.play==='pick'&&!e.target.matches('button'))fordAction('fordReady');
   else if(k==='c'&&game.play==='wave')fordAction('fordCannon');
   else if(k==='r'&&game.play==='wave')fordAction(game.isle.lead<0?'fordAimEgg':'fordPull',0);
   else if(k==='t'&&game.play==='wave')fordAction(game.isle.lead<0?'fordAimEgg':'fordPull',1);
   else if(k==='u'&&game.play!=='pick')fordAction('fordStudy');
   else if(k==='l'&&game.play==='wave')fordAction(game.invite?.owner===me?'fordWithdraw':game.invite?'fordSignal':'fordLight');
   else if(k==='e'&&game.play!=='pick')fordAction('fordTalk');
   else if((k==='arrowup'||k==='arrowdown')&&game.play!=='pick'){
     e.preventDefault();const answer=fairMode||game.invite&&game.invite.owner!==me;
     fordAction(answer?'fordLaunch':'fordPing',+(k==='arrowdown'));
   }
   return;
 }
 if(k==='escape'){
   e.preventDefault();
   if(modal){backDialog();return}
   if(!game)return;
   if(aim||picked>=0||point||selected||routePin>=0||bridgePin>=0||!$('foldout').hidden)clearSelection();
   else if(game.focusFor(me))act({op:'focus',id:0});else pauseMenu();
   return;
 }
 if(modal==='lobby'&&$('roomPad')&&!$('roomPad').hidden&&!e.target.matches('input')){
   if(/^[0-9]$/.test(k)||k==='backspace'||k==='delete'){
     e.preventDefault();enterDigit(k==='backspace'?'erase':k==='delete'?'reset':k);return;
   }
   if(k==='enter'&&!e.target.matches('button')){e.preventDefault();connectRoom('join');return}
 }
 if(e.target.matches('input')){
   if(k==='enter'&&modal==='lobby'){e.preventDefault();connectRoom('join')}return;
 }
 if(modal){
   if(k==='tab'){
     const list=[...$('veil').querySelectorAll('input,button:not(:disabled),a')].filter(n=>n.offsetWidth);
     if(!list.length)return;
     e.preventDefault();
     const idx=list.indexOf(document.activeElement);
     list[(idx+(e.shiftKey?-1:1)+list.length)%list.length].focus();
   }
   if(modal==='trial'&&(k==='arrowleft'||k==='arrowright'))action('trialNext:'+(k==='arrowleft'?-1:1));
   if(modal==='pause'&&(k===' '||k==='p')&&!game.duo){e.preventDefault();closeModal()}
   return;
 }
 initSound();
 if(k==='m'){toggleSound();return}
 if(k==='b'){openGuide();return}
 if(!game||game.finished)return;
 if(k===' '||k==='p'){e.preventDefault();if(!game.duo)pauseMenu();return}
 if(k==='enter'&&!game.duo&&!game.combat&&!e.target.matches('button')){e.preventDefault();go();return}
 if(k>='1'&&k<=(game.duo?'5':'6')&&k.length===1)card(game.duo?game.hands[me][Number(k)-1]:group*6+Number(k)-1);
 if(k==='v'&&game.cart)act({op:'bell'});
 if(k==='q'||k==='e')doSkill(k==='q'?0:1);
 if(k==='r'&&game.duo)action('ping');
 if(k==='f')changeSpeed();
 if(k==='u'&&selected&&!game.getSite(selected)?.object)action('upgrade');
}
function setupInput(){
 document.addEventListener('pointerdown',e=>{
   initSound();clearTimeout(longTimer);hideTip();
   const button=e.target.closest('button[data-do]');
   if(button)sound('tap');
   if(modal||!game||game.finished)return;
   if(game.ford){fordDown(e,button);return}
   if(e.button===2){clearSelection();if(game.focusFor(me))act({op:'focus',id:0});return}
   const action=button?.dataset.do;
   if(e.button!==0)return;
   if(!action)return;
   if(action.startsWith('card:')){
     const k=+action.split(':')[1];
     drag={id:e.pointerId,from:toLocal(e.clientX,e.clientY),k,active:false};
   }
   if(action==='skill:1'&&!game.players[me].cd[1]&&game.combat&&game.foes.length){
     drag={id:e.pointerId,from:toLocal(e.clientX,e.clientY),star:true,active:false};
   }
   if(e.pointerType!=='mouse'&&(action.startsWith('card:')||action.startsWith('skill:'))){
     longTimer=setTimeout(()=>{suppress=performance.now()+5000;drag=null;showTip(action,button)},450);
   }
 },{capture:true});
 document.addEventListener('pointermove',e=>{
   if(modal||!game||game.finished)return;
   if(game.ford){fordMove(e);return}
   mouse=toLocal(e.clientX,e.clientY);
   if(drag&&drag.id===e.pointerId&&dist2(drag.from,mouse)>19**2&&!drag.active){
     clearTimeout(longTimer);hideTip();
     const d=drag;
     clearSelection();drag=d;drag.active=true;
     if(d.star)aim='cast';
     else if(!pointError(d.k))picked=d.k;
   }
   if(e.target===world)world.style.cursor=aim||picked>=0?'crosshair':openCells.some(a=>a.index===gridKey(mouse.x,mouse.y))||game.sites.some(a=>near(mouse,{x:a.x,y:a.y-20},38))||game.foes.some(a=>near(mouse,{x:a.x,y:enemyY(a)},37))?'pointer':'default';
 });
 document.addEventListener('pointerover',e=>{
   if(e.pointerType!=='mouse'||drag||modal||!game||game.ford)return;
   const el=e.target.closest('button[data-do]');
   if(el)showTip(el.dataset.do,el);
 });
 document.addEventListener('pointerout',e=>{if(e.pointerType==='mouse'&&e.target.closest('button'))hideTip()});
 document.addEventListener('pointerup',e=>{
   clearTimeout(longTimer);
   if(game?.ford){fordUp(e);return}
   if(suppress>performance.now()+900){suppress=performance.now()+310;return}
   if(drag&&drag.id===e.pointerId){
     const d=drag;drag=null;
     if(!d.active)return;
     suppress=performance.now()+130;
     const pos=toLocal(e.clientX,e.clientY);
     if(d.star){
       if(aim==='cast'&&gridAt(pos.x,pos.y)&&document.elementFromPoint(e.clientX,e.clientY)===world)
         act({op:'cast',k:1,...pos});
       clearSelection();return;
     }
     if(picked>=0&&gridAt(pos.x,pos.y))purchase(d.k,pos,e.shiftKey);else clearSelection();
     if(!e.shiftKey&&picked>=0)clearSelection();
   }
 },true);
 document.addEventListener('pointercancel',()=>{clearTimeout(longTimer);if(game?.ford)fordCancel();if(drag)clearSelection();suppress=0});
 document.addEventListener('click',e=>{
   if(performance.now()<suppress&&(!game?.ford||!e.target.closest('[data-do]')||e.target.closest('[data-do^=fordCard],[data-do=fordCannon],[data-do^=fordPull],[data-do^=fordAimEgg]')))return;
   const b=e.target.closest('[data-do]');
   if(b&&!b.disabled&&(!modal||$('veil').contains(b))){action(b.dataset.do);return}
   if(e.target===world&&!modal)worldPress(toLocal(e.clientX,e.clientY),e.shiftKey);
 });
 $('game').addEventListener('contextmenu',e=>e.preventDefault());
 document.addEventListener('keydown',keyPress);
 window.addEventListener('resize',setGeometry);
 window.addEventListener('pagehide',e=>{
   saveGame();
   // Abort the local stream without forfeiting the seat on refresh.
   if(!e.persisted&&net?.stream){net.stream.onerror=null;net.stream.close()}
 });
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden)window.gardenSuspend();else window.gardenResume();
 });
}
window.gardenBack=()=>{
 if(modal==='end'){if(game.duo)leaveRoom();else showHome();return true}
 if(modal){backDialog();return true}
 if(!game)return false;
 if(game.ford){fordBack();return true}
 if(aim||picked>=0||point||selected||routePin>=0||bridgePin>=0||!$('foldout').hidden){clearSelection();return true}
 pauseMenu();return true;
};
window.gardenSuspend=()=>{
 if(net?.practice&&game?.ford&&!game.finished&&game.play!=='pick'&&!modal)fordPause();
 if(game&&!game.duo&&!game.finished&&!modal&&(game.combat||autoTimer>0))pauseMenu();
 saveGame();prevFrame=0;updateAudio();if(audio?.state==='running')audio.suspend().catch(()=>{});
};
window.gardenResume=()=>{
 prevFrame=0;setGeometry();updateAudio();
 if(prefs.audio&&audio?.state==='suspended')audio.resume().catch(()=>{});
};
window.gardenExit=()=>{if(ANDROID){saveGame();location.href='https://appassets.androidplatform.net/caizhu/save-and-exit'}};
function loop(now){
 const dt=prevFrame?Math.min(.15,(now-prevFrame)/1000):.016;prevFrame=now;
 if(game?.ford)fordLoop(dt,now);
 else if(game&&(!modal||game.duo)){
   visual+=dt*(prefs.reduce?.5:1);
   if(!game.duo&&!game.finished){
     accumulator+=dt*prefs.speed;
     while(accumulator>=STEP&&!game.finished){
       if(!prefs.reduce){
         for(const e of game.foes)trackStart(e);
         for(const a of game.missiles)trackStart(a);
       }
       game.step();accumulator-=STEP;
     }
     if(autoTimer>0&&!game.combat){autoTimer-=dt;if(autoTimer<=0)go()}
   }else if(game.duo)interpolate(now);
   if(game.finished&&endTime>0&&now>=endTime){endTime=0;endScreen()}
   for(const e of effects)e.age+=dt;
   effects=effects.filter(e=>e.age<e.duration);
   heroJump=Math.max(0,heroJump-dt);
   if(saveAt&&now>=saveAt)saveGame();
   refreshHUD();
   const cadence=prefs.reduce||(!game.combat&&!drag?.active)?32:14;
   if(now-lastRender>=cadence){drawScene();lastRender=now}
 }
 if(modal==='trial'&&trial)runTrial(dt);
 if(modal||bookPreview)advancePortrait(dt);
 if(toastUntil&&now>=toastUntil){$('msg').hidden=true;toastUntil=0}
 if($('msg').hidden&&$('game').classList.contains('showing-notice'))$('game').classList.remove('showing-notice');
 pumpMusic();requestAnimationFrame(loop);
}
async function boot(){
 setGeometry();migrateSave();menuHero=Number.isInteger(profile.hero)&&HERO[profile.hero]&&unlocked(profile.hero)?profile.hero:0;
 const cover=new Image();cover.src=profile.dayScene?COVER:fairURL(5);
 await Promise.all([cover.decode(),Art.load()]);
 setupInput();showHome();$('intro').hidden=true;
 const code=new URLSearchParams(location.hash.slice(1)).get('room');
 if(code&&validCode(code))lobby(code);
 requestAnimationFrame(loop);
}
boot().catch(e=>{console.error(e);$('intro').textContent='菜园加载失败，请用最新版浏览器或 Android 系统 WebView 打开。'});
