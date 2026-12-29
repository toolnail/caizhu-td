// Both players have a cannon. All timers, impacts and objectives are on the
// room clock. A client submits only a point, never a damage or a hit list.
const SIEGE={
 x:1338,y:381,hp:7220,oneGuard:.43,load:22,flight:.72,reply:4.5,blast:109,
 charge:4.4,burst:123,ram:755,reach:235,reinforce:156
};
function startSiege(g){
 g.keep={...fordTower(5,SIEGE.x,SIEGE.y,SIEGE.hp),lane:-1,keep:true};
 g.pin=null;g.shells=[];g.mark=null;g.salvos=0;g.rams=0;g.interrupts=0;g.frost=0;
 g.volley=null;g.fuse=3;g.reinforcements=0;
}
function siegeArmor(g){return Number(!!g.towers[3].hp)+Number(!!g.towers[4].hp)}
function siegeAim(g,who,point){
 const p=g.players[who],q={x:num(point.x),y:num(point.y),targets:[],pair:false,error:''};
 if(!Number.isFinite(point.x)||!Number.isFinite(point.y)||point.x<15||point.x>1425||point.y<97||point.y>620){
   q.error='在战场内选落点';return q;
 }
 const sealed=siegeArmor(g)===2;
 // Tap a rooftop, the door or the foundation. Large empty ground targets
 // still allow leading a moving pack, as long as a pig is in the circle.
 const wall=[g.keep,g.towers[3],g.towers[4]].find(t=>t.hp&&
   Math.abs(q.x-t.x)<=(t.keep?96:68)&&q.y>=t.y-(t.keep?78:100)&&q.y<=t.y+58);
 if(wall===g.keep&&sealed){q.error='先打掉任意一座哨塔，解除城门封锁';return q}
 if(wall){q.x=wall.x;q.y=wall.y}
 else if(g.mark&&g.mark.owner!==who&&near(q,g.mark,70)){
   q.x=g.mark.x;q.y=g.mark.y;
 }
 q.pair=!!(g.mark&&g.mark.owner!==who&&near(q,g.mark,104));
 q.r=SIEGE.blast+(q.pair?22:0);
 const buildings=g.towers.slice(3).concat(sealed?[]:[g.keep]);
 const struck=wall||buildings.find(t=>t.hp&&near(q,t,SIEGE.blast));
 if(struck)q.targets.push(struck);
 for(const u of g.units)if(u.hp&&u.owner===2&&near(u,q,q.r+g.radius(u)))q.targets.push(u);
 if(g.play!=='wave')q.error='出发后可以开炮';
 else if(g.shells.some(s=>s.owner===who))q.error='上一炮还在飞行';
 else if(p.load>0)q.error='装填中，还需 '+Math.ceil(p.load)+' 秒';
 else if(!q.targets.length)q.error='瞄准菜猪、哨塔或已解锁的堡垒';
 return q;
}
function siegeFire(g,who,c){
 const q=siegeAim(g,who,c);
 if(q.error)return q.error;
 const {x,y,pair}=q,wall=q.targets.find(t=>t.tower);
 const shell={x,y,owner:who,left:SIEGE.flight,pair,wall:wall?.k||0};
 g.players[who].load=SIEGE.load;
 g.players[who].shots++;
 if(pair){g.mark=null;g.salvos++}
 else g.mark={x,y,owner:who,left:SIEGE.reply};
 g.shells.push(shell);g.show(FORD_FX.launch,shell,{owner:who,style:+pair});
 return '';
}
function siegeInterrupt(g){
 if(!g.volley)return false;
 g.volley=null;g.interrupts++;g.frost=Math.max(g.frost,2.8);
 g.show(FORD_FX.cancel,g.keep);return true;
}
function siegeHit(g,s){
 const {pair,owner,x,y}=s;
 const wall=s.wall===5?g.keep:g.towers[s.wall],r=SIEGE.blast+(pair?22:0);
 let damage=0;
 if(s.wall&&wall.hp){
   const hp=wall.hp;
   if(wall.keep)siegeInterrupt(g);
   g.hurt(wall,(pair?288:161)*(wall.keep?1.16:1),owner,true);
   damage=hp-wall.hp;
 }
 for(const t of g.units){
   if(!t.hp||t.owner!==2||!near(t,s,r+g.radius(t)))continue;
   const hp=t.hp;
   g.hurt(t,(pair?212:123)*(t.king?1.24:1),owner,true,true);
   if(pair)t.ice=Math.max(t.ice,t.king?.52:1.46);
   damage+=hp-t.hp;
 }
 g.show(FORD_FX.blast,{x,y},{owner,r,style:+pair,value:damage});
}
// The ram belongs to the whole team. It needs an escort, is targetable and
// can be repaired. Nearby troops from both seats make the wheels turn faster.
function siegeBreach(g,t,who){
 for(const p of g.players)p.nectar=Math.min(10,p.nectar+2);
 const cart=g.actor(16,who,t.lane,780,t.y,{hp:560},0);
 cart.ram=1;
}
function ramEscort(g,cart){
 let mask=0;
 for(const v of g.units)if(v.hp&&v.lane===cart.lane&&!v.ram&&!v.post&&v.owner!==2&&near(cart,v,SIEGE.reach))
   mask|=1<<v.owner;
 return mask;
}
function ramStep(g,u,pace){
 const escort=ramEscort(g,u);
 if(!escort)return;
 const target=u.x>1110?g.keep:{x:1160,y:FORD.lanes[u.lane]};
 const dx=target.x-u.x,dy=target.y-u.y,d=Math.hypot(dx,dy);
 if(target.keep&&d<102){
   const hp=g.keep.hp;
   g.hurt(g.keep,SIEGE.ram,u.owner,true);
   const share=Math.floor((hp-g.keep.hp)/2);
   g.players[u.owner].damage-=share;g.players[1-u.owner].damage+=share;
   g.players[u.owner].siege-=share;g.players[1-u.owner].siege+=share;
   g.rams++;u.hp=0;siegeInterrupt(g);g.frost=Math.max(g.frost,2.4);
   g.show(FORD_FX.ram,g.keep,{value:hp-g.keep.hp,owner:u.owner});return;
 }
 const step=(escort===3?84:53)*STEP*pace;
 u.x+=dx*step/d;u.y+=dy*step/d;u.walk=1;u.march+=step;
}
function siegeCounter(g){
 const keep=g.keep;
 if(g.frost>0||siegeArmor(g)===2)return;
 // The king's mortar locks an area, not an actor. Players can protect the
 // marked troops, freeze the mortar, ram it or spend a shot to interrupt.
 if(g.volley){
   const b=g.volley;b.left-=STEP;
   if(b.left>0)return;
   g.volley=null;
   for(const t of [...g.units,...g.towers]){
     if(t.owner===2||!t.hp||!near(t,b,SIEGE.burst+g.radius(t)))continue;
     g.hurt(t,(g.spicy?202:164)*(t.tower?.72:1),2);
   }
   g.show(FORD_FX.shell,b,{r:SIEGE.burst});return;
 }
 if((g.fuse=Math.max(0,g.fuse-STEP))>0)return;
 let aim=g.towers[0],weight=0;
 const group=g.units.filter(t=>t.hp&&t.owner!==2&&t.x>465);
 for(const t of group){
   const score=t.x/2000+group.filter(v=>near(t,v,SIEGE.burst)).length+(t.ram?.9:0);
   if(score>weight){weight=score;aim=t}
 }
 g.fuse=(keep.hp<keep.max*.5?10:14)-(g.spicy?2:0);
 g.volley={x:num(aim.x),y:num(aim.y),left:SIEGE.charge};
 g.show(FORD_FX.charge,g.volley);
}
function siegeStep(g){
 const keep=g.keep;
 keep.hit=Math.max(0,keep.hit-STEP);
 g.frost=Math.max(0,g.frost-STEP);
 for(const p of g.players)p.load=Math.max(0,p.load-STEP);
 if(g.mark&&(g.mark.left-=STEP)<=0)g.mark=null;
 for(const shell of g.shells)if((shell.left-=STEP)<=0&&keep.hp)siegeHit(g,shell);
 if(g.shells.length)g.shells=g.shells.filter(s=>s.left>0);
 if(!keep.hp)return;
 // An early breach can draw out the very same king scheduled in wave six.
 if(!g.boss&&keep.hp<=keep.max*.55)g.spawn(8,g.finalLane,1,1310);
 if(g.time>=SIEGE.reinforce+g.reinforcements*5.4){
   const n=g.reinforcements++,l=n%2;
   if(g.units.filter(u=>u.owner===2&&u.hp).length<=10){
     const choices=[2,...g.schedule.visitors,4,5,7];
     g.spawn(choices[(n+g.seed)%choices.length],l,n%3,1380);
     g.spawn(n%3?1:6,1-l,(n+1)%3,1380);
   }
 }
 siegeCounter(g);
 if(!g.frost&&siegeArmor(g)<2){
   keep.cd=Math.max(0,keep.cd-STEP);
   if(keep.cd>0)return;
   let target,best=316*316;
   for(const t of g.units)if(t.hp&&t.owner!==2){
     const d=dist2(t,keep);if(d<best){target=t;best=d}
   }
   if(target){
     keep.cd=keep.hp<keep.max*.5?.72:.91;
     g.fire(keep,target);g.hurt(target,g.spicy?116:101,2);
   }
 }
}
// Tactical calls consist of a fixed landmark index, never arbitrary text or
// client coordinates. Movable calls follow their cart through reconnects.
const SIEGE_CALLS=['护蛋堡','守上桥','守下桥','拆上塔','拆下塔','攻城门','抢中岛','护上车','护下车'];
function siegeTarget(g,k){
 if(k<5)return g.towers[k]?.hp?g.towers[k]:null;
 if(k===5)return g.keep.hp?g.keep:null;
 if(k===6)return {x:ISLANDS[g.theme].x,y:PULL.y};
 return g.units.find(v=>v.hp&&v.ram&&v.lane===k-7);
}
function siegeCall(g,who,k){
 if(!Number.isInteger(k)||!SIEGE_CALLS[k])return '请点战场上的旗标';
 const t=siegeTarget(g,k),p=g.players[who];
 if(!t)return '目标已离场';
 if(g.pin&&g.pin.k===k&&g.pin.owner!==who&&!g.pin.ack){
   g.pin.ack=true;g.pin.left=2.4;
   g.show(FORD_FX.call,t,{style:k,owner:who,ack:true});return '';
 }
 if(p.ping>0)return '稍等一下再呼叫';
 p.ping=2.5;g.pin={k,owner:who,ack:false,left:5.5};
 g.show(FORD_FX.call,t,{style:k,owner:who,ack:false});return '';
}
