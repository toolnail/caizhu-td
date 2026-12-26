// The same room, events, draft and input paths run when the other seat
// is a computer. Only the scheduling and transport differ in local practice.
class FordPractice extends Coop{
 constructor(){
   super(false,true);this.practice=true;this.room=new Room(Math.random,false,true);
   this.room.enter(0);this.room.enter(1);this.hostRound();
 }
 hostRound(){
   this.partner=new FordPartner(1);this.acc=0;this.gap=0;
   const g=this.room.game;
   g.act(1,{op:'look',k:10});g.act(1,{op:'ready',cards:FORD_DECKS[1].cards});
 }
 restart(){
   this.room.createGame();this.hostRound();this.push();
 }
 send(c){
   if(this.closed)return;
   const err=this.room.command(0,{...c,seq:++this.seq,round:this.round});
   if(err)message(err,1.4,true);
   else if(c.op==='ping')this.partner.signal(c.lane,this.room.game);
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
function fordCancel(){
 fordPick=-1;fordDrag=null;fordGuide=null;
 if(game?.ford&&game.play!=='pick'&&$('fcHand'))fordUpdate();
}
function fordClose(){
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
   $('home').hidden=true;$('battle').hidden=true;$('ford').hidden=false;
   $('game').classList.add('playing-ford');
   $('msg').hidden=true;toastUntil=endTime=0;barObserver?.disconnect();closeModal();
   fordEdit=-1;fordStamp='';fordPick=-1;fordGuide=fordDrag=null;fordBursts=[];fordPrevious=null;
   const stored=profile.fordDeck?.[me];
   fordDraft=(g.players[me].ready?g.players[me].deck:validFordDeck(stored)?stored:FORD_DECKS[me].cards).slice();
   fordGround(g);
   if(g.players[me].look!==menuHero)connection.later(()=>{if(net===connection&&!game?.finished)connection.send({op:'look',k:menuHero})},45);
 }else{
   fordPrevious=new Map(old.units.map(u=>[u.id,u]));
   fordInterval=cap(now-fordTime,34,147);
   if(!was&&net.online[1-me])message('同伴回来啦！',1.4);
 }
 fordTime=now;
 if(g.play==='pick'){
   if($('fordHUD').firstChild)$('fordHUD').innerHTML='';fordSetup(g);if(modal==='fordTeam')fordTeamRows();
 }else if(opening){
   if(modal)closeModal();
   fordCancel();fordHUD();sound('wave');fordDraw();
 }else{
   if(g.wave>old.wave){
     if(g.wave===5)message('甘露恢复翻倍，准备迎战猪王！',2.1);
     sound('wave');
   }
   fordUpdate();
 }
 if(frame.guestError&&me===1)message(String(frame.guestError).slice(0,54),1.5,true);
 for(const ev of frame.events)fordEvent(ev);
 if(g.finished&&(fresh||!old.finished)){
   if(modal)closeModal();
   fordCancel();endTime=now+850;sound(g.play==='win'?'win':'lose');
 }
 if(g.finished&&modal==='end'&&!net.practice)syncVotes();
}
function fordLoop(dt,now){
 if(net.practice&&modal)return;
 if(net.practice)net.tick(dt);
 if(game.play==='pick')return;
 if(net.bad)fordUpdate();
 if(game.finished&&endTime&&now>=endTime){endTime=0;fordResult()}
 visual+=dt;
 for(const e of fordBursts)e.age+=dt;
 fordBursts=fordBursts.filter(e=>e.age<e.duration);
 if(now-lastRender>=(prefs.reduce?42:15)){fordDraw(now);lastRender=now}
}
function fordChoose(slot){
 if(!game?.ford||game.finished||game.play==='pick'||modal||slot<0||slot>3)return;
 fordPick=fordPick===slot?-1:slot;fordGuide=null;fordUpdate();sound('select');
}
function fordPlace(point){
 if(fordPick<0||!game?.ford||game.finished||modal)return;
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
 const key=button?.dataset.do||'',hand=key.startsWith('fordCard:');
 if(!hand&&!(e.target===$('fordWorld')&&fordPick>=0))return;
 const from=toUI(e.clientX,e.clientY);
 fordDrag={id:e.pointerId,slot:hand?Number(key.split(':')[1]):fordPick,from,hand,active:!hand};
 if(!hand)fordGuide=from;
}
function fordMove(e){
 const pt=toUI(e.clientX,e.clientY),d=fordDrag;
 if(d&&d.id!==e.pointerId)return;
 if(d&&d.hand&&!d.active&&dist2(d.from,pt)>14**2){
   d.active=true;fordPick=d.slot;fordUpdate();
 }
 if(fordPick>=0)fordGuide=pt;
}
function fordUp(e){
 if(!fordDrag||e.pointerId!==fordDrag.id)return;
 const d=fordDrag;fordDrag=null;
 if(!d.active)return;
 suppress=performance.now()+180;
 const pt=toUI(e.clientX,e.clientY);
 if(pt.y>620||pt.y<97||pt.x<15||pt.x>W-15){fordCancel();return}
 fordPlace(pt);
}
function fordBack(){
 if(fordEdit>=0){fordEdit=-1;fordSetup(game)}
 else if(fordPick>=0)fordCancel();
 else if(game.play==='pick')fordAction('fordExit');
 else fordPause();
}
function fordAction(a,n){
 if(a==='fordPractice'){
   net=new FordPractice();net.push();return;
 }
 if(!game?.ford)return;
 const p=game.players[me];
 switch(a){
 case 'fordCard':fordChoose(n);break;
 case 'fordPing':fordCancel();net.send({op:'ping',lane:n});break;
 case 'fordRules':fordCancel();fordRules();break;
 case 'fordTeam':fordCancel();fordTeam();break;
 case 'fordExit':
   if(net.practice&&game.play==='pick'){leaveRoom();lobby();return}
   dialog('fordLeave',net.practice?'退出练习':'离开双桥合战','home',
    '<div class="stack"><p class="note">'+(net.practice?'这场练习不会保存进度。':!ROOM_SERVER&&me===0?'你是房主，离开会结束双人对局。':'离开后房间会暂停等待队友。')+
    '</p><div class="row center">'+btn('back','继续游戏','btn green')+btn('leaveNow','确认离开','btn danger')+'</div></div>','confirm');
   break;
 case 'fordRestart':if(net.practice)net.restart();break;
 case 'fordReady':
   if(game.play!=='pick')return;
   if(!p.ready){
     if(!validFordDeck(fordDraft)){message('至少需要 4 张行军牌',1.6,true);return}
     if(!Array.isArray(profile.fordDeck))profile.fordDeck=[];
     profile.fordDeck[me]=fordDraft.slice();storePrefs();
   }
   net.send({op:'ready',cards:fordDraft.slice(),undo:p.ready});break;
 case 'fordPreset':case 'fordEdit':case 'fordCloseEdit':case 'fordSwap':
   if(game.play!=='pick'||p.ready)return;
   if(a==='fordPreset')fordDraft=FORD_DECKS[n].cards.slice();
   if(a==='fordEdit')fordEdit=n;
   if(a==='fordCloseEdit')fordEdit=-1;
   if(a==='fordSwap'&&fordEdit>=0){
     const next=fordDraft.slice(),source=next.indexOf(n);
     if(source>=0)next[source]=next[fordEdit];
     next[fordEdit]=n;
     if(!validFordDeck(next)){message('至少要留 4 张会前进的牌',1.6,true);return}
     fordDraft=next;fordEdit=-1;
   }
   fordSetup(game);break;
 }
}
