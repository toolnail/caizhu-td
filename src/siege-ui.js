// Lane choices and cooldowns stay anchored to world coordinates
// even when the Android viewport has side insets or extra painted margins.
const SIEGE_SLOT=4;
function siegeButtons(){
 const controls=[0,1].map(i=>
   btn('fordAimEgg:'+i,'<i>'+(i?'↓':'↑')+'</i><b>瞄'+(i?'下':'上')+'路</b>','sling-choice path'+i,'让搭档向'+(i?'下':'上')+'路发射')).join('')+
   [0,1].map(i=>btn('fordPull:'+i,'<b>'+(i?'救援蛋':'破城蛋')+'</b><small>'+(i?'修复 · 加速':'砸塔 · 空降')+'</small>',
     'sling-choice ammo path'+i,i?'修己方建筑并治疗同路宝宝':'打击对方建筑并开辟空降区')).join('');
 const cannon='<svg aria-hidden="true" viewBox="0 0 105 78" stroke="#412b27" stroke-width="4" stroke-linejoin="round">'+
 '<g transform="translate(42,43) rotate(-24)"><path fill="#316483" d="M-5-20H43V18H-5A20 20 0 1 1-5-20Z"/>'+
 '<path d="M4-14H32V-7H4Z" stroke="none" fill="#98e0f0"/><rect x="28" y="-24" width="16" height="46" rx="5" fill="#ffa72b"/>'+
 '<path d="M-6-18V18" stroke="#ffcf53" stroke-width="6"/></g>'+
 '<path fill="#e58b38" d="M15 67Q14 55 23 54H78L88 68Z"/><circle cx="44" cy="55" r="20" fill="#e37527"/>'+
 '<circle cx="44" cy="55" r="14" fill="#ffdc65" stroke-width="2"/><path fill="white" stroke-width="2" d="M44 44L47 51L55 52L50 58L51 65L44 61L37 65L38 58L33 52L41 51Z"/>'+
 '<path fill="#fff29a" stroke-width="2" d="M90 1L93 10L104 12L94 16L91 25L88 16L79 13L87 10Z"/></svg>';
 return '<div id="slingControls" hidden>'+controls+'</div>'+
   btn('fordCannon',cannon+'<span id="gunLabel">蛋黄炮</span><small id="gunCD"></small>','egg-gun','蛋黄炮，按住拖动或点选瞄准');
}
function siegeHUD(g,p,mate){
 const a=g.isle,armor=siegeArmor(g),boss=g.keep;
 const waiting=g.play==='ready',cover=armor===2?'拆一座哨塔':armor===1?'半甲':'破甲';
 const step=waiting?'布阵 '+Math.max(1,Math.ceil(g.prep))+' 秒':g.finished?g.play==='win'?'攻城成功':'蛋堡失守':
    g.time>=SIEGE.reinforce?'援军来袭':g.wave<6?'第 '+g.wave+' 波 · '+Math.ceil(g.left)+'秒':'决战 · 6 波';
 setText('fcTime',step);
 setText('fcWave',g.volley?'打断反击！':armor===2?'先拆哨塔':'菜猪堡垒');
 setText('castleLife',armor===2?'城门紧锁':cover+' · '+Math.ceil(100*boss.hp/boss.max)+'%');
 $('fcBossFill').style.width=(100*boss.hp/boss.max)+'%';
 const meter=$('fcTicks');
 meter.classList.toggle('sealed',armor===2);meter.classList.toggle('warning',!!g.volley);
 const gun=$('gunLabel').parentNode,mine=g.mark&&g.mark.owner!==me;
 const can=g.combat&&!p.load,picked=fordPick===SIEGE_SLOT;
 setText('gunLabel',picked?'取消':can&&mine?'接炮！':can&&g.volley?'打断！':'蛋黄炮');
 setText('gunCD',waiting?'装填中':!can?Math.ceil(p.load)+' 秒':mine?'剩 '+siegeSeconds(g.mark.left)+' 秒':picked?'点目标':'瞄准');
 gun.classList.toggle('armed',can);gun.classList.toggle('chosen',picked);
 gun.classList.toggle('follow',can&&(mine||!!g.volley));
 gun.style.setProperty('--loaded',waiting?'0%':(100-p.load/SIEGE.load*100).toFixed(1)+'%');
 gun.setAttribute('aria-pressed',String(picked));
 gun.hidden=g.finished;
 const box=$('slingControls'),ready=g.combat&&a.side===0&&!a.cool&&!a.flight&&!(a.has&2);
 box.hidden=!ready||a.lead===me||fordPick>=0||!!fairMode||studyOpen;
 if(!box.hidden){
   box.style.setProperty('--isle',(ISLANDS[g.theme].x-720)+'px');
   box.classList.toggle('answer',a.lead!==-1);
   for(const [i,el] of [...box.children].entries())el.hidden=i<2?a.lead!==-1:a.lead===-1;
 }
}
function slingRoad(i){return i?'下路':'上路'}
function siegeTip(g,p){
 const a=g.isle;
 if(a.lead!==-1){
   if(a.has&2)return '岛上有菜猪，先清场！';
   return (a.lead===me?'已瞄准'+slingRoad(a.aim)+'，等搭档选蛋':'搭档瞄准'+slingRoad(a.aim)+'，你来选蛋')+' · '+Math.ceil(a.left)+' 秒';
 }
 if(a.raid!==-1&&a.warn<=SLING.warning&&!a.flight)return (a.has&1?'压制中，夺回弹弓！':'菜猪要炸'+slingRoad(a.raid)+'，派宝宝上岛！')+' '+Math.ceil(a.warn)+' 秒';
 if(a.flight)return a.flight.payload===2?'菜猪投弹，注意防守！':a.flight.payload===1?'救援蛋回弹 · 准备反攻':'破城蛋出发 · 准备空降';
 if(a.openLeft>0&&a.openLeft>SLING.open-4)return slingRoad(a.openLane)+(g.towers[3+a.openLane].hp?'敌哨停火！':'突破！')+'把行军牌拖到对岸金圈里';
 if(g.pin?.owner===1-me&&!g.pin.ack)return '队友标了「'+SIEGE_CALLS[g.pin.k]+'」 · 点旗标回应';
 if(g.volley&&p.load<SIEGE.charge&&p.load<g.volley.left-SIEGE.flight)return '蛋黄炮瞄准右侧堡垒，打断反击！';
 if(g.mark?.owner===1-me&&!p.load)return '瞄准队友的金圈 · '+siegeSeconds(g.mark.left)+' 秒内接炮';
 if(!p.played)return '拖牌出兵　拆哨塔 → 击溃菜猪堡垒';
 if(g.play==='ready')return '行军牌拖到弹弓岛，选上半或下半出击';
 if(a.side===0&&!a.cool&&!a.uses&&!(a.has&2))return '点岛边选一路 · 搭档选蛋发射';
 if(!p.ranks.some(r=>r>1)&&p.stars>=2&&g.time<29)return '左上角升星 · 场上宝宝一起变强';
 if(g.time<14&&!p.shots)return '把蛋黄炮拖到右侧哨塔，和同伴接炮';
 if(g.time>13&&g.time<17&&!g.pin&&!net.practice)return '空手点中岛、哨塔或城堡，标给队友看';
 if(g.time>17&&g.time<24&&!a.uses&&a.side!==0)return '拖行军牌上岛，抢下弹弓';
 if(g.units.some(u=>u.ram&&!ramEscort(g,u)&&u.age<10))return '攻城车在等护送，把宝宝派到车旁！';
 return '';
}
function siegeRead(){
 const pt=fordGuide,g=game,read=$('fcRead');
 const aim=pt&&pt.y<=620&&pt.y>=97?siegeAim(g,me,pt):null;
 const wall=aim?.targets.find(t=>t.tower);
 const hint=!aim?'蛋黄炮 · 选落点，4.5 秒内打同一圈触发双人连炮':
   aim.error||((aim.pair?'双人连炮！':'蛋黄炮')+'　'+(wall?.keep?g.volley?'打断反击！':'轰击堡垒':wall?fairRoad(wall.lane)+'哨塔':'命中 '+aim.targets.length+' 只菜猪'));
 setText('fcRead',hint);
 read.classList.toggle('bad',!!aim?.error);
 read.classList.toggle('lit',!!aim&&!aim.error&&(aim.pair||wall?.keep&&g.volley));
}
function siegeSelect(){
 const p=game.players[me];
 if(p.load||!game.combat){
   message(p.load?'蛋黄炮还需 '+Math.ceil(p.load)+' 秒装填':'出发后可使用蛋黄炮',1.25);return;
 }
 fairHide();fordPick=fordPick===SIEGE_SLOT?-1:SIEGE_SLOT;fordGuide=null;fordUpdate();sound('select');
}
function siegePlace(point){
 const aim=siegeAim(game,me,point);
 if(aim.error){message(aim.error,1.35,true);sound('error');return}
 if(net.bad||!net.online[1-me])return;
 fordCancel();net.send({op:'cannon',x:num(point.x),y:num(point.y)});
}
function siegePull(action,choice){
 if(net.bad||modal||game.finished||!net.online[1-me]||studyOpen)return;
 const cmd=slingChoice(game,me,choice);
 if(!cmd||cmd.op!==(action==='fordAimEgg'?'aimEgg':'pull'))return;
 fordCancel();net.send(cmd);
}
function siegePingPoint(pt){
 if(net.bad||game.finished||!net.online[1-me]||modal)return;
 const pin=game.pin;
 let k=-1,d=1;
 if(pin){
   const target=siegeTarget(game,pin.k);
   if(target){
     const flag=siegePinAnchor(target,pin.k);
     if(Math.abs(flag.x-pt.x)<=95&&Math.abs(flag.y-pt.y)<=36)k=pin.k;
   }
 }
 const [x,y,w,h]=islandBounds(game);
 if(k<0&&pt.x>=x&&pt.x<=x+w&&pt.y>=y&&pt.y<=y+h)k=6;
 if(k<0)for(const i of [7,8,5,0,1,2,3,4]){
   const t=siegeTarget(game,i);if(!t)continue;
   const wide=i===5||!i;
   const delta=((t.x-pt.x)/(wide?93:71))**2+((t.y-pt.y-24)/(wide?86:78))**2;
   if(delta<d){d=delta;k=i}
 }
 if(k<0)return;
 if(k===6&&game.isle.side!==0){
   const p=game.players[me],hand=p.deck.slice(0,4).map(k=>FORD_CARDS[k]);
   const choices=hand.filter(v=>v.speed&&v.cost<=p.nectar+.000001);
   for(const [i,el] of [...$('fcHand').children].entries())if(choices.includes(hand[i])){
     el.classList.add('islander');setTimeout(()=>el.classList.remove('islander'),2000);
   }
   message(choices.length?'把发亮的行军牌拖上岛 · 上半走上桥，下半走下桥':
     hand.some(c=>c.speed)?'等甘露回复，再把行军牌拖上岛':'法术和驻守牌不能夺岛，先轮换手牌',1.92);
 }
 if(pin&&pin.k===k&&(pin.ack||pin.owner===me))return;
 net.send({op:'target',k});
}
function siegePinAnchor(t,k){
 const x=cap(t.x,102,1338);
 let y=t.y-118;
 if(!k)y-=24;if(k===5)y-=16;if(k===6)y+=16;
 return {x,y:cap(y,134,542)};
}
function siegeSeconds(s){return s>=1?String(Math.ceil(s*10)/10):Math.max(.1,Math.ceil(s*10)/10).toFixed(1)}
