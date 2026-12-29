// Five fork layouts. Entry and exit distances also change travel times.
// Both roads meet on the central island. Hold it, then pull one ring per seat.
const ISLANDS=[
 {name:'风车阵',tip:'吹退两路菜猪，宝宝冲刺 7 秒',x:708,west:[418,538],east:[978,893],color:'#5aa865'},
 {name:'樱花泉',tip:'修复蛋堡和哨塔，全队回血加盾',x:684,west:[505,412],east:[921,1020],color:'#e17a93'},
 {name:'蜜糖闸',tip:'双方各得 3 甘露，黏住猪群 6 秒',x:753,west:[436,436],east:[905,905],color:'#ec9d30'},
 {name:'冰晶钟',tip:'冻结菜猪与哨塔，打断堡垒反击',x:730,west:[536,500],east:[1012,951],color:'#5da5d4'},
 {name:'星火台',tip:'烟花扫过两路，轰击哨塔或堡垒',x:720,west:[470,470],east:[963,963],color:'#8567c1'}
];
const PULL={window:6,cool:21,radius:108,y:379};
function startIsland(g){
 g.isle={side:-1,meter:0,lead:-1,left:0,cool:0,uses:0,active:0,has:0};
}
function midPlan(g,k,point){
 const card=FORD_CARDS[k];
 if(!card.speed||point.x<345||point.x>824||point.y<317||point.y>441)return null;
 const lane=fordLane(point.y),map=ISLANDS[g.theme];
 return {lane,x:map.west[lane],y:PULL.y+(lane?36:-36)};
}
function isleContested(g){return g.isle.has===3}
function islandPull(g,who){
 const a=g.isle;
 if(g.play!=='wave'||a.side!==0)return '行军牌拖到中岛，先夺回机关';
 if(a.cool>0)return '机关恢复中';
 if(a.has&2)return '先赶走岛上的菜猪';
 if(a.lead===who)return '等待同伴拉动另一环';
 if(a.lead===-1){
   a.lead=who;a.left=PULL.window;
   g.show(FORD_FX.pull,{x:ISLANDS[g.theme].x,y:PULL.y},{owner:who});return '';
 }
 a.lead=-1;a.left=0;a.uses++;a.cool=PULL.cool;
 a.active=[7,2.4,6,5,2][g.theme];
 const origin={x:ISLANDS[g.theme].x,y:PULL.y};
 g.show(FORD_FX.device,origin,{style:g.theme});
 if(g.theme===1){
   for(const t of g.towers.slice(0,3))g.mend(t,165,-1);
   for(const u of g.units)if(u.owner!==2&&u.hp){
     g.mend(u,137,-1);u.shield=Math.max(u.shield,55);
   }
 }else if(g.theme===2){
   for(const p of g.players)p.nectar=Math.min(10,p.nectar+3);
 }else if(g.theme===3){
   siegeInterrupt(g);g.frost=5;
 }else if(g.theme===4){
   const aims=siegeArmor(g)?g.towers.slice(3).filter(v=>v.hp):[g.keep];
   for(const t of aims){
     if(t.keep)siegeInterrupt(g);
     islandStrike(g,t,t.keep?411:217);
     g.show(FORD_FX.fire,t,{owner:who,r:104});
   }
 }
 for(const u of g.units)if(u.owner===2&&u.hp){
   switch(g.theme){
   case 0:u.x=Math.min(1384,u.x+(u.king?44:194));u.slow=Math.max(u.slow,2);islandStrike(g,u,77);break;
   case 2:u.slow=Math.max(u.slow,u.king?2:6);break;
   case 3:u.ice=Math.max(u.ice,u.king?1.5:4.2);break;
   case 4:islandStrike(g,u,103);break;
   }
 }
 g.clean();return '';
}
function islandStrike(g,t,power){
 const hp=t.hp;
 g.hurt(t,power,0,true);
 const share=Math.floor((hp-t.hp)/2);
 g.players[0].damage-=share;g.players[1].damage+=share;
 if(t.keep){g.players[0].siege-=share;g.players[1].siege+=share}
}
function islandStep(g){
 const a=g.isle,center={x:ISLANDS[g.theme].x,y:PULL.y},men=[0,0];
 a.cool=Math.max(0,a.cool-STEP);a.active=Math.max(0,a.active-STEP);
 if(a.lead!==-1&&(a.left=Math.max(0,a.left-STEP))<=0)a.lead=-1;
 for(const u of g.units)if(u.hp&&u.path&&near(u,center,PULL.radius)){
   men[+(u.owner===2)]++;
 }
 a.has=+!!men[0]+2*!!men[1];
 if(!a.has||isleContested(g))return;
 const foe=+!!men[1],dir=foe?-1:1,prev=a.side;
 a.meter=cap(a.meter+dir*STEP*(men[foe]>1?.68:.48),-1,1);
 if(Math.abs(a.meter)===1)a.side=foe?2:0;
 else if(prev===2&&a.meter>=0||prev===0&&a.meter<=0)a.side=-1;
 if(prev!==a.side){
   if(a.side!==0){a.lead=-1;a.left=0}
   if(a.side!==-1)g.show(FORD_FX.island,center,{owner:a.side});
 }
}
// path 1: pig approach to the fork, 2: approach and hold the platform,
// 3: cross to the chosen exit. A bridge call can reroute one's own column.
function islandGoal(g,u){
 const map=ISLANDS[g.theme],lane=u.lane,pig=u.owner===2,side=pig?2:0;
 const end={x:pig?map.west[lane]:map.east[lane],y:FORD.lanes[lane]};
 if(u.path===1){
   if(u.x>map.east[lane]+12)return {x:map.east[lane],y:end.y};
   u.path=2;
 }
 if(u.path===2){
   const center={x:map.x,y:PULL.y};
   if(!near(u,center,64)||g.isle.side!==side||isleContested(g)){
     if(near(u,center,55))return {hold:true};
     return {x:map.x,y:PULL.y+u.track*22};
   }
   u.path=3;
   if(pig)u.shield=Math.max(u.shield,34);
 }
 if(!near(u,end,39))return end;
 u.path=0;return null;
}
// The fourth, map-specific stamp is always a bonus. The castle and the egg
// alone decide the winner. Keep the three original bits intact for old saves.
const SIEGE_BADGES=['撞门一次','守住双哨','连炮三次','打断反击','拉环两次'];
function siegeBadge(g){
 if(g.play!=='win')return 0;
 const done=[g.rams>=1,!!(g.towers[1].hp&&g.towers[2].hp),g.salvos>=3,g.interrupts>=1,g.isle.uses>=2];
 return done[g.theme]?8:0;
}
