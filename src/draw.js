// Each seat gets its own seeded draw. A reconnecting seat keeps the same hand.
// The first two slots are the two starting towers. Each hand includes ranged
// anti-air damage, crowd clearing, control and at least one illustrated gadget.
const HAND_ROLES=[
 ['pea','corn','tea','potato','grape','pine','apple','rose','lemon','book','plane','lantern'],
 ['tomato','cherry','bamboo','melon','cactus','pumpkin','chili','pineapple','kettle','top','chime'],
 ['mint','gourd','onion','banana','garlic','cotton','lotus','honey','clock','yarn','fan','camera','stamp'],
 ['sun','carrot','flytrap','dandelion','berry','strawberry','osmanthus','aloe','clover','willow','peach','canola'],
 TOWERS.slice(36).map(q=>q.id)
].map(list=>list.map(id=>TYPES[id]));
function deckFor(stage,seed,owner=0){
 const rand=rngSeed(seed^Math.imul(stage+1,0x9e3779b1)^Math.imul(owner,0xa52d6623));
 // Mix the high bits of adjacent seeds before choosing the main card.
 rand();rand();
 const hand=[],groups=new Set();
 for(const role of HAND_ROLES){
   const pool=role.filter(k=>!hand.includes(k)),varied=pool.filter(k=>!groups.has(TOWERS[k].group));
   const options=varied.length?varied:pool;
   const k=options[Math.floor(rand()*options.length)];
   hand.push(k);groups.add(TOWERS[k].group);
 }
 return Object.freeze(hand);
}
// Aim and drawing use the same pivot and exit point. A high throw first
// travels upwards. Its release still comes from the moving head.
const LOBBERS=new Set(['tomato','melon','apple','cherry','pumpkin','potato','pineapple','honey','top','yarn']);
const TOWER_Z=1.31;
function nozzleHeight(t){return t.y-7*TOWER_Z}
function throwAngle(t,e){
 const dx=e.x-t.x,dy=e.y-(e.object?0:19)-nozzleHeight(t);
 return Math.atan2(dy-(LOBBERS.has(TOWERS[t.k].id)?72:0),dx);
}
function outlet(t,angle=t.aim||0){
 const len=(t.k<36?28:26)*TOWER_Z;
 return {x:t.x+len*Math.cos(angle),y:nozzleHeight(t)+len*Math.sin(angle)};
}
