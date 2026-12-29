// Human teammates and practice use the same deal, draft and ready flow.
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
function fordPrint(k,role=true,rank=1){
 const a=FORD_CARDS[k],cls=a.spell?' fc-magic':a.post?' fc-post':a.hp>315?' fc-tank':'';
 return '<span class="fc-face'+cls+'" data-kind="'+a.id+'">'+Art.tag(fordIconKey(a),'fc-portrait')+fordDrop(a.cost)+
   (role?'<small>'+a.role+'</small>':'') +rankBadge(rank)+'<strong>'+a.name+'</strong></span>';
}
function fordTitle(k){const c=FORD_CARDS[k];return c.name+'，'+c.cost+' 甘露，'+c.tip}
// Keep card nodes stable while either player taps. Live teammate progress must
// never interrupt the next tap, reset focus or replay the entrance animation.
function fordPosition(i){return i<FORD.hand?'首发 '+(i+1):'候补 '+(i-FORD.hand+1)}
function fordSetup(g){
 const p=g.players[me],mate=g.players[1-me],panel=$('fordPrep'),offline=!net.online[1-me]||net.bad;
 const stamp=[g.seed,g.theme,g.spicy,p.ready,p.look,offline,net.bad].join('/');
 const changed=fordStamp!==stamp||panel.hidden;
 if(changed){
   fordStamp=stamp;panel.hidden=false;fordDraftKey='';
   const title=g.spicy?'加辣 · 随机 15 选 10':'随机 15 选 10';
   panel.innerHTML='<section class="panel fc-prep-panel"><div class="panel-head"><span class="stamp">'+ico('users')+
    '</span><h2>双桥攻城</h2><span class="fc-map-name'+(g.spicy?' hot':'')+'">'+title+'</span><i class="grow"></i>'+
    '<span class="fc-room-name">'+(net.practice?'陪练模式':'房间 '+esc(net.code))+'</span>'+
    btn('fordRules',ico('book',30)+'玩法','plain')+btn('wardrobe',Art.tag('b'+p.look)+'换装','fair-look')+circle('fordExit','close','退出')+'</div>'+
    '<div class="fc-board"><div class="fc-brief">'+fairSetPiece(g)+'<section id="fcHint" aria-live="polite"></section></div>'+
    '<article class="fc-deal"><div class="fc-tools"><strong id="fcCount" aria-live="polite"></strong>'+
    '<span>按风格补齐</span>'+FORD_PLANS.map((d,i)=>btn('fordPreset:'+i,d.name,'fc-fill',d.name+'补齐，'+d.desc+'，保留已选牌')).join('')+
    btn('fordClear','清空','fc-clear','清空选牌，保留这 15 张候选牌')+'</div>'+
    '<div class="fc-pack">'+p.offer.map(k=>btn('fordTake:'+k,fordPrint(k,false)+'<em></em>','fc-tile',fordTitle(k))).join('')+'</div></article></div>'+
    '<div class="fc-endrow">'+btn('fordOrder','<span id="fcMyDraft"></span>'+ico('next',22),'fc-ready seat'+me)+
    btn('fordTeam','<span id="fcMateDraft"></span>'+ico('next',22),'fc-ready seat'+(1-me))+
    '<i class="grow"></i><span id="fcCost"></span>'+btn('fordReady','','btn primary')+'</div></section>';
   const icon=$('isleIcon').getContext('2d');
   icon.lineCap=icon.lineJoin='round';
   localDraw(icon,97,119,1.97,()=>islandEmblem(icon,g.theme,.36,false));
 }
 const key=[fordDraft.join(),fordPreview,mate.deck.length,mate.ready,fordWaiting].join('/');
 if(fordDraftKey===key)return;
 fordDraftKey=key;
 const lock=p.ready||fordWaiting||net.bad,full=fordDraft.length===FORD.deck;
 const count=fordDraft.length,label=net.practice?'陪练':(2-me)+'P';
 const avg=count?(fordDraft.reduce((s,k)=>s+FORD_CARDS[k].cost,0)/count).toFixed(1):'—';
 setText('fcCount','已选 '+count+' / '+FORD.deck);
 setText('fcCost','均耗 '+avg);
 setText('fcMyDraft',(me+1)+'P · '+(p.ready?'查看顺序':'调整顺序'));
 setText('fcMateDraft',label+' · '+(offline?'等待重连':mate.ready?'已就绪':mate.deck.length?'已选 '+mate.deck.length+'/10':'选牌中'));
 $('fcMyDraft').parentElement.disabled=!count;
 $('fcMateDraft').parentElement.disabled=!mate.deck.length;
 const ready=panel.querySelector('[data-do="fordReady"]');
 ready.disabled=offline||fordWaiting||!full;
 ready.classList.toggle('green',p.ready);
 ready.classList.toggle('primary',!p.ready);
 ready.textContent=offline?'等待重连':fordWaiting?'确认中…':p.ready?'取消准备':!full?'还差 '+(FORD.deck-count)+' 张':net.practice?'开始练习':'准备好了';
 panel.querySelector('.fc-clear').disabled=lock||!count;
 for(const el of panel.querySelectorAll('.fc-fill'))el.disabled=lock||full;
 for(const [i,el] of panel.querySelectorAll('.fc-pack button').entries()){
   const k=p.offer[i],q=FORD_CARDS[k],slot=fordDraft.indexOf(k),taken=slot>=0,lead=taken&&slot<FORD.hand;
   const place=taken?fordPosition(slot):q.role;
   el.classList.toggle('in-deck',taken);el.classList.toggle('lead',lead);
   el.classList.toggle('outside',full&&!taken);
   el.setAttribute('aria-pressed',String(taken));
   el.setAttribute('aria-label',fordTitle(k)+'，'+place);
   el.querySelector('em').textContent=place;
   el.disabled=lock;
 }
 const card=FORD_CARDS[fordPreview];
 const noLead=full&&!fordDraft.slice(0,FORD.hand).some(k=>FORD_CARDS[k].speed);
 const info=p.ready?['卡组已锁定','等搭档准备好就出发。要换牌，先取消准备。']:
   card?[card.name+' · '+card.role,card.tip]:
   full?['已选好 10 张','点已选牌可以移除。点下方「调整顺序」安排首发。']:
   ['先选 4 张首发','点牌加入，再点移除。后 6 张按选牌顺序补上。'];
 $('fcHint').innerHTML='<header><b>'+info[0]+'</b>'+btn('fordBookOpen:'+(card?.k??fordDraft[0]??p.offer[0]),'★ 升星图鉴','study-link','查看本局 15 张牌的星级、技能与配合技巧')+'</header><p>'+info[1]+'</p>';
 if(noLead&&!p.ready)setText('fcCost','首发缺行军牌');
}
let fordDraftKey='',fordWaiting=false;
let fordOrderKey='';
function fordOrder(){
 const pick=game.play==='pick';
 if(game.finished||pick&&!fordDraft.length)return;
 if(!pick)fordCancel();
 fordEdit=-1;fordOrderKey='';
 dialog('fordOrder',pick?'我的出牌顺序':'本局卡组 · 10 张','users','<div id="fcOrder"></div><div class="row menu-foot"><p id="fcOrderTip" class="note"></p>'+
   '<i class="grow"></i>'+btn('back',pick?'完成':'返回战场','btn primary')+'</div>','fc-partner fc-sort');
 fordOrderRows();
}
function fordOrderRows(){
 const p=game.players[me],pick=game.play==='pick',locked=!pick||p.ready||fordWaiting||net.bad;
 const list=pick?fordDraft:p.deck,key=[list.join(),fordEdit,locked,p.ranks.join('')].join('/');
 if(fordOrderKey===key)return;
 fordOrderKey=key;
 const rule=pick?'前 4 张首发，后 6 张按序补牌。打出的牌回到队尾。':'前 4 张是手牌。每打出一张，就从后 6 张中按顺序补一张。';
 $('fcOrder').innerHTML='<h3>'+rule+'</h3><div class="fc-sequence">'+Array.from({length:FORD.deck},(_,i)=>{
   const k=list[i],first=i<FORD.hand;
   const place=pick?fordPosition(i):first?'手牌 '+(i+1):i===FORD.hand?'下一张':fordPosition(i);
   if(k==null)return '<div class="fc-empty">'+place+'</div>';
   const cls='fc-tile in-deck'+(first?' lead':'')+(fordEdit===i?' chosen':'');
   const face=fordPrint(k,false,p.ranks[k])+'<em>'+place+'</em>';
   return locked?'<div class="'+cls+'">'+face+'</div>':btn('fordShift:'+i,face,cls,place+'，'+fordTitle(k));
 }).join('')+'</div>';
 setText('fcOrderTip',!pick?(net.practice?'练习已暂停。':'联机战斗继续进行。'):net.bad?'正在重连…':
   locked?'取消准备后可调换顺序。':fordEdit<0?'依次点两张牌，交换它们的位置。':'再点一张，与「'+FORD_CARDS[fordDraft[fordEdit]].name+'」交换位置。');
}
let fordTeamKey='';
function fordTeam(){
 fordTeamKey='';
 dialog('fordTeam',net.practice?'陪练的卡组':'同伴的卡组','users',
   '<div id="fcPartner"></div><div class="row menu-foot"><p class="note">'+
   (game.play==='pick'?'同步显示搭档的选择，可随时返回继续选牌。':net.practice?'练习已暂停。':'联机战斗继续进行。')+
   '</p><i class="grow"></i>'+btn('back','知道了','btn primary')+'</div>','fc-partner');
 fordTeamRows();
}
function fordTeamRows(){
 const a=game.players[1-me],key=a.deck.join()+a.ready+a.ranks.join('');
 if(fordTeamKey===key)return;
 fordTeamKey=key;
 const herd=game.schedule.visitors;
 const status=game.play!=='pick'?'当前手牌':a.ready?'已就绪':'选牌中 · '+a.deck.length+' / '+FORD.deck;
 $('fcPartner').innerHTML='<h3>'+status+'　·　前 4 张在手，后 6 张依次补上</h3>'+
   '<section class="fc-lineup">'+Array.from({length:FORD.deck},(_,i)=>a.deck[i]==null?'<div class="fc-empty">'+(i+1)+'</div>':
     '<div class="fc-tile'+(i>=FORD.hand?' reserve':'')+'">'+fordPrint(a.deck[i],false,a.ranks[a.deck[i]])+'</div>').join('')+
   '</section><div class="fc-intel"><b>本局特勤</b>'+
   herd.map(k=>'<span>'+Art.tag('e'+k+'_0')+CAST[k].name+'</span>').join('')+
   '</div><div class="fc-intel"><b>守城援军</b>'+Art.tag('e8_0')+
   '南瓜猪王走'+(game.finalLane?'下桥':'上桥')+'，第 6 波或敌堡剩 55% 耐久时出动。</div>';
}
function fordRules(){
 const prior=modal;
 dialog('fordRules','双桥攻城 · 两人同队','book',
 '<div class="fc-rule-list">'+[
   ['egg0','破堡才算赢','保护左侧蛋堡。拆一座敌哨就能攻右侧堡垒，拆两座破甲。击退猪王能装满两门炮。'],
   ['p55','拖牌出兵','拖到草地，或点牌再点落点。第 5 波甘露翻倍，第 6 波双方建筑多受 45% 伤害。'],
   ['b10','弹弓岛 · 拖行军牌进圈','拖到上半或下半，夺岛后从对应桥头出击。菜猪抢下会倒数投弹，派人登岛能暂停倒数。'],
   ['b9','一人选路，另一人选蛋','占岛后瞄准，搭档 6 秒内选蛋。本图额外效果为'+ISLANDS[game.theme].tip+'。'],
   ['b1','破城蛋 / 救援蛋','破城蛋让敌哨停火，8 秒内可在金圈空降。救援蛋修复哨塔和蛋堡，为同路宝宝回血加速。'],
   ['b6','本局升星','首次同心、击退每 5 只猪、发射都各得 1 星。左上角花自己的星，三星解锁新招。'],
   ['comet','蛋黄炮 · 双人连炮','左下角拖炮瞄准，搭档 4.5 秒内击中同一圈可连炮。炮击或用薄荷霜可打断敌堡反击。'],
   ['p'+TYPES.train,'护送攻城车','拆哨后各得 2 甘露，能在对岸出兵。车旁有同路宝宝才会走，一起送更快。撞门可停火。'],
   ['e6_0','同路接力','两人 3.6 秒内接同路牌可加速减伤、点灯。接力或放灯龙拦下滚瓜，各回 1 甘露。'],
   ['e8_0','四灯合击','同心四次，点右下放灯选路，搭档 5.5 秒内回应。选同路强攻，分选两路能一起守。超时不扣灯。']
 ].map(([key,label,tip])=>'<section>'+Art.tag(key)+'<div><b>'+label+'</b><p>'+tip+'</p></div></section>').join('')+'</div>'+
 '<div class="row menu-foot"><span class="note">'+(game.play==='pick'?'各自 15 选 10，前 4 张首发，后 6 张依次补位。':net.practice?'陪练可在菜单中暂停。':'联机对局继续进行。')+'</span><i class="grow"></i>'+btn('back','知道了','btn primary')+'</div>','fc-guide');
 backTo=prior;
}
function fordPause(){
 if(!game?.ford||game.finished)return;
 fordCancel();
 const practice=net.practice;
 dialog('fordPause',practice?'练习已暂停':'双桥攻城','users',
 '<div class="status-row">'+game.name+' · 第 '+Math.max(1,game.wave)+' 波<span>'+(practice?'电脑陪练':'房间 '+esc(net.code))+'</span></div>'+
 preferenceRows()+'<div class="pause-tools">'+btn('fordRules',ico('book')+'玩法说明','btn')+
 (practice?btn('fordRestart',ico('refresh')+'重新发牌','btn'):btn('copyCode',ico('copy')+'复制房间码','btn'))+'</div>'+
 '<p class="note">'+(practice?'练习可收集印章，不会改变单人闯关进度。':'联机对局继续进行，离开前请先告诉同伴。')+'</p>'+
 '<div class="row menu-foot">'+btn('fordExit',ico('home',26)+(practice?'退出练习':'离开房间'),'btn danger')+
 '<i class="grow"></i>'+btn('back',ico('play',25)+'返回战场','btn primary')+'</div>','pause');
}
function fordResult(){
 const g=game,win=g.play==='win',practice=net.practice;
 const tips=!g.salvos?'把蛋黄炮拖向搭档的金圈，完成双人连炮。':
   !g.isle.uses?'行军牌拖到岛上。一人选路，另一人选蛋。':
   siegeArmor(g)>0?'先集中火力拆一路哨塔，沿这一路过河出牌。':
   !g.players[me].ranks.includes(3)?'试试把常用宝宝升到三星，解锁新技能。':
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
  '<div class="fair-scores">'+g.players.map((p,i)=>'<div>'+Art.tag('b'+p.look)+'<b>'+(i+1)+'P · '+(me===i?'我':practice?'陪练':'同伴')+'</b><span>出牌<b>'+p.played+'</b></span><span>伤害<b>'+p.damage+'</b></span><span>破城<b>'+p.siege+'</b></span><span>治疗<b>'+p.healed+'</b></span><span>三星<b>'+p.ranks.filter(r=>r===3).length+'</b></span></div>').join('')+'</div>'+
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
 btn('fordOrder','<small>下一张'+ico('next',18)+'</small><span id="fcNext"></span>','fc-next','查看本局 10 张牌及补牌顺序')+
 '<div class="fc-center"><div class="fc-hand" id="fcHand"></div><div class="fc-bar">'+fordDrop('')+'<b id="fcEnergy"></b>'+fordMeter('fcFill')+'<strong id="fcRate"></strong></div></div>'+
 '<div class="fc-ask" id="fcCommand"></div>'+
 '</div></div>'+siegeButtons()+studyButtons()+fairBoard()+'<div id="fcRead" hidden></div><div id="fcOffline" hidden></div>';
 studyClear();fordHand=fordPartnerHand=fordBar='';fordUpdate();
}
function fordUpdate(){
 const g=game;if(!g?.ford)return;
 if(g.play==='pick'){fordSetup(g);return}
 const p=g.players[me],mate=g.players[1-me],hand=p.deck.slice(0,5).map(k=>k+'-'+p.ranks[k]).join(),buddy=mate.deck.slice(0,4).join();
 if(hand!==fordHand){
   fordHand=hand;
   const root=$('fcHand');
   for(let s=0;s<4;s++){
     const k=p.deck[s],el=root.children[s];
     if(el&&+el.dataset.k===k&&+el.dataset.rank===p.ranks[k])continue;
     const temp=document.createElement('template');
     temp.innerHTML=btn('fordCard:'+s,fordPrint(k,false,p.ranks[k]),'fc-tile',fordTitle(k)+'，'+p.ranks[k]+' 星');
     const node=temp.content.firstChild;node.dataset.k=k;node.dataset.rank=p.ranks[k];
     if(el)el.replaceWith(node);else root.append(node);
   }
   $('fcNext').innerHTML=fordPrint(p.deck[4],false,p.ranks[p.deck[4]]);
 }
 if(fordPartnerHand!==buddy){
   fordPartnerHand=buddy;
   $('fcBuddyCards').innerHTML=mate.deck.slice(0,4).map(k=>Art.tag(fordIconKey(FORD_CARDS[k]),'',FORD_CARDS[k].name)).join('');
 }
 setText('fcHP',g.hp);
 const life=$('fcHP').parentNode;
 life.style.setProperty('--health',String(g.hp/FORD.egg));life.classList.toggle('hurt',g.hp<=FORD.egg*.42);
 studyUpdate(g,p);siegeHUD(g,p,mate);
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
 if(modal==='fordOrder')fordOrderRows();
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
