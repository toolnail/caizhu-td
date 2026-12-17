// A..M from left to right, 1..7 from top to bottom. All roads in a map share a goal.
// Artists can draw a new path here. Ground masks, previews, collisions and movement
// all use the same rounded polyline, including the samples between its control points.
function makeRoute(points,radius=80) {
 const src=points.map(([x,y])=>({x,y})),pts=[];
 function add(x,y){
   const p=pts.at(-1),len=p?Math.hypot(x-p.x,y-p.y):0;
   if(p&&len<.01)return;
   pts.push({x,y,d:p?p.d+len:0});
 }
 add(src[0].x,src[0].y);
 for(let i=1;i<src.length-1;i++){
   const a=src[i-1],b=src[i],c=src[i+1],d1=Math.sqrt(dist2(a,b)),d2=Math.sqrt(dist2(b,c));
   const r=Math.min(radius,d1*.48,d2*.48),s=r/d1,t=r/d2;
   const ax=lerp(b.x,a.x,s),ay=lerp(b.y,a.y,s),cx=lerp(b.x,c.x,t),cy=lerp(b.y,c.y,t);
   for(let j=0;j<=12;j++){
     const v=j/12,u=1-v;add(u*u*ax+2*u*v*b.x+v*v*cx,u*u*ay+2*u*v*b.y+v*v*cy);
   }
 }
 add(src.at(-1).x,src.at(-1).y);
 const length=pts.at(-1).d;
 function at(d){
   d=cap(d,0,length);
   let low=0,high=pts.length-1;
   while(high-low>1){const k=(low+high)>>1;if(pts[k].d<=d)low=k;else high=k}
   const a=pts[low],b=pts[high],t=(d-a.d)/(b.d-a.d);
   return {x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),angle:Math.atan2(b.y-a.y,b.x-a.x)};
 }
 const segments=pts.slice(1).map((b,i)=>{
   const a=pts[i],dx=b.x-a.x,dy=b.y-a.y;
   return {x:a.x,y:a.y,dx,dy,inv:1/(dx*dx+dy*dy)};
 });
 function distance2(x,y){
   let best=Infinity;
   for(const a of segments){
     const px=x-a.x,py=y-a.y,t=cap((px*a.dx+py*a.dy)*a.inv,0,1);
     best=Math.min(best,(px-t*a.dx)**2+(py-t*a.dy)**2);
   }
   return best;
 }
 return {pts,length,at,first:pts[0],end:{x:pts.at(-1).x,y:pts.at(-1).y},distance2};
}
// A runner's ground position, including during flight, is sampled from the
// very polyline painted under its feet. Steering is cosmetic in the turns.
// Allow a few pixels of passing room but reserve the rest of the 39 px
// half-width for the feet and their shadow, including on vertical lanes.
function roadPose(path,d,flank=0){
 const p=path.at(d),a=path.at(d-16),b=path.at(d+18);
 const heading=Math.atan2(b.y-a.y,b.x-a.x);
 const straight=cap((Math.cos(a.angle-b.angle)-.35)/.65,0,1);
 const fade=cap(Math.min(d,path.length-d)/66,0,1);
 const lane=cap(flank/29,-1,1)*straight*fade*(4+3*Math.abs(Math.cos(heading)));
 p.x-=Math.sin(heading)*lane;p.y+=Math.cos(heading)*lane;p.angle=heading;
 return p;
}
// Older rooms only sent screen positions. Resolve them to distance along
// the correct route once on arrival, never by blending two screen points.
function roadDistance(path,x,y){
 let d=0,best=Infinity;
 for(let i=1;i<path.pts.length;i++){
   const a=path.pts[i-1],b=path.pts[i],u=b.x-a.x,v=b.y-a.y;
   const t=cap(((x-a.x)*u+(y-a.y)*v)/(u*u+v*v),0,1);
   const err=(x-a.x-t*u)**2+(y-a.y-t*v)**2;
   if(err<best){best=err;d=lerp(a.d,b.d,t)}
 }
 return d;
}

