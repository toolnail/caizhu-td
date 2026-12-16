// A route is a shared choice. The same control becomes a shortcut to
// redeploy a permanent tower after the cart sets off.
let orderFrom=0;
function routeTitle(){return game.cart.road?'绕路':'近路'}
function journeyHUD(p){
 const a=game.cart,i=Math.min(3,a.stop),max=a.needs[i+1]-a.needs[i];
 const count=cap(a.fuel-a.needs[i],0,max),f=cap(4*a.d/game.way.track.length-i,0,1);
 const end=a.stop===4,last=i===3&&count===max&&!a.guard;
 const msg=end?'已送达':a.halt?'被拦住了':a.moving?(i===3?'最后冲刺':'前往第 '+(i+1)+' 站'):last?(game.wave<game.m.waves?'等最后一波猪王':'拦住猪王'):'推力 '+count+' / '+max;
 setText('stops','护送 '+a.stop+'/4');setText('tripHint',msg);
 $('tripHint').classList.toggle('danger',a.halt);
 $('progress').style.width=(a.moving?cap((f-.525)/.475,0,1):count/max)*100+'%';
 $('progress').classList.toggle('leaving',a.moving);
 const el=$('routeControl'),moving=aim==='move'||aim==='chooseTower',armed=escortPair(game,escorts(game));
 const main=moving?'取消':!a.locked?(a.road?'绕路拿盾':'近路省力'):'换防 ×'+p.moves;
 const sub=moving?aim==='move'?'点空格放下':'选一座塔':!a.locked?(a.road?'点此换近路':'点此换绕路'):
   (game.m.ways?routeTitle()+' · ':'')+(armed?(a.ward?'护车 '+Math.ceil(a.ward)+' 秒':'护车就绪'):'护送中');
 const caption=handheld&&a.locked&&!moving?sub.replace(/^(近路|绕路) · /,''):sub;
 const signature=[main,caption,a.road].join('/');
 if(el.dataset.info!==signature){
   el.dataset.info=signature;
   const icon=moving?'close':a.locked?'shuffle':a.road?'heart':'bolt';
   el.innerHTML=(a.road&&!moving&&!a.locked?Art.tag('cart8','route-symbol'):ico(icon,49))+'<span>'+main+'</span><small>'+caption+'</small>';
   el.classList.toggle('move-ready',a.locked&&!!p.moves);
   el.classList.toggle('marked',moving);
   el.classList.toggle('scenic',!a.locked&&!!a.road&&!moving);
   el.setAttribute('aria-label',main+'，'+sub);
 }
}
function tripPrompt(site){
 if(!game.cart||game.finished)return '';
 const a=game.cart,p=game.players[me];
 if(aim==='chooseTower')return '点自己的一座塔，换到新的位置　·　保留等级';
 if(aim==='move')return '点'+(game.zone?regionName(game,me)+'的':'')+'青色格换防　·　保留等级　·　点原塔取消';
 if(aim||point||picked>=0||routePin>=0||site&&!site.object)return '';
 if(a.halt||game.foes.some(e=>e.bite>0))return p.bell?'蛋车被拦住了　·　点敌人集火，或用霜降':'快被咬了！点蛋车摇铃，弹开追兵';
 const focus=game.focusFor(me);
 if(focus&&game.duo&&game.players[1-me].focusId===focus.id)return '双人集火　·　对这个目标的伤害 +35%';
 if(focus||site)return '';
 if(!a.locked){
   const zone=game.duo?(game.zone?'分区防守 · 你守'+regionName(game,me):'全图共建')+'　·　':'';
   return zone+(a.road?'绕路在第 1、3 站拿盾':'近路前三段省推力')+'　·　发车前点右侧切换';
 }
 if(!p.transfers&&a.stop===1&&!a.moving&&Math.floor(game.battleTime)%21<7)return '点右侧「换防」　·　把升级过的塔带到下段路';
 if(game.combat&&game.battleTime<24)return game.zone?'分区各守一座桥，车旁有塔就能合力护车':game.duo?'车旁各放一塔，自动击退靠近的来敌':'车旁放两种塔，自动击退靠近的来敌';
 return '';
}
function routeAction(){
 if(!game?.cart||game.finished||modal)return;
 const moving=aim==='move'||aim==='chooseTower',chosen=game.getSite(selected);
 clearSelection();
 if(moving)return;
 if(!game.cart.locked){act({op:'route',k:1-game.cart.road});return}
 if(chosen&&!chosen.object&&chosen.owner===me){beginMove(chosen.id);return}
 if(!game.players[me].moves){message('到下一站再获得一次换防');return}
 if(!game.sites.some(t=>!t.object&&t.owner===me)){message('先放一座自己的塔');return}
 aim='chooseTower';sound('select');refreshHUD(true);
}
function beginMove(id=selected){
 if(!game?.cart||game.finished||modal)return;
 const p=game.players[me],t=game.getSite(id);
 if(!t||t.object||t.owner!==me){message('点自己要移动的炮塔');return}
 if(!p.moves){message('下一站再获得一次换防');return}
 if(!openBeds(game).length){message('先打掉一个障碍，给炮塔腾出位置');return}
 clearSelection();orderFrom=t.id;aim='move';mouse={x:t.x,y:t.y};sound('select');refreshHUD(true);
}
function finishOrder(pt){
 const cell=gridAt(pt.x,pt.y);
 if(aim==='chooseTower'){
   const t=cell&&game.sites.find(s=>!s.object&&s.owner===me&&s.x===cell.x&&s.y===cell.y);
   if(t)beginMove(t.id);else clearSelection();return;
 }
 const s=game.getSite(orderFrom);
 if(!s||!cell||s.x===cell.x&&s.y===cell.y){clearSelection();return}
 const why=game.placeError(cell.x,cell.y,me);if(why){message(why,1.4,true);return}
 if(act({op:'move',id:s.id,x:cell.x,y:cell.y}))clearSelection();
}
function roadEvent(e){
 const a=game.cart;if(!a)return;
 const stop=e.stop;
 if(e.kind==='route'){
   sound('select');
   message((e.owner!==me?'队友选了':'已选')+(e.k?'绕路 · 第 1、3 站获得护盾':'近路 · 前三段推力需求降低 16%'),2.2);
 }else if(e.kind==='depart'){
   sound('wave');message((stop===4?'最后冲刺！':'冲向下一站！')+'小心前后空降的拦截队',2.25);
 }else if(e.kind==='arrive'&&stop<4){
   const gain=game.m.ways&&a.road&&stop!==2?'领盾 · ':'';
   sound('upgrade');message('抵达第 '+stop+' 站！'+gain+'刷新机关 · 换防 +1'+(game.m.paths.some(r=>r.opens===stop)?' · 侧门开了':''),2.45);
 }else if(e.kind==='sweep')sound('link');
 else if(e.kind==='bell')sound('bell');
 else if(e.kind==='move')sound('select');
}
