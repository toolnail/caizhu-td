// Cut the planting space, not the raw rectangle. Adjacent rows share a
// straight boundary with at most a one-cell step at the median. Every cell
// (even one still covered by a tree) keeps its owner until the rematch.
function splitLand(m,land){
 const plotsByIndex=plots(m),n=plotsByIndex.length;
 const starts=land.pads.slice(0,2).map(p=>gridKey(p.x,p.y));
 const gates=crossingPlan(m);let best=null,score=-Infinity;
 for(const vertical of [true,false])for(const dir of [1,-1])for(const extra of [0,n%2]){
   const rank=p=>vertical?p.col*32+p.row*dir:p.row*32+p.col*dir;
   const sorted=plotsByIndex.slice().sort((a,b)=>rank(a)-rank(b));
   const size=Math.floor(n/2)+extra;
   const cut=(rank(sorted[size-1])+rank(sorted[size]))/2;
   const cells=Uint8Array.from({length:COLS*ROWS},(_,i)=>+(rank(gridCenter(i%COLS,Math.floor(i/COLS)))>cut));
   const flip=cells[starts[0]];
   if(flip)for(let i=0;i<cells.length;i++)cells[i]=1-cells[i];
   const grass=land.pads.concat(land.bridges);
   const ready=grass.reduce((sum,p)=>sum+cells[gridKey(p.x,p.y)],0);
   const value=(cells[starts[1]]?90:0)+(cells[gates[0].index]!==cells[gates[1].index]?1000:0)-
     Math.abs(ready*2-grass.length)*13+(vertical?1:0);
   if(value>score){
     score=value;
     const names=vertical?['左区','右区']:['上区','下区'];
     best={cells,vertical,names:flip?names.reverse():names};
   }
 }
 return best;
}
function homeSite(g,p){
 if(!g.zone)return p;
 // The original pair can land on the same side of the seam. Keep each
 // starter within its actual firing range of a lane and some breakable
 // scenery, even with short range cards and two-cell trees.
 const owned=q=>g.zone.cells[gridKey(q.x,q.y)]===p.owner;
 const radius=g.baseRange(g.hands[p.owner][p.owner]);
 const roadside=q=>g.m.paths.some(a=>a.distance2(q.x,q.y)<radius**2);
 const scenery=g.land.parcels.filter(z=>isObstacle({object:true,feature:z.feature}))
   .flatMap(z=>z.cells.map(i=>gridCenter(i%COLS,Math.floor(i/COLS))));
 const canClear=q=>scenery.some(a=>near(q,a,radius));
 if(owned(p)&&roadside(p)&&canClear(p))return p;
 const spots=g.land.pads.concat(g.land.bridges).filter(owned);
 const close=spots.filter(roadside),useful=close.filter(canClear);
 return closestPoint(useful.length?useful:close.length?close:spots,p);
}
function regionName(g,owner){return g.zone?g.zone.names[owner]:'全图'}
