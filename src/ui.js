// Combat controls stay in two narrow bands. No buttons cover the planting area.
let hudDirty=true,lastHUD=0,panelSignature='',lastWaveLabel='',calloutState='';
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let barObserver;
function renderHUD(){
 const m=game.m,callout=$('callout');
 barObserver?.disconnect();
 $('battle').classList.toggle('on-road',!!game.cart);
 $('hud').innerHTML=`
 <div class="paper resources">
  ${btn('wardrobe',Art.tag('b'+game.players[me].look,'card-face'),'avatar','咸鸭蛋 · 选择应援搭档')}
  <div class="row hp">${Art.tag('heart')}<b id="hp"></b><small>/${MAXHP}</small></div>
  <i class="sep"></i><div class="row money">${Art.tag('coin')}<b id="gold"></b></div>
 </div>
 <div class="paper wave" id="waveBar" ${game.cart?'data-do="tripHelp" tabindex="0" role="button" aria-label="查看护送玩法"':''}>
   <div class="wave-numbers"><span id="mapName"></span><span id="waveLabel"></span><span class="wave-note" id="waveNote"></span></div>
   <div class="progress"><i id="progress"></i></div>
   ${game.cart?'<div class="route-info"><b id="stops"></b><span id="tripHint"></span></div>':''}
 </div>
 <div class="row combat-tools">
  ${game.duo?'<span class="badge" id="connStatus"></span>':btn('speed',prefs.speed+'×','circle speed','切换倍速 F')}
  ${circle('guide','book','菜园图鉴 B')}
  ${circle('sound',prefs.audio?'sound':'mute','声音 M')}
  ${circle('pause',game.duo?'options':'pause',game.duo?'联机菜单，战斗继续':'暂停与设置')}
 </div>`;
 $('battle').classList.toggle('two-player',game.duo);
 (handheld?$('waveBar'):$('battle')).appendChild(callout);
 // Anchor temporary notifications over the header, never over a planting row.
 if(handheld){
   const bar=$('waveBar'),msg=$('msg');
   const measure=()=>{
     msg.style.setProperty('--bar-x',(bar.offsetLeft+$('hud').offsetLeft)+'px');
     msg.style.setProperty('--bar-width',bar.offsetWidth+'px');
   };
   measure();
   if(typeof ResizeObserver==='function'){barObserver=new ResizeObserver(measure);barObserver.observe(bar)}
 }
 $('tray').classList.toggle('duo',game.duo);
 const switcher=game.duo?'':btn('groups','<span id="groupLabel"></span>'+ico('next',28),'btn green group-select','切换炮塔分类');
 const deck=game.duo?`<button class="paper friend" type="button" data-do="buddy" aria-label="查看队友的五座炮塔">
 <span class="friend-cap"><span id="allyLook"></span><span>队友</span></span><span class="coins">${Art.tag('coin')}<b id="ally"></b></span>
 <span class="their-cards">${game.hands[1-me].map(k=>Art.tag('p'+k,'tiny')).join('')}</span>
 <span class="buddy-link">看牌 ${ico('next',20)}</span></button>
 <div class="coop-actions">${btn('gift',ico('gift',36)+'<span>送 50</span>','btn primary','送给队友 50 金币')}${btn('ping',ico('flag',37)+'<span>标记</span>','btn blue','标记需要支援的位置 R')}</div>`:
 btn('go','开始战斗','btn primary','开始战斗或选择自动出战')+'<small id="stageTag"></small>';
 $('tray').innerHTML=`<div class="rack">${switcher}<div id="cards"></div></div>
 <div class="controls">
 ${game.cart?'<button type="button" id="routeControl" class="tile route-key" data-do="road"></button>':''}
 <div id="skills">${SKILLS.map((s,i)=>btn('skill:'+i,Art.tag(i?'comet':'ice')+'<span>'+s.name+'</span><b></b><kbd>'+s.key+'</kbd>','tile skill',''+s.name+' '+s.key)).join('')}</div>
 <div class="actions" id="actions">${deck}</div></div>
 <div id="foldout" hidden></div>`;
 if(game.duo)$('hud').querySelector('.resources').insertAdjacentHTML('afterbegin','<span id="mySeat" class="seat'+me+'"></span>');
 renderCards();lastWaveLabel='';hudDirty=true;refreshHUD(true);setText('mapName',m.name);
}
function activePartners(){
 const live=game.players.map(p=>p.keeper??p.look);
 const pending=game.players.some((p,i)=>p.look!==live[i]);
 const text=live[0]===live[1]?HERO[live[0]].pass+'（同款只生效一次）':live.map(n=>HERO[n].pass).join('  ＋  ');
 return '共享　'+text+(pending?'　·　下波换装':'');
}
function showRack(ally=false){
 const pane=$('foldout');
 if(!pane.hidden){pane.hidden=true;return}
 const keep=point;
 clearSelection();point=keep;
 const items=ally?game.hands[1-me].map(k=>btn('readPlant:'+k,Art.tag('p'+k,'portrait')+'<span>'+TOWERS[k].name+'</span>'+coin(TOWERS[k].cost[0]),'tile buddy-card')):
 CATEGORIES.map((s,i)=>btn('tab:'+i,Art.tag('p'+(6*i),'portrait')+'<span>'+s+'</span>','tile group-tab'+(i===group?' green':'')));
 pane.className='paper '+(ally?'buddy-fold':'cat-fold');
 pane.innerHTML='<div class="row"><b class="grow">'+(ally?'队友的五张牌':'选择炮塔分类')+'</b>'+circle('fold','close','收起')+'</div><div class="rack-list">'+items.join('')+'</div>'+(ally?'<div id="teamTraits">'+activePartners()+'</div>':'');
 pane.hidden=false;
}
function renderCards(){
 setText('groupLabel',CATEGORIES[group]);
 const choices=game.duo?game.hands[me].map(k=>TOWERS[k]):TOWERS.slice(group*6,group*6+6);
 $('cards').innerHTML=choices.map((q,i)=>btn('card:'+q.k,`
 <kbd>${i+1}</kbd>${Art.tag('p'+q.k,'seed')}<span class="card-name">${q.name}</span>${game.duo?'<span class="card-tag">'+q.tag+'</span>':''}${coin(q.cost[0])}`,'tile seed-card',q.name+' · '+q.tag)).join('');
 for(const [i,b] of document.querySelectorAll('.group-tab').entries())b.setAttribute('aria-pressed',i===group);
 hudDirty=true;
}
function setText(id,v){const el=$(id);if(el&&el.textContent!==String(v))el.textContent=v}
function refreshHUD(force=false){
 if(!game)return;
 const now=performance.now();
 if(!force&&!hudDirty&&now-lastHUD<110)return;
 lastHUD=now;hudDirty=false;
 const p=game.players[me],m=game.m;
 const portrait=(el,i,who)=>{
   if(el.dataset.look===String(i))return;
   el.dataset.look=i;el.innerHTML=Art.tag('b'+i,el.id==='allyLook'?'tiny':'card-face',HERO[i].name);
   el.title=who+' · '+HERO[i].name;
 };
 portrait($('hud').querySelector('.avatar'),p.look,'更换装扮');
 setText('hp',game.hp);setText('gold',p.gold);
 $('hp').parentNode.classList.toggle('low',game.hp<=4);
 const label=game.shownWave+(game.endless?' 波':' / '+m.waves+' 波');
 if(label!==lastWaveLabel){setText('waveLabel',label);lastWaveLabel=label}
 const remain=Math.max(0,Math.ceil(game.plan.time-game.time));
 let noteText='';
 if(game.duo){
   const buddy=game.players[1-me];
   const state=net?.bad?'重连中':net?.online[1-me]?'双人联机':'同伴掉线';
   setText('connStatus',state==='双人联机'?(game.zone?'我守'+regionName(game,me):'全图共建'):state);
   $('connStatus').classList.toggle('offline',state!=='双人联机');
   $('connStatus').classList.toggle('seatB',!!game.zone&&me===1);
   setText('mySeat',(me+1)+'P');
   portrait($('allyLook'),buddy.look,'队友');
   setText('ally',buddy.gold);
   if(!$('foldout').hidden&&$('teamTraits'))setText('teamTraits',activePartners());
   $('actions').querySelector('[data-do="gift"]').disabled=p.gold<50||p.gift>0;
   $('actions').querySelector('[data-do="ping"]').classList.toggle('active',aim==='ping');
   noteText=game.play==='ready'?'布阵 '+Math.ceil(game.prep)+' 秒':game.wave<m.waves?'下波 '+remain+' 秒':'最后一波';
 }else{
   const go=$('actions').querySelector('button');
   const title=game.combat?(prefs.auto?'自动开':'自动关'):autoTimer>0?Math.ceil(autoTimer)+' 秒':'出战';
   if(go.dataset.label!==title){go.innerHTML=ico(game.combat?'refresh':'play',34)+title;go.dataset.label=title}
   go.classList.toggle('green',game.combat&&prefs.auto);
   setText('stageTag',game.endless?'无尽':MODES[game.mode].name);
   if(!game.combat)noteText=game.plan.boss?'首领来袭':'准备布阵';
   else noteText=(game.plan.boss?'首领 · ':'')+Math.max(0,game.foes.length+game.plan.events.length-game.pointer)+' 只';
 }
 setText('waveNote',noteText);
 $('waveNote').classList.toggle('urgent',game.plan.boss||game.duo&&remain<=4&&game.combat);
 $('progress').style.width=game.finished?'100%':(game.combat?Math.min(100,100*game.time/game.plan.time):game.duo?100*(PREP-game.prep)/PREP:0)+'%';
 for(const [j,b] of document.querySelectorAll('.seed-card').entries()){
   const k=Number(b.dataset.do.slice(5));
   b.classList.toggle('unavailable',!!game.buyError(k,me));
   b.classList.toggle('marked',picked===k);
 }
 const combo=game.combat&&!p.cd[1]&&game.foes.some(e=>game.willCombo(e,me));
 for(const [j,b] of document.querySelectorAll('.skill').entries()){
   const cd=p.cd[j],clock=b.querySelector('b'),seconds=cd>0?Math.ceil(cd)+'秒':'';
   if(clock.textContent!==seconds)clock.textContent=seconds;
   const progress=cd>0?Math.floor(100*clamp01(1-cd/game.skillCooldown(j))):100;
   if(b.dataset.recharge!==String(progress)){
     b.dataset.recharge=progress;b.style.setProperty('--recharge',progress+'%');
   }
   b.classList.toggle('cool',cd>0);b.classList.toggle('marked',aim==='cast'&&j===1);
   if(j===1){
     b.classList.toggle('combo',combo);
     const text=combo?'可合击':SKILLS[1].name,span=b.querySelector('span');
     if(span.textContent!==text)span.textContent=text;
   }
 }
 if(game.cart)journeyHUD(p);
 if(point&&game.placeError(point.x,point.y,me))point=null;
 $('tray').classList.toggle('choosing',!!point);
 const focus=game.focusFor(me),site=game.getSite(selected);
 const target=site?.object?site:focus;
 let info='';
 if(target?.object){
   const q=FEATURES[target.feature],count=game.shooters(me,target).length;
   const bonus=q.bounty+(game.hasKeeper(10)&&isObstacle(target)?12:0);
   const reward=game.duo?'各 +'+Math.ceil(bonus*.55):'+'+bonus;
   const note=isCamp(target)?q.tag+' · ':'';
   info=(focus===target?count+' 座集火 ':'')+q.name+'　'+note+Math.ceil(target.hp)+' / '+target.max+
       '　'+reward+' 金　'+(focus===target?'再点取消':'靠近后点它集火');
 }else if(target)info='集火 · '+CAST[target.skin].name+'　'+CAST[target.skin].tag+'　·　再点取消';
 const text=aim==='cast'?(combo?'流星瞄准冰冻目标　·　首次命中多 50% 伤害':'点战场选择流星落点'):bridgeText()||tripPrompt(site)||fieldPrompt()|| (aim==='ping'?'点战场提醒同伴':picked>=0?TOWERS[picked].name+' · '+TOWERS[picked].brief+'　点绿色加号放塔':point?'从左侧选一座炮塔　·　再点一次取消':routePin>=0?'正在查看 '+(routePin+1)+' 号路线':site&&!site.object?'':info||
   (!profile.learned&&!game.built&&game.play==='ready'?'选塔看可用空格　·　点障碍让炮塔集火':''));
 layoutHint(text,!!target);refreshPanel();
}
// On a phone a compact second line leaves the outside planting rows clear.
// Keep core wave and delivery numbers visible even while selecting a card.
function layoutHint(text,focus){
 if(handheld){
   const trip=game.cart,underAttack=trip&&(trip.halt||game.foes.some(e=>e.bite>0));
   if(picked>=0&&!aim)text=TOWERS[picked].name+' · '+TOWERS[picked].brief+'　点加号放塔';
   else if(!aim&&bridgePin<0&&routePin<0&&!focus&&!point&&!selected&&!underAttack){
     if(game.play==='ready'&&!game.wave){
       text=trip?(trip.road?'绕路可拿盾':'近路省推力')+'　·　点右侧切换路线　·　点桥看机关'
                :'选塔查看空位　·　点障碍清地　·　点桥看机关';
     }else if(!trip||!text.startsWith('点右侧'))text='';
   }
   if(text&&game.duo)text=text.replace(/分区防守 · 你守[^　]+　·　|全图共建　·　/,'');
   if(text&&text.length>27)text=text.replace(/　/g,' ').replace('靠近后点它集火','点它集火');
 }
 const bar=$('waveBar');
 bar.classList.toggle('with-hint',handheld&&!!text);
 if(text!==calloutState||$('callout').hidden!==!text){
   $('callout').textContent=text;$('callout').hidden=!text;calloutState=text;
 }
}
function positionPane(worldSite,pane){
 const s=boardPoint(worldSite);
 const above=s.y>373;
 // Adjacent before above/below on crowded maps. Keep the target and its progress visible.
 const width=pane.offsetWidth||378,h=pane.offsetHeight||240;
 const pad=handheld?((W-COLS*TILE*BOARD_SCALE)/2+6):136;
 pane.style.left=cap(s.x-width/2,pad,W-width-pad)+'px';
 let y=above?s.y-65-h:s.y+55;
 if(y<96||y+h>744){
   pane.style.left=cap(s.x+(s.x>W*.5?-width-65:65),pad,W-width-pad)+'px';
   y=cap(s.y-h*.54,96,744-h);
 }
 pane.style.top=y+'px';pane.style.bottom='auto';
}
function refreshPanel(){
 const s=game.getSite(selected),pane=$('panel');
 if(!s){
   pane.hidden=true;panelSignature='';selected=0;return;
 }
 if(s.object){pane.hidden=true;panelSignature="";return}
 const q=TOWERS[s.k],l=s.l,mine=s.owner===me,p=game.players[me];
 const signature=[s.id,l,s.mode,mine,num(s.hits),game.canUpgrade(s,me),s.web>0,s.jam>0,s.earned,s.energy,s.neighbors,s.stock,p.moves,s.paired,s.perk,game.radius(s),game.refund(s),game.attackPower(s)].join('/');
 if(signature===panelSignature&&!pane.hidden)return;
 const prev=panelSignature;panelSignature=signature;
 const detail=(s.moon>0?'月蚀 · 射程 -24%':s.rime>0?'霜羽 · 攻速降低':s.web>0?'毛线缠绕':s.jam>0?'震晕中':s.k===TYPES.sun?'已产 '+s.earned+' 金':s.k===TYPES.peach?'养分 '+s.energy+'/'+(28-5*l):
 s.k===TYPES.canola?'邻种 '+s.neighbors+'/6':s.k===TYPES.potato||s.k===TYPES.tea?'储备 '+s.stock:'伤害 '+num(s.hits));
 // Keep the buttons stable under the pointer as damage changes.
 if(prev.split('/').slice(0,4).join('/')===signature.split('/').slice(0,4).join('/')&&
    prev.split('/').slice(-6).join('/')===signature.split('/').slice(-6).join('/')&&!pane.hidden){
   setText('towerDetail',detail);
   pane.querySelector('[data-do=upgrade]')?.classList.toggle('short',!game.canUpgrade(s,me));return;
 }
 pane.hidden=false;
 pane.innerHTML=`<div class="paper plant-panel"><div class="row">${Art.tag('p'+s.k,'portrait')}
 <div class="grow"><b>${q.name}　<em>${['一级','二级','满级'][l]}</em></b><small id="towerDetail">${detail}</small></div>
 ${circle('readPlant:'+s.k,'book','炮塔卡片',21)}${circle('clear','close','关闭',21)}</div>
 <p>${q.tip}</p><div class="statline">攻击 ${num(game.attackPower(s))}　间隔 ${(q.rate[l]/(1+s.perk)).toFixed(2)} 秒　射程 ${game.radius(s)}</div>
 ${game.duo?'<div class="paired-note '+(s.paired?'paired':'')+'">'+ico('users',17)+(s.paired?'相邻异种 · 已获 12% 攻击加成':'与队友在 166 步内放不同塔，攻击 +12%')+'</div>':''}
 ${mine&&game.cart?'<div class="row station-tools">'+btn('move',ico('shuffle',27)+'换防 ×'+p.moves,'btn blue')+'</div>':''}
 ${mine?`<div class="row tools">
 ${l<2?btn('upgrade',ico('up',18)+coin(q.cost[l+1]),'btn xs primary'+(!game.canUpgrade(s,me)?' short':''),'升级 U'):'<span class="tag">已满级</span>'}
 ${btn('mode',ico('target',18)+PRIORITY[s.mode],'btn xs green','切换目标优先级')}
 ${btn('sell',ico('shovel',20)+'+'+game.refund(s),'btn xs danger','出售此塔')}</div>`:'<div class="owner-note">同伴的炮塔 · 由对方管理</div>'}
 </div>`;
 positionPane(s,pane);
}
function showTip(action,el){
 if(el==null||modal||!game)return;
 const [a,i]=action.split(':'),k=Number(i);
 let html='';
 if(a==='card'){
   const t=TOWERS[k];
   html=`<div class="row">${Art.tag('p'+k,'thumb')}<b>${t.name}</b><span class="tag">${t.tag}</span><i class="grow"></i>${coin(t.cost[0])}</div><p>${t.tip}</p>
   <small>攻击 ${t.dmg[0]}　间隔 ${t.rate[0]} 秒　射程 ${game.baseRange(k)}</small>`;
 }else if(a==='skill'){
   const s=SKILLS[k];html=`<b>${s.name}</b>　${s.key}<p>${s.desc}</p><small>冷却 ${Math.ceil(game.skillCooldown(k))} 秒</small>`;
 }
 if(!html)return;
 const box=el.getBoundingClientRect(),p=toUI(box.x+box.width/2,box.y+box.height/2);
 const t=$('tip');t.innerHTML='<div class="pop-tip">'+html+'</div>';t.hidden=false;
 t.style.left=(p.x<W*.5?136:W-t.offsetWidth-136)+'px';t.style.top=cap(p.y-t.offsetHeight*.5,95,743-t.offsetHeight)+'px';
}
function hideTip(){$('tip').hidden=true}
