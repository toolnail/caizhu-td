// The illustrated ground is baked once per stage. Moving things are drawn on a
// second transparent canvas so even a four-lane map stays light on mobile.
const $=id=>document.getElementById(id);
const map=$('map'),world=$('world'),ctx=world.getContext('2d'),PI=Math.PI,TAU=2*PI;
const {sin,cos}=Math;
let resolution=1,visual=0,scenery=[],gateColors=['#c3523c','#4585a0','#8e63a0','#c3892d'];
function oval(c,x,y,rx,ry,color,stroke='',w=1,a=0){
 c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);
 if(color){c.fillStyle=color;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
}
function pathInk(c,d,fill,stroke,w=2){
 const p=new Path2D(d);
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
}
function line(c,p,col,w){
 c.beginPath();for(const [x,y] of p)c.lineTo(x,y);c.strokeStyle=col;c.lineWidth=w;c.stroke();
}
function inkText(c,text,x,y,px,col=INK,edge='#fff6d9',w=0){
 c.textAlign='center';c.textBaseline='middle';c.font='bold '+px+'px "Microsoft YaHei","PingFang SC",sans-serif';
 if(w){c.strokeStyle=edge;c.lineWidth=w;c.strokeText(text,x,y)}
 c.fillStyle=col;c.fillText(text,x,y);
}
function shadow(c,x,y,r=23){oval(c,x,y,r,r*.255,'#47361c36')}
function localDraw(c,x,y,z,f,a=0){
 c.save();c.translate(x,y);c.rotate(a);c.scale(z,z);f();c.restore();
}
// These coordinates belong to the renderer only. Room positions are always
// measured on the same 15 × 9 grid, regardless of either player's display.
let BOARD_SCALE=.81,BOARD_X=0,BOARD_Y=0,handheld=false;
function fieldCamera(c){
 c.translate(BOARD_X,BOARD_Y);c.scale(BOARD_SCALE,BOARD_SCALE);
}
function prepCanvas(canvas,scale){
 const pad=canvas===map?outer:0;
 canvas.width=num((W+pad*2)*scale);canvas.height=num(H*scale);
 const c=canvas.getContext('2d');c.scale(scale,scale);if(pad)c.translate(pad,0);
 if(canvas!==map)fieldCamera(c);
 c.imageSmoothingQuality=canvas===world?'medium':'high';
 c.lineCap='round';c.lineJoin='round';
 return c;
}
function tuft(c,x,y,z,col){
 localDraw(c,x,y,z,()=>pathInk(c,'M-9 0 l-4 -5 M-3 -2 Q-4 -7 -6 -10 M3 -2 Q5 -10 10 -12 M10 1 l4 -4',null,col,2),-.13);
}
function daisy(c,x,y,z,col){
 localDraw(c,x,y,z,()=>{
   pathInk(c,'M0 1 Q3 -9 -2 -19 M1 -5 Q-7 -4 -8 -11 L0 -7 M0 -11 L7 -16',null,'#54522f',2.3);
   for(let j=0;j<5;j++)oval(c,-2+5.4*cos(j*1.257),-19+5.4*sin(j*1.257),4.7,4.8,'#fff9e8','#675a34',1.5);
   oval(c,-2,-19,3.9,3.6,col,'#5a4b2d',1.55);
 });
}
function pathRoad(c,m,stroke,width,dy=0){
 c.save();c.translate(0,dy);c.strokeStyle=stroke;c.lineWidth=width;
 c.beginPath();
 for(const path of m.roads||m.paths){
   c.moveTo(path.first.x,path.first.y);
   for(const p of path.pts)c.lineTo(p.x,p.y);
 }
 c.stroke();c.restore();
}
function onRoad(c,path,d,fn){
 const a=path.at(d);localDraw(c,a.x,a.y,1,fn,a.angle);
}
function routeArrow(c,x,y,a,col,size=1){
 localDraw(c,x,y,size,()=>pathInk(c,'M-5 -7 L3 0 L-5 7 M4 -7 L12 0 L4 7',null,col,3.2),a);
}
// A quiet playfield with a hand-cut leafy border. Keep the dark leaves
// behind the controls, away from open grass and from the route silhouette.
function meadow(c,m,rand,land){
 const span=W+2*outer;
 c.save();c.translate(-outer,0);
 const field=c.createRadialGradient(span/2,H*.47,17,span/2,H*.47,span*.59);
 field.addColorStop(0,land[0]);field.addColorStop(.59,land[0]);field.addColorStop(1,land[1]);
 c.fillStyle=field;c.fillRect(0,0,span,H);
 c.globalAlpha=.095;c.globalCompositeOperation='multiply';
 c.drawImage(Art.sprites.pastel0.source,0,0,span,H);
 c.globalCompositeOperation='source-over';
 for(let i=0;i<42;i++){
   const x=rand()*span,y=rand()*H,r=36+rand()*89;
   c.globalAlpha=.07+rand()*.06;
   oval(c,x,y,r,r*.48,rand()<.5?land[1]:'#ffffe9','',0,(rand()-.5)*.46);
 }
 c.globalAlpha=1;
 const edges=(span-COLS*TILE*BOARD_SCALE)/2;
 for(const side of [-1,1]){
   c.save();
   if(side===1){c.translate(span,H);c.rotate(PI)}
   const v=c.createLinearGradient(0,0,edges+22,0);
   v.addColorStop(0,land[5]+'b4');v.addColorStop(.9,land[1]+'20');v.addColorStop(1,land[1]+'00');
   c.fillStyle=v;c.fillRect(0,0,edges+22,H);
   for(let j=0;j<16;j++){
     const x=rand()*(edges*.46),y=j*56-12;
     localDraw(c,x,y,.68+rand()*.55,()=>{
       for(const dir of [.54,-.34]){
         c.save();c.rotate(dir);
         pathInk(c,'M-17 1Q11 -45 59 -14 Q32 20 -17 1Z',land[1],land[5]+'78',2);
         pathInk(c,'M-17 1Q11 -45 59 -14 Q35 -13 -17 1Z','#ffffec34');
         pathInk(c,'M-10 0Q19 -11 46 -12',null,land[5]+'69',2);c.restore();
       }
     },rand()-.5);
   }
   c.restore();
 }
 c.restore();
}
function roadSurface(c,m,land,rand){
 // Fill the whole road in passes. Painting each lane to completion would
 // leave a seam and a false curb wherever two entrances join.
 pathRoad(c,m,'#37523422',97,4);
 pathRoad(c,m,land[5]+'b0',92,2);
 pathRoad(c,m,land[3],89,1.7);
 pathRoad(c,m,'#fff6d6',86,-1);
 pathRoad(c,m,land[2],82,-1);
 pathRoad(c,m,'#fff8dd33',71,0);
 // Paving seams meet at cell boundaries. Shared segments get one seam,
 // and turns get a single unbroken rounded corner.
 const walked=new Set();
 for(const path of m.roads||m.paths){
   for(let d=0;d<=path.length+12;d+=12){
     const p=path.at(d);walked.add(gridKey(p.x,p.y));
   }
 }
 for(const key of walked){
   if(key<0)continue;
   const {x,y,col}=gridCenter(key%COLS,Math.floor(key/COLS));
   for(const [step,angle] of [[1,0],[COLS,PI/2]]){
     if(!walked.has(key+step)||step===1&&col===COLS-1)continue;
     const a=x+45*cos(angle),b=y+45*sin(angle);
     if(!(m.roads||m.paths).some(p=>p.distance2(a,b)<25))continue;
     localDraw(c,a,b,1,()=>{
       pathInk(c,'M1 -40 V40',null,'#fffce066',2.6);
       pathInk(c,'M-1 -40 V40',null,'#bc77381f',2.1);
     },angle);
   }
   const side=rand()>.5?1:-1;
   if(rand()<.52)oval(c,x-19,y+side*26,4,2.5,land[3]+'66');
   if(rand()<.34)oval(c,x+22,y-side*24,3.4,2,'#fffbe68a');
 }
}
function bakeGround(m){
 pastureKey='';
 const c=prepCanvas(map,resolution);prepCanvas(world,resolution);
 const rand=rngSeed(m.seed),land=LAND[m.biome];
 meadow(c,m,rand,land);
 c.save();fieldCamera(c);
 for(const p of plots(m)){
   if(rand()>.56)continue;
   const x=p.x+(rand()-.5)*50,y=p.y+(rand()-.5)*44;
   if(rand()>.4)tuft(c,x,y,.36+rand()*.28,land[5]+'73');
   else{
     oval(c,x,y,4,2.1,'#fffde18a');
     oval(c,x+7,y+4,2.2,1.5,land[5]+'56');
   }
 }
 paintRiver(c,m);
 roadSurface(c,m,land,rand);
 for(const b of crossingPlan(m))paintSpan(c,m,b);
 for(const [i,path] of m.paths.entries()){
   const {x,y,angle}=path.at(0);
   const n=path.at(66);
   if(!path.opens)routeArrow(c,n.x,n.y,n.angle,gateColors[i],1.48);
   shadow(c,x,y+4,22);
   localDraw(c,x,Math.max(178,y+20),1.38,()=>{
     pathInk(c,'M-15 5 L-12 -50',null,INK,5.9);pathInk(c,'M-15 5 L-12 -50',null,'#d7a05e',2.9);
     pathInk(c,'M-12 -48 Q3 -53 25 -46 L20 -34 L25 -20 Q5 -27 -12 -21Z',gateColors[i],INK,2.7);
     inkText(c,String(i+1),4,-35,18,'#fffce4');
   });
 }
 if(!m.track){
 const {x,y}=m.goal;
 const base=eggFloor(m);
 shadow(c,x,base+5,46);
 oval(c,x,base+1,44,12,'#b57b38','#4c301f',2.4);
 oval(c,x,base-3,44,12,'#ffeea6','#674222',2.4);
 for(let i=0;i<9;i++){
   const a=PI*i/8;line(c,[[x+36*cos(a)-2,base+4*sin(a)-2],[x+39*cos(a)+2,base+8*sin(a)]],'#bd813b',2.4);
 }
 }
 c.restore();
 scenery=Array.from({length:6},()=>({x:rand()*W,y:104+rand()*639,phase:rand()*6.28,z:.55+rand()*.5}));
}
function ring(c,x,y,r,color='#48642a',fill='#e0ff862e',w=2.5,dash=[8,6]){
 c.save();c.setLineDash(dash);oval(c,x,y,r,r,fill,color,w);c.restore();
}
function meter(c,x,y,w,h,part,col='#8abd44'){
 c.fillStyle=INK;c.beginPath();c.roundRect(x-w/2-1.5,y-1.5,w+3,h+3,3);c.fill();
 c.fillStyle=col;c.beginPath();c.roundRect(x-w/2,y,Math.max(.1,cap(part,0,1)*w),h,2);c.fill();
}
// Display bounds belong to a costume, while the server simulates its role.
// World height, local height, crown above feet, extra heel clearance.
const ACTOR_BOUNDS=[
 [94,66,73,6],[99,76,96,6],[107,82,100,5],[103,84,95,5],[101,79,96,6],[99,75,92,6],[103,81,93,6],[105,79,96,6],[129,95,96,6],
 [105,103,111,5],[122,127,138,5],[115,109,117,6],[106,99,110,6],[99,93,101,6],[102,97,106,5],[100,103,111,5],[101,98,107,6],[100,101,111,6],
 [104,93,101,5],[97,98,105,6],[104,93,99,6],[105,95,106,6],[107,96,104,6],[101,94,103,6],[105,94,99,5],[103,95,102,6],[107,98,102,6],
 [96,81,90,5],[96,81,90,5],[99,87,97,5],[102,94,103,5],[98,84,92,5],[97,82,93,5],[99,82,92,6],[97,87,97,5],[100,89,98,5],
 [98,85,96,6],[101,87,100,6],[109,99,111,6],[104,91,102,6],[102,83,96,6],[101,92,102,6],[105,94,104,6],[108,99,108,6],[131,99,111,6],
 [101,84,93,6],[100,89,96,6],[101,93,102,6],[104,93,103,6],[110,108,119,6],[106,101,110,6],[102,91,100,6],[109,90,100,6],[106,103,113,6]
];
const [ENEMY_SCALE,ACTOR_HEIGHT,CROWN,TOE]=[0,1,2,3].map(i=>ACTOR_BOUNDS.map((a,k)=>i?k===10?a[i]:[0,100,111,7][i]:num(a[0]*(a[0]>125?1.065:1.115))));
function actorWidth(skin){return skin===10?164:CAST[skin].special?122:costumeWidth(skin)}
function figureScale(e,view){
 if(!handheld||view!==game||e.showcase)return 1;
 return e.boss||e.skin===10?1.035:1.095;
}
function enemySize(e,view=game){
 const skin=e.skin??e.type;
 const h=ENEMY_SCALE[skin]*(e.mini?.68:1)*figureScale(e,view);
 // The range demo puts a full procession beneath the tower. Leave its
 // muzzle and the arcs of the shots visible above the targets' bars.
 if(view?.towerDemo)return Math.min(h*.72,e.boss?97:80);
 // Keep single walkers large. In a packed group, leave just enough
 // breathing room for the next face. This does not change hit tests.
 if(!view||view!==game||e.boss||e.showcase||view.foes.length<=8)return h;
 let pressure=0;
 for(const a of view.foes){
   if(a.id===e.id||Math.abs(e.x-a.x)>94||Math.abs(e.y-a.y)>94)continue;
   pressure+=Math.max(0,1-dist2(a,e)/8836);
 }
 return h*(1-.118*softStep(clamp01((view.foes.length-8)/13))*softStep(clamp01(pressure/1.52)));
}
function feetAt(e,h,lift,battle){
 const k=e.skin??e.type,z=h/ACTOR_HEIGHT[k];
 // The feet, not the portrait centre, are the ground anchor. The HUD
 // may limit airborne lift but must never move a runner off the top lane.
 const base=e.y+(battle?Math.min(13,h*.12):h*.31);
 const foot=battle?base-Math.min(32,Math.max(0,lift),Math.max(0,base-23-CROWN[k]*z))
                  :Math.max(4+CROWN[k]*z,base-lift);
 return {zoom:z,foot,contact:battle?base:Math.max(base,foot),cy:foot-h*.46};
}
function enemyY(e){
 const q=motionState(e,game);
 return feetAt(e,enemySize(e),q.lift,true).cy;
}
// Interpolate poses between 30 Hz local simulation steps. In a network
// game the protocol already interpolates travel, headings and poses.
const lastPose=new WeakMap();
function trackStart(e){
 const a=lastPose.get(e)||{};
 a.r=e.r;a.d=e.d;a.flank=e.flank;
 a.x=e.x;a.y=e.y;a.angle=e.angle;a.march=e.march;a.hop=e.hop;lastPose.set(e,a);
}
function sampleMotion(e,view){
 if(view?.duo||view!==game||prefs.reduce||view?.finished)return e;
 const a=lastPose.get(e);
 if(!a||dist2(e,a)>115**2)return e;
 const t=clamp01(accumulator/STEP),next=Object.create(e);
 const runner=a.march!=null&&Number.isFinite(a.d);
 if(runner){
   if(a.r!==e.r||Math.abs(e.d-a.d)>115)return e;
   next.d=lerp(a.d,e.d,t);next.flank=lerp(a.flank,e.flank,t);
   Object.assign(next,roadPose(view.way.paths[e.r],next.d,next.flank));
 }else{next.x=lerp(a.x,e.x,t);next.y=lerp(a.y,e.y,t)}
 if(a.march!=null)next.march=lerp(a.march,e.march,t);
 if(a.hop>0&&e.hop>=0)next.hop=lerp(a.hop,e.hop,t);
 if(!runner&&Number.isFinite(a.angle)&&Number.isFinite(e.angle)){
   const d=e.angle-a.angle;next.angle=a.angle+t*Math.atan2(sin(d),cos(d));
 }
 return next;
}
function drawFoe(c,e,view=game,labels=null){
 e=sampleMotion(e,view);
 const q=motionState(e,view),x=e.x,y=e.y,h=enemySize(e,view),i=e.type;
 const battle=view===game,k=q.skin;
 const {zoom,foot,contact,cy}=feetAt(e,h,q.lift,true);
 const picked=view.players.some(p=>p.focusId===e.id);
 const status=e.freeze>0||e.sleep>0||e.daze>0?'':e.charge>0?'!':e.mute>0?'…':e.mail>0?'✉':e.photo>0?'▣':e.sticky?'蜜':e.bounty>0?'金':e.mark>0?'◆':e.fruit>0?'✼':e.thorn>0?'✦':e.link>0?'∞':'';
 c.save();
 const footprint=battle?Math.min(30,h*.32):h*.46;
 shadow(c,x,contact-1,Math.min(footprint,h*(view.flying(e)?.22:k===10?.44:.30)));
 if(e.hide>0&&!picked)c.globalAlpha=.44;
 trailAct(c,q,x,contact,cy,h);
 if(e.cold>0&&!e.freeze)frostFoot(c,x,contact-1,footprint,q);
 if(e.boss)oval(c,x,contact-1,footprint,Math.min(11,h*.14),'#ff7a482d','#a44325',2.8);
 if(e.drop>0)dropCanopy(c,e,x,foot,h);
 if(e.bite>0&&!prefs.reduce){
   const a=clamp01(e.bite),dx=cap((view.goal.x-x)*.22,-10,10),dy=cap((view.goal.y-y)*.18,-6,5);
   c.save();c.translate(x,foot);c.rotate((dx>0?1:-1)*a*.095);c.translate(-x,-foot+dy*a);
   drawRunner(c,x,foot+3*sin(a*PI*4),zoom,q);c.restore();
 }else if(k===52&&e.dash>0&&!prefs.reduce){
   const turn=cap(1-e.dash/.84,0,1);
   c.save();c.translate(x,cy);c.rotate(q.side*PI*2*turn*turn*(3-2*turn));
   drawRunner(c,0,foot-cy,zoom,q);c.restore();
 }else drawRunner(c,x,foot,zoom,q);
 statusAct(c,q,x,contact,cy,h);
 statusTokens(c,e,x,cy,h);
 c.globalAlpha=1;
 const head=Math.max(battle?24:9,foot-CROWN[k]*zoom-3);
 const small=!picked&&!e.boss&&battle&&view.foes.length>=16;
 c.restore();
 const label={e,x,head,cy,h,small,picked,status};
 if(labels)labels.push(label);else foeLabel(c,label);
}
// Fit bars above neighbouring heads without moving their feet. A focused
// target, a boss or an active bite gets first choice of space. Spare bars
// collapse only where even a shortened one would obscure another bar.
const BAR_STEPS=[0,0,-13,13,-26,26];
function fitVitals(labels,board=null){
 if(!labels.length)return;
 const slots=[],marked=[];
 if(board)for(const t of board.sites)if(!t.object){
   slots.push({left:t.x-26,right:t.x+26,top:t.y-28,bottom:t.y+17});
   if(board.canUpgrade(t,me)){
     const {x,y}=upgradeMarker(t);
     slots.push({left:x-17,right:x+17,top:y-17,bottom:y+17});
   }
 }
 for(const a of labels){
   const e=a.e;
   a.health=e.hp<e.max||e.boss||e.shield>0||a.picked;
   a.priority=(a.picked?8:0)+(e.bite>0?4:0)+(e.boss?2:0)+(e.shield>0?1:0);
 }
 const order=labels.slice().sort((a,b)=>b.priority-a.priority||b.e.id-a.e.id);
 for(const a of order){
   const {e,x,head,h,status}=a;
   if(status){
     const sx=x+h*.36,sy=a.cy-h*.35;
     if(marked.some(b=>Math.abs(sx-b.x)<22&&Math.abs(sy-b.y)<23))a.status='';
     else marked.push({x:sx,y:sy});
   }
   if(!a.health&&!e.bite)continue;
   const full=e.boss?86:Math.min(63,h*(a.small?.40:.52));
   const above=!a.health?0:e.shield>0?12:6,below=e.bite>0?16:6;
   a.hidden=true;
   for(let i=0;i<BAR_STEPS.length;i++){
     const shift=BAR_STEPS[i],width=i===0?full:Math.min(full,e.boss?64:46);
     const y=head+shift,left=x-Math.max(e.bite>0?34:0,width/2)-2,right=x+Math.max(e.bite>0?47:0,width/2)+2;
     const top=y-above,bottom=y+below;
     if(top>=20&&y<a.cy-h*.19&&!slots.some(b=>left<b.right&&right>b.left&&top<b.bottom&&bottom>b.top)){
       slots.push({left,right,top,bottom});
       a.hidden=false;a.width=width;a.head=y;break;
     }
   }
 }
}
function foeLabel(c,{e,x,head,cy,h,small,picked,status,width,hidden}){
 c.save();
 if(!hidden&&e.bite>0){meter(c,x,head+9,66,7,e.bite,'#ff512e');inkText(c,'!',x+37,head+4,23,'#fff6bd','#9c2a18',5)}
 if(!hidden&&(e.hp<e.max||e.boss||e.shield>0||picked)){
   meter(c,x,head,width??(e.boss?92:h*(small?.49:.61)),e.boss?7:small?4.4:5.4,e.hp/e.max,e.boss?'#f37542':e.hp/e.max<.29?'#ee6b51':'#a2d655');
   if(e.shield>0)meter(c,x,head-7,width??h*.61,4,e.shield/e.max*5,'#daaff6');
 }
 if(!e.showcase&&status==='✉')brushMail(c,x+h*.36,cy-h*.35);
 else if(!e.showcase&&status==='▣')Art.paint(c,'gear37',x+h*.36,cy-h*.35,22);
 else if(status&&!e.showcase)inkText(c,status,x+h*.36,cy-h*.35,22,e.mark>0?'#c8bcff':'#ffdd51',INK,3.6);
 c.restore();
}
function brushMail(c,x,y){const b=new GardenInk(c);b.part(x,y,-.18,()=>envelope(b))}
function drawField(c,a){
 if(GEAR_FIELDS.includes(a.kind)){gadgetField(c,a,false);return}
 const {x,y,age,life,kind}=a,f=clamp01(age/life),t=prefs.reduce?0:age;
 if(kind==='hot'){
   // Embers flow separately in every tile of a pepper trail.
   const h=clamp01((life-age)*4),phase=t*7+a.id*1.83;
   c.save();c.globalAlpha=h;
   oval(c,x,y+2,33,18,'#cb412e3d','#d453328a',1.8);
   oval(c,x,y,25,12,'#ffbd4147');
   sheen(c,x,y-8,42,'#ff9737',.56*h);
   for(let i=-1;i<=1;i++){
     const u=x+i*16,z=y+3*sin(phase+i*3);
     localDraw(c,u,z,(i?.78:1.12)*(1+.12*sin(i*7+phase)),()=>{
       pathInk(c,'M-7 2 Q-14 -3 -7 -18 L-5 -11 Q-1 -16 -1 -26 Q11 -17 6 -9 L10 -12 Q14 5 -7 2Z','#f46527','#ae4228',1.7);
       pathInk(c,'M-4 1 Q-8 -3 -2 -13 L0 -8 L4 -14 Q9 -3 3 2Z','#ffce43','#ffdf70',1.1);
       oval(c,0,-1,3.1,3.6,'#fff9a6');
     },.16*sin(phase+i));
   }
   if(!prefs.reduce)for(let i=0;i<3;i++){
     const p=frac(t*1.26+i*.35);
     gleam(c,x+cos(phase+i*4)*18,y-p*44,4.4*(1-p),'#fff095',phase);
   }
   c.restore();
 }else if(kind==='meteor'){
   starLanding(c,a);
 }else if(kind==='roll'){
   shadow(c,x,y+1,23);
   const z=y-20-Math.abs(5*sin(t*11));
   localDraw(c,x,z,1,()=>{
     oval(c,0,0,24,22,'#ff9b20','#6e381a',2.8);
     for(const w of [17,8])oval(c,0,0,w,21,'#ffb323','#b95814',1.7);
     pathInk(c,'M-5 -21 L-7 -30 L0 -33 L2 -21Z','#7b9c39',INK,1.8);
     oval(c,-14,-12,4,2,'#fff2a2','',1,-.68);
   },-t*10);
   if(!prefs.reduce)for(let j=0;j<3;j++)sweepInk(c,x,z,30+j*2,t*-8+j*2.09,1.29,4,'#ffe999','#fff8dc');
 }else if(kind==='runner'){
   const u=cap(age*4,.1,1),b=new GardenInk(c);
   oval(c,x,y,22,7,'#4d732346','#6f983f',1.4);
   b.part(x,y,.1*sin(t*6),()=>{b.leaf(-7,0,-2.15,.78,'#90bc48');b.leaf(7,1,-.89,.78,'#81b449')});
   Art.paint(c,'p27',x,y-13,38*u,1,.1*sin(t*4));
 }else if(kind==='mine'||kind==='cherry'){
   const mine=kind==='mine',col=mine?'#b66212':'#d93155';
   shadow(c,x,y+4,21);
   ring(c,x,y,30,col,mine?'#ffae2838':'#ff386638',1.4,[5,4]);
   c.beginPath();c.arc(x,y,28,-PI/2,-PI/2+f*TAU);c.strokeStyle=col;c.lineWidth=3.6;c.stroke();
   if(mine){
     for(let j=0;j<9;j++)localDraw(c,x,y-5,1,()=>pathInk(c,'M10 -4 L22 0 L10 4Z','#d68515','#763d19',1.6),TAU*j/9);
     oval(c,x,y-5,14,14,'#ffc844','#87401d',2.1);
     for(let j=0;j<4;j++)oval(c,x+8*cos(j*PI/2),y-5+8*sin(j*PI/2),2.4,2.4,'#a25120');
     const lit=sin(t*(9+f*7))>0;
     oval(c,x,y-5,5.2,5.2,lit?'#fff6ad':'#ed3322','#a64218',1.4);
     if(lit)sheen(c,x,y-5,31,'#ff862b',.76);
   }else{
     fleck(c,6,x,y-12,39+7*f,.24*sin(t*31));
     const pos=x+5+5*sin(8*t);
     sheen(c,pos,y-28,22,'#fe552d',.84);
     gleam(c,pos,y-28,9+2*sin(t*46),'#fff697',t*7);
   }
 }else fieldUnder(c,a);
}
function drawPartner(c,pt,k,owner){
 const other=game.partnerAt(pt,k,owner);
 if(!other)return;
 c.save();c.setLineDash([4,6]);
 const a=[pt.x,pt.y],b=[other.x,other.y];
 line(c,[a,b],'#fff7cb',5);line(c,[a,b],'#326751',2.3);c.restore();
 const center=lerp(pt.x,other.x,.5),y=lerp(pt.y,other.y,.5);
 inkText(c,'+12%',center,y-11,17,'#275e43','#fff6ca',4.6);
}
function drawAim(c){
 const s=game.getSite(selected);
 if(s&&!s.object){ring(c,s.x,s.y,game.radius(s));if(s.paired)drawPartner(c,s,s.k,s.owner)}
 if(routePin>=0){
   const route=game.way.paths[routePin];
   if(route){
     c.save();c.beginPath();for(const p of route.pts)c.lineTo(p.x,p.y);
     c.setLineDash([12,13]);c.lineDashOffset=-visual*45;c.lineWidth=4.6;c.strokeStyle=gateColors[routePin];c.stroke();c.restore();
   }
 }
 if(aim==='cast'||aim==='ping'){
   if(gridAt(mouse.x,mouse.y)){
     if(aim==='cast')aimStars(c,mouse.x,mouse.y);
     else ring(c,mouse.x,mouse.y,33,'#337b83','#ff893b29');
   }
 }else if(picked>=0){
   const pt=groundPoint(mouse),bad=game.placeError(pt.x,pt.y,me);
   if(!gridAt(pt.x,pt.y))return;
   ring(c,pt.x,pt.y,game.rangeAt(picked,pt),bad?'#b14030':'#48642a',bad?'#ed574121':'#edff852f');
   c.beginPath();c.roundRect(pt.x-41,pt.y-41,82,82,15);
   c.fillStyle=bad?'#e35d486c':'#ffec88';c.strokeStyle=bad?'#a33220':'#4c6234';c.lineWidth=4;c.fill();c.stroke();
   c.save();c.globalAlpha=.75;Art.plant(c,picked,pt.x,pt.y-4,78,0);c.restore();
   if(!bad&&game.duo)drawPartner(c,pt,picked,me);
   if(bad)inkText(c,'×',pt.x+29,pt.y-36,42,'#be472f','#fff4cf',5);
 }
}
function drawScene(){
 if(!game)return;
 const c=ctx,m=game.m;
 c.save();c.resetTransform();c.clearRect(0,0,c.canvas.width,c.canvas.height);c.restore();
 if(!prefs.reduce)for(const v of scenery){
   const x=v.x+sin(visual*.72+v.phase)*22,y=v.y+cos(visual*.47+v.phase)*11;
   if(m.biome===3||m.biome===2)oval(c,x,y,2.6,2.6,m.biome===2?'#ffffffd0':'#ffed96cb');
   else if(m.biome===1||m.biome===8)oval(c,x,y,5,2.7,m.biome===1?'#ffb8c1d0':'#a688c8d6','',1,v.phase+visual);
 }
 riverGlints(c);drawPasture(c);if(game.cart)stageInk(c);if(picked<0)drawAim(c);
 for(const a of game.fields)drawField(c,a);
 underPaint(c);
 planStrides(game.foes);
 const list=[...game.sites.filter(s=>!bakedProps.has(s.id)),...game.foes].sort((a,b)=>(a.type!=null?2:a.object?0:1)-(b.type!=null?2:b.object?0:1)||a.y-b.y);
 const labels=[];
 for(const a of list)if(a.type!=null)drawFoe(c,a,game,labels);else drawSite(c,a);
 if(game.cart)caravanBase(c,game);
 drawEgg(c,game);
 if(game.cart)caravanTop(c,game);
 if(picked>=0||point){dragGrid(c);if(picked>=0)drawAim(c)}
 for(const a of game.fields)fieldOver(c,a);
 for(const p of game.missiles)drawShot(c,p);
 for(const [i,p] of game.players.entries()){
   const e=game.focusFor(i);if(!e)continue;
   const y=e.object?e.y-featureLift(e):enemyY(e),r=e.object?featureSize(e)*.49:enemySize(e)*.49;
   const col=game.duo?(i?'#d45726':'#157263'):'#b24325';
   const both=game.duo&&game.players[1-i].focusId===p.focusId;
   c.save();c.translate(e.x,y);
   c.rotate((prefs.reduce?0:visual*.8)+i*PI);
   for(let j=0;j<4;j++){
     if(!both||j%2===i){
       c.beginPath();c.arc(0,0,r,-.3,.3);
       c.strokeStyle='#fff5cd';c.lineWidth=6;c.stroke();c.strokeStyle=col;c.lineWidth=3.5;c.stroke();
     }c.rotate(PI/2);
   }c.restore();
   const x=e.x+(both?i?13:-13:0);
   inkText(c,game.duo?(i+1)+'P':'▼',x,Math.max(35,y-r-12)+sin(visual*6)*2,22,col,'#fff6dc',4);
 }
 fitVitals(labels,game);drawFx(c,effects,labels);for(const a of labels)foeLabel(c,a);drawUpgradeHints(c);
 if(aim==='cast'&&gridAt(mouse.x,mouse.y))aimStarMarks(c,mouse.x,mouse.y);
 if(game.cart&&!aim&&picked<0)drawBell(c);
 if(game.lifeHit>0){
   c.lineWidth=12;c.globalAlpha=game.lifeHit;c.strokeStyle='#d2472e';c.strokeRect(0,0,W,H);c.globalAlpha=1;
 }
}

