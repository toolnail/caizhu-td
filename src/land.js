// Each object anchors a patch of grass. Only plant attacks can unlock it.
// [key, name, trait, tip, durability, coin drop, effect radius, interval]
const FEATURES=[
 ['chest','金币宝箱','宝藏','打破箱子会掉出一大把金币。没有敌人时，战斗中的植物也会主动寻找射程内的宝箱。',350,85],
 ['stump','老树墩','盘根','树根占住了一块好地。让能连击的豌豆拔掉它，再补一株能照顾弯道的植物。',178,14],
 ['stone','乱石堆','坚硬','乱石很耐打。趁敌人还在远处，让高伤害的西瓜和胡萝卜打碎它。',325,25],
 ['briar','荆棘丛','带刺','荆棘经不起连续攻击。开局打通这里，迅速扩大火力范围。',119,9],
 ['log','朽木','横木','倒下的树干挡住了草地。让几株植物同时攻击，更快腾位置。',213,17],
 ['reed','芦苇丛','轻巧','芦苇耐久很低。只用一株豌豆也能很快开出新苗床。',92,7],
 ['tunnel','菜猪地道','抄近路','普通地面敌人会停下挖洞，约 1 秒后抄近路。趁它刨土时冰冻、缠住或击退它就能阻止。点兔耳洞集火，拆掉后全程封路。',830,33,0,4],
 ['drum','菜猪鼓楼','擂鼓','每 4 秒鼓舞周围敌人，加速 28%，持续 2.5 秒。洋葱可以打断鼓舞。',750,30,194,4],
 ['well','森林药泉','泉水','每 5 秒给附近受伤的敌人回复 13% 生命，并清洗玫瑰刺。集中火力，别让它们久留。',765,33,186,5],
 ['forge','护盾工坊','制盾','每 5 秒为附近最多 3 只敌人套盾。用柠檬把护盾化成酸雾。',890,38,202,5],
 ['nest','织线小屋','接应','每 9 秒派一名迷你宝宝。单人会遇到织线宝宝，双人从本局阵容中派出。',710,28,0,9],
 ['lantern','迷雾灯笼','隐身','每 4 秒释放薄雾，让附近的敌人潜行 2 秒。手动集火、近距离攻击和洋葱都有效。',660,27,177,4],
 ['totem','回声图腾','复生','每 8 秒可让附近一只倒下的普通敌人以少量生命再跑一次。迷你队员和首领无法复生。',900,39,166,8],
 ['mill','霜风磨坊','冻土','每 6 秒吹出冷风，令附近的植物短暂停火。芦荟的保护可以防住它。',805,35,183,6],
 ['orchard','野苹果树','丰收','果实压低了枝头。打落苹果后，捡到的金币可以留给下一株植物。',275,26],
 ['hay','干草垛','蓬松','晒干的麦秆经不起几下，适合趁两队敌人相隔较远时开地。',134,11],
 ['mushrooms','红伞菇','群生','松软的菌菇长成了一大丛。先从这里打开缺口，向林子深处推进。',102,8],
 ['cart','粮食车','满载','木车里装满了粮食，耐久和回报都很高。让两名队友一起集火更快。',450,44],
 ['spruce','小云杉','扎根','云杉根系很深。先守住路口，再让旁边的植物专心清理。',265,21],
 ['wall','断墙','厚实','石墙挡住一块空地。植物单独攻击需要一点时间，留意路上的敌人。',398,32],
 ['sakura','山樱树','春花','落樱铺满草地。打落枝头的花瓣，就能在这里布置新的防线。',238,19],
 ['iceberg','冰岩','凝冰','冻土里结着整块冰岩。利用布阵时间集中火力，提前打开通道。',370,30],
 ['bambooGrove','竹丛','密林','竹子挤在一起挡住了视线。打通后可在这片地种植长射程植物。',191,15],
 ['pottery','陶罐','藏金','旧陶罐里藏着零散的金币，打碎它们比清理乱石更划算。',140,20],
 ['hydrangea','绣球花丛','繁花','成团的花丛很好清理。先打这里，给后排的辅助植物留个位置。',128,10],
 ['barrel','南瓜木桶','秋收','南瓜和木桶堆在了一起。打散它们可以补充一笔金币。',258,27]
].map(([key,name,tag,tip,hp,bounty,radius=0,period=0],id)=>({id,key,name,tag,tip,hp,bounty,radius,period}));
const CAMP=6;
const isObstacle=s=>s.object&&s.feature!==0&&!isCamp(s);
// Large crowns, low borders, small grass tufts and low objects share a
// restricted palette per biome. Identical shapes form short, tidy clumps.
const GROVES=[
 [[14,14,25],[4,19,15],[1,1,16,15,25,23]],
 [[20,20,24,14],[19,4,4],[24,2,1,16,1,23]],
 [[18,18,21],[2,4,19],[18,2,21,1,1,16]],
 [[16,18,16],[4,19,3],[16,16,1,3,24,1]],
 [[15,14,25],[15,17,4],[15,15,25,1,23,5]],
 [[22,20,24],[5,4,19],[5,5,24,2,16,1]],
 [[19,17,14],[2,19,17],[23,23,2,2,1,25]],
 [[22,22,14],[19,4,5],[22,1,1,16,5,23]],
 [[24,24,20],[4,19,3],[24,3,24,16,1,1]]
];
const INVASIONS=[
 [6],[8,6],[6,13],[10,6,11],[7,12],[6,9],[9,7,6],[13,8,6],[11,6,12],
 [6,7,9],[6,10,8],[13,9,7],[12,6,10],[7,8,11],[6,11,9],[9,6,13],[7,10,6],[6,12,11],
 [8,7],[13,9,11],[9,10,6],[7,12,9],[10,13,8],[11,6,12]
];
const isCamp=s=>s.object&&s.feature>=CAMP&&s.feature<14;
function closestPoint(list,pt){
 let n=null,best=Infinity;
 for(const other of list){const d=dist2(other,pt);if(d<best){n=other;best=d}}
 return n;
}
function nearestLane(m,pt){
 let best=Infinity,route=0,d=0;
 m.paths.forEach((path,r)=>{
   for(let i=0;i<path.length;i+=12){
     const d2=dist2(path.at(i),pt);
     if(d2<best){best=d2;route=r;d=i}
   }
 });
 return {route,d};
}
// Choose a doorway and a safe exit together. Caching the route geometry
// keeps the room seed in charge of the parcel, not the other way around.
const burrows=new WeakMap();
function tunnelOptions(m){
 if(burrows.has(m))return burrows.get(m);
 const spans=crossingPlan(m),options=[];
 for(const [route,road] of m.paths.entries()){
   const length=road.join||road.length,leap=Math.min(length*(m.track?.34:.22),495);
   for(let exit=258;exit<=length-4*TILE;exit+=12){
     const end=road.at(exit);
     if(!awayFromEnds(m,end,3.25*TILE))continue;
     const d=Math.round(cap(exit-leap,48,Math.min(exit-206,length*.45)));
     const start=road.at(d);
     const score=Math.min(315,Math.sqrt(dist2(start,end)))*.56-Math.abs(leap-(exit-d))*.71-
       (spans.some(b=>near(b,end,92)||near(b,start,82))?180:0)-
       (m.paths.some(p=>near(p.first,end,128))?120:0)-Math.abs(d-length*.26)*.19;
     options.push({route,d,exit,start,score});
   }
 }
 if(!options.length)throw Error('没有安全的地道出口 '+m.name);
 burrows.set(m,options);return options;
}
function tunnelAt(m,p,preferred){
 let best=-Infinity,lane;
 for(const o of tunnelOptions(m)){
   const distance=Math.sqrt(dist2(p,o.start));
   const v=o.score+(o.route===preferred?230:0)-distance*.64-Math.max(0,distance-151)*5;
   if(v>best){best=v;lane=o}
 }
 return {score:best,route:lane.route,d:lane.d,exit:lane.exit};
}
function makeLand(m,seed,duo,saved=false){
 const rand=rngSeed(seed^m.seed),candidates=sceneryPlots(m);
 const {slots,chest}=clearings(m),pads=slots.map(({x,y})=>({x,y}));
 const parcels=[];
 const reserve=chest?[...slots,chest]:[...slots];
 // Keep a light obstacle near each clearing so early expansion stays affordable.
 const firstClear=[];
 for(const [i,t] of slots.entries()){
   const p=closestPoint(candidates.filter(p=>!reserve.some(a=>p.x===a.x&&p.y===a.y)),t);
   if(p&&near(t,p,TILE*1.42)){
     firstClear.push({x:p.x,y:p.y,feature:i?16:15});reserve.push(p);
   }
 }
 function place(score,minSpace){
   let best=-Infinity,pt;
   for(const a of candidates){
     const space=Math.sqrt(dist2(a,closestPoint(reserve,a)));
     if(space<minSpace)continue;
     const v=score(a,space);
     if(v>best){best=v;pt=a}
   }
   if(pt){reserve.push(pt);return {x:pt.x,y:pt.y}}
   return null;
 }
 // Sit the tunnel in a flank of the first half, never on top of the destination.
 const attacks=INVASIONS[m.stage];
 for(const [j,feature] of attacks.entries()){
   const isDoor=feature===CAMP;
   const route=(j+(seed>>>0)%m.paths.length)%m.paths.length,path=m.paths[route];
   const length=m.track?path.join:path.length;
   const aim=path.at(length*(isDoor?.26:.36+.15*j));
   const pt=place((p,space)=>Math.min(185,space)*.23+
     (isDoor&&!saved?tunnelAt(m,p,route).score:-Math.sqrt(dist2(p,aim)))+rand()*30,103);
   if(!pt)continue;
   const lane=nearestLane(m,pt);
   if(m.track){
     lane.route=route;
     lane.d=Math.min(length*.38,Math.max(32,lane.d));
   }
   if(isDoor){
     const dest=tunnelAt(m,pt,route);
     lane.route=dest.route;lane.d=dest.d;lane.exit=dest.exit;
   }else if(feature===10){
     const road=m.paths[lane.route],limit=road.join||road.length;
     // Advertise the same safe position that a click on the hut will show.
     lane.d=arrivalDistance(m,road,Math.min(lane.d,limit*.48),limit,null)??0;
   }
   parcels.push({...pt,feature,...lane,opens:j===0?1:j*3+1});
 }
 if(chest)parcels.push({x:chest.x,y:chest.y,feature:0});
 // Visible seed beds. At least one new opening services every lane.
 const extra=duo?(m.grade===3?4:5):m.grade===0?5:4;
 const samples=m.paths.map(p=>Array.from({length:30},(_,i)=>p.at(p.length*(i+.5)/30)));
 for(let i=0;i<extra;i++){
   const row=samples[i%samples.length];
   const bed=place((p,space)=>{
     const useful=row.reduce((n,q,j)=>n+(near(p,q,172)?j<21?1:.77:0),0);
     return Math.min(space,305)*.6+17*useful+rand()*49;
   },104);
   if(bed)pads.push(bed);
 }
 // Three little timber platforms unfold on the grass beyond each stop.
 // They are reserved before terrain is tiled, so no paid tower is erased.
 const bridges=[];
 if(m.track){
   for(let stop=1;stop<CHECKPOINTS;stop++){
     const q=m.track.at(m.track.length*(stop+.38)/CHECKPOINTS);
     const placeBridge=place((p,space)=>Math.min(134,space)*.25-Math.sqrt(dist2(p,q)),89);
     if(placeBridge)bridges.push({...placeBridge,stop});
   }
 }
 const byCell=new Array(COLS*ROWS).fill(-1);
 const unclaimed=new Set(candidates.map(p=>p.index));
 for(const p of reserve)unclaimed.delete(gridKey(p.x,p.y));
 const [large,wide,small]=GROVES[m.biome],pick=pool=>pool[Math.floor(rand()*pool.length)];
 parcels.push(...firstClear);
 const cover=(p,cols,rows,feature)=>{
   if(cols===2&&rows===1&&![4,19,2,17,15,5].includes(feature))feature=[2,4,2,4,15,5,19,4,4][m.biome];
   if(cols===1&&rows===2){
     const tall=[[14,15],[20,20,14],[18],[18,18,15],[15,14],[22,20],[14,15],[22,22,14],[20,18]];
     feature=pick(tall[m.biome]);
   }
   if(p.col+cols>COLS||p.row+rows>ROWS)return false;
   const cells=[];
   for(let r=0;r<rows;r++)for(let i=0;i<cols;i++){
     const n=p.index+i+r*COLS;
     if(!unclaimed.has(n))return false;
     cells.push(n);
   }
   for(const c of cells)unclaimed.delete(c);
   parcels.push({x:p.x+(cols-1)*TILE/2,y:p.y+(rows-1)*TILE/2,feature,cols,rows,cells});
   return true;
 };
 const list=candidates.map(p=>({p,v:rand()})).sort((a,b)=>a.v-b.v).map(t=>t.p);
 let trees=0;
 for(const p of list)if(trees<3&&cover(p,2,2,pick(large)))trees++;
 for(const p of list)if(rand()<.47)cover(p,2,1,pick(wide));
 for(const p of list)if(rand()<.3)cover(p,1,2,pick(large));
 const accents=new Map();
 for(const p of candidates)if(unclaimed.has(p.index)){
   const group=Math.floor((p.col-1)/4)*10+Math.floor((p.row-1)/3);
   if(!accents.has(group))accents.set(group,pick(small));
   cover(p,1,1,rand()<.57?accents.get(group):pick(small));
 }
 for(const [i,p] of parcels.entries()){
   p.zone=i;p.cols=p.cols||1;p.rows=p.rows||1;
   if(!p.cells)p.cells=[gridKey(p.x,p.y)];
   for(const cell of p.cells)byCell[cell]=i;
 }
 // Append the clear verge without consuming RNG or changing the central clearings.
 const scenery=new Set(candidates.map(p=>p.index));
 for(const p of plots(m))if(!scenery.has(p.index))pads.push({x:p.x,y:p.y});
 return {pads,parcels,byCell,bridges};
}
function featureHealth(feature,cells=1,grade=0){
 // Light clearings still open in a few hits. Solid and multi-cell parcels
 // take a deliberate investment without multiplying durability per tile.
 const sturdy=[0,1,2,4,14,17,18,19,20,21,22,25].includes(feature);
 const scale=isCamp({object:true,feature})?1.07:(sturdy?1.17:1.055)+(cells>1?.08:0);
 return num(FEATURES[feature].hp*scale*(feature===0?1:1+.05*grade));
}
function newBlock(id,z,m){
 const hp=featureHealth(z.feature,z.cells?.length,m.grade);
 return {id,x:z.x,y:z.y,k:-1,owner:-1,object:true,hp,max:hp,hit:0,feature:z.feature,zone:z.zone,
    opens:z.opens||0,pulse:z.feature===12?0:1.4,flash:0};
}
