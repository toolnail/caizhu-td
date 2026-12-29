// Seat-specific handles and cooldowns stay anchored to world coordinates
// even when the Android viewport has side insets or extra painted margins.
const SIEGE_SLOT=4;
function siegeButtons(){
 const rings=[0,1].map(i=>
    btn('fordPull:'+i,'<i></i><b>'+(i+1)+'P</b><span></span>','isle-ring seat'+i+(i===me?' mine':' peer'),(i+1)+'P 拉环')).join('');
 const cannon='<svg aria-hidden="true" viewBox="0 0 105 78" stroke="#412b27" stroke-width="4" stroke-linejoin="round">'+
 '<g transform="translate(42,43) rotate(-24)"><path fill="#316483" d="M-5-20H43V18H-5A20 20 0 1 1-5-20Z"/>'+
 '<path d="M4-14H32V-7H4Z" stroke="none" fill="#98e0f0"/><rect x="28" y="-24" width="16" height="46" rx="5" fill="#ffa72b"/>'+
 '<path d="M-6-18V18" stroke="#ffcf53" stroke-width="6"/></g>'+
 '<path fill="#e58b38" d="M15 67Q14 55 23 54H78L88 68Z"/><circle cx="44" cy="55" r="20" fill="#e37527"/>'+
 '<circle cx="44" cy="55" r="14" fill="#ffdc65" stroke-width="2"/><path fill="white" stroke-width="2" d="M44 44L47 51L55 52L50 58L51 65L44 61L37 65L38 58L33 52L41 51Z"/>'+
 '<path fill="#fff29a" stroke-width="2" d="M90 1L93 10L104 12L94 16L91 25L88 16L79 13L87 10Z"/></svg>';
 return '<div id="siegeLevers" hidden>'+rings+'</div>'+
   btn('fordCannon',cannon+'<span id="gunLabel">蛋黄炮</span><small id="gunCD"></small>','egg-gun','蛋黄炮，按住拖动或点选瞄准');
}
function siegeHUD(g,p,mate){
 const a=g.isle,armor=siegeArmor(g),boss=g.keep;
 const waiting=g.play==='ready',cover=armor===2?'拆一座哨塔':armor===1?'半甲':'破甲';
 const step=waiting?'布阵 '+Math.max(1,Math.ceil(g.prep))+' 秒':g.finished?g.play==='win'?'攻城成功':'蛋堡失守':
    g.time>=SIEGE.reinforce?'援军来袭':g.wave<6?'第 '+g.wave+' 波 · '+Math.ceil(g.left)+'秒':'第 6 波';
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
 const box=$('siegeLevers'),ready=a.side===0&&!a.cool&&!g.finished&&!(a.has&2);
 box.hidden=!ready||fordPick>=0||!!fairMode;
 if(!box.hidden){
   box.style.setProperty('--isle',(ISLANDS[g.theme].x-720)+'px');
   for(const [i,el] of [...box.children].entries()){
     const pulled=a.lead===i;
     el.classList.toggle('pulled',pulled);el.classList.toggle('reply',a.lead===1-i);
     const label=pulled?'已拉':me===i?'我来拉':'队友';
     const span=el.lastElementChild;if(span.textContent!==label)span.textContent=label;
   }
 }
}
function siegeTip(g,p){
 const a=g.isle;
 if(g.pin?.owner===1-me&&!g.pin.ack)return '队友标了「'+SIEGE_CALLS[g.pin.k]+'」 · 点旗标回应';
 if(a.lead!==-1)return a.lead===me?'拉住啦，等搭档！':'点自己的拉环 · '+Math.ceil(a.left)+' 秒';
 if(g.volley&&p.load<SIEGE.charge&&p.load<g.volley.left-SIEGE.flight)return '蛋黄炮瞄准右侧堡垒，打断反击！';
 if(g.mark?.owner===1-me&&!p.load)return '瞄准队友的金圈 · '+siegeSeconds(g.mark.left)+' 秒内接炮';
 if(!p.played)return '拖牌出兵　拆哨塔 → 击溃菜猪堡垒';
 if(g.play==='ready')return '行军牌拖向中岛可夺取机关';
 if(a.side===0&&!a.cool&&!a.uses&&!(a.has&2))return '一起拉环 · '+ISLANDS[g.theme].tip;
 if(g.time<14&&!p.shots)return '把蛋黄炮拖到右侧哨塔，和同伴接炮';
 if(g.time>13&&g.time<17&&!g.pin&&!net.practice)return '空手点中岛、哨塔或城堡，标给队友看';
 if(g.time>17&&g.time<24&&!a.uses&&a.side!==0)return '拖行军牌到中岛，夺取'+ISLANDS[g.theme].name;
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
function siegePull(i){
 if(i!==me){message('你是 '+(me+1)+'P，拉'+(me?'右侧橙色':'左侧青色')+'的环',1.4);return}
 if(game.isle.lead===me)return;
 fordCancel();net.send({op:'pull'});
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
 if(k<0)for(const i of [7,8,6,5,0,1,2,3,4]){
   const t=siegeTarget(game,i);if(!t)continue;
   const wide=i===5||i===6||!i;
   const delta=((t.x-pt.x)/(wide?93:71))**2+((t.y-pt.y-(i===6?0:24))/(wide?86:78))**2;
   if(delta<d){d=delta;k=i}
 }
 if(k<0)return;
 if(pin&&pin.k===k&&(pin.ack||pin.owner===me))return;
 net.send({op:'target',k});
}
function siegePinAnchor(t,k){
 const x=cap(t.x,102,1338);
 let y=t.y-118;
 if(!k)y-=24;if(k===5)y-=16;if(k===6)y+=16;
 return {x,y:cap(y,134,542)};
}
function siegeDragRing(e,d){
 const el=d.handle;if(!el)return;
 const pt=toUI(e.clientX,e.clientY);
 d.pull=cap(pt.y-d.from.y,0,42);
 el.style.setProperty('--pull',num(d.pull)+'px');
}
function siegeSeconds(s){return s>=1?String(Math.ceil(s*10)/10):Math.max(.1,Math.ceil(s*10)/10).toFixed(1)}