const LAND=[
 // field, meadow shade, path, edge, accent, canopy, type
 ['#a9df82','#62b16a','#ffe2a9','#cf985f','#ffbe35','#468855','mill'],
 ['#afe6a7','#75be87','#ffe2ba','#d99d78','#ff8387','#4a9272','cherry'],
 ['#bef0fb','#77c6e9','#fff3da','#9ebdcd','#78a7b2','#59898b','snow'],
 ['#87d7b8','#54b4ab','#ffe1a8','#ce9668','#ffd56c','#367c71','mushroom'],
 ['#e9dc86','#c7ad55','#ffeac2','#d39550','#dc773f','#a08838','grain'],
 ['#88e3cc','#4ab99c','#ffe4ad','#ca9666','#80bace','#4b8865','pond'],
 ['#edbb8c','#d59373','#ffebc7','#c38959','#de7951','#a87753','canyon'],
 ['#a6e39a','#69b381','#ffecbe','#ca9c68','#d7b449','#558455','bamboo'],
 ['#bddecd','#8eb8b2','#ffe7cc','#bf927a','#9e7db0','#619c97','lilac']
];
const GRADE=['入门','进阶','困难','险境'];
// Winding/shared lanes give far more effective firing time than equally long
// disjoint lanes. Calibrated with the same seeded loadouts in test/balance.cjs.
const PRESSURE=[1,1.03,1.024,1.04,1.05,1.09,1.05,1,1,.835,1.017,1,1.04,1.017,1,.955,1.024,1.015,1,.97,1.01,.99,1.03,.98];
// A single lattice controls the terrain, the road bends, the clickable
// footprint of each object, and the destination of a dropped seed.
// Original route coordinates and saves stay fixed. A one-tile planting
// margin now wraps all four edges, even next to the outermost lanes.
const TILE=90,LANE_COLS=13,LANE_ROWS=7,LANE_X=180,LANE_Y=154;
const COLS=LANE_COLS+2,ROWS=LANE_ROWS+2,X0=LANE_X-TILE,Y0=LANE_Y-TILE;
const onVerge=p=>p.col===0||p.row===0||p.col===COLS-1||p.row===ROWS-1;
function gridCenter(col,row){
 return {x:X0+col*TILE,y:Y0+row*TILE,col,row,index:row*COLS+col};
}
function gridAt(x,y){
 if(!Number.isFinite(x)||!Number.isFinite(y))return null;
 const col=Math.floor((x-X0)/TILE+.5),row=Math.floor((y-Y0)/TILE+.5);
 if(col<0||row<0||col>=COLS||row>=ROWS)return null;
 return gridCenter(col,row);
}
const gridKey=(x,y)=>gridAt(x,y)?.index??-1;
const SAVED_STAGES=[];
const STAGES=[
 ['风车菜园',0,0,12,10,'把豌豆种在回弯，让同一株多打几轮。','A6 D6 D4 B4 B2 F2 F6 H6 H2 L2 L4 J4 J6 M6'],
 ['樱花双溪',1,1,14,13,'两队会在中央相遇，玉米可以跨路弹跳。','A1 D1 D4 J4 J7 M7','A7 D7 D4 G4 G1 J1 J7 M7'],
 ['糖霜环岛',2,1,16,14,'环道相向而行，收口处留一排穿透。','A3 C3 C1 M1 M7 G7 G4 J4','A5 C5 C7 M7 M1 G1 G4 J4'],
 ['萤火菇林',3,2,18,9,'三路先分后合，给交汇处的植物配上芦荟。','A1 D1 D7 J7 J4 M4','A4 G4 G1 J1 J7 M7 M4','A7 D7 D4 J4 J1 M1 M4'],
 ['麦浪回廊',4,1,15,16,'两边都能抄近路，先守住中间的岔口。','A2 C2 C6 G6 G2 K2 K4 M4','A6 E6 E2 I2 I6 K6 K4 M4'],
 ['荷塘九曲',5,2,16,12,'纸鸢宝宝沿路滑翔，松果能让它落地。','A1 C1 C5 E5 E3 I3 I7 K7 K4 M4','A7 C7 C3 E3 E1 K1 K4 M4'],
 ['红岩隘口',6,2,16,11,'两座山口同时进攻，留意醒狮的重踏。','A4 D4 D1 J1 J4 G4 G7 M7','M1 J1 J4 D4 D7 M7'],
 ['竹影小径',7,2,17,10,'小骑手冲过竹林前，用丝瓜留住它。','A1 K1 K4 C4 C7 M7','A7 E7 E1 H1 H4 K4 K7 M7'],
 ['紫藤十字',8,3,18,15,'夜行宝宝隐身时，手动集火能让它现身。','A4 C4 C1 G1 G7 K7 K4 M4','G1 C1 C7 K7 K4 M4','A7 C7 C4 K4 K1 M1 M4'],
 ['风车迷阵',0,2,16,9,'留意织线宝宝，给高攻塔配上芦荟。','A1 C1 C5 G5 G1 K1 K5 M5 M7','A7 E7 E3 I3 I7 M7'],
 ['落樱三岔',1,3,18,13,'跳跳宝宝从三面蹦来，拐角适合放仙人掌。','A1 D1 D5 G5 G2 J2 J7 M7','A7 D7 D2 G2 G5 J5 J7 M7','M2 J2 J5 D5 D7 M7'],
 ['雪松峡谷',2,2,17,16,'用番茄破甲，留意结伴的赶考书童。','A7 D7 D1 G1 G5 J5 J1 M1','A1 B1 B4 D4 D7 J7 J3 M3 M1'],
 ['月下蘑菇圈',3,3,18,17,'四面来袭，中心是最后一道防线。','A1 K1 K7 G7 G4','M7 C7 C1 G1 G4','A7 C7 C1 K1 K4 G4','M1 K1 K7 C7 C4 G4'],
 ['秋收梯田',4,2,16,14,'阶梯一路往上，守住两侧拐角和顶层直道。','A1 D1 D5 G5 G3 J3 J1 M1','A7 D7 D5 G5 G3 M3 M1','M7 J7 J5 G5 G1 M1'],
 ['水车渡口',5,3,18,12,'留好对空位，三条路线在水车旁交错。','A4 C4 C1 G1 G7 K7 K4 M4','A7 C7 C1 K1 K4 M4','M1 G1 G7 K7 K4 M4'],
 ['落日驼峰',6,3,18,11,'醒狮和骑士混编，守住山峰内侧的空地。','A1 C1 C4 F4 F1 I1 I4 M4','A7 C7 C4 F4 F7 I7 I4 M4','A4 C4 C1 I1 I7 K7 K4 M4'],
 ['青竹四门',7,3,18,10,'四门通向同一片竹林，预留金币救急。','A1 E1 E7 K7 K4 G4','A7 C7 C4 E4 E1 K1 K4 G4','M1 I1 I7 C7 C4 G4','M7 K7 K1 C1 C4 G4'],
 ['暮色花结',8,3,18,15,'两圈花结彼此交叉，重点守住中间回环。','A4 C4 C1 I1 I7 E7 E4 G4','M4 K4 K7 E7 E1 I1 I4 G4','A7 C7 C1 K1 K4 G4'],
 ['樱堤双湾',1,1,15,13,'两路从花湾折返，守住下方的并道。','A1 E1 E3 C3 C7 G7 G4','M1 I1 I3 K3 K7 G7 G4'],
 ['冰河群岛',2,2,17,16,'冰面南北分流，终点在环道正中。','A4 C4 C1 K1 K7 G7 G4 E4','M4 K4 K7 C7 C1 G1 G4 E4'],
 ['水车三汊',5,2,16,12,'留意荷塘两边交错的航道。','G1 D1 D5 J5 J2 M2 M7 G7','A1 A5 D5 D2 J2 J7 G7','M1 J1 J5 G5 G3 C3 C7 G7'],
 ['赤壁穿云',6,3,18,11,'上下峡道在两侧相交，最后一道防线在左边。','M1 J1 J7 G7 G1 D1 D4 A4','M7 L7 L4 G4 G7 A7 A4','J1 G1 G7 D7 D1 A1 A4'],
 ['竹林棋局',7,2,17,10,'四个角的竹道都经过中央竹桥。','A1 E1 E5 I5 I3 M3 M5 M7 G7','A7 C7 C3 E3 E1 I1 I5 G5 G7','M1 I1 I5 E5 E3 C3 C7 G7'],
 ['紫灯四象',8,3,18,15,'沿外圈交叉回旋，内圈收口。','A1 I1 I5 E5 E3 G3 G4','M7 E7 E3 I3 I5 G5 G4','A7 A3 E3 E1 I1 I5 G5 G4','M1 M5 I5 I7 E7 E3 G3 G4']
].map(([name,biome,grade,waves,wild,tip,...rows],stage)=>{
 function layout(lanes){
 const routes=lanes.map(row=>row.split(' ').map(token=>[LANE_X+(token.charCodeAt(0)-65)*TILE,LANE_Y+(+token[1]-1)*TILE]));
 const paths=routes.map(r=>makeRoute(r,56));
 const shortest=Math.min(...paths.map(p=>p.length));
 const gold=360+grade*45;
 return {stage,name,biome,grade,waves,wild,tip,routes,paths,shortest,gold,seed:126+151*stage,
   hp:PRESSURE[stage]*(1+.095*grade)*cap(shortest/2150,.88,1.22),goal:paths[0].end};
 }
 const saved=layout(rows);
 SAVED_STAGES.push(saved);
 // Move the northern ford one bend inland, clear of the east gate.
 return stage===14?layout([rows[0],rows[1],'J1 G1 G7 K7 K4 M4']):saved;
});
const DUO_MAPS=STAGES.filter(m=>m.paths.length>1);
function pickMap(random,previous=-1){
 const pool=DUO_MAPS.filter(m=>m.stage!==previous);
 const bag=pool.flatMap(m=>m.grade===1?[m]:[m,m]);
 return bag[Math.floor(random()*bag.length)].stage;
}
// Only cells traversed by a lane belong to the road. Rounded corners
// still cross the middle half of the turn cell. The map (including side
// entries and the full cart journey) stays fixed for the whole match.
function roadCells(m){
 if(m.roadCells)return m.roadCells;
 const cells=new Uint8Array(COLS*ROWS);
 for(let i=0;i<cells.length;i++){
   const {x,y}=gridCenter(i%COLS,Math.floor(i/COLS));
   cells[i]=+(m.roads||m.paths).some(p=>p.distance2(x,y)<(TILE/2)**2);
 }
 return m.roadCells=cells;
}
function groundError(m,x,y){
 const pt=gridAt(x,y);
 if(!pt)return '请放在草地上';
 if(roadCells(m)[pt.index])return '路上不能放，往旁边挪一格';
 return '';
}
function plots(m){
 if(m.plots)return m.plots;
 const pts=[];
 for(let row=0;row<ROWS;row++)for(let col=0;col<COLS;col++){
   const p=gridCenter(col,row);
   if(!groundError(m,p.x,p.y))pts.push(p);
 }
 return m.plots=pts;
}
// Keep the old scenery distribution and parcel IDs for saved games.
// Grass beside flags and the cart stays clear for players from the start.
function sceneryPlots(m){
 return m.sceneryPlots||(m.sceneryPlots=plots(m).filter(pt=>!onVerge(pt)&&!near(pt,m.goal,TILE)&&
   (!m.track||!near(pt,m.track.first,TILE))&&!m.paths.some(p=>near(pt,p.first,TILE))));
}
function clearings(m){
 if(m.opening)return m.opening;
 const samples=m.paths.map(path=>Array.from({length:64},(_,i)=>path.at(path.length*i/64)));
 const slots=[];
 // Reserve two empty clearings with space to target nearby obstacles.
 for(let i=0;i<2;i++){
   let best=-1,chosen;
   for(const pt of sceneryPlots(m)){
     if(slots.some(s=>near(s,pt,240))||!sceneryPlots(m).some(p=>p!==pt&&near(p,pt,TILE*1.42)))continue;
     let score=0;
     for(const row of samples){
       let n=0;
       for(let j=0;j<row.length;j++)if(near(pt,row[j],i?162:178))n+=1+.6*(i?j:64-j)/64;
       score+=Math.sqrt(n);
       if(m.track){
         const lane=m.paths[samples.indexOf(row)];
         if(!lane.opens&&+lane.reverse===i){
           const terminal=lane.join+(i?m.track.length:0);
           let early=0;
           for(let d=12;d<terminal-35;d+=27)if(near(pt,lane.at(d),148))early++;
           score+=Math.sqrt(early)*4;
         }
       }
     }
     if(score>best){chosen=pt;best=score}
   }
   slots.push(chosen);
 }
 // A single optional chest is easy to read, and frees the exact spot when opened.
 const far=sceneryPlots(m).filter(p=>p.x>260&&p.x<1170&&p.y>175&&p.y<582&&slots.every(s=>!near(p,s,165)));
 const chest=far.sort((a,b)=>Math.abs(a.x-820)+Math.abs(a.y-367)-Math.abs(b.x-820)-Math.abs(b.y-367))[0];
 return m.opening={slots,chest};
}
