// 双桥攻城 uses its own costs and tempo. Character ids link it to the
// garden's outfits and illustrated props without changing tower stats.
const FORD={
  lanes:[245,514],river:720,divider:379,edge:616,far:932,
  ready:6,interval:26,waves:6,rapid:104,regen:2.15,link:3.6,
  egg:1350,post:780,camp:1540,hand:4,
  themes:[['风车溪谷',0],['樱花浅滩',1],['蜂蜜河湾',13],['雪松湖畔',11],['星灯夜市',12]]
};
function fordLane(y){return +(y>=FORD.divider)}
const FORD_CARDS=[
 // costume, label, cost, class, health, speed, reach, impact, interval, unique rule
 ['glove','弹簧拳',3,'前排',300,83,60,46,.86,'每第三拳击退菜猪并造成双倍伤害。',{punch:true}],
 ['pea','豌豆队',2,'双人',68,65,163,18,.89,'两只宝宝结伴出发，在前排身后连射。',{count:2}],
 ['pumpkin','南瓜盾',4,'守护',620,48,59,37,1.16,'落地给附近宝宝各加 65 点护盾。',{shield:65}],
 ['melon','西瓜投手',4,'群攻',137,52,202,70,1.74,'抛出西瓜，砸伤半径 90 内的菜猪。',{splash:90}],
 ['aloe','芦荟医师',3,'治疗',129,56,162,22,1.08,'优先治疗同路受伤的宝宝，也会救队友的宝宝。',{heal:48}],
 ['plane','纸飞机',3,'突袭',164,122,136,37,.76,'对哨塔和菜猪堡垒造成双倍伤害，跟紧盾手。',{siege:2}],
 ['book','魔法书',5,'连锁',178,55,185,68,1.32,'闪电在目标附近弹射，最多命中三只菜猪。',{arc:true}],
 ['mint','薄荷霜',3,'法术',0,0,129,48,0,'冻结圈内的菜猪 3.2 秒。猪王只短暂受冻。',{spell:'ice'}],
 ['rocket','焰火弹',4,'法术',0,0,116,208,0,'重创圈内菜猪，对哨塔和解锁的堡垒伤害减半。',{spell:'fire'}],
 ['chime','风铃台',3,'驻守',330,0,227,37,.79,'原地守 24 秒，铃音能减缓菜猪的脚步。',{post:true,slow:true}],
 ['bamboo','竹剑客',4,'前排',391,73,73,56,1.06,'剑气横扫近处，适合堵在桥口挡住猪群。',{splash:72}],
 ['carrot','萝卜枪',4,'远射',128,55,243,96,1.57,'远距离单体重击，无视骑士猪的护甲。',{pierce:true}],
 ['bee','采蜜队',3,'小队',69,104,54,24,.79,'三位轻巧的宝宝一同快跑，包围单个敌人。',{count:3}],
 ['tea','回春茶',2,'法术',0,0,147,145,0,'为圈内所有宝宝回血，也能修复 75 点堡垒耐久。',{spell:'tea'}],
 ['water','泡泡枪',3,'减速',157,62,172,31,.85,'水珠能减速，给后排队友留出反击时间。',{slow:true}],
 ['forge','熔炉屋',5,'驻守',490,0,202,84,1.68,'原地守 28 秒，喷出的火球能炸开一片。',{post:true,splash:87}],
 ['train','咚咚列车',4,'冲阵',337,93,63,49,1.02,'每跑 150 步蓄满冲劲，下次攻击撞退小猪并造成范围伤害。',{rush:true}],
 ['camera','小摄影师',3,'标记',134,59,193,31,.94,'拍照标记 2.6 秒，你的搭档打中被标记的菜猪会多造成 32% 伤害。',{expose:true}],
 ['fan','呼呼风',2,'法术',0,0,136,29,0,'吹退圈内菜猪并短暂减速，猪王只会后退一小步。',{spell:'wind'}],
 ['lantern','提灯使',3,'送礼',196,70,148,34,.89,'第一次到达河心时，送给搭档 1 点甘露，给周围宝宝 26 点护盾。',{gift:true}]
].map(([id,name,cost,role,hp,speed,range,power,delay,tip,props],k)=>({
 k,id,name,cost,role,hp,speed,range,power,delay,tip,skin:id==='bee'?10:TYPES[id],lead:id==='bee',...props
}));
// No duplicate cards. Each play replaces just its slot, cycling to the back.
const FORD_DECKS=[
 {name:'冲锋队',desc:'护盾开路，火力跟上',cards:[2,1,3,7,0,5,11,8]},
 {name:'支援队',desc:'治疗稳线，闪电清群',cards:[10,14,4,8,9,6,1,13]},
 {name:'游击队',desc:'小队快攻，前哨守桥',cards:[0,12,11,7,15,5,2,13]},
 {name:'巡游队',desc:'灯使送礼，拍照配合冲阵',cards:[16,17,19,18,1,2,6,8]}
];
function validFordDeck(a){
 return Array.isArray(a)&&a.length===8&&new Set(a).size===8&&
   a.every(k=>Number.isInteger(k)&&FORD_CARDS[k])&&a.filter(k=>FORD_CARDS[k].speed>0).length>=4;
}
function fordQueue(cards,slot){
 const result=cards.slice();result.push(result[slot]);result[slot]=result.splice(FORD.hand,1)[0];return result;
}
// An introduction, five increasingly dense advances and a single finale.
// The same four specialists are drawn once and remain fixed on a given run.
const FORD_PIGS=[
 // role, hp, move, range, damage, interval, special
 [0,107,63,50,24,1.1], [1,76,108,48,20,.82],
 [2,269,46,56,43,1.17,'armor'], [3,144,61,51,28,1.12,'twins'],
 [4,125,57,153,22,1.35,'medic'], [5,132,91,53,32,.85,'dash'],
 [6,186,57,118,24,1.12,'drum'], [7,161,52,174,38,1.39,'shield'],
 [8,2350,37,91,93,1.56,'king'], [9,123,66,136,29,1.34,'snare'],
 [10,231,86,71,38,1.13,'charge'], [11,423,49,72,53,1.28,'stomp'],
 [12,124,79,149,26,.95], [13,140,88,50,32,.82], [14,325,44,56,39,1.11,'armor'],
 [15,129,92,55,35,.89], [16,160,61,182,34,1.2], [17,196,57,52,39,1.08,'armor']
].map(([type,hp,speed,range,power,delay,trait])=>({type,hp,speed,range,power,delay,trait}));
function fordWaves(seed){
 const r=rngSeed(seed^0x7cb3251),pick=list=>list[Math.floor(r()*list.length)];
 const visitors=[[9,12,16],[10,13,15],[11,14,17]].map(pick);
 if(r()<.5)visitors.push(pick([10,11,12,14,15,16,17].filter(k=>!visitors.includes(k))));
 const waves=[],first=+(r()>.5);
 for(let w=0;w<FORD.waves;w++){
   const lane=(first+w)%2,rows=[],total=10+2*w;
   const support=pick([4,6,7]),special=visitors[w%visitors.length];
   for(let i=0;i<total;i++){
     const index=i>>1,side=lane^(i%2);
     let skin=pick(w<1?[0,0,1]:w<3?[0,0,1,2,3]:[0,1,2,3,5]);
     if(i===0)skin=w?2:0;
     else if(i===1)skin=w?special:0;
     else if(i===2)skin=w?support:1;
     else if(i===4&&w>1)skin=visitors[(w+1)%visitors.length];
     else if(i===total-2)skin=w>2?pick([6,7,special]):special;
     if(w===5&&i===6)skin=8;
     const time=w*FORD.interval+index*(17/(total/2-1))+(i%2)*.74+(index%2?-.53:0);
     // Detach scouts from the existing wave. Never add a second flood.
     const mid=i===3+w%2||w>=2&&i===total-3||w>=4&&i===9;
     rows.push({time,lane:side,skin,track:(index+side+w)%3,mid});
   }
   waves.push({lane,rows});
 }
 return {visitors,waves};
}
