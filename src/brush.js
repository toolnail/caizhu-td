// Small hand-painted accents and tapered brush strokes shared by projectiles,
// impact layers and the live demonstration. Time is in seconds, not frames.
const TINTS=[
 '#90cb36','#36bdd5','#f45731','#ffb220','#df4327','#f8be1f',
 '#e63752','#ff721e','#ec3562','#ed8127','#9556d4','#ffae1b',
 '#60a545','#b153cf','#ffcb23','#cc98dc','#fff8e6','#ea75af',
 '#e67c21','#4ca656','#ec4640','#40935a','#c58435','#b2be23',
 '#e9366d','#fffbdd','#6153cc','#ff547b','#f3d522','#b37132',
 '#f89f18','#34d7ab','#6abc39','#7ac64f','#ff8695','#fdd128',
 '#46cada','#ffe18e','#68d5c6','#eca04a','#ffa70f','#fb633c',
 '#43a2da','#e9503a','#35b5d6','#e74447','#8953d4','#e95686',
 ...INVENTIONS.map(row=>row[7])
];
const hazeTiles=new Map();
function sheen(c,x,y,size,col,strength=1){
 if(strength<=.01||size<=1||prefs.reduce)return;
 let tile=hazeTiles.get(col);
 if(!tile){
   tile=document.createElement('canvas');tile.width=tile.height=88;
   const p=tile.getContext('2d'),g=p.createRadialGradient(44,44,0,44,44,44);
   g.addColorStop(0,'#fffcea');g.addColorStop(.19,col+'d8');g.addColorStop(.55,col+'70');g.addColorStop(1,col+'00');
   p.fillStyle=g;p.fillRect(0,0,88,88);hazeTiles.set(col,tile);
 }
 const a=c.globalAlpha;c.globalAlpha=a*clamp01(strength);
 c.drawImage(tile,x-size,y-size,size*2,size*2);c.globalAlpha=a;
}
function fleck(c,n,x,y,s,rot=0,flip=1){
 if(s>1.1)Art.paint(c,'fleck'+n,x,y,s,flip,rot);
}
function gleam(c,x,y,r,col='#fffde1',a=0){
 if(r<.6)return;
 const dx=cos(a)*r,dy=sin(a)*r;
 c.beginPath();
 c.moveTo(x+dx,y+dy);c.lineTo(x+.19*dx-.13*dy,y+.19*dy+.13*dx);
 c.lineTo(x-.74*dy,y+.74*dx);c.lineTo(x-.19*dx-.13*dy,y-.19*dy+.13*dx);
 c.lineTo(x-dx,y-dy);c.lineTo(x-.19*dx+.13*dy,y-.19*dy-.13*dx);
 c.lineTo(x+.74*dy,y-.74*dx);c.lineTo(x+.19*dx+.13*dy,y+.19*dy-.13*dx);
 c.closePath();c.fillStyle=col;c.fill();
}
function sweepInk(c,x,y,r,a,span,w,ink,light){
 if(r<2||span<=.005)return;
 const m=a+span*.5,z=a+span,d=r/Math.max(.24,cos(span*.47));
 c.beginPath();c.moveTo(x+r*cos(a),y+r*sin(a));
 c.quadraticCurveTo(x+(d+w)*cos(m),y+(d+w)*sin(m),x+r*cos(z),y+r*sin(z));
 c.quadraticCurveTo(x+(d-w)*cos(m),y+(d-w)*sin(m),x+r*cos(a),y+r*sin(a));
 c.closePath();c.fillStyle=ink;c.fill();
 if(light){c.beginPath();c.arc(x,y,r,a+.19*span,z-.17*span);c.lineWidth=Math.max(1,.29*w);c.strokeStyle=light;c.stroke()}
}
function dashBrush(c,x,y,tx,ty,bend,w,col,shine){
 const vx=tx-x,vy=ty-y,d=Math.max(1,Math.hypot(vx,vy)),u=-vy/d,v=vx/d;
 const mx=x+.58*vx+bend*u,my=y+.58*vy+bend*v;
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(mx+u*w,my+v*w,tx+.38*u*w,ty+.38*v*w);
 c.lineTo(tx-.38*u*w,ty-.38*v*w);c.quadraticCurveTo(mx-u*w,my-v*w,x,y);
 c.closePath();c.fillStyle=col;c.fill();
 if(shine){
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(mx,my,tx,ty);
   c.strokeStyle=shine;c.lineWidth=Math.max(.9,w*.34);c.stroke();
 }
}
// Motion families have distinct paths and silhouettes even without colour.
const STREAM_STYLE=[
 'pip','ice','pulp','corn','thorn','dawn','melon','flame','twin','roll','drop','mine',
 'stem','mist','skid','mist','feather','silk','drill','stem','fall','blade','pine','jaw',
 'petal','fluff','gem','petal','sour','fall','pollen','jelly','luck','leaf','heart','pollen',
 'steam','light','wind','tick','nectar','lamp','plane','spin','note','stamp','book','wool'
];
function flourish(c,k,x,y,size,theta,n=0){
 if(size<1)return;
 const id=STREAM_STYLE[k],col=TINTS[k]||'#ffe163';
 if(id==='ice')fleck(c,8,x,y,size*1.46,theta);
 else if(id==='petal')fleck(c,7,x,y,size*1.65,theta);
 else if(id==='silk')fleck(c,13,x,y,size*1.7,theta*.14);
 else if(id==='fluff')fleck(c,15,x,y,size*1.88,theta);
 else if(id==='leaf'||id==='blade'||id==='stem')fleck(c,9,x,y,size*1.81,theta);
 else if(id==='note')fleck(c,16,x,y,size*1.52,theta*.25);
 else if(id==='gem'||id==='book')fleck(c,14,x,y,size*1.36,theta);
 else if(id==='feather')fleck(c,11,x,y,size*1.8,theta);
 else if(id==='nectar')fleck(c,10,x,y,size*1.41,theta);
 else if(id==='pulp'||id==='mist'||id==='jelly'||id==='steam'||id==='sour'||id==='drop')
   oval(c,x,y,size*.4,size*.36,col+'cb','#fff8e3',1.25);
 else if(id==='drill'||id==='skid'||id==='thorn')dashBrush(c,x,y,x+size*cos(theta),y+size*sin(theta),-.12*size,.35*size,col,'#fff3b0');
 else if(id==='heart')Art.paint(c,'heart',x,y,size*1.13,1,theta*.4);
 else gleam(c,x,y,size*.69,n%2?col:'#fffbdc',theta);
}
function chargeMark(c,s,ux,uy,power,flash){
 if(prefs.reduce||s.jam>0||power<.11&&flash<.02)return;
 const k=s.k,p=outlet(s),x=(p.x-s.x)/TOWER_Z,y=(p.y-s.y)/TOWER_Z;
 const angle=Math.atan2(uy,ux),col=TINTS[k];
 if(power>.11){
   const r=(1.05-power)*15+5;
   sheen(c,x,y,17+6*power,col,power*.54);
   if(k<INVENTION_START)for(let i=0;i<2;i++){
     const a=angle+PI*(i+.5)+power*1.46;
     flourish(c,k,x+r*cos(a),y+r*sin(a),(4.7+s.l)*sin(power*2.1),a,i);
   }
 }
 if(flash>0){
   sheen(c,x,y,22+7*s.l,col,flash*.69);
   for(const d of [-1,1]){
     const a=angle+d*.91,dist=6+16*(1-flash);
     dashBrush(c,x+cos(a)*dist,y+sin(a)*dist,x+cos(a)*4,y+sin(a)*4,d*4,4*flash,col,'#fff9bf');
   }
   gleam(c,x,y,(12+2*s.l)*flash,'#ffffda',angle-.67);
 }
}
function shotStream(c,p){
 const k=p.k,id=STREAM_STYLE[k],tone=TINTS[k]||'#ffbb2b',t=p.age;
 const l=cap(p.l||0,0,2),alpha=Math.min(1,t*23);
 const long=['plane','leaf','ice','blade','dart','book','flame','wind','spin','stem','wool','drill','lamp'].includes(id);
 const heavy=['melon','roll','mine','twin','fall','pulp'].includes(id);
 const len=Math.min((long?61:heavy?43:32)+l*6,p.age*490);
 if(len<4)return;
 const lob=heavy?Math.min(1,len/38)*10*cos(p.angle):0;
 const wobble=sin(p.id*13+32*t);
 const w=(long?6.6:heavy?7.6:4.6)+l*.75;
 sheen(c,0,0,w*2.86,tone,.68);
 if(id==='wind'||id==='plane'||id==='spin'||id==='skid'){
   for(const f of [-1,1])dashBrush(c,-len,11*f,0,4*f,f*5+wobble*3,3.8,tone+'bd','#fffef5');
 }else if(id==='flame'||id==='lamp'){
   dashBrush(c,-len,-2,1,0,7*wobble,w*1.32,'#eb5820d9','#ffdc3b');
   dashBrush(c,-len*.74,5,3,1,-6*wobble,w*.83,'#ffb121','#fffabb');
   for(let i=0;i<3;i++)oval(c,-len*(i*.21+.52),9*sin(i*34+t*26),2.3-i*.38,1.57,i%2?'#fff6b9':'#f46e22');
 }else if(id==='wool'||id==='silk'||id==='stem'||id==='drill'||id==='tick'){
   for(const d of [-1,1])dashBrush(c,-len,-3*d,0,0,d*13*wobble,3.25,tone,'#fff2bf');
 }else if(id==='mist'||id==='jelly'||id==='steam'||id==='nectar'||id==='feather'){
   for(let i=0;i<4;i++){
     const f=(i+1)*.21,sz=w*(1-f)*1.71;
     oval(c,-len*f,f*8*sin(t*22+i),sz,sz,p.k===16?'#fffdfa9c':tone+'89','#fffcef',1);
   }
 }else if(id==='book'||id==='gem'||id==='ice'){
   dashBrush(c,-len,2,-1,0,-4.7,w*1.38,tone+'c7','#fffef3');
   dashBrush(c,-len*.88,6,-1,0,5,w*.66,id==='ice'?'#69e1ed':'#e5a4f6','#fffff9');
 }else if(id==='drop'||id==='pollen'||id==='fluff'||id==='note'||id==='luck'){
   for(let i=0;i<3;i++){
     const f=(i+1)*.28;
     oval(c,-f*len,f*6*sin(t*26+i),w*(1-f),w*(1-f),tone+'cd','#fff7d4',1);
   }
 }else{
   dashBrush(c,-len,lob*1.3,-1,0,-lob*.58,w,tone+'c2','#fff9cb');
 }
 if(!['pip','thorn','skid','flame','drill'].includes(id)){
   for(let i=0;i<2+l;i++){
     const v=frac(.8+2.75*t+i*.56+p.id*.23);
     const dx=-len*(.4+.72*v),dy=sin(i*27+p.id)*v*15+lob*v*v;
     flourish(c,k,dx,dy,(1-v)*7.8+2,t*8+i,i);
   }
 }else if(alpha>.5)gleam(c,-len*.68,4*wobble,3.4,'#fffbd2',t*14);
}