function eggFloor(m){return cap(m.goal.y+43,219,728)}
function drawEgg(c,view){
 const x=view.goal.x,base=view.cart?view.goal.y+28:eggFloor(view.m);
 const clock=prefs.reduce?0:visual,flinch=view.lifeHit,low=view.hp<=4;
 const dy=prefs.reduce?0:1.5*sin(clock*3.4)-8*sin(heroJump/.23*PI)+4*flinch;
 const wobble=prefs.reduce?0:flinch*.19*sin(clock*56)+sin(clock*2)*.022+(view.cart?.rolling&&!view.cart.halt?.055*sin(view.cart.d*.13):0);
 const b=new GardenInk(c);
 b.part(x,base-57+dy,wobble,()=>{
   Art.paint(c,'egg0',0,0,96);
   // The food stays plain. A cracked shell and a jolt show damage.
   if(view.hp<9)b.line([[-27,-11],[-20,-15],[-19,-11],[-14,-16]],'#916d4c',1.87);
   if(view.hp<5)b.line([[30,11],[25,8],[23,12],[19,10]],'#916d4c',1.84);
 },view.cart?1.18:1.28);
 if(flinch>0||low)Art.paint(c,'heart',x+43,Math.max(103,base-97+2*sin(clock*4)),26);
}
