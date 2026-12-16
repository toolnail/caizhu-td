// Spawn times advance independently of kills in co-op. A wave boundary is
// exactly one normal spawn interval after the last arrival, even with a boss alive.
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
function buildWave(stage,wave,endless=false,duo=false,seed=0,escort=false){
 const m=routeMap(stage,escort),extra=Math.max(0,wave-m.waves),rand=rngSeed(seed+stage*599+wave*1013);
 const types=SQUADS[Math.min(wave-1,SQUADS.length-1)].slice();
 if(wave>12)for(let i=0;i<Math.min(16,wave-12);i++)types.push(1+Math.floor(rand()*7));
 if(duo)types.push(...(wave<4?[0,1,0]:[1,2,0,3]));
 // Festival outfits rotate by stage. Keep the opening free of healers.
 if(wave>=2){
   const n=1+Math.floor((wave+m.grade)/3)+(duo?1:0);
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
 const count=Math.min(indices.length,1+Math.floor((wave-1)/4)+(duo?1:0));
 for(let i=0;i<count;i++){
   const idx=indices[Math.min(indices.length-1,Math.floor((i+.45)*indices.length/count))];
   types[idx]=dress[i===0?(wave-1)%dress.length:(i0+wave-1+i)%Math.min(wave+1,dress.length)];
 }
 const boss=wave===m.waves||(!endless&&wave===Math.floor(m.waves/2))||(extra>0&&extra%3===0);
 if(boss){
   types.splice(4,0,8);
   if(!escort&&wave>=m.waves&&(duo||m.grade===3))types.splice(Math.floor(types.length*.63),0,8);
   if(extra>6)types.splice(10,0,8);
 }
 const gap=(escort?.94:1)*Math.max(.465,.985-.027*(wave-1)-.012*m.grade)*(duo?.956:1);
 // Introduce the little rider early. Keep costume selection on its own
 // random stream so that it never moves a spawn to a different route.
 if(wave===1)types[Math.min(4,types.length-1)]=10;
 const skins=rngSeed(seed^Math.imul(wave,0x9e3779b1)^Math.imul(stage+1,0x7f4a7c15));
 let slow=Math.floor(skins()*5),fast=Math.floor(skins()*4),royal=0;
 const variant=[0,0,0,0,0,0,0,0,0,0,0,52,48,50,51,47,0,0,45,0,0,46,49,0,0,0,53];
 const style=(type,i)=>{
   if(type===8)return (stage+wave+royal++)%2?44:8;
   if(wave===1&&i===0)return 0;
   if(type===0&&skins()<.64)return [27,28,30,32,34][slow++%5];
   if(type===1&&skins()<.52)return [29,31,33,35][fast++%4];
   if(type<9)return skins()<.47?36+type:type;
   return variant[type]&&skins()<.42?variant[type]:type;
 };
 const events=[],group=cap(Math.floor(types.length/m.paths.length),2,duo?3:4);
 let time=0,offset=(wave+Math.floor(rand()*m.paths.length))%m.paths.length;
 for(const [i,type] of types.entries()){
   // Each lane receives traffic every wave. Rotate in blocks to produce small groups.
   const route=(Math.floor(i/group)+offset)%m.paths.length;
   events.push({time,type,route,skin:style(type,i)});
   const compact=i%group===group-1?1.1:.9;
   time+=gap*(type===8?1.24:type===1?.92:1)*compact;
 }
 return {events,boss,types:[...new Set(types)].sort((a,b)=>b-a),time};
}
function hpAt(m,w,diff,duo){
 const w0=Math.min(m.waves,Math.max(1,w))-1;
 return (111+15.1*w0+1.16*w0*w0)*m.hp*MODES[diff].health*(duo?1.065+.006*w0:1+.015*w0)*Math.pow(1.117,Math.min(200,Math.max(0,w-m.waves)));
}
