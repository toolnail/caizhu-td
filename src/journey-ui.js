function journeyHUD(){
 const a=game.cart,i=Math.min(3,a.stop),max=a.needs[i+1]-a.needs[i];
 const count=cap(a.fuel-a.needs[i],0,max),f=cap(4*a.d/game.way.track.length-i,0,1);
 const end=a.stop===4,last=i===3&&count===max&&!a.guard;
 const msg=end?'已送达':a.halt?'受阻':a.moving?'前进中':last?'等猪王':'';
 setText('stops',a.stop+'/4 站');setText('tripHint',msg);
 $('tripHint').hidden=!msg;
 const label='推力 '+count+'/'+max+'，已到 '+a.stop+'/4 站。查看护送玩法';
 if($('waveBar').title!==label){
   $('waveBar').title=label;$('waveBar').setAttribute('aria-label',label);
 }
 $('tripHint').classList.toggle('danger',a.halt);
 $('progress').style.width=(a.moving?cap((f-.525)/.475,0,1):count/max)*100+'%';
 $('progress').classList.toggle('leaving',a.moving);
}
function tripPrompt(site){
 if(!game.cart||game.finished)return '';
 const a=game.cart,p=game.players[me];
 if(aim||point||picked>=0||routePin>=0||site&&!site.object)return '';
 if(a.halt||game.foes.some(e=>e.bite>0))return p.bell?'护住蛋车':'点蛋车摇铃';
 const focus=game.focusFor(me);
 if(focus&&game.duo&&game.players[1-me].focusId===focus.id)return '双人集火 +35%';
 return '';
}
function roadEvent(e){
 const a=game.cart;if(!a)return;
 const stop=e.stop;
 if(e.kind==='depart'){
   sound('wave');message((stop===4?'最后冲刺！':'冲向下一站！')+'小心前后空降的拦截队',2.25);
 }else if(e.kind==='arrive'&&stop<4){
   const gain=stop!==2?'领盾 · ':'';
   sound('upgrade');message('抵达第 '+stop+' 站！'+gain+'机关就绪'+(game.m.paths.some(r=>r.opens===stop)?' · 侧门开了':''),2.45);
 }else if(e.kind==='sweep')sound('link');
 else if(e.kind==='bell')sound('bell');
}
