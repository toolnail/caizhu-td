'use strict';
// Compare tactics on identical seed / deck / terrain combinations. These
// deterministic partners can react much more consistently than humans.
const {FordBattle,FordPartner,FORD,FORD_PLANS,fordFill,FORD_CARDS,midPlan,rngSeed,STEP}=require('../core.cjs');
const count=Number(process.argv[2]||2);
const styles=process.argv.length>3?process.argv.slice(3):['team','team+','direct','casual'];
if(!Number.isInteger(count)||count<1||count>100)throw Error('Use 1–100 seeds per map and deck pair.');
function simulate(seed,theme,left,right,mode){
 const g=new FordBattle(seed,theme);
 const pair=[new FordPartner(0),new FordPartner(1)],r=rngSeed(seed^2433);
 g.act(0,{op:'spicy',on:mode.endsWith('+')});
 for(const [i,d] of [left,right].entries())g.act(i,{op:'ready',cards:fordFill(g.players[i].offer,d)});
 const style=mode.replace('+','');
 if(!['team','direct','untrained','casual','solo','rookie'].includes(style))throw Error('Use team, direct, untrained, casual, rookie or solo, optionally with +.');
 if(style==='untrained')for(const b of pair)b.skipStudy=true;
 if(style==='direct')for(const b of pair){
   const choose=b.decide.bind(b);
   b.decide=state=>{
     const cmd=choose(state);
     if(cmd&&midPlan(state,cmd.k,cmd)){
       cmd.y=FORD.lanes[+(cmd.y>=FORD.divider)];cmd.x=FORD.edge-14;
     }
     return cmd;
   };
 }
 const next=[0,0];let peak=0;
 for(let frame=0;frame<300/STEP&&!g.finished;frame++){
   for(let i=0;i<2;i++){
     if(style==='solo'&&i)continue;
     if(style==='casual'||(style==='rookie'&&!i)){
       if(frame<next[i])continue;
       next[i]=frame+36+Math.round(r()*61);
       const p=g.players[i],slot=p.deck.slice(0,4).findIndex(k=>!FORD_CARDS[k].spell&&FORD_CARDS[k].cost<=p.nectar);
       if(slot!==-1)g.act(i,{op:'deploy',slot,k:p.deck[slot],x:475,y:FORD.lanes[+(r()<.5)]});
     }else pair[i].step(g);
   }
   g.step();peak=Math.max(peak,g.units.filter(u=>u.owner===2).length);
 }
 const levels=g.players.map(p=>p.ranks.filter(r=>r===3).length);
 return {trained:(levels[0]+levels[1])/2,win:+(g.play==='win'),timeout:+!g.finished,seconds:g.time,uses:g.isle.uses,cart:g.rams,shots:g.salvos,peak};
}
for(const style of styles){
 const results=[],maps=[];
 for(let m=0;m<FORD.themes.length;m++){
   const group=[];
   for(let a=0;a<FORD_PLANS.length;a++)for(let b=a;b<FORD_PLANS.length;b++)for(let i=0;i<count;i++){
     const seed=1877+(i*5+m)*7487;
     const match=simulate(seed,m,a,b,style);
     group.push(match);results.push(match);
   }
   maps.push(FORD.themes[m][0]+' '+group.filter(r=>r.win).length+'/'+group.length);
 }
 const sum=k=>results.reduce((n,r)=>n+r[k],0);
 const avg=k=>(sum(k)/results.length).toFixed(1);
 const times=results.map(r=>r.seconds).sort((a,b)=>a-b);
 console.log(style, 'wins',sum('win')+'/'+results.length,'not finished in 300s',sum('timeout'),
   'median duration',Math.round(times[times.length>>1])+'s','mean launches',avg('uses'),'mean 3-star cards',avg('trained'),
   'mean ram hits',avg('cart'),'mean salvos',avg('shots'),'max pigs',Math.max(...results.map(r=>r.peak)));
 console.log(maps.join(' | '));
}
