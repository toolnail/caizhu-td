'use strict';
// Compare the same player's path reads with and without active escort skills.
// No wave preview, no access to future spawns and no changes to gold or health.
const {Battle,EXPRESS,rngSeed,plots,dist2}=require('./common.cjs');
const {bot}=require('./sim.cjs');
function convoy(stage,duo,options={}){
 const {seed=1572,level=1,tactical=2,skill=1,hero=0,show=false,split=false,road=0,onTick}=options;
 const events=[],visits=[],losses=[];let danger=0,peak=0;
 const g=new Battle(stage,level,hero,e=>{
  if(e.kind==='arrive')visits.push([e.stop,g.wave,Math.round(g.battleTime)]);
  if(e.kind==='danger')danger++;
  if(e.kind==='leak')losses.push([g.wave,g.cart.stop,e.hurt]);
  if(show&&'arrive depart leak sweep'.split(' ').includes(e.kind))events.push([Math.round(g.battleTime),g.hp,g.wave,e.kind,g.cart.fuel]);
 },duo,seed,true,{split});
 g.act(0,{op:'route',k:road});
 const pilot=bot(g,'mixed',skill,rngSeed(seed));
 let moved=-1;
 const defend=()=>{
  if(tactical<1||!g.combat)return;
  for(let i=0;i<g.players.length;i++){
    const p=g.players[i];
    const nearby=g.foes.slice().sort((a,b)=>a.left-b.left);
    if(nearby[0]?.bite>.16&&!p.bell)g.act(i,{op:'bell'});
    if(tactical>1&&p.moves&&g.cart.stop>0&&moved!==g.cart.stop){
      const towers=g.sites.filter(s=>!s.object&&s.owner===i&&dist2(s,g.goal)>455**2);
      const now=plots(g.m).filter(s=>!g.placeError(s.x,s.y,i)).sort((s,t)=>dist2(s,g.goal)-dist2(t,g.goal))[0];
      if(towers.length&&now&&!g.placeError(now.x,now.y)){
        g.act(i,{op:'move',x:now.x,y:now.y,id:towers.sort((a,b)=>b.l-a.l)[0].id});moved=g.cart.stop;
      }
    }
  }
 };
 for(let n=0;n<30000&&!g.finished;n++){
  if(n%30===0){pilot();defend()}
  if(!duo&&!g.combat){
    for(let j=0;j<(g.wave?96:396);j++){if(j%30===0)pilot();g.step()}
    g.start();
  }
  g.step();if(onTick)onTick(g);
  peak=Math.max(peak,g.foes.length);
 }
 if(show)console.log({events,visits,losses});
 if(!g.finished)throw Error('stuck '+stage+' '+seed);
 return {stage,duo,level,seed,skill,tactical,hp:g.hp,w:g.wave,stop:g.cart.stop,sweeps:g.cart.sweeps,split,road,peak,danger,moves:g.players.reduce((n,p)=>n+p.transfers,0),time:Math.round(g.battleTime)};
}
module.exports={convoy};
if(require.main===module){
 const [count='1',modes='2,0',name='voyage',two='both',pilot='1',diff='1']=process.argv.slice(2);
 const fs=require('node:fs'),path=require('node:path'),out=[];
 for(let tactical of modes.split(',').map(Number))for(const duo of (two==='both'?[true,false]:[two==='duo'])){
  const stats=[];
  for(let j=0;j<+count;j++)for(let m of EXPRESS){
    if(duo&&!m.stage)continue;
    stats.push(convoy(m.stage,duo,{skill:+pilot,level:+diff,seed:1572+319*j,tactical}));
  }
  if(+count===1)console.table(stats);
  const mean=k=>Number((stats.reduce((n,s)=>n+s[k],0)/stats.length).toFixed(2));
  console.log({name,duo,tactical,win:stats.filter(s=>s.hp).length,n:stats.length,early:stats.filter(s=>s.stop<1).length,hp:mean('hp'),danger:mean('danger'),sweeps:mean('sweeps'),time:mean('time')});
  out.push(...stats);
  if(process.env.CARAVAN_LOG)fs.writeFileSync(path.resolve(process.env.CARAVAN_LOG,name+'.json'),JSON.stringify(out));
 }
}
