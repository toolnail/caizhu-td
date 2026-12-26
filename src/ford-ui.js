// Shared by the real room and local practice. Editors only change the
// local draft. The room validates and locks cards when both players ready up.
let fordPick=-1,fordDrag=null,fordDraft=[],fordEdit=-1,fordStamp='',fordBar='',fordHand='',fordPartnerHand='',fordLock=0;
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
 return '<span class="fc-face'+cls+'">'+Art.tag(fordIconKey(a),'fc-portrait')+fordDrop(a.cost)+
   (role?'<small>'+a.role+'</small>':'')+'<strong>'+a.name+'</strong></span>';
}
function fordTitle(k){const c=FORD_CARDS[k];return c.name+'，'+c.cost+' 甘露，'+c.tip}
function fordMatch(deck){return FORD_DECKS.findIndex(d=>d.cards.every((k,i)=>k===deck[i]))}
function fordSetup(g){
 const p=g.players[me],mate=g.players[1-me],panel=$('fordPrep'),offline=!net.online[1-me]||net.bad;
 const stamp=[p.ready,mate.ready,mate.deck.join(),p.look,mate.look,fordDraft.join(),fordEdit,offline].join('/');
 if(fordStamp===stamp&&!panel.hidden)return;
 fordStamp=stamp;panel.hidden=false;
 const idx=fordMatch(fordDraft),peer=fordMatch(mate.deck);
 const editor=fordEdit>=0,card=FORD_CARDS[fordDraft[fordEdit]];
 const name=net.practice?'陪练':(2-me)+'P 队友';
 const choice=idx<0?'自选队':FORD_DECKS[idx].name;
 const status=offline?'等待重连':!mate.ready?'选牌中':(peer<0?'自选队':FORD_DECKS[peer].name)+'已就绪';
 const ready=p.ready?'取消准备':net.practice?'开始练习':'准备好了';
 let body;
 if(editor){
   body='<div class="fc-edit-row">'+btn('fordCloseEdit',ico('back',26)+'返回卡组','btn xs')+
     '<b>'+card.name+' · '+card.role+'</b><span>'+card.tip+'</span></div>'+
     '<div class="fc-library">'+FORD_CARDS.map((q,k)=>{
       const slot=fordDraft.indexOf(k);
       return btn('fordSwap:'+k,fordPrint(k,slot<0)+(slot<0?'':'<em>'+(slot===fordEdit?'当前':'第 '+(slot+1)+' 张')+'</em>'),
         'fc-tile'+(slot===fordEdit?' chosen':''),fordTitle(k));
     }).join('')+'</div>'+
     '<div class="fc-endrow"><b>替换第 '+(fordEdit+1)+' 张</b><span>点选新牌替换，选已带的牌可互换顺序。至少保留 4 张行军牌。</span></div>';
 }else{
   const cards=fordDraft.map((k,i)=>btn('fordEdit:'+i,fordPrint(k),'fc-tile',fordTitle(k))).join('');
   body='<div class="fc-board"><aside class="fc-manual">'+
     '<div class="fc-party">'+Art.tag('b'+p.look)+Art.tag('egg0')+Art.tag('b'+mate.look)+'</div>'+
     '<h3>一起守住蛋堡</h3><p>拖牌到左岸，宝宝会自动过桥。两人都能守上、下两路。</p>'+
     '<p>同路接力触发<b>同心</b>，拆掉哨塔就能过河出牌。</p>'+
     '<div class="fc-boss">'+Art.tag('e8_0')+'<span>第 6 波<br><b>击退南瓜猪王</b></span></div></aside>'+
     '<article><div class="fc-preset">'+FORD_DECKS.map((d,i)=>btn('fordPreset:'+i,d.name,'btn '+(idx===i?'primary':''),d.desc)).join('')+
     '<span>'+ (idx<0?'自选队 · ':'' )+'均耗 '+(fordDraft.reduce((s,k)=>s+FORD_CARDS[k].cost,0)/8).toFixed(1)+'</span></div>'+
     '<div class="fc-draft">'+cards+'</div><p class="fc-help">'+(p.ready?'准备就绪，等同伴确认后一起出发。':'上排 4 张先上手，点卡牌看招式、换牌或调整顺序。')+'</p></article></div>'+
     '<div class="fc-endrow"><div class="fc-ready seat'+me+'">'+(me+1)+'P · '+choice+'</div><strong>＋</strong>'+
     (mate.ready?btn('fordTeam',name+' · '+status+ico('next',22),'fc-ready seat'+(1-me),'看同伴的卡组'):'<div class="fc-ready seat'+(1-me)+'">'+name+' · '+status+'</div>')+btn('fordRules',ico('book',30)+'玩法','plain')+
     '<i class="grow"></i>'+btn('fordReady',ready+ico(p.ready?'refresh':'check',32),'btn '+(p.ready?'green':'primary'))+'</div>';
 }
 panel.innerHTML='<section class="panel fc-prep-panel"><div class="panel-head"><span class="stamp">'+ico('users')+
  '</span><h2>双桥合战</h2><span class="fc-map-name">'+g.name+'</span><i class="grow"></i><span class="fc-room-name">'+
  (net.practice?'陪练模式':'房间 '+esc(net.code))+'</span>'+circle('fordExit','close','退出')+'</div>'+body+'</section>';
 if(!editor){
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
   '</div><div class="fc-intel"><b>第 6 波</b>'+Art.tag('e8_0')+
   '南瓜猪王走'+(game.finalLane?'下桥':'上桥')+'，半血时会叫来两名护卫。</div>';
}
function fordRules(){
 const prior=modal;
 dialog('fordRules','双桥合战 · 两人同队','book',
 '<div class="fc-rule-list">'+[
   ['egg0','守蛋堡，打猪王','左边的蛋堡由你们共同守护。击退第 6 波的南瓜猪王就赢，蛋堡归零则两人一起失败。'],
   ['p55','拖牌出兵','甘露各自恢复，最多 10 点，第 5 波开始翻倍。将牌拖到亮起的草地，或点牌再点战场。法术可跨河。'],
   ['b10','同路接力','一人出牌后，另一人在 3.6 秒内接同一路，这一路的宝宝会加速、减伤 4.5 秒。缺人时点右下角求援。'],
   ['e6_0','拆塔过河','推倒猪哨塔后，两人各得 2 点甘露并能在该路东岸出牌。冲过猪门的宝宝返回，为本路哨塔或蛋堡补 25 耐久。']
 ].map(([key,label,tip])=>'<section>'+Art.tag(key)+'<div><b>'+label+'</b><p>'+tip+'</p></div></section>').join('')+'</div>'+
 '<div class="row menu-foot"><span class="note">'+(net.practice?'陪练可在菜单中暂停。':game.play==='pick'?'两人确认卡组后开始。':'联机对局继续进行。')+'</span><i class="grow"></i>'+btn('back','知道了','btn primary')+'</div>','fc-guide');
 backTo=prior;
}
function fordPause(){
 if(!game?.ford||game.finished)return;
 fordCancel();
 const practice=net.practice;
 dialog('fordPause',practice?'练习已暂停':'双桥合战','users',
 '<div class="status-row">'+game.name+' · 第 '+Math.max(1,game.wave)+' 波<span>'+(practice?'电脑陪练':'房间 '+esc(net.code))+'</span></div>'+
 preferenceRows()+'<div class="pause-tools">'+btn('fordRules',ico('book')+'玩法说明','btn')+
 (practice?btn('fordRestart',ico('refresh')+'重选卡组','btn'):btn('copyCode',ico('copy')+'复制房间码','btn'))+'</div>'+
 '<p class="note">'+(practice?'练习不会改变闯关存档或战绩。':'联机对局继续进行，离开前请先告诉同伴。')+'</p>'+
 '<div class="row menu-foot">'+btn('fordExit',ico('home',26)+(practice?'退出练习':'离开房间'),'btn danger')+
 '<i class="grow"></i>'+btn('back',ico('play',25)+'返回战场','btn primary')+'</div>','pause');
}
function fordResult(){
 const g=game,win=g.play==='win',practice=net.practice;
 const sec=Math.floor(g.time);
 dialog('end',win?'守住蛋堡啦！':'菜猪抢走咸鸭蛋了',win?'heart':'flag',
  '<div class="result-body">'+Art.tag(win?'egg0':'e8_0','result-art')+'<div><h3>'+g.name+' · 第 '+g.wave+' 波</h3>'+
  '<p class="note">'+Math.floor(sec/60)+' 分 '+sec%60+' 秒　·　'+(win?'两个人一起击退了南瓜猪王！':'试试让盾手在前，投手和医师跟上。')+'</p>'+
  '<div class="row book-stats"><span>击退<b>'+g.kills+' 只</b></span><span>同心<b>'+g.players[0].links+' 次</b></span><span>蛋堡<b>'+g.hp+'</b></span></div></div></div>'+
  '<div class="duo-result">'+g.players.map((p,i)=>'<p><b>'+(i+1)+'P · '+(me===i?'我':practice?'陪练':'同伴')+'</b>　出牌 '+p.played+' 次　伤害 '+p.damage+'　治疗 '+p.healed+'</p>').join('')+'</div>'+
  (practice?'':'<p id="voteText" class="note"></p>')+'<div class="row menu-foot">'+btn('leaveNow','返回首页','btn')+
  '<i class="grow"></i>'+btn(practice?'fordRestart':'again',ico('shuffle',26)+'换图再战','btn primary')+'</div>','result','','');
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
 '<div class="fc-glass fc-wave"><b id="fcWave"></b><span id="fcTicks"></span><strong id="fcTime"></strong></div>'+
 '<div class="fc-glass fc-seat">'+Art.tag('b'+p.look)+'<b class="seat'+me+'">'+(me+1)+'P</b> '+(net.practice?'练习':'同队')+'</div>'+
 circle('fordRules','book','玩法说明')+circle('sound',prefs.audio?'sound':'mute','声音开关')+circle('pause','options','战斗菜单')+'</div>'+
 '<div class="fc-bottom"><div class="fc-dock">'+
 btn('fordTeam','<span class="fc-teammate">'+(net.practice?'陪练':(2-me)+'P 队友')+fordDrop('')+'<b id="fcBuddyEnergy"></b>'+ico('next',20)+'</span><span id="fcBuddyCards"></span><span id="fcBuddyNote"></span>','fc-ally','查看同伴的手牌和来袭菜猪')+
 '<div class="fc-next"><small>下一张</small><span id="fcNext"></span></div>'+
 '<div class="fc-center"><div class="fc-hand" id="fcHand"></div><div class="fc-bar">'+fordDrop('')+'<b id="fcEnergy"></b>'+fordMeter('fcFill')+'<strong id="fcRate"></strong></div></div>'+
 '<div class="fc-ask">'+[0,1].map(i=>btn('fordPing:'+i,ico('up',30)+(i?'下路':'上路')+'求援','btn')).join('')+'</div>'+
 '</div></div><div id="fcRead" hidden></div><div id="fcOffline" hidden></div>';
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
 const boss=g.chief;
 setText('fcHP',g.hp);
 setText('fcWave',g.play==='ready'?'准备出发':'第 '+g.wave+' / 6 波');
 const bar=g.wave+':'+!!boss;
 if(fordBar!==bar){
   $('fcTicks').innerHTML=boss?fordMeter('fcBossFill'):Array.from({length:6},(_,i)=>'<i class="'+(i<g.wave?'done':'')+'"></i>').join('');
   fordBar=bar;
 }
 if(boss)$('fcBossFill').style.width=(100*boss.hp/boss.max)+'%';
 const kingSoon=g.wave===5&&g.left<=9;
 setText('fcTime',g.finished?g.play==='win'?'守住啦':'蛋堡失守':g.play==='ready'?Math.ceil(g.prep)+' 秒 · 可布阵':
   boss?'猪王 '+Math.ceil(boss.hp*100/boss.max)+'%':kingSoon?'猪王将走'+(g.finalLane?'下桥':'上桥'):g.wave<6?'下波 '+Math.ceil(g.left)+' 秒':(g.finalLane?'下桥':'上桥')+' · 猪王来袭');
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
 setText('fcBuddyNote',link>=0?(link?'下路':'上路')+'可接力':g.bonds.some(b=>b.rally>0)?'同心加速中':g.time<10?'同路出牌可接力':urgent<0?'看牌和敌情':!g.towers[1].hp&&!g.towers[2].hp?'保护蛋堡':(urgent?'下路':'上路')+'需要支援');
 for(const [i,el] of [...$('fcHand').children].entries()){
   el.classList.toggle('dry',p.nectar<FORD_CARDS[p.deck[i]].cost);
   el.classList.toggle('chosen',i===fordPick);
   el.setAttribute('aria-pressed',String(i===fordPick));
 }
 const info=$('fcRead');info.hidden=fordPick<0;
 if(fordPick>=0){
   const card=FORD_CARDS[p.deck[fordPick]];
   setText('fcRead',card.name+' · '+(card.spell?'全场施放':card.post?'原地驻守':'亮区出兵')+'　'+card.tip);
 }
}
