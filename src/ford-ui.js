// Shared by the real room and local practice. Editors only change the
// local draft. The room validates and locks cards when both players ready up.
let fordPick=-1,fordDrag=null,fordDraft=[],fordEdit=-1,fordPreview=-1,fordStamp='',fordBar='',fordHand='',fordPartnerHand='',fordLock=0;
function fordIconKey(card){
 if(card.spell==='fire')return 'comet';
 if(card.spell==='ice')return 'ice';
 return (card.lead?'b':'p')+card.skin;
}
function fordDrop(n){
 return '<span class="nectar"><svg aria-hidden="true" viewBox="0 0 48 54">'+
 '<path d="M23 3Q25 1 27 5C32 13 45 24 45 33A21 19 0 1 1 3 33C3 22 16 12 23 3Z" fill="#55d5eb" stroke="#254450" stroke-width="3"/>'+
 '<path d="M6 32Q17 48 41 31Q39 47 24 48Q9 47 6 32" fill="#239fc5"/><path d="M10 28Q12 23 18 17" stroke="white" stroke-width="4" stroke-linecap="round"/></svg><b>'+n+'</b></span>';
}
function fordPrint(k,role=true){
 const a=FORD_CARDS[k],cls=a.spell?' fc-magic':a.post?' fc-post':a.hp>315?' fc-tank':'';
 return '<span class="fc-face'+cls+'" data-kind="'+a.id+'">'+Art.tag(fordIconKey(a),'fc-portrait')+fordDrop(a.cost)+
   (role?'<small>'+a.role+'</small>':'')+'<strong>'+a.name+'</strong></span>';
}
function fordTitle(k){const c=FORD_CARDS[k];return c.name+'，'+c.cost+' 甘露，'+c.tip}
function fordMatch(deck){return FORD_DECKS.findIndex(d=>d.cards.every((k,i)=>k===deck[i]))}
function fordSetup(g){
 const p=g.players[me],mate=g.players[1-me],panel=$('fordPrep'),offline=!net.online[1-me]||net.bad;
 const stamp=[g.theme,g.spicy,p.ready,mate.ready,mate.deck.join(),p.look,mate.look,fordDraft.join(),fordEdit,fordPreview,offline].join('/');
 if(fordStamp===stamp&&!panel.hidden)return;
 fordStamp=stamp;panel.hidden=false;
 const idx=fordMatch(fordDraft),peer=fordMatch(mate.deck);
 const editor=fordEdit>=0,card=FORD_CARDS[fordPreview],original=FORD_CARDS[fordDraft[fordEdit]];
 const name=net.practice?'陪练':(2-me)+'P 队友';
 const choice=idx<0?'自选队':FORD_DECKS[idx].name;
 const status=offline?'等待重连':!mate.ready?'选牌中':(peer<0?'自选队':FORD_DECKS[peer].name)+'已就绪';
 const ready=p.ready?'取消准备':net.practice?'开始练习':'准备好了';
 let body;
 if(editor){
   const same=original===card,source=fordDraft.indexOf(fordPreview);
   body='<div class="fc-edit-row">'+btn('fordCloseEdit',ico('back',26)+'返回卡组','btn xs')+
     '<b>'+card.name+' · '+card.role+'</b><span>'+card.tip+'</span></div>'+
     '<div class="fc-library">'+FORD_CARDS.map((q,k)=>{
       const slot=fordDraft.indexOf(k);
       return btn('fordSwap:'+k,fordPrint(k,slot<0)+(slot<0?'':'<em>'+(slot===fordEdit?'当前':'第 '+(slot+1)+' 张')+'</em>'),
         'fc-tile'+(fordPreview===k?' chosen':''),fordTitle(k));
     }).join('')+btn('fordConfirm',ico('check',33)+(same?'保留原牌':source<0?'换上这张':'交换顺序'),'btn primary')+'</div>'+
     '<div class="fc-endrow"><b>第 '+(fordEdit+1)+' 张 · '+original.name+'</b>'+
     (same?'<span>点一张牌看招式，选好后在右下角确认。至少保留 4 张行军牌。</span>':
      '<span>'+(source<0?'替换为「'+card.name+'」':'与第 '+(source+1)+' 张「'+card.name+'」互换位置')+'</span>')+'</div>';
 }else{
   const cards=fordDraft.map((k,i)=>btn('fordEdit:'+i,fordPrint(k),'fc-tile',fordTitle(k))).join('');
   body='<div class="fc-board">'+fairSetPiece(g)+
     '<article><div class="fc-preset">'+FORD_DECKS.map((d,i)=>btn('fordPreset:'+i,d.name,'btn '+(idx===i?'primary':''),d.desc)).join('')+
     '<span>'+ (idx<0?'自选队 · ':'' )+'均耗 '+(fordDraft.reduce((s,k)=>s+FORD_CARDS[k].cost,0)/8).toFixed(1)+'</span></div>'+
     '<div class="fc-draft">'+cards+'</div><p class="fc-help">'+(p.ready?'等同伴确认后一起出发。点队名看搭档的牌。':'上排 4 张先上手，点卡牌看招式、换牌或调顺序。')+'</p></article></div>'+
     '<div class="fc-endrow"><div class="fc-ready seat'+me+'">'+(me+1)+'P · '+choice+'</div><strong>＋</strong>'+
     (mate.ready?btn('fordTeam',name+' · '+status+ico('next',22),'fc-ready seat'+(1-me),'看同伴的卡组'):'<div class="fc-ready seat'+(1-me)+'">'+name+' · '+status+'</div>')+btn('fordRules',ico('book',30)+'玩法','plain')+
     '<i class="grow"></i>'+btn('fordReady',ready+ico(p.ready?'refresh':'check',32),'btn '+(p.ready?'green':'primary'))+'</div>';
 }
 panel.innerHTML='<section class="panel fc-prep-panel'+(editor?' fc-editing':'')+'"><div class="panel-head"><span class="stamp">'+ico('users')+
  '</span><h2>双桥攻城</h2><span class="fc-map-name'+(g.spicy?' hot':'')+'">'+(g.spicy?'加辣 · ':'')+'击溃菜猪堡垒</span><i class="grow"></i>'+btn('wardrobe',Art.tag('b'+p.look)+'换装','fair-look')+'<span class="fc-room-name">'+
  (net.practice?'陪练模式':'房间 '+esc(net.code))+'</span>'+circle('fordExit','close','退出')+'</div>'+body+'</section>';
 if(!editor){
   const icon=$('isleIcon').getContext('2d');
   icon.lineCap=icon.lineJoin='round';
   localDraw(icon,97,119,1.97,()=>islandEmblem(icon,g.theme,.36,false));
   if(p.ready)for(const el of panel.querySelectorAll('.fc-tile,.fc-preset button'))el.disabled=true;
   panel.querySelector('[data-do="fordReady"]').disabled=offline;
 }
}
let fordTeamKey='';
function fordTeam(){
 fordTeamKey='';
 dialog('fordTeam',net.practice?'陪练的卡组':'同伴的卡组','users',
   '<div id="fcPartner"></div><div class="row menu-foot"><p class="note">'+
   (game.play==='pick'?'点同伴的队名，就能查看对方的卡组。':net.practice?'练习已暂停。':'联机战斗继续进行。')+
   '</p><i class="grow"></i>'+btn('back','知道了','btn primary')+'</div>','fc-partner');
 fordTeamRows();
}
function fordTeamRows(){
 const a=game.players[1-me],key=a.deck.join()+a.ready;
 if(fordTeamKey===key)return;
 fordTeamKey=key;
 const herd=game.schedule.visitors;
 $('fcPartner').innerHTML='<h3>手牌在前，后四张按顺序补上</h3>'+
   '<section class="fc-lineup">'+a.deck.map((k,i)=>'<div class="fc-tile'+(i>3?' reserve':'')+'">'+fordPrint(k,false)+'</div>').join('')+
   '</section><div class="fc-intel"><b>本局特勤</b>'+
   herd.map(k=>'<span>'+Art.tag('e'+k+'_0')+CAST[k].name+'</span>').join('')+
   '</div><div class="fc-intel"><b>守城援军</b>'+Art.tag('e8_0')+
   '南瓜猪王走'+(game.finalLane?'下桥':'上桥')+'，第 6 波或敌堡剩 55% 耐久时出动。</div>';
}
function fordRules(){
 const prior=modal;
 dialog('fordRules','双桥攻城 · 两人同队','book',
 '<div class="fc-rule-list">'+[
   ['egg0','破堡才算赢','守住左侧蛋堡。拆一座敌哨就能进攻右侧堡垒，拆两座解除全部护甲。击退猪王只会装满两门炮。'],
   ['p55','拖牌出兵','拖到草地或先点牌再点战场。两人各自回甘露，第 5 波起翻倍。空手点地标呼叫，点旗标回应。'],
   ['b10','中岛包抄','行军牌拖到中岛上半或下半，夺岛后从对应桥头包抄。占领前点求援可让自己的夺岛队改道。'],
   ['b9',ISLANDS[game.theme].name+' · 合作机关','夺下中岛后，6 秒内各点自己的拉环。'+ISLANDS[game.theme].tip+'。超时可再拉，岛上有敌人时先清场。'],
   ['comet','蛋黄炮 · 双人连炮','把左下的炮拖到目标，搭档在 4.5 秒内瞄同一圈可连炮。红圈出现时，炮击或用薄荷霜打断敌堡。'],
   ['p'+TYPES.train,'护送攻城车','拆哨后双方各得 2 甘露，能到对岸出兵。车旁有同路宝宝才会走，两人一起送更快。撞门能让堡垒停火。'],
   ['e6_0','同路接力','一人出牌，搭档 3.6 秒内接同路可加速减伤、点灯。滚瓜来时同路接力或放灯龙拦截，各回 1 甘露。'],
   ['e8_0','四灯合击','同心四次，点右下放灯选路，搭档 5.5 秒内回应。选同路强攻，分选两路能一起守。超时不扣灯。']
 ].map(([key,label,tip])=>'<section>'+Art.tag(key)+'<div><b>'+label+'</b><p>'+tip+'</p></div></section>').join('')+'</div>'+
 '<div class="row menu-foot"><span class="note">'+(net.practice?'陪练可在菜单中暂停。':game.play==='pick'?'两人确认卡组后开始。':'联机对局继续进行。')+'</span><i class="grow"></i>'+btn('back','知道了','btn primary')+'</div>','fc-guide');
 backTo=prior;
}
function fordPause(){
 if(!game?.ford||game.finished)return;
 fordCancel();
 const practice=net.practice;
 dialog('fordPause',practice?'练习已暂停':'双桥攻城','users',
 '<div class="status-row">'+game.name+' · 第 '+Math.max(1,game.wave)+' 波<span>'+(practice?'电脑陪练':'房间 '+esc(net.code))+'</span></div>'+
 preferenceRows()+'<div class="pause-tools">'+btn('fordRules',ico('book')+'玩法说明','btn')+
 (practice?btn('fordRestart',ico('refresh')+'重选卡组','btn'):btn('copyCode',ico('copy')+'复制房间码','btn'))+'</div>'+
 '<p class="note">'+(practice?'练习可收集印章，不会改变单人闯关进度。':'联机对局继续进行，离开前请先告诉同伴。')+'</p>'+
 '<div class="row menu-foot">'+btn('fordExit',ico('home',26)+(practice?'退出练习':'离开房间'),'btn danger')+
 '<i class="grow"></i>'+btn('back',ico('play',25)+'返回战场','btn primary')+'</div>','pause');
}
function fordResult(){
 const g=game,win=g.play==='win',practice=net.practice;
 const tips=!g.salvos?'把蛋黄炮拖向搭档的金圈，完成双人连炮。':
   !g.isle.uses?'把行军牌拖到中岛，抢下机关后一起拉环。':
   siegeArmor(g)>0?'先集中火力拆一路哨塔，沿这一路过河出牌。':
   !g.rams?'派宝宝到车旁。双方一起护送，车跑得更快。':
   !g.interrupts?'出现红圈时，向敌堡开炮打断反击。':'派盾手守住蛋堡，再派纸飞机去拆城。';
 const hint=win?(practice&&!fairPhotoData(g.theme)?.practice?'游记中保留了你和朋友的通关合照':'可在首页「双桥游记」保存合照'):tips;
 const marks=festivalTrophies(g)|siegeBadge(g);
 dialog('end',win?'菜猪堡垒攻破啦！':'蛋堡失守了',win?'heart':'flag',
  '<div class="fair-report">'+fairPicture(g.theme,g.players.map(p=>p.look),win)+
   '<section><h3>'+(win?(marks&8?'合作章 · '+SIEGE_BADGES[g.theme]:g.hp===FORD.egg?'完好守住蛋堡！':'成功击溃菜猪堡垒'):'敌堡还剩 '+Math.ceil(g.keep.hp*100/g.keep.max)+'%')+'</h3>'+
   '<p class="note">'+(g.spicy?'加辣挑战':'普通挑战')+'　·　'+fairClock(g.time)+'　·　蛋堡 '+g.hp+' / '+FORD.egg+'</p>'+
   fairTotals({kills:g.kills,links:g.players[0].links,duets:g.duets,stops:g.stops,salvos:g.salvos,rams:g.rams,uses:g.isle.uses,interrupts:g.interrupts})+
   '<div class="fair-seals">'+fairStampRow(marks,fairEarned)+'</div></section></div>'+
  '<div class="fair-scores">'+g.players.map((p,i)=>'<div>'+Art.tag('b'+p.look)+'<b>'+(i+1)+'P · '+(me===i?'我':practice?'陪练':'同伴')+'</b><span>出牌<b>'+p.played+'</b></span><span>伤害<b>'+p.damage+'</b></span><span>破城<b>'+p.siege+'</b></span><span>治疗<b>'+p.healed+'</b></span></div>').join('')+'</div>'+
  '<div class="row menu-foot">'+btn('leaveNow','返回首页','btn')+
  '<p class="note">'+hint+(practice?'':'<small id="voteText"></small>')+'</p><i class="grow"></i>'+
  btn(practice?'fordRestart':'again',ico('shuffle',26)+'换图再战','btn primary')+'</div>','fair-finish',fairEarned?'<span class="badge">获得新印章</span>':'','');
 if(!practice)syncVotes();
}
function fordMeter(id){
 return '<span class="fc-juice"><i id="'+id+'"></i><em></em></span>';
}
function fordHUD(){
 const g=game,p=g.players[me],mate=g.players[1-me];
 $('fordPrep').hidden=true;
 $('fordHUD').innerHTML='<div class="fc-top">'+
 '<div class="fc-glass fc-life">'+Art.tag('egg0')+'<b>蛋堡</b><strong id="fcHP"></strong><small>/ '+FORD.egg+'</small></div>'+
 '<div class="fc-glass fc-wave"><b id="fcWave"></b><span id="fcTicks">'+fordMeter('fcBossFill')+'<b id="castleLife"></b></span><strong id="fcTime"></strong></div>'+
 fairSeat(p)+
 circle('fordRules','book','玩法说明')+circle('sound',prefs.audio?'sound':'mute','声音开关')+circle('pause','options','战斗菜单')+'</div>'+
 '<div class="fc-bottom"><div class="fc-dock">'+
 btn('fordTeam','<span class="fc-teammate">'+(net.practice?'陪练':(2-me)+'P 队友')+fordDrop('')+'<b id="fcBuddyEnergy"></b>'+ico('next',20)+'</span><span id="fcBuddyCards"></span><span id="fcBuddyNote"></span>','fc-ally','查看同伴的手牌和来袭菜猪')+
 '<div class="fc-next"><small>下一张</small><span id="fcNext"></span></div>'+
 '<div class="fc-center"><div class="fc-hand" id="fcHand"></div><div class="fc-bar">'+fordDrop('')+'<b id="fcEnergy"></b>'+fordMeter('fcFill')+'<strong id="fcRate"></strong></div></div>'+
 '<div class="fc-ask" id="fcCommand"></div>'+
 '</div></div>'+siegeButtons()+fairBoard()+'<div id="fcRead" hidden></div><div id="fcOffline" hidden></div>';
 fordHand=fordPartnerHand=fordBar='';fordUpdate();
}
function fordUpdate(){
 const g=game;if(!g?.ford)return;
 if(g.play==='pick'){fordSetup(g);return}
 const p=g.players[me],mate=g.players[1-me],hand=p.deck.slice(0,5).join(),buddy=mate.deck.slice(0,4).join();
 if(hand!==fordHand){
   fordHand=hand;
   const root=$('fcHand');
   for(let s=0;s<4;s++){
     const k=p.deck[s],el=root.children[s];
     if(el&&+el.dataset.k===k)continue;
     const temp=document.createElement('template');
     temp.innerHTML=btn('fordCard:'+s,fordPrint(k,false),'fc-tile',fordTitle(k));
     const node=temp.content.firstChild;node.dataset.k=k;
     if(el)el.replaceWith(node);else root.append(node);
   }
   $('fcNext').innerHTML=fordPrint(p.deck[4],false);
 }
 if(fordPartnerHand!==buddy){
   fordPartnerHand=buddy;
   $('fcBuddyCards').innerHTML=mate.deck.slice(0,4).map(k=>Art.tag(fordIconKey(FORD_CARDS[k]),'',FORD_CARDS[k].name)).join('');
 }
 setText('fcHP',g.hp);
 const life=$('fcHP').parentNode;
 life.style.setProperty('--health',String(g.hp/FORD.egg));life.classList.toggle('hurt',g.hp<=FORD.egg*.42);
 siegeHUD(g,p,mate);
 setText('fcEnergy',Math.floor(p.nectar));
 setText('fcRate',g.rapid?'双倍甘露':'甘露');
 $('fcRate').classList.toggle('double',g.rapid);
 $('fcFill').style.width=(p.nectar*10)+'%';
 setText('fcBuddyEnergy',Math.floor(mate.nectar));
 const waiting=net.bad||!net.online[1-me];
 $('fcOffline').hidden=!waiting;
 if(waiting)setText('fcOffline',net.bad?'正在重连，暂时无法出牌…':'同伴暂时掉线，战局已暂停');
 const link=g.bonds.findIndex(b=>b.left>0&&b.owner!==me);
 const urgent=g.towers.slice(1,3).findIndex(t=>t.hp<1);
 if(modal==='fordTeam')fordTeamRows();
 setText('fcBuddyNote',link>=0?(link?'下路':'上路')+'可接力':g.bonds.some(b=>b.rally>0)?'同心加速中':g.time<10?'同路出牌可接力':urgent<0?(mate.load?'队友炮 '+Math.ceil(mate.load)+' 秒':'队友炮已就绪'):!g.towers[1].hp&&!g.towers[2].hp?'保护蛋堡':(urgent?'下路':'上路')+'需要支援');
 for(const [i,el] of [...$('fcHand').children].entries()){
   const cost=FORD_CARDS[p.deck[i]].cost;
   el.classList.toggle('dry',p.nectar<cost);
   el.style.setProperty('--empty',Math.max(0,100-p.nectar/cost*100).toFixed(1)+'%');
   el.classList.toggle('chosen',i===fordPick);
   el.setAttribute('aria-pressed',String(i===fordPick));
 }
 fairControls(g,p);
 const info=$('fcRead');info.hidden=fordPick<0;
 if(fordPick>=0){
   fairAimRead();
 }
}
