// Solo uses the full formations. Co-op draws its pig roles from the same
// formations, with a separate headcount and one set of specialist pigs per room.
const SQUADS=[
 [0,0,0,0,1,0,0,0,1,0],
 [0,1,0,1,0,0,2,0,0,1,0,1],
 [2,0,0,0,1,1,9,0,1,0,2,0,0],
 [3,0,0,3,0,1,0,10,1,1,0,2,2,1],
 [2,2,0,4,0,1,3,1,13,1,0,0,4,0,1],
 [2,0,3,4,0,1,12,1,5,2,2,2,3,1,0,1],
 [2,3,0,6,0,2,4,0,0,3,1,5,1,5,1,2,11],
 [4,2,1,0,2,3,6,1,1,3,2,0,1,5,7,2,4,1,14],
 [2,3,0,6,4,2,2,1,0,5,5,7,3,0,1,2,1,15,4,3],
 [2,0,6,7,3,2,3,5,1,4,6,6,2,1,2,3,3,16,16,16,1],
 [4,2,2,6,1,3,3,1,7,5,2,4,0,2,5,1,1,6,2,1,17,3,1],
 [2,0,6,4,1,3,3,7,1,2,5,4,2,2,2,6,6,0,5,3,5,1,1,11,12]
];
// Each bar is two parallel queues. Short notes on one road let the other
// road breathe. The last note carries directly into the next bar / wave.
const ENTRANCES=[
 [[0,1,0,1,0,1],[.52,.86,.61,.93,.87,1.29]],
 [[0,1,1,0,0,1],[.60,1.12,.66,1.04,.54,1.22]],
 [[0,1,0,0,1,1],[.48,.77,1.08,.68,1.07,1.18]],
 [[0,1,0,1,1,0],[.66,.72,.58,1.05,.89,1.30]]
];
function paradePlan(m,wave,types,gap,rand,escort){
 const left=types.slice(),n=m.paths.length,events=[];
 // The first two cart roads are always open. A closed branch joins its
 // same-colour road, so keep both halves of each bar on opposite colours.
 const gates=Array.from({length:n},(_,j)=>j);
 if(escort&&n===3)gates.push(1);
 let gate=Math.floor(rand()*gates.length),bar=0,time=0;
 const swift=t=>[1,5,10,12,13,15,19,20,23].includes(t);
 const support=t=>[4,6,7,21,22,24,26].includes(t);
 const heavy=t=>[2,8,11,14].includes(t);
 const take=(wanted,otherwise)=>{let j=left.findIndex(wanted);if(j<0)j=left.findIndex(otherwise);return left.splice(Math.max(j,0),1)[0]};
 function queue(k,wing){
   const royal=wing&&left.includes(8);
   const front=royal?take(t=>t===8):!bar&&!wing?left.shift():
     wave===1&&!bar?take(t=>t===10,swift):take(wing?swift:heavy,t=>!support(t)&&t!==8);
   const q=[front];
   for(let i=1;i<k;i++){
     // Keep companions close enough to run together. A drummer, doctor or
     // warden follows the armour. Swift visitors get a clear overtaking lane.
     const nearPace=t=>t!==8&&Math.abs(PIGS[t].speed-PIGS[front].speed)<22;
     const want=front===16?t=>t===16:swift(front)?swift:
       i===1&&heavy(front)?support:front===26?t=>t>=9:t=>nearPace(t)&&!heavy(t);
     q.push(take(want,nearPace));
   }
   return q;
 }
 while(left.length){
   const beat=Math.floor(rand()*ENTRANCES.length);
   const [order,interval]=ENTRANCES[beat],size=Math.min(6,left.length);
   const count=order.slice(0,size).filter(i=>!i).length;
   const groups=[queue(count,0),size>count?queue(size-count,1):[]];
   for(let j=0;j<size;j++){
     const side=order[j],type=groups[side].shift(),route=gates[(gate+side)%gates.length];
     events.push({time,type,route});
     // One-lane training maps need a whole stride between two entrants.
     const length=n===1?(swift(type)?.77:heavy(type)?1.20:1.02):interval[j];
     time+=Math.min(1.30,gap*length+(type===8?.085:0));
   }
   gate=(gate+(n===2?1:2))%gates.length;bar++;
 }
 return {events,time};
}
// Draw once per room. This stream is independent of gate order, hands and
// wave number, so a rejoining phone can reconstruct the same visitors.
const VISITOR_POOLS=[
 [16,18,27,28,30,32,34,45],
 [10,12,13,15,19,20,23,29,31,33,35,47,48,50],
 [9,17,21,22,24,25,46,49],
 [11,14,26,51,52,53]
];
function roomVisitors(stage,seed,escort){
 const rand=rngSeed(seed^Math.imul(stage+1,0x85ebca6b)^(escort?0x46c7ba3d:0x3e82ad91));
 rand();rand();
 const list=VISITOR_POOLS.map(pool=>pool[Math.floor(rand()*pool.length)]);
 if(rand()<.5)list.splice(rand()<.60?3:2,1);
 return list;
}
function teamWave(m,wave,seed,escort,rand){
 const guests=roomVisitors(m.stage,seed,escort),last=wave===m.waves;
 const boss=last||wave===Math.floor(m.waves/2);
 // Count the boss inside the budget. The former pair could call six
 // reinforcements as soon as both crossed half health.
 const total=13+Math.floor((wave-1)*1.5);
 const queue=[0],reserve=guests[0],swift=guests[1];
 const special=guests[2],guard=guests[3];
 const isHeavy=k=>VISITOR_POOLS[3].includes(k);
 const specials=[reserve,swift];
 if(wave>=2)specials.push(reserve);
 if(wave>=3&&!isHeavy(special))specials.push(special);
 if(wave>=4&&!boss)specials.push(guard??special);
 if(wave>=5)specials.push(reserve);
 if(wave>=7&&guests.length===4)specials.push(special);
 if(wave>=9&&CAST[swift].role!==1)specials.push(swift);
 if(wave>=11)specials.push(reserve);
 if(wave>=13&&!isHeavy(special))specials.push(special);
 // Limit splitting enemies independently of how long the map lasts.
 const pigs=SQUADS[Math.min(wave,12)-1].filter(t=>t<8&&t!==3);
 if(wave>=3)queue.push(3);
 if(boss)queue.push(8);
 let i=0;
 while(queue.length+specials.length<total)queue.push(pigs[i++%pigs.length]);
 // Schedule the actual combat roles; keep the costume attached when the
 // entrance arranger interleaves two lanes with similar movement speeds.
 const costumes=new Map(),types=[];
 function add(skin){
   const role=CAST[skin].role;
   if(!costumes.has(role))costumes.set(role,[]);
   costumes.get(role).push(skin);types.push(role);
 }
 const style=rngSeed(seed^Math.imul(wave,0x9e3779b1)^Math.imul(m.stage+1,0x7f4a7c15));
 for(const [j,type] of queue.entries()){
   add(type===8?((m.stage+wave)%2?44:8):!j&&wave===1?0:style()<.48?36+type:type);
   const from=Math.floor(j*specials.length/queue.length),to=Math.floor((j+1)*specials.length/queue.length);
   if(to>from)add(specials[from]);
 }
 // Stretch the cadence on long approaches so several waves don't stack up
 // around the same bend. Every room sees the same clock including replays.
 const travel=escort?1:cap(Math.max(...m.paths.map(p=>p.length))/2200,1,1.14);
 const gap=(escort?.94:1)*Math.max(escort?.645:.58,.945-.021*(wave-1)-.011*m.grade)*(1+(travel-1)*cap((wave-3)/7,0,1));
 const {events,time}=paradePlan(m,wave,types,gap,rand,escort);
 for(const e of events)e.skin=costumes.get(e.type).shift();
 return {events,boss,types:[...costumes.keys()].sort((a,b)=>b-a),time};
}
function buildWave(stage,wave,endless=false,duo=false,seed=0,escort=false){
 const m=routeMap(stage,escort),extra=Math.max(0,wave-m.waves),rand=rngSeed(seed+stage*599+wave*1013);
 if(duo)return teamWave(m,wave,seed,escort,rand);
 const types=SQUADS[Math.min(wave-1,SQUADS.length-1)].slice();
 if(wave>12)for(let i=0;i<Math.min(16,wave-12);i++)types.push(1+Math.floor(rand()*7));
 // Festival outfits rotate by stage. Keep the opening free of healers.
 if(wave>=2){
   const n=1+Math.floor((wave+m.grade)/3);
   for(let i=0;i<n;i++){
     const rare=wave<4?[9,10,13,16][Math.floor(rand()*4)]:9+Math.floor(rand()*9);
     const kind=i%3===0&&wave>=4?m.wild:rare;
     const where=Math.floor(rand()*(types.length-1))+1;
     types.splice(where,0,kind);
   }
 }
 // The nine costumed raiders take turns. Substitute light units so that
 // the early waves keep a friendly cadence even in a three-lane game.
 const dress=[18,19,23,21,20,25,22,24,26];
 const i0=Math.floor(rand()*Math.min(3,wave));
 const indices=types.map((v,i)=>[v,i]).filter(([v,i])=>v<=1&&i>0).map(a=>a[1]);
 const count=Math.min(indices.length,1+Math.floor((wave-1)/4));
 for(let i=0;i<count;i++){
   const idx=indices[Math.min(indices.length-1,Math.floor((i+.45)*indices.length/count))];
   types[idx]=dress[i===0?(wave-1)%dress.length:(i0+wave-1+i)%Math.min(wave+1,dress.length)];
 }
 const boss=wave===m.waves||(!endless&&wave===Math.floor(m.waves/2))||(extra>0&&extra%3===0);
 if(boss){
   types.splice(4,0,8);
   if(!escort&&wave>=m.waves&&m.grade===3)types.splice(Math.floor(types.length*.63),0,8);
   if(extra>6)types.splice(10,0,8);
 }
 const gap=(escort?.94:1)*Math.max(.465,.985-.027*(wave-1)-.012*m.grade);
 // Introduce the mounted pig early. Keep costume selection on its own
 // random stream so that it never moves a spawn to a different route.
 if(wave===1)types[Math.min(4,types.length-1)]=10;
 const skins=rngSeed(seed^Math.imul(wave,0x9e3779b1)^Math.imul(stage+1,0x7f4a7c15));
 let courier=false,slow=Math.floor(skins()*5),fast=Math.floor(skins()*4),royal=0;
 const variant=[0,0,0,0,0,0,0,0,0,0,0,52,48,50,51,47,0,0,45,0,0,46,49,0,0,0,53];
 const style=(type,i)=>{
   if(type===8)return (stage+wave+royal++)%2?44:8;
   if(wave===1&&i===0)return 0;
   if(type===0&&skins()<.64)return [27,28,30,32,34][slow++%5];
   // One courier slot per wave at most. The other quick slots go to pigs.
   if(type===1&&!courier&&skins()<.23){courier=true;return [29,31,33,35][fast++%4]}
   if(type<9)return skins()<.47?36+type:type;
   return variant[type]&&skins()<.42?variant[type]:type;
 };
 const {events,time}=paradePlan(m,wave,types,gap,rand,escort);
 // A second leaper can join the later waves, but a parade must not
 // consist entirely of sprinters. Preserve headcount and the fuel budget.
 let leaps=0;
 for(const [i,event] of events.entries()){
   if([10,13,23].includes(event.type)&&++leaps>(wave<6?1:2)){
     const pool=wave<=3?[9,16,18]:[9,14,15,16,17];
     event.type=pool[Math.floor(skins()*pool.length)];
   }
   event.skin=style(event.type,i);
 }
 return {events,boss,types:[...new Set(events.map(a=>a.type))].sort((a,b)=>b-a),time};
}
function hpAt(m,w,diff,duo){
 const w0=Math.min(m.waves,Math.max(1,w))-1;
 // Keep an upgrade meaningful even on long lanes. Ramp gradually, without
 // a separate final-wave jump or a change to solo or endless scaling.
 const progress=cap((w0-1)/(m.waves-2),0,1);
 // The two snow courses have little overlapping fire. The terraced
 // fields also have an unusually short run from the side entrances.
 const lanes=m.stage===11?.88:!m.track&&m.stage===13?.94:1;
 const pressure=duo?lanes*(1.065+.006*w0)*(1+progress*(m.track?.30:.40)):1+.015*w0;
 return (111+15.1*w0+1.16*w0*w0)*m.hp*MODES[diff].health*pressure*Math.pow(1.117,Math.min(200,Math.max(0,w-m.waves)));
}
