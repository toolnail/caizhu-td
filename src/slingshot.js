// The egg travels along the same three arcs in the renderer and on the host.
// Only the room clock can cause landings. Clients choose a lane and a recipe,
// never a coordinate, target, damage, healing amount or instant effect.
const SLING={hop:.8,front:1036,open:8,camp:435,keep:620,aid:230,warning:13,reload:32,bomb:231};
function slingChoice(g,who,choice){
 const a=g.isle;
 if(![0,1].includes(choice)||a.lead===who)return null;
 return a.lead<0?{op:'aimEgg',lane:choice}:{op:'pull',lane:a.aim,payload:choice};
}
function slingTarget(g,lane,payload){
 if(payload===2&&g.towers[lane+1].hp)return g.towers[lane+1];
 if(payload)return g.towers[0];
 const tower=g.towers[3+lane];
 return tower.hp?tower:g.keep;
}
function slingPoint(g,f,i){
 if(!i)return {x:ISLANDS[g.theme].x,y:PULL.y};
 if(i===3)return slingTarget(g,f.lane,f.payload);
 if(f.payload===2&&g.towers[1+f.lane].hp)return {x:i===1?559:433,y:FORD.lanes[f.lane]};
 return {x:f.payload?(i===1?528:308):(i===1?853:1023),y:FORD.lanes[f.lane]};
}
function slingPose(g,f,age=f.age){
 const pos=cap(age/SLING.hop,0,3),i=Math.min(2,Math.floor(pos)),t=pos-i;
 const a=slingPoint(g,f,i),b=slingPoint(g,f,i+1);
 const h=[112,84,114][i]*4*t*(1-t);
 return {x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),h,t,i};
}
function slingStep(g){
 const a=g.isle,f=a.flight;
 if(a.openLane!==-1&&(a.openLeft=Math.max(0,a.openLeft-STEP))<=0)a.openLane=-1;
 if(!f)return;
 const prev=Math.floor((f.age+1e-6)/SLING.hop);
 f.age+=STEP;
 const index=Math.floor((f.age+1e-6)/SLING.hop);
 if(index===prev)return;
 const t=slingPoint(g,f,index),last=index===3,aid=!!f.payload;
 const r=last?165:127;
 if(f.payload===2){
   if(last){
     g.hurt(t,SLING.bomb,2);
     for(const u of g.units)if(u.hp&&u.owner!==2&&near(u,t,r))g.hurt(u,91,2);
     a.flight=null;g.clean();
   }
   g.show(FORD_FX.bounce,t,{lane:f.lane,style:2,r,value:index});
   return;
 }
 // A sweep can hit several groups, but only once per pig. A rescue wave
 // never heals the opposing army or resurrects an already destroyed ward.
 for(const u of g.units){
   if(!u.hp||u.lane!==f.lane||!near(u,t,r+g.radius(u))||u.eggHit===a.uses)continue;
   u.eggHit=a.uses;
   if(u.owner===2){
     islandStrike(g,u,aid?140:167);
     u.ice=Math.max(u.ice,u.king?.52:1.8);
     if(!u.king)u.x=Math.min(1384,u.x+(aid?156:63));
   }
 }
 if(aid){
   if(index===2)g.mend(g.towers[1+f.lane],SLING.aid,-1);
   if(last){
     g.mend(g.towers[0],SLING.aid,-1);
     for(const u of g.units)if(u.hp&&u.owner!==2&&u.lane===f.lane){
       g.mend(u,150,-1);u.shield=Math.max(u.shield,60);
       u.boost=Math.max(u.boost,SLING.open);
     }
   }
 }else if(last){
   if(t.keep)siegeInterrupt(g);
   islandStrike(g,t,t.keep?SLING.keep:SLING.camp);
   a.openLane=f.lane;a.openLeft=SLING.open;
 }
 g.show(FORD_FX.bounce,t,{lane:f.lane,style:f.payload,r,value:index});
 if(last)a.flight=null;
 g.clean();
}
