// Each route has two distinct parts. Feeder roads are fixed, followed by
// a shared track which the two sides traverse in opposite directions. The
// last reachable point is the current cart position, never the full track.
const CHECKPOINTS=4;
function readRoad(text){
 return text.split(' ').map(t=>[LANE_X+(t.charCodeAt(0)-65)*TILE,LANE_Y+(+t[1]-1)*TILE]);
}
function chaseRoad(stub,track,reverse,opens){
 const end=reverse?track.end:track.first;
 const approach=makeRoute([...readRoad(stub),[end.x,end.y]],49);
 const join=approach.length,length=join+track.length;
 const at=d=>{
   if(d<join)return approach.at(d);
   const pos=track.at(reverse?length-d:d-join);
   if(reverse)pos.angle=Math.atan2(-Math.sin(pos.angle),-Math.cos(pos.angle));
   return pos;
 };
 const pts=approach.pts.concat((reverse?track.pts.slice().reverse():track.pts).slice(1)
   .map(p=>({x:p.x,y:p.y,d:join+(reverse?track.length-p.d:p.d)})));
 return {at,join,reverse,opens,length,pts,first:approach.first,end:at(length),
   distance2:(x,y)=>Math.min(approach.distance2(x,y),track.distance2(x,y)),
   stopAt:d=>reverse?length-d:join+d};
}
// Main track, tail chase, front ambush, then optional flanks. A new
// route joins only after reaching its signpost. No existing enemy warps.
// Shorter feeders give a tower fewer shots before a bite. Tune endurance
// separately from classic road length, especially on parallel croplands.
const ROUTE_HP=[.93,1.06,1.13,1.07,1.17,.97,.99,1.06,1.04,1.11,.99,1.16,1.06,1.07,.965,.97,1.01,1.02,1.02,1.08,1.11,1.025,1.04,1.02];
// One fixed, continuous cart track for each garden. Every other road on
// the map is a real approach for the raiders, even after the cart departs.
const DELIVERY_TRACKS=[
 'C4 E4 E3 I3 I5 K5','C5 E5 E3 K3','C3 E3 E5 I5 I3 K3','D4 F4 F3 H3 H4 J4',
 'C5 E5 E3 H3 H5 K5','C4 E4 E5 I5 I4 K4','K3 H3 H5 E5 E3 C3','C3 F3 F5 H5 H3 K3',
 'D5 F5 F3 H3 H5 J5','K4 I4 I3 G3 G4 C4','C4 E4 E3 I3 I4 K4','C5 H5 H3 K3',
 'D4 F4 F5 I5 I4 J4','C6 F6 F4 I4 I2 K2','K5 H5 H3 F3 F5 C5','C3 E3 E5 G5 G3 I3 I5 K5',
 'D3 F3 F5 H5 H3 J3','K4 I4 I5 F5 F2 C2','D2 D5 G5 G3 J3 J6','G1 G3 E3 E5 J5 J7',
 'C2 C5 F5 F3 H3 H5 K5 K2','K6 K3 H3 H5 F5 F2 C2','H7 H5 K5 K3 D3 D1','D4 D3 H3 H5 J5 J4'
];
// The following coordinates are only for loading pre-2.5 checkpoints.
// In those saves, the exact old footprint determines which cells were paid for.
const V9_SPINES=[
 'C4 E4 E5 K5','C5 I5 I3 K3','C3 K3','D4 J4','C5 K5','C4 K4',
 'K3 C3','C3 K3','D5 J5','K4 C4','C4 K4','C5 I5 I3 K3',
 'D4 J4','C6 H6 H4 K4 K2','K5 C5','C3 E3 E5 K5','D3 J3','K4 E4 E2 C2',
 'D2 D5 J5 J6','G1 G3 J3 J7','C2 K2','K6 K2 C2','H7 H3 D3 D1','D4 J4'
];
const V9_BENDS={1:'C5 E5 E2 I2 I3 K3',11:'C5 E5 E2 I2 I3 K3',13:'C6 E6 E2 G2 G4 K4 K2'};
// A resumed pre-2.5 campaign keeps its original topology and parcel IDs.
// Fresh games use the outer entrances below. Leave at least four grid cells
// to either end of the journey, even before measuring the walk around bends.
const OLD_EXPRESS=[],SAVED_EXPRESS=[];
const APPROACHES=[
 ['G1 A1 A4','G7 M7 M5'],
 ['C1 A1 A5','G7 M7 M3'],
 ['G1 A1 A3','H7 M7 M3'],
 ['G1 A1 A4','G7 M7 M4','A7 D7'],
 ['I1 A1 A5','G7 M7 M5'],
 ['F1 A1 A4','H1 M1 M4','G7 A7 A4'],
 ['G7 M7 M3','G1 A1 A3','E7 E6 M6 M3'],
 ['G1 A1 A3','D7 M7 M3','A7 C7'],
 ['E1 B1 B5','I1 L1 L5','A1 A5','M1 M5'],
 ['H7 M7 M4','F1 A1 A4','F7 F6 K6'],
 ['F1 A1 A4','H7 M7 M4','F7 A7 A4','H1 M1 M4'],
 ['F1 A1 A5','K7 M7 M3','G7 A7 A5'],
 ['G1 A1 A4','G7 M7 M4','A7 A4','M1 M4'],
 ['G1 A1 A6','H7 M7 M2','D2 D3 B3 B6','L6 L1 K1'],
 ['I1 M1 M5','E1 A1 A5','G7 M7 M5','G1 G2 C2'],
 ['G1 A1 A3','G7 M7 M5','E7 C7','I1 M1 M5'],
 ['F7 B7 B3','H7 L7 L3','A6 D6','M6 J6'],
 ['H1 M1 M4','E7 B7 B2','H7 M7 M4','A7 C7'],
 ['A7 A2','M1 M6','H1 A1 A2','F7 M7 M6'],
 ['A7 A1','M1 M7','C3 C1','C7'],
 ['D7 A7 A2','K7 M7 M2','G1 A1 A2','G7 G6 M6 M2'],
 ['M1 M6','A7 A2','G7 M7 M6','H1 A1 A2'],
 ['M1 M7','A7 A1','D5 D7','J1'],
 ['G7 A7 A4','G1 M1 M4','A1 A4','M7 M4']
];
const EXPRESS=[
 ['风车小路','C4 E4 E3 I3 I5 K5','G1 A1 A4','E7 M7 M5'],
 ['花溪双桥','C5 F5 F3 K3','H1 A1 A5','E7 M7 M3'],
 ['糖霜列车','C3 E3 E5 I5 I3 K3','K1 A1 A3','H7 M7 M3'],
 ['萤火车站','D4 F4 F2 H2 H4 J4','A1 C1 C2 A2 A4','G7 M7 M4','A7 D7'],
 ['麦田弯道','C5 E5 E3 H3 H5 K5','I1 A1 A5','D7 M7 M5'],
 ['荷叶栈道','C4 E4 E6 I6 I4 K4','G1 A1 A4','I1 M1 M4','A7 C7'],
 ['红岩折返','K3 H3 H5 E5 E3 C3','G7 M7 M3','K1 A1 A3','M1 M3'],
 ['竹间快线','C3 F3 F5 H5 H3 K3','I1 A1 A3','D7 M7 M3','A7 C7'],
 ['紫藤花市','D5 F5 F3 H3 H5 J5','G1 A1 A5','I1 M1 M5','A7 D7','M7 J7'],
 ['风车长堤','K4 I4 I2 G2 G4 C4','D7 M7 M4','E1 A1 A4','M1 K1'],
 ['落樱回环','C4 E4 E2 H2 H4 K4','A1 C1 C2 A2 A4','D7 M7 M4','A7 C7','K1 M1 M4'],
 ['松林雪橇','C5 E5 E3 K3','G1 A1 A5','C7 M7 M3','I1 C1'],
 ['菇林巡游','D4 F4 F6 H6 H4 J4','G1 A1 A4','I1 M1 M4','A7 D7','M7 J7'],
 ['金色梯田','C6 F6 F4 I4 I2 K2','G1 A1 A6','H7 M7 M2','D1 D3 C3','K7 K5 M5 M2'],
 ['水车码头','K5 H5 H3 F3 F5 C5','G1 M1 M5','E1 A1 A5','M7 K7','A7 C7'],
 ['落日驿道','C3 E3 E5 G5 G3 I3 I5 K5','J1 A1 A3','D7 M7 M5','A7 C7','M1 M3 K3'],
 ['青竹四关','D3 F3 F5 H5 H3 J3','G7 A7 A3','I7 M7 M3','A1 D1','M1 J1'],
 ['暮色彩灯','K4 I4 I6 G6 G4 E4 E2 C2','G1 M1 M4','G7 A7 A2','M7 K7','A1 A2'],
 ['花溪回马廊','D2 D5 G5 G3 J3 J6','A7 A2','M1 M6','H1 D1','F7 J7'],
 ['冰川折线','G1 G3 D3 D5 J5 J7','A7 A1','M1 M7','K3 K1','G4 G7'],
 ['荷塘双闸','C2 C5 F5 F3 H3 H5 K5 K2','G7 A7 A2','I7 M7 M2','G1 C1','I1 K1'],
 ['赤岩高低关','K6 K2 G2 G6 C6 C2','M1 M6','A7 A2','H7 K7','F1 C1'],
 ['翠竹登云梯','H7 H5 K5 K3 D3 D1','M1 M7','A7 A1','D5 D7','J1 G1'],
 ['星灯回廊','D4 D2 H2 H6 J6 J4','F7 A7 A4','I1 M1 M4','A1 A4','M7 M4']
].map(([name,rail,...feed],stage)=>{
 const base=STAGES[stage],grade=base.grade;
 function layout(row,entries=feed){
 const track=makeRoute(readRoad(row),48);
 const paths=entries.map((s,i)=>chaseRoad(s,track,!!(i%2),Math.max(0,i-1)));
 const stops=Array.from({length:CHECKPOINTS+1},(_,i)=>track.at(track.length*i/CHECKPOINTS));
 const waves=10+grade;
 const shortest=Math.min(...paths.slice(0,2).map(p=>p.join));
 const tip=paths.length===2?'两端都有来敌。在车辙两边布置火力，第 1、3 站会补充护盾。':
   paths.length===3?'到第 1 站会打开侧路，提前照看车尾。':'第 1、2 站各开一条侧路。守住车辙，在岔口架塔。';
 return {stage,name,biome:base.biome,grade,wild:base.wild,tip,track,stops,paths,goal:track.end,
   waves,seed:base.seed+9827,shortest,gold:base.gold+60,hp:(.86+grade*.062)*ROUTE_HP[stage]};
 }
 OLD_EXPRESS.push(layout(rail));
 const original=layout(V9_SPINES[stage]),archived=layout(V9_BENDS[stage]||rail);
 SAVED_EXPRESS.push({...original,archived,roads:[...original.paths,archived.track]});
 return layout(DELIVERY_TRACKS[stage],APPROACHES[stage]);
});
function routeMap(stage,escort,saved=false){
 if(saved)return escort?SAVED_EXPRESS[stage]:SAVED_STAGES[stage];
 return (escort?EXPRESS:STAGES)[stage];
}
// A bent road can cover a long distance while staying next to a station.
// Reinforcements need both walking time and clear space in the picture.
function awayFromEnds(m,point,margin){
 return !near(point,m.goal,margin)&&(!m.track||!near(point,m.track.first,margin));
}
function arrivalDistance(m,path,preferred,limit,cart,occupied=[]){
 const end=path.join||path.length,high=Math.min(end-TILE,limit-4.35*TILE);
 let best=null,score=-Infinity;
 for(let d=0;d<=high;d+=12){
   const pt=path.at(d);
   if(!awayFromEnds(m,pt,3.25*TILE)||cart&&near(pt,cart,3*TILE))continue;
   let v=-Math.abs(preferred-d);
   for(const other of occupied)if(near(pt,other,TILE))v-=2.2*(TILE-Math.sqrt(dist2(pt,other)));
   if(v>score){best=d;score=v}
 }
 return best;
}
function availableRoad(m,i,stop){
 return m.paths[i].opens>stop?i%2:i;
}
// Fuel is based on this draw's actual headcount, so a lucky deck or a
// three-lane route doesn't change the number of passengers required.
function milestones(stage,duo,seed,archived=false){
 const m=EXPRESS[stage];let count=0;
 for(let w=1;w<=m.waves;w++)count+=buildWave(stage,w,false,duo,seed,true).events.length;
 const factor=archived?1:.84;
 return [0,Math.round(count*.079*factor),Math.round(count*.30*factor),Math.round(count*.60*factor),count-4];
}
