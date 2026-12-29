// This shelf occupies the hand area, leaving the battle, clock and other
// seat's moves visible. Freeze the ten slots until the player closes it.
let studyOpen=false,studyCard=-1,studyOrder=[],studyKey='',studyPocket='';
// Contextual tips for this game's own draft. Reading a different card never
// changes the line-up, and adding one uses the normal draft transaction.
const STAR_TIPS=[
 '让拳手先接住第一只猪。第三拳晕住猪群时，正好让搭档接上群攻。',
 '等前排拉住火力再放。三星后每次多一位射手，记得给小队留出场人数。',
 '让两人的宝宝在同一处集结，再把盾手放在队伍中间，护盾能罩住更多人。',
 '让盾手把菜猪堵在桥口。爆炸会减速整群菜猪，给下一轮齐射留出时间。',
 '跟在前排身后，避免医师先挨打。攻城车受伤时，医师也能修车。',
 '破城蛋命中后再空降。飞行速度快，最好让搭档先放盾手吸引守军。',
 '瞄着猪群最前面的小猪出兵，闪电会一路跳到后排的远程菜猪。',
 '对准堡垒反击的红圈来源施放，能打断敌堡。猪王不会被长时间冻住。',
 '贴着哨塔的边缘施放，可以同时炸到守军。城门上锁时仍要先拆哨。',
 '放在己方桥头，照顾准备过桥的宝宝。它是驻守牌，不能去夺岛。',
 '竹剑适合把挤成一团的菜猪推回桥上，队友在后排补群攻。',
 '隔着前排狙击骑士猪。把队伍摆在同一直线上，第二只也会中招。',
 '小队一起登岛，夺岛更快。遇到范围攻击时，先让盾手接敌。',
 '圈住聚在一起的队伍，能同时照顾两个人的宝宝。三星还可在交战前套盾。',
 '给攻速慢的炮手配泡泡枪，让菜猪在火力范围里多停一会儿。',
 '在来敌多的桥头设下熔炉。哨塔拆掉后还能把它放在对岸的出兵区。',
 '先留出冲刺距离。三星列车落地就能冲撞，危急时可以直接顶到前排。',
 '让摄影师先标记，搭档再出手。同路的密集猪群是拍合照的好机会。',
 '猪群快摸到蛋堡时吹回去。争夺弹弓岛时也能把敌人吹出占领圈。',
 '把提灯使送过河，搭档马上能多用一点甘露。三星会同时为花灯充能。'
];
function growthBook(k){
 const swapping=modal==='fordBook',p=game.players[me];
 if(game.play!=='pick'||!p.offer.includes(k))return;
 const c=FORD_CARDS[k],list=BATTLE_CARDS[k],has=fordDraft.includes(k);
 const fields=c.spell?['星级',c.spell==='tea'?'治疗':'威力','范围']:['星级','生命','攻击','攻速 / 秒','射程',c.heal?'治疗':'人数'];
 const rows=list.map(v=>{
   const cells=c.spell?[v.power,v.range]:[v.hp,v.power,(1/v.delay).toFixed(2),v.range,v.heal||v.count||1];
   return '<tr><th>'+'★'.repeat(v.level)+'</th>'+cells.map(x=>'<td>'+x+'</td>').join('')+'</tr>';
 }).join('');
 const edit=!p.ready&&!fordWaiting&&!net.bad&&(has||fordDraft.length<FORD.deck);
 dialog('fordBook','升星图鉴 · 本局 15 张','book',
   '<div class="talent-row">'+p.offer.map(n=>btn('fordBook:'+n,Art.tag(fordIconKey(FORD_CARDS[n]))+
     (fordDraft.includes(n)?'<i>✓</i>':''),'talent-switch'+(n===k?' focus':''),FORD_CARDS[n].name)).join('')+'</div>'+
   '<div class="talent-sheet"><div class="talent-hero">'+Art.tag(fordIconKey(c))+
   '<b>'+c.name+'</b><span>'+c.role+' · '+c.cost+' 甘露</span></div>'+
   '<div class="talent-notes"><p>'+c.tip+'</p><table><thead><tr>'+fields.map(v=>'<th>'+v+'</th>').join('')+
   '</tr></thead><tbody>'+rows+'</tbody></table><section><b>三星 · '+list[2].skill+'</b>　'+list[2].text+'</section></div></div>'+
   '<div class="talent-tip"><strong>配合技巧</strong>'+STAR_TIPS[k]+'</div>'+
   '<div class="row menu-foot"><span class="note">升到二星花 2 ★，再花 3 ★ 解锁新招。每局重新培养。</span><i class="grow"></i>'+
   (edit?btn('fordBookPick:'+k,has?'移出卡组':'加入卡组',has?'btn':'btn green'):'')+btn('back','回到选牌','btn primary')+'</div>',
   'talent-book','<span class="badge">已选 '+fordDraft.length+' / '+FORD.deck+'</span>');
 if(swapping)$('veil').firstElementChild.style.animation='none';
}
function goldStar(){
 return '<svg viewBox="0 0 72 68" aria-hidden="true"><path d="M31 6Q36-1 41 6L49 21 65 24Q72 25 67 32L55 44 57 60Q58 67 51 64L36 56 21 64Q14 67 15 60L17 44 5 32Q0 25 7 24L23 21Z" fill="#ffbd24" stroke="#592e19" stroke-linejoin="round" stroke-width="4"/>'+
 '<path d="M36 9L46 26 61 29 50 39 49 49 36 44 20 52 23 39 12 29 28 26Z" fill="#ffe952"/>'+
 '<path d="M19 31L30 29 36 17" stroke="#fffbe0" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}
function rankBadge(rank){
 return rank>1?'<b class="rank-badge rank'+rank+'">★'+rank+'</b>':'';
}
function studyButtons(){
 return btn('fordStudy',goldStar()+'<b id="starBank"></b><span id="starTitle">升星</span><i id="starMeter"></i>','study-open','本局升星，查看十张牌的三星专属技能')+
   '<section id="studyShelf" hidden><div class="study-tray"><div class="study-panel">'+
    '<div class="study-info"><b id="studyName"></b><span id="studyStats"></span><em id="studyFrom"></em></div>'+
    '<div class="study-line"><b id="studySkill"></b><span id="studyText"></span></div>'+
    '<div id="studyCards"></div></div><div class="study-actions">'+
      btn('fordLearn','<b id="studyPay"></b><small id="studyPreview"></small>','study-learn','消耗自己的星星升级本局这张牌')+
      btn('fordStudy','返回手牌','study-back')+'</div></div></section>';
}
function studyClear(){studyOpen=false;studyKey=studyPocket='';studyCard=-1;studyOrder=[]}
function studyAct(a,n){
 const g=game,p=g.players[me];
 if(g.play==='pick'||g.finished||modal)return;
 if(a==='fordStudy'){
   if(studyOpen){fordCancel();return}
   const chosen=fordPick>=0&&fordPick<FORD.hand?p.deck[fordPick]:-1;
   fordCancel();studyOrder=p.deck.slice();studyOpen=true;
   // Lead with an affordable card already on the field. Always let players
   // inspect a chosen card even if they cannot afford it yet.
   const live=new Set(g.units.filter(u=>u.owner===me&&!u.ram).map(u=>u.k));
   const can=k=>upgradeCost(p,k)>0&&p.stars>=upgradeCost(p,k);
   studyCard=chosen!==-1?chosen:studyOrder.find(k=>live.has(k)&&can(k))??
     studyOrder.find(can)??studyOrder.find(k=>upgradeCost(p,k))??studyOrder[0];
   $('studyCards').innerHTML=studyOrder.map(k=>{
     const c=FORD_CARDS[k];
     return btn('fordInspect:'+k,Art.tag(fordIconKey(c))+'<b></b><span>'+c.name+'</span>','study-tile',c.name+'，查看升星和技能');
   }).join('');
 }else if(studyOpen&&a==='fordInspect'&&studyOrder.includes(n))studyCard=n;
 else if(studyOpen&&a==='fordLearn'&&p.deck.includes(studyCard)){
   if(net.bad||!net.online[1-me])return;
   const k=studyCard,cost=upgradeCost(p,k);
   if(!cost||cost>p.stars)return;
   fordCancel();net.send({op:'upgrade',k,rank:p.ranks[k]});return;
 }else return;
 sound('select');fordUpdate();
}
function studyUpdate(g,p){
 const bank=$('starBank'),toggle=bank.parentNode,shelf=$('studyShelf');
 const progress=g.kills%GROW.step,full=p.deck.every(k=>p.ranks[k]===3);
 const pocket=[p.stars,progress,studyOpen,full,g.finished,p.ranks.join('')].join('/');
 if(pocket!==studyPocket){
   studyPocket=pocket;toggle.hidden=g.finished;
   const can=p.deck.some(k=>upgradeCost(p,k)>0&&p.stars>=upgradeCost(p,k));
   toggle.classList.toggle('bright',can&&!studyOpen);
   toggle.setAttribute('aria-expanded',String(studyOpen));
   setText('starBank',p.stars);
   setText('starTitle',studyOpen?'收起':can?'可升星':full?'全满星':'升星');
   $('starMeter').style.setProperty('--fill',progress*100/GROW.step+'%');
   shelf.hidden=!studyOpen;$('fordHUD').querySelector('.fc-bottom').hidden=studyOpen;
 }
 if(!studyOpen)return;
 const key=[pocket,studyCard,p.links>0].join('/');
 if(key===studyKey)return;
 studyKey=key;
 for(const [i,el] of [...$('studyCards').children].entries()){
   const k=studyOrder[i],level=p.ranks[k],picked=k===studyCard;
   el.classList.toggle('focus',picked);el.classList.toggle('master',level===3);
   el.setAttribute('aria-pressed',String(picked));
   el.querySelector('b').textContent='★'+level;
 }
 const k=studyCard,from=fordStats(p,k),to=BATTLE_CARDS[k][Math.min(2,from.level)],cost=upgradeCost(p,k);
 const delta=(v,w)=>v===w?v:v+'→'+w;
 const pace=d=>(1/d).toFixed(2);
 let stats=from.spell?'':('生命 '+delta(from.hp,to.hp)+'　');
 stats+=(from.spell==='tea'?'治疗 ':'攻击 ')+delta(from.power,to.power);
 if(from.delay)stats+='　攻速 '+delta(pace(from.delay),pace(to.delay))+'/秒';
 if(from.heal)stats+='　治疗 '+delta(from.heal,to.heal);
 if(from.spell)stats+='　范围 '+delta(from.range,to.range);
 setText('studyName',from.name+' '+(from.top?'★3':'★'+from.level+' → '+to.level));
 setText('studyStats',stats);
 setText('studyFrom',(p.links?'':'首次同心 / ')+'发射或再击退 '+(GROW.step-progress)+' 只 +1★');
 setText('studySkill',(from.top?'已解锁':'三星解锁')+' · '+from.skill);
 setText('studyText',from.text);
 setText('studyPay',from.top?'已满星':cost>p.stars?'还差 '+(cost-p.stars)+' ★':'花 '+cost+' ★ 升星');
 setText('studyPreview',from.top?'本局有效':from.level===2?'解锁专属技能':from.spell?'提升威力':'场上同步强化');
 $('studyPay').parentNode.disabled=from.top||cost>p.stars;
}
