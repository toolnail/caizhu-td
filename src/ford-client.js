// The same room, events, draft and input paths run when the other seat
// is a computer. Only the scheduling and transport differ in local practice.
class FordPractice extends Coop{
 constructor(scene){
   super(false,true);this.practice=true;this.room=new Room(Math.random,false,true);
   this.room.enter(0);this.room.enter(1);this.room.game.theme=FORD.themes[scene]?scene:LANTERN.night;this.hostRound();
 }
 hostRound(){
   this.partner=new FordPartner(1);this.acc=0;this.gap=0;
   const g=this.room.game;
   g.act(1,{op:'look',k:10});g.act(1,{op:'ready',cards:fordFill(g.players[1].offer,1)});
 }
 restart(){
   this.room.createGame();this.hostRound();this.push();
 }
 send(c){
   if(this.closed)return;
   const err=this.room.command(0,{...c,seq:++this.seq,round:this.round});
   if(err)message(err,1.4,true);
   else if(c.op==='ping')this.partner.signal(c.lane,this.room.game);
   else if(c.op==='spicy'&&!this.room.game.players[1].ready)this.room.game.act(1,{op:'ready',cards:this.room.game.players[1].deck});
   this.push();
 }
 tick(dt){
   if(this.room.game.finished||this.room.game.play==='pick')return;
   this.acc+=dt;
   while(this.acc>=STEP){
     this.partner.step(this.room.game);this.room.advance(STEP);this.acc-=STEP;
   }
   this.gap+=dt;
   if(this.gap>=.06||this.room.game.finished){this.gap=0;this.push()}
 }
}
// Keep the terrain, controls and hit-testing at native resolution. When
// the renderer struggles for a sustained period, lighten just the moving layer.
let fordMissed=0,fordEconomy=false,fordPrevDragon=0,fordPrevRoll=null,fordPrevEgg=0;
function fordCancel(){
 fairHide();
 studyClear();
 fordPick=-1;fordDrag=null;fordGuide=null;
 if(game?.ford&&game.play!=='pick'&&$('fcHand'))fordUpdate();
}
function fordClose(){
 studyClear();
 $('game').classList.remove('playing-ford');$('ford').hidden=true;
 $('fordHUD').innerHTML='';$('fordPrep').innerHTML='';
 fordPick=-1;fordDrag=fordPrevious=fordGuide=null;fordBursts=[];
}
function takeFord(connection,g,frame,changed,was){
 const now=performance.now(),old=game;
 const fresh=changed||!old?.ford;
 const opening=fresh||old.play==='pick'&&g.play!=='pick';
 me=connection.p;game=g;menuFord=true;
 if(fresh){
   fairReset();studyClear();fordPrevEgg=0;
   fordMissed=0;fordEconomy=false;fordPrevDragon=0;fordPrevRoll=null;
   $('home').hidden=true;$('battle').hidden=true;$('ford').hidden=false;
   $('game').classList.add('playing-ford');
   $('msg').hidden=true;toastUntil=endTime=0;barObserver?.disconnect();closeModal();
   fordEdit=-1;fordStamp='';fordPick=-1;fordGuide=fordDrag=null;fordBursts=[];fordPrevious=null;
   fordWaiting=false;fordPreview=-1;
   fordDraft=g.players[me].deck.slice();
   fordGround(g);
   if(g.players[me].look!==menuHero)connection.later(()=>{if(net===connection&&!game?.finished)connection.send({op:'look',k:menuHero})},45);
 }else{
   if(g.theme!==old.theme){fordGround(g);updateAudio()}
   if(g.spicy!==old.spicy&&me===1)message(g.spicy?'房主开启加辣挑战，请重新确认':'房主切换普通挑战，请重新确认',1.9);
   fordPrevious=new Map(old.units.map(u=>[u.id,u]));
   fordPrevDragon=old.dragon&&g.dragon&&g.duets===old.duets?old.dragon.age:0;
   const wasEgg=old.isle.flight,egg=g.isle.flight;
   fordPrevEgg=wasEgg&&egg&&wasEgg.lane===egg.lane&&wasEgg.payload===egg.payload&&wasEgg.age<=egg.age?wasEgg.age:0;
   fordPrevRoll=old.resolved===g.resolved?festivalPath(old):null;
   fordInterval=cap(now-fordTime,34,147);
   if(!was&&net.online[1-me])message('同伴回来啦！',1.4);
 }
 fordTime=now;
 if(g.play==='pick'){
   if($('fordHUD').firstChild)$('fordHUD').innerHTML='';
   if(fordWaiting&&(frame.ack[me]>=fordWaiting||!net.online[1-me]))fordWaiting=false;
   if(g.players[me].ready)fordDraft=g.players[me].deck.slice();
   fordSetup(g);
   if(modal==='fordTeam')fordTeamRows();
   if(modal==='fordOrder')fordOrderRows();
 }else if(opening){
   if(modal)closeModal();
   fordCancel();fordHUD();sound('wave');fordDraw();
 }else{
   if(g.wave>old.wave){
     if(g.wave===5)message('甘露恢复翻倍，抓紧推进！',2.1);
     sound('wave');
   }
   fordUpdate();
   if(!g.finished&&g.players[me].stars>old.players[me].stars){
     const pocket=$('starBank').parentNode;
     const gain=document.createElement('em');
     gain.textContent='+'+(g.players[me].stars-old.players[me].stars)+' ★';
     pocket.append(gain);setTimeout(()=>gain.remove(),1180);
     if(g.isle.uses===old.isle.uses)sound('get');
   }
 }
 if(frame.guestError&&me===1)message(String(frame.guestError).slice(0,54),1.5,true);
 for(const ev of frame.events)fordEvent(ev);
 if(g.finished&&(fresh||!old.finished)){
   if(modal)closeModal();
   fairHide();fairRecord(g);fordCancel();endTime=now+(g.play==='win'&&!prefs.reduce?1890:1100);sound(g.play==='win'?'win':'lose');
 }
 if(g.finished&&modal==='end'&&!net.practice)syncVotes();
}
function fordLoop(dt,now){
 if(modal&&(net.practice||game.finished&&modal==='end'))return;
 if(net.practice)net.tick(dt);
 if(game.play==='pick'){
   if(net.bad){fordSetup(game);if(modal==='fordOrder')fordOrderRows()}
   return;
 }
 if(net.bad)fordUpdate();
 if(game.finished&&endTime&&now>=endTime){endTime=0;fordResult()}
 visual+=dt;
 for(const e of fordBursts)e.age+=dt;
 fordBursts=fordBursts.filter(e=>e.age<e.duration);
 if(!fordEconomy&&!game.finished&&!document.hidden){
   fordMissed=Math.max(0,fordMissed+(dt>.053?1:-.5));
   if(fordMissed>=24){fordEconomy=true;fordCanvas('fordWorld');lastRender=0}
 }
 if(now-lastRender>=(prefs.reduce?42:15)){fordDraw(now);lastRender=now}
}
function fordChoose(slot){
 if(!game?.ford||game.finished||game.play==='pick'||modal||slot<0||slot>3)return;
 fairHide();studyClear();fordPick=fordPick===slot?-1:slot;fordGuide=null;fordUpdate();sound('select');
}
function fordPlace(point){
 if(fordPick<0||!game?.ford||game.finished||modal)return;
 if(fordPick===SIEGE_SLOT){siegePlace(point);return}
 const who=game.players[me],slot=fordPick,k=who.deck[slot],card=FORD_CARDS[k];
 if(!fordEnvelope(game,k,point).ok){
   message(card.spell?'法术要落在战场内':'请在亮区出兵，拆掉该路猪哨塔后可以过河',1.4,true);
   sound('error');return;
 }
 if(who.nectar+.000001<card.cost){
   message('还差 '+Math.ceil(card.cost-who.nectar)+' 点甘露',1.3,true);sound('error');return;
 }
 if(net.bad||!net.online[1-me])return;
 fordCancel();net.send({op:'deploy',slot,k,x:num(point.x),y:num(point.y)});
}
function fordDown(e,button){
 if(e.button===2){fordCancel();return}
 if(e.button!==0||game.play==='pick'||fordDrag)return;
 const key=button?.dataset.do||'',gun=key==='fordCannon',hand=gun||key.startsWith('fordCard:');
 if(gun&&(game.players[me].load||!game.combat))return;
 if(!hand&&e.target===$('fordWorld')&&(fairMode||fairTalk||studyOpen)){fordCancel();return}
 const from=toUI(e.clientX,e.clientY);
 if(!hand&&e.target===$('fordWorld')&&fordPick<0){
   fordDrag={id:e.pointerId,from,target:true};return;
 }
 if(!hand&&!(e.target===$('fordWorld')&&fordPick>=0))return;
 fordDrag={id:e.pointerId,slot:gun?SIEGE_SLOT:hand?Number(key.split(':')[1]):fordPick,from,hand,active:!hand};
 if(!hand){fordGuide=from;fairAimRead()}
}
function fordMove(e){
 const pt=toUI(e.clientX,e.clientY),d=fordDrag;
 if(d&&d.id!==e.pointerId)return;
 if(d&&d.hand&&!d.active&&dist2(d.from,pt)>14**2){
   fairHide();d.active=true;fordPick=d.slot;fordUpdate();
 }
 if(fordPick>=0){fordGuide=pt;fairAimRead()}
}
function fordUp(e){
 if(!fordDrag||e.pointerId!==fordDrag.id)return;
 const d=fordDrag;fordDrag=null;
 const pt=toUI(e.clientX,e.clientY);
 if(d.target){if(dist2(d.from,pt)<22**2)siegePingPoint(pt);return}
 // A fast swipe can have just down/up when WebView coalesces motion.
 // Taps and tiny slips still follow the ordinary click-to-select path.
 if(!d.active){
   if(!d.hand||dist2(d.from,pt)<=14**2)return;
   fairHide();fordPick=d.slot;fordUpdate();
 }
 suppress=performance.now()+180;
 if(pt.y>620||pt.y<97||pt.x<15||pt.x>W-15){fordCancel();return}
 fordPlace(pt);
}
function fordBack(){
 if(fordPick>=0||fairMode||fairTalk||studyOpen)fordCancel();
 else if(game.play==='pick')fordAction('fordExit');
 else fordPause();
}
function fordAction(a,n){
 if(a==='fordPractice'){
   net=new FordPractice(n);net.push();return;
 }
 if(!game?.ford)return;
 const p=game.players[me];
 switch(a){
 case 'fordCard':fordChoose(n);break;
 case 'fordCannon':siegeSelect();break;
 case 'fordAimEgg':case 'fordPull':siegePull(a,n);break;
 case 'fordStudy':case 'fordInspect':case 'fordLearn':studyAct(a,n);break;
 case 'fordReact':case 'fordTalk':case 'fordSpicy':case 'fordScene':case 'fordLaunch':case 'fordSignal':case 'fordWithdraw':case 'fordLight':fairAction(a,n);break;
 case 'fordPing':fordCancel();net.send({op:'ping',lane:n});break;
 case 'fordRules':fordCancel();fordRules();break;
 case 'fordTeam':fordCancel();fordTeam();break;
 case 'fordExit':
   if(net.practice&&game.play==='pick'){leaveRoom();lobby();return}
   dialog('fordLeave',net.practice?'退出练习':'离开双桥攻城','home',
    '<div class="stack"><p class="note">'+(net.practice?'这场练习不会保存进度。':!ROOM_SERVER&&me===0?'你是房主，离开会结束双人对局。':'离开后房间会暂停等待队友。')+
    '</p><div class="row center">'+btn('back','继续游戏','btn green')+btn('leaveNow','确认离开','btn danger')+'</div></div>','confirm');
   break;
 case 'fordRestart':if(net.practice)net.restart();break;
 case 'fordReady':{
   if(game.play!=='pick'||fordWaiting||net.bad||!net.online[1-me])return;
   if(!p.ready&&!validFordDeck(fordDraft,p.offer)){message('请从 15 张牌里选满 10 张',1.6,true);return}
   const pending=fordWaiting=net.seq+1,room=net;
   fordSetup(game);
   net.send({op:'ready',cards:fordDraft.slice(),undo:p.ready});
   // A lost ready acknowledgement must never strand a player on the picker.
   if(fordWaiting)room.later(()=>{
     if(net===room&&game?.play==='pick'&&fordWaiting===pending){
       fordWaiting=false;fordSetup(game);
     }
   },4500);
   break;
 }
 case 'fordBookOpen':case 'fordBook':growthBook(n);break;
 case 'fordBookPick':
   if(modal==='fordBook'){closeModal();fordAction('fordTake',n)}
   break;
 case 'fordOrder':fordOrder();break;
 case 'fordPreset':case 'fordTake':case 'fordClear':case 'fordShift':{
   if(game.play!=='pick'||p.ready||fordWaiting||net.bad)return;
   if(a==='fordTake'){
     if(!p.offer.includes(n))return;
     fordPreview=n;
     const i=fordDraft.indexOf(n);
     if(i>=0)fordDraft.splice(i,1);
     else if(fordDraft.length<FORD.deck)fordDraft.push(n);
     else{fordSetup(game);message('已选满 10 张，先点一张已选牌移除',1.55);return}
   }else if(a==='fordShift'){
     if(modal!=='fordOrder'||fordDraft[n]==null)return;
     if(fordEdit<0||fordEdit===n){fordEdit=fordEdit===n?-1:n;fordOrderRows();return}
     [fordDraft[fordEdit],fordDraft[n]]=[fordDraft[n],fordDraft[fordEdit]];
     fordEdit=-1;fordPreview=-1;fordOrderRows();
   }else{
     if(a==='fordPreset'&&!FORD_PLANS[n])return;
     fordDraft=a==='fordClear'?[]:fordFill(p.offer,n,fordDraft);
     fordPreview=-1;
   }
   // Full prefixes (not toggles) survive delayed updates and rapid taps.
   fordSetup(game);
   net.send({op:'draft',cards:fordDraft.slice()});
   break;
 }
 }
}
