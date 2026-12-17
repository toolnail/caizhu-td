// A reproducible, non-omniscient player. Spots are scored from the accessible roads,
// not future spawns. Compare a varied build to spamming one plant and to idle play.
const {Battle,STAGES,TOWERS,TYPES,GROUND_ONLY,isCamp,FEATURES,plots,near,STEP,rngSeed}=require('./common.cjs');
const spots=new Map();
function ranked(m){
 if(spots.has(m))return spots.get(m);
 const paths=m.paths.map(r=>Array.from({length:54},(_,j)=>r.at((j+.5)*r.length/54)));
 const scores=plots(m).map(p=>{
   let score=0;
   for(const row of paths){
     let visible=0;
     for(let i=0;i<row.length;i++)if(near(row[i],p,182))visible+=.88+.24*i/row.length;
     score+=Math.sqrt(visible);
   }
   return {...p,score};
 }).sort((a,b)=>b.score-a.score);
 spots.set(m,scores);return scores;
}
const builds={
 workshop:['water','rocket','bubble','magnet','prism','coil','marble','glove','dice','horn','hoop','train','beam','dish','ufo','hourglass','orbit','sonar','palette','forge','genie','auger','icebox','lucky'],
 mixed:['tomato','corn','cactus','rose','bamboo','osmanthus','pine','cherry','mint','apple','aloe','pea','grape','lotus','canola','garlic'],
 basic:['pea','tomato','corn','mint','cactus','sun','pea','tomato','mint','cactus','corn'],
 burst:['tomato','cactus','corn','grape','osmanthus','pumpkin','chili','pine','onion','apple','cactus','lotus','canola','grape','grape']
};
// Evaluate visible roads and partner bonuses instead of picking the same
// crowded bend over and over. No wave composition or path of future enemies
// is consulted. Consider both partners when spotting an undefended lane.
function planner(g){
 // A visible path ends at the moving egg. A late side gate should not
 // attract opening purchases before either starting lane is defended.
 const rows=()=>g.way.paths.filter(path=>!g.cart||path.opens<=g.cart.stop).map(path=>{
   const length=g.cart?path.stopAt(g.cart.d):path.length;
   return Array.from({length:44},(_,i)=>path.at(length*(i+.5)/44));
 });
 let key=null,heat;
 return function place(k,available,owner){
   const towers=g.sites.filter(t=>!t.object);
   const signature=towers.map(t=>t.id+'-'+t.l).join(',')+'@'+Math.floor((g.cart?.d||0)/60);
   if(signature!==key){
     key=signature;
     heat=rows().map(path=>{
       const samples=path.map(p=>{
         let power=0,air=0;
         for(const t of towers)if(near(p,t,g.radius(t))){
           const n=1+.72*t.l;power+=n;
           if(!GROUND_ONLY.has(TOWERS[t.k].id))air+=n;
         }
         return {p,power,air};
       });
       const coverage=samples.reduce((a,t)=>a+t.power,0)/samples.length;
       return {samples,coverage};
     });
   }
   const air=!GROUND_ONLY.has(TOWERS[k].id);
   let best,high=-1;
   for(const s of available){
     if(towers.some(t=>near(t,s,1)))continue;
     const radius=g.rangeAt(k,s);
     let score=0;
     for(const {samples,coverage} of heat){
       let n=0;
       for(const a of samples)if(near(a.p,s,radius)){
         n+=(1+Number(air&&a.air<1)*.38)/(1+a.power*.23);
       }
       score+=(Math.sqrt(n)+.12*n)/(1+.63*coverage);
     }
     if(g.partnerAt(s,k,owner))score*=1.18;
     if(g.cart&&near(s,g.goal,Math.min(radius,185)))score*=1.40;
     if([TYPES.aloe,TYPES.osmanthus,TYPES.willow].includes(k)){
       const n=towers.filter(t=>near(t,s,radius)&&t.k!==k).length;
       score*=1+Math.min(5,n)*.17;
     }
     if(high<score){high=score;best=s}
   }
   return best;
 };
}
function bot(g,style='mixed',skill=1,random=rngSeed(5)){
 const order=builds[style]||[style],choices=ranked(g.m);
 const landPriority=new Map();
 for(const spot of choices){
   const b=g.section(spot.x,spot.y);
   if(b&&!landPriority.has(b.zone))landPriority.set(b.zone,spot.score);
 }
 const bought=[0,0],place=skill===2?planner(g):null;
 return function play(){
   const grass=choices.filter(p=>!g.placeError(p.x,p.y));
   const old=g.foes.reduce((a,b)=>Math.min(b.left,a),Infinity);
   for(let owner=0;owner<g.players.length;owner++){
     const available=g.zone?grass.filter(p=>g.zone.cells[p.index]===owner):grass;
     const p=g.players[owner],defending=old<(skill===2?780:470)||g.foes.length>16;
     const focus=g.focusFor(owner);
     if(focus&&defending&&focus.object)g.act(owner,{op:'focus',id:0});
     else if(!focus&&(!g.combat||!defending&&(available.length<4||skill>0))){
       const priority=s=>{
         let v=landPriority.get(s.zone)||0;
         if(!s.feature)v+=5;
         if(isCamp(s))v+=(s.opens<=g.shownWave+1?4:0) + (s.feature===6?1:0);
         if(skill===2)v+=FEATURES[s.feature].bounty/12;
         return v+.2*g.shooters(owner,s).length-s.hp*.0013;
       };
       const options=g.sites.filter(s=>s.object&&g.shooters(owner,s).length&&
         (!g.combat||!s.feature||available.length<4||isCamp(s)&&s.opens<=g.shownWave+skill&&skill));
       options.sort((a,b)=>priority(b)-priority(a));
       if(options.length&&(skill||!available.length)){
         const choice=options[0];g.act(owner,{op:'focus',id:choice.id});
       }
     }
     if(skill&&g.foes.length>=6){
       const first=g.foes.reduce((a,b)=>a.left<b.left?a:b);
       if(!p.cd[0]&&(first.left<500||g.foes.length>15)&&!g.foes.some(e=>e.freeze>0))g.act(owner,{op:'cast',k:0});
       if(!p.cd[1]&&(first.left<310||g.foes.length>12)){
         const dense=g.foes.filter(e=>e.left<=first.left+900).map(e=>({e,n:g.foes.filter(b=>near(e,b,100)).length})).sort((a,b)=>b.n-a.n)[0].e;
         g.act(owner,{op:'cast',k:1,x:dense.x,y:dense.y});
       }
     }
     const need=g.sites.filter(s=>s.owner===owner&&s.l<2);
     const plan=skill===2?[owner?0:1,2,owner?1:0,3,4,0,1,0,2,1,4,0,1,0]:[0,1,2,3,4,1,0,2,0,1];
     const idx=bought[owner];
     let k=g.duo?g.hands[owner][plan[idx%plan.length]]:TYPES[order[idx%order.length]];
     if(g.count(k,owner)>=TOWERS[k].limit)k=g.duo?g.hands[owner][0]:TYPES.pea;
     const cost=TOWERS[k].cost[0];
     if(need.length>=4||g.count(k,owner)>=TOWERS[k].limit){
       need.sort((a,b)=>(b.hits+50)/(b.l+1)**2-(a.hits+50)/(a.l+1)**2);
       const t=need[0];
       if(t&&p.gold>=TOWERS[t.k].cost[t.l+1]){g.act(owner,{op:'upgrade',id:t.id});continue}
       if(need.length>=5||!t)continue;
     }
     if(p.gold>=cost){
       let skip=Math.floor(random()*(skill===2?1:skill?9:52));
       let best;
       if(place)best=place(k,available,owner);
       else for(const n of available)if(!g.placeError(n.x,n.y)){
         best=n;if(!skip--)break;
       }
       if(best){
         // Snap the same way that a tap on the pad would in the client.
         const spot=available.find(pad=>near(best,pad,39)&&!g.placeError(pad.x,pad.y))||best;
         if(!g.act(owner,{x:spot.x,y:spot.y,op:'plant',k}))bought[owner]++;
       }else if(need.length&&p.gold>=TOWERS[need[0].k].cost[need[0].l+1]){
         g.act(owner,{op:'upgrade',id:need[0].id});
       }
     }
   }
 };
}
function run(stage,duo,style='mixed',skill=1,mode=1,seed=1572){
 const g=new Battle(stage,mode,0,()=>{},duo,seed),act=bot(g,style,skill,rngSeed(seed));
 let peak=0;
 for(let i=0;i<60000&&!g.finished;i++){
   if(i%30===0&&style!=='idle')act();
   if(!duo&&!g.combat){
     if(style!=='idle'){
       for(let j=0;j<4;j++)act();
       for(let j=0;j<(g.wave?105:375);j++){if(j%30===0)act();g.step()}
     }
     g.start();
   }
   g.step();
   peak=Math.max(peak,g.foes.length);
 }
 return {stage:g.m.name,mode:duo?'双':'单',play:g.play,w:g.wave,hp:g.hp,peak,built:g.built,t:Math.round(g.battleTime),dmg:Math.round(g.damage)};
}
module.exports={run,bot};
if(require.main===module){
 const style=process.argv[2]||'mixed',skill=+(process.argv[3]||'1'),mode=+(process.argv[4]||'1');
 const results=[];
 for(const {stage} of STAGES){
   if(process.argv[5]!=='duo')results.push(run(stage,false,style,skill,mode));
   if(stage>0&&process.argv[5]!=='solo')results.push(run(stage,true,style,skill,mode));
 }
 console.table(results);
}
