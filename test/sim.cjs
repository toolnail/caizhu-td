const {Battle,TOWERS,STAGES,STEP,dist2}=require('./common.cjs');
function randomize(seed){return ()=>{seed=(1664525*seed+1013904223)>>>0;return seed/2**32}}
const plans={
 mix:[2,3,5,1,0,4,3,2,1,0,3,4,3,0],
 plain:[2,0,3,2,1,0,3,0,1,2,0,2,3],
 gold:[5,2,5,3,1,2,4,0,3,1,3,0],
 chain:[3,1,3,5,3,1,3,4,3,1,3,0],
 peas:[0],ice:[1],tomato:[2],star:[3],fungi:[4],none:[],chaos:[3,1,0,1,0,2,0,4,2,5,3,0]
}
function run({stage=0,mode=1,hero=0,tactic='mix',seed=0,skill=0,report=false,inter=false,score=true,long=0}={}){
 let total=0,last=0,hp=12,leaks={},n=0,used=[],timeline=[],waves=[],moves=[];
 const rng=randomize(seed*927+184),plan=plans[tactic];
 const g=new Battle(stage,mode,hero,(ev,a)=>{if(ev==='leak')leaks[a.e.type]=(leaks[a.e.type]||0)+1});
 const space=g.sites.map(s=>{
   let covered=0,buff=0;
   for(let p of g.m.paths)for(let d=0;d<p.length;d+=6)if(dist2(s,p.at(d))<=215*215)covered+=6/g.m.paths.length;
   for(let s1 of g.sites)if(s1!==s&&dist2(s1,s)<=211**2)buff++;
   return {covered,buff};
 });
 const buy=()=>{
   if(!plan.length)return;
   while(true){
     let acts=[];
     for(let s of g.sites){
       if(s.o||s.t?.l>=2)continue;
       const k=s.t?.k??plan[n%plan.length],l=s.t?s.t.l+1:0;
       if(k===5&&!s.t&&g.count(5)>=2)continue;
       const cost=TOWERS[k].cost[l];
       let rank=(k===5?320+space[s.i].buff*110:space[s.i].covered);
       rank*=s.t?(s.t.k===5?.80:s.t.k===1?.75:1.01):1.05;
       if(tactic==='chaos')rank=rng()*680+100;
       else if(!score)rank=200;
       else rank*=.87+rng()*.26;
       if(l===2&&g.wave<2)rank*=.77;
       if(k===5&&g.wave>8)rank*=.4;
       acts.push({s,k,cost,l,rank});
     }
     if(!acts.length)return;
     acts.sort((a,b)=>b.rank-a.rank);
     let a=acts.find(a=>a.cost<=g.gold && a.rank>=acts[0].rank*.81);
     if(!a)return;
     if(a.s.t)g.upgrade(a.s.i);
     else{g.buy(a.s.i,a.k);n++}
     used.push(a.s.i+'-'+a.k+':'+a.l);moves.push([g.combat?g.wave:g.wave+1,g.combat?g.time:0,a.s.i,a.k,a.l])
   }
 };
 while(g.play==='ready'){
  if(long>0&&g.wave>=long)break;
  let coins=g.gold;
  buy();
  g.start();
  let count=0,maxD=0,uses=0;
  while(g.combat&&count++<12000){
   if(count%30===0){
     let top=Math.max(...g.foes.map(e=>1-e.left/e.path.length));
     if(inter)buy();
     maxD=Math.max(maxD,top);
     if(skill&&top>(skill===1?.72:.55)){
       if(!g.cd[0]&&(g.foes.length>=3||top>.87)){if(g.cast(0)){uses++;moves.push([g.wave,g.time,-1,0])}}
       let v=g.foes.find(e=>e.boss)||g.foes.slice().sort((a,b)=>a.left-b.left)[0];
       if(v&&!g.cd[1]&&(top>.77||v.boss)){if(g.cast(1,v.x+Math.cos(v.angle)*38,v.y+Math.sin(v.angle)*38)){uses++;moves.push([g.wave,g.time,-1,1,v.x+Math.cos(v.angle)*38,v.y+Math.sin(v.angle)*38])}}
     }
   }
   g.step(STEP);
  }
  if(count>=12000)throw Error('stuck');
  total+=Math.round(g.time);
  waves.push([g.wave,g.hp,Math.round(g.time),Math.round(maxD*100),g.gold,Math.round(g.damage-last),uses]);
  if(report)console.log([g.wave,g.hp,Math.round(g.time),Math.round(maxD*100)+'%',coins+' -> '+g.gold,Math.round(g.damage-last),uses,used.join(' ')].join('\t'));
  used=[];last=g.damage;hp=g.hp;
  if(long>g.wave&&g.play==='win')g.toEndless();
  timeline.push(g.hp);
 }
 if(report)console.log('HP / time',g.hp,total,leaks,'damage per site',g.sites.map(s=>s.t?s.t.k+'='+Math.round(s.t.hits):null).join(' '));
 return {wave:g.wave,total,health:g.hp,kills:g.kills,leaks,timeline,waves,moves,board:g.sites.map(s=>s.t?[s.t.k,s.t.l]:null)};
}
if(!module.parent){
 if(process.argv[2]==='sample'){
  run({stage:+process.argv[3]||0,mode:+(process.argv[4]??1),tactic:process.argv[5]||'mix',hero:+process.argv[6]||0,skill:+process.argv[7]||0,seed:+process.argv[8]||0,report:true,inter:process.argv[9]==='1',long:+process.argv[10]||0});
 }else{
  const reps=+process.argv[2]||3;
  for(let stage=0;stage<4;stage++){
   console.log(STAGES[stage].name,'  wave.hp - no skill  / with skills');
   for(let tactic of (process.argv[4]||'mix,plain,chaos,gold,chain,peas,ice,tomato,star,fungi').split(',')){
    let parts=[];
    for(let skill of [0,1]){
     const sims=Array.from({length:reps},(_,seed)=>run({stage,tactic,seed,mode:+(process.argv[3]??1),skill}));
     parts.push(sims.map(v=>v.wave+'.'+String(v.health).padStart(2,'0')).join('  '));
    }
    console.log(tactic.padEnd(8),...parts.map(x=>'   '+x));
   }
  }
 }
}
module.exports=run;
