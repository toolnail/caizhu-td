// The two players earn stars together, but spend them on independent copies
// of their own ten cards. Levels are always reset by a new FordBattle.
const GROW={start:1,step:5,cost:[0,2,3],max:3};
const TALENTS=[
 ['震地拳','第三拳震晕附近的普通菜猪 1.1 秒。'],
 ['三人行','每次出牌派出 3 位豌豆射手。'],
 ['守护圈','每 5 秒为附近宝宝补到 44 点护盾。'],
 ['西瓜冰沙','爆炸范围内的菜猪减速 2 秒。'],
 ['双份药箱','治疗时，再为一名同路伤员恢复七成。'],
 ['破城俯冲','首次命中建筑追加 120 伤害，命中敌堡可打断反击。'],
 ['雷云接力','闪电最多命中 5 个目标，跳得更远。'],
 ['寒潮','范围扩大，普通菜猪冻结 4.6 秒。'],
 ['攻城焰火','对哨塔和已开门堡垒的基础伤害不再减半。'],
 ['摇篮曲','每 4 击令菜猪昏睡 1.5 秒，猪王短暂受控。'],
 ['回风斩','每 3 刀造成额外伤害并击退附近菜猪。'],
 ['一箭双猪','子弹会穿透目标，再击中后方一只菜猪。'],
 ['蜂蜜盔甲','采蜜宝宝登场时自带 26 点护盾。'],
 ['热茶护体','治疗后为圈内宝宝补到 48 点护盾。'],
 ['大泡泡','每 3 发冰封一小群菜猪 1.1 秒。'],
 ['熔岩飞溅','火球爆炸半径扩大到 124，命中时击退。'],
 ['满速发车','出场已蓄满，之后每 95 步就能冲阵。'],
 ['大合照','给目标附近的菜猪一起做标记，搭档增伤。'],
 ['大风车','吹得更远，减速时间延长到 3 秒。'],
 ['满城灯火','首次过河给双方各 1 甘露，并点亮一盏灯。']
];
const BATTLE_CARDS=FORD_CARDS.map((base,k)=>[1,2,3].map(level=>{
 const top=level===GROW.max;
 const c={...base,level,top,skill:TALENTS[k][0],text:TALENTS[k][1]};
 // One source of truth for the battle, bot and preview. Preserve base stats
 // on the collection cards; tempo affects attack intervals, not walk speed.
 c.hp=num(base.hp*[1,1.18,1.35][level-1]);
 c.power=num(base.power*[1,1.12,1.24][level-1]);
 if(base.heal)c.heal=num(base.heal*[1,1.12,1.24][level-1]);
 c.delay=base.delay/[1,1.08,1.16][level-1];
 if(top)switch(c.id){
   case 'pea':c.count=3;break;
   case 'mint':c.range+=32;break;
   case 'forge':c.splash=124;break;
 }
 return c;
}));
function fordStats(p,k){return BATTLE_CARDS[k][p.ranks[k]-1]}
function upgradeCost(p,k){return GROW.cost[p.ranks[k]]||0}
function starGrant(g){
 for(const p of g.players)p.stars++;
}
function fordUpgrade(g,who,k){
 const p=g.players[who];
 if(!Number.isInteger(k)||!p.deck.includes(k))return '只能升级本局选中的牌';
 const cost=upgradeCost(p,k);
 if(!cost)return '已经升到 3 星';
 if(p.stars<cost)return '星星还不够，合力发射或击退 5 只各得 1 星';
 const old=fordStats(p,k);
 p.stars-=cost;p.ranks[k]++;
 const c=fordStats(p,k);
 for(const u of g.units)if(u.hp&&u.owner===who&&u.k===k&&!u.ram){
   // Gain only the new hit points. An upgrade never erases prior damage.
   u.hp+=c.hp-u.max;u.max=c.hp;
   u.cd*=c.delay/old.delay;
   if(c.top&&c.rush)u.runup=150;
   if(c.top&&c.shield)u.ability=0;
   if(c.top&&c.id==='bee')u.shield=Math.max(u.shield,26);
   g.show(FORD_FX.spark,u,{style:c.level,owner:who});
 }
 g.show(FORD_FX.rank,g.towers[0],{owner:who,kid:k,style:c.level});
 return '';
}
function guardPulse(g,u){
 if(u.ability>0)return;
 u.ability=5;
 for(const t of g.units)if(t.hp&&t.owner!==2&&near(t,u,158))t.shield=Math.max(t.shield,44);
 g.show(FORD_FX.shield,u,{r:158,owner:u.owner});
}
function secondAid(g,u,patient,c){
 const other=g.units.filter(t=>t!==patient&&t.owner!==2&&t.hp>0&&t.hp<t.max&&t.lane===u.lane&&near(t,u,c.range))
   .sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];
 if(other){g.mend(other,c.heal*.7,u.owner);g.fire(u,other,2)}
}
function starStrike(g,a,t,c,dmg){
 const pulse=(r,apply)=>{
   for(const v of g.units)if(v.hp&&v.owner===2&&near(v,t,r))apply(v);
 };
 const chill=(v,seconds)=>{v.ice=Math.max(v.ice,v.king?.27:seconds)};
 const shove=(v,dx)=>{if(!v.king)v.x=Math.min(1384,v.x+dx)};
 switch(c.id){
 case 'glove':
   if(a.shots%3===0){pulse(101,v=>{if(!v.king)chill(v,1.1)});g.show(FORD_FX.boom,t,{r:101,owner:a.owner})}
   break;
 case 'melon':pulse(c.splash,v=>v.slow=Math.max(v.slow,v.king?.64:2));break;
 case 'plane':
   if(t.tower&&!a.delivered){
     a.delivered=1;dmg+=120;
     if(t.keep)siegeInterrupt(g);
     g.show(FORD_FX.fire,t,{r:94,owner:a.owner});
   }
   break;
 case 'chime':if(a.shots%4===0&&!t.tower)chill(t,1.5);break;
 case 'bamboo':
   if(a.shots%3===0){dmg*=1.48;pulse(c.splash,v=>shove(v,46));g.show(FORD_FX.rush,t,{owner:a.owner})}
   break;
 case 'carrot':{
   const z=g.units.filter(v=>v.hp&&v.owner===2&&v!==t&&v.lane===a.lane&&v.x>=t.x&&v.x<=t.x+155&&Math.abs(v.y-t.y)<72)
     .sort((u,v)=>u.x-v.x)[0];
   if(z){g.fire(a,z);g.hurt(z,dmg*.72,a.owner,true,true)}
   break;
 }
 case 'water':
   if(a.shots%3===0){pulse(86,v=>chill(v,1.1));g.show(FORD_FX.snow,t,{r:86,owner:a.owner})}
   break;
 case 'forge':pulse(c.splash,v=>shove(v,26));break;
 case 'camera':pulse(117,v=>v.marks[1-a.owner]=2.6);break;
 }
 return dmg;
}
