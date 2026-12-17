// One delivery track. The flags show where the raiders enter.
const SEAT_INK=['#087b75','#c94b32'];
function waypoints(c){
 const rail=game.way.track;
 c.save();
 // One subtle inlay for the cart track, with one arrow per leg.
 // The numbered waypoints carry priority over the direction hints.
 c.beginPath();
 c.moveTo(rail.first.x,rail.first.y);
 for(const p of rail.pts)c.lineTo(p.x,p.y);
 c.strokeStyle='#d79c5b52';c.lineWidth=29;c.stroke();
 c.strokeStyle='#ffcc786e';c.lineWidth=23;c.stroke();
 for(let i=0;i<4;i++){
   const pos=rail.at(rail.length*(i+.5)/4);
   routeArrow(c,pos.x,pos.y,pos.angle,'#c17936',1.24);
 }
 c.restore();
}
function drawBridges(c){
 // Arrivals add a decorative deck underneath the existing plot or tower.
 for(const s of game.land.bridges)if(game.cart.stop>=s.stop)Art.paint(c,'cart4',s.x,s.y,89);
}
function stageInk(c){
 const a=game.cart,m=game.way;
 for(const [i,p] of m.stops.entries()){
   const done=i<=a.stop,soon=i===a.stop+1;
   const d=Math.sqrt(dist2(p,game.goal));
   if(i===4){
     c.save();
     if(d<124)c.globalAlpha=.14+.86*clamp01((d-36)/88);
     shadow(c,p.x,p.y+32,51);
     Art.paint(c,'cart2',p.x,p.y-13,101);
     if(d>84)inkText(c,'终点',p.x,p.y+31,24,'#fff9ce','#6a351c',5.2);
     c.restore();continue;
   }
   if(d<56)continue;
   const gold=done?'#177567':soon?'#a34b19':'#956034',r=soon?23:19;
   if(soon)oval(c,p.x,p.y,r+6+sin(visual*4)*2,r+6+sin(visual*4)*2,null,'#fffbea',3);
   oval(c,p.x,p.y+2,r,r,'#8b5e3252');
   oval(c,p.x,p.y,r,r,done?'#bcebd8':soon?'#ffcc50':'#fff3d9',soon?'#ed9d33':'#deb074',2.3);
   if(done)line(c,[[p.x-8,p.y],[p.x-2,p.y+6],[p.x+9,p.y-7]],gold,4.7);
   else inkText(c,String(i),p.x,p.y,28,gold);
 }
 for(const [i,path] of m.paths.entries())if(path.opens&&path.opens<=a.stop){
   const n=path.at(66);routeArrow(c,n.x,n.y,n.angle,gateColors[i],1.48);
 }else if(path.opens>a.stop){
   const {x,y}=path.first;
   c.save();c.beginPath();c.roundRect(x-39,y+5,78,30,11);c.fillStyle='#665136';c.fill();
   inkText(c,path.opens+'站开',x,y+20,22,'#fff7d6');c.restore();
 }
 // A close escort glows on the road. Reserve strong effects for actual hits.
 const towers=escorts(game),paired=escortPair(game,towers);
 for(const t of towers){
   const color=paired?'#fff2a5':'#d9ffee';
   oval(c,t.x,t.y+24,41,15,null,color,3.6);
   if(!prefs.reduce&&game.combat)gleam(c,t.x-29,t.y+29,6+2*cos(visual*3),color,visual);
 }
}
function caravanBase(c,v){
 const {x,y}=v.goal,a=v.cart,roll=a.d/13,sway=a.rolling&&!a.halt&&!prefs.reduce;
 if(sway)for(let i=0;i<4;i++){
   const p=v.way.track.at(Math.max(0,a.d-43-(a.d*.82+i*14)%54));
   oval(c,p.x+sin(i*4)*10,p.y+20+cos(i*4)*7,7-(i%3),4,'#fffbdbaf');
 }
 shadow(c,x,y+42,52);
 if(a.shield){
   const wobble=prefs.reduce?0:sin(visual*3.8)*2;
   oval(c,x,y-16,63+wobble,77,'#c4faf449','#fffce5',5.4);
   oval(c,x,y-16,63+wobble,77,null,'#138582',2.8);
   sheen(c,x,y-3,76,'#40e7c2',.45);
   oval(c,x-33,y-75,3.9,11,'#fffafa','',1,.76);
 }
}
function caravanTop(c,v){
 const {x,y}=v.goal,a=v.cart,roll=a.d/13;
 const forward=v.way.track.end.x>v.way.track.first.x?1:-1;
 const r=a.rolling&&!a.halt&&!prefs.reduce?sin(roll*3)*1.6:0;
 for(const i of [-1,1]){
   const cx=x+i*30,cy=y+32+(i*r*.36);
   Art.paint(c,'cart1',cx,cy,29,1,forward*roll);
 }
 Art.paint(c,'cart0',x,y+13+r,103,1,r*.013);
 for(const i of [-1,1])oval(c,x+i*30,y+32+(i*r*.36),3.7,3.7,'#ffd672','#7b4523',1.5);
 if(a.shield)Art.paint(c,'cart8',x-42,y-37,42);
}
function bellAt(v){
 if(!v.cart||!v.foes.some(e=>e.hp>0&&e.left<173))return null;
 return {x:v.goal.x,y:v.goal.y+19};
}
function overBell(pt){
 const bell=bellAt(game);
 return bell&&Math.abs(bell.x-pt.x)<60&&Math.abs(bell.y-pt.y)<29&&!!groundError(game.m,pt.x,pt.y);
}
function drawBell(c){
 const pos=bellAt(game);
 if(!pos)return;
 const p=game.players[me],ready=!p.bell,w=ready&&!prefs.reduce?sin(visual*16):0;
 const {x,y}=pos;
 c.save();c.translate(x,y);
 c.beginPath();c.roundRect(-59,-23,118,48,19);
 c.fillStyle=ready?'#ffdf6e':'#fff1d6';c.fill();c.strokeStyle=ready?'#8d3517':'#634534';c.lineWidth=3.5;c.stroke();
 Art.paint(c,'cart6',-34,-2,51,1,.27*w);
 inkText(c,ready?'摇铃':Math.ceil(p.bell)+'秒',19,1,27,ready?'#98341b':'#4d3e28');
 c.restore();
}
function dropCanopy(c,e,x,foot,h){
 const y=foot-h*.81,r=Math.min(1,e.drop*3.7),shift=prefs.reduce?0:sin(e.drop*6+e.id)*7;
 const top=Math.max(47,y-38*r);
 c.save();c.globalAlpha=clamp01(e.drop*6);
 for(const side of [-1,1]){
   line(c,[[x+shift+side*35*r,top+6*r],[x+side*h*.22,y+h*.31]],'#61422f',1.9);
   line(c,[[x+shift+side*13*r,top+6*r],[x+side*h*.22,y+h*.31]],'#61422f',1.3);
 }
 Art.paint(c,'cart5',x+shift,top,100*r,1,shift*.013);
 c.restore();
}
const ROAD_TIMES={sweep:.81,bell:.68,guard:.57,deck:1.1,danger:.35,arrive:.81,depart:.57};
function roadFx(c,e,f){
 const {x,y,tx,ty,kind,k}=e,fade=1-f,p=brake(f),col=SEAT_INK[e.owner]||'#da9b18';
 if(kind==='sweep'){
   const r=11+(e.r-11)*p;
   for(const [color,w] of [['#266e6f',9],['#84dfcb',6],['#ffffcd',3]])oval(c,x,y,r,r*.78,null,color,w*fade);
   if(!prefs.reduce)for(const t of escorts(game)){
     const z=brake(f*2.6);
     dashBrush(c,t.x,t.y-10,lerp(t.x,x,z),lerp(t.y-10,y-20,z),-21,9,SEAT_INK[t.owner],'#fff7c3');
   }
   inkText(c,'护车',x,y-81-p*21,24,'#185d51','#fff5bd',5);
 }else if(kind==='guard'){
   sheen(c,x,y-32,71,'#42dacc',.9);
   Art.paint(c,'cart8',x-38*p,y-37-p*44,58+19*fade,1,.12*sin(f*PI));
 }else if(kind==='danger'){
   ring(c,x,y,p*28+9,'#cd3927',null,3.1,[6,5]);
 }else{
   const bell=kind==='bell',radius=bell?e.r:68,ink=bell?'#f09a17':kind==='deck'?'#36b49e':'#ffc339';
   const n=bell?3:1;
   for(let j=0;j<n;j++){
     const r=radius*clamp01((f-j*.115)*1.4);
     if(r<2)continue;
     ring(c,x,y,r,'#fffbea',null,3+3*fade,[]);ring(c,x,y,r,ink,null,3*fade,[]);
   }
   if(!prefs.reduce)for(let j=0;j<10;j++){
     const a=j*TAU/10+f*.44,r=radius*(.26+.74*p)*(.85+.18*sin(13*j));
     if(bell&&j%2)fleck(c,16,x+r*cos(a),y+r*sin(a)-20*f,28*fade+6,a*.23);
     else gleam(c,x+r*cos(a),y+r*sin(a)-20*f,5+9*fade,'#fffed0',f*3+j);
   }
 }
}

function chargeMote(c,e,f){
 const a=game.goal,x=e.x,y=e.y-20,tx=a.x,ty=a.y-28;
 const t=clamp01((f-.06)/.94)**1.32;
 const height=cap(Math.abs(tx-x)*.16+16,18,100);
 const point=u=>[lerp(x,tx,u),Math.max(99,lerp(y,ty,u)-sin(PI*u)*height)];
 const [u,v]=point(t),[x0,y0]=point(Math.max(0,t-.079));
 const z=clamp01(f*9)*(e.royal?1.58:1);
 c.save();c.globalAlpha=clamp01(2-f*1.46);
 dashBrush(c,x0,y0,u,v,1,4*z,'#f49d23','#fffbab');
 sheen(c,u,v,14*z,'#ffb218',.82);
 gleam(c,u,v,9*z,'#fffbd2',f*6);gleam(c,u,v,5*z,'#ffbd2a',f*6);
 c.restore();
}
