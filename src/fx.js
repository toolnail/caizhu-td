// Short-lived ink marks. Capped particles and no damage-number cloud on dense waves.
let effects=[],heroJump=0;
function animEvent(e){
 const {kind,k}=e;
 if(kind==='hero'){heroJump=.23;sound('starlet');return}
 if(kind==='fire'){soundAttack(k,kind);return}
 if(kind==='lens'||kind==='gust'||kind==='time'||kind==='spear')soundAttack(k,kind);
 if(kind==='bite')soundAttack(TYPES.flytrap,kind);
 if(kind==='crossing')sound(['deploy','starlet','ice','pop','get','deploy','meteor','build','arc'][k]);
 const tone={tunnel:'select',clear:'get',arc:'arc',poof:'pop',upgrade:'upgrade',build:'build',sell:'sell',splash:'splat',meteor:'meteor',heart:'get',leak:'ouch',ping:'select',gold:'get',blizzard:'ice',gift:'get',shower:'star'}[kind];
 if(tone)sound(tone);
 if(['start','round','end','focus','gift','boss','shower'].includes(kind))return;
 if(prefs.reduce&&['hitfx','aura','poof','heal','needles','root','splash','rind','thorn'].includes(kind))return;
 const duration=kind==='crossing'?.87:kind==='prime'?.61:kind==='fork'?.68:kind==='talent'?.83:e.charge&&kind==='poof'?.64:ROAD_TIMES[kind]||PAINT_TIMES[kind]||(kind==='ping'?2.1:kind==='clear'?1.24:kind==='tunnel'?.78:['gold','heart','leak','sell'].includes(kind)?1.12:kind==='blizzard'?.8:kind==='poof'?.35:.37);
 if(effects.length>90)effects.shift();
 effects.push({...e,duration,age:0});
}
function drawFx(c,items=effects){
 for(const e of items){
   let {kind,x,y,k,r=33,age,duration}=e;
   const f=age/duration,b=(1-f)**.6;
   c.save();c.globalAlpha=cap(b*1.42,0,1);
   if(kind==='crossing'||kind==='prime'||kind==='fork')crossingFx(c,e,f);
   else if(kind==='talent')drawTalent(c,e,f,items===effects);
   else if(ROAD_TIMES[kind])roadFx(c,e,f);
   else if(PAINT_TIMES[kind]){
     inkImpact(c,e,f);
   }else if(['gold','sell','heart','leak'].includes(kind)){
     const txt=kind==='leak'?e.hurt?'-'+e.hurt+' ♥':'挡住了':kind==='heart'?'+1 ♥':'+'+e.amount;
     inkText(c,txt,x,y-45-f*44,23,kind==='leak'||kind==='heart'?'#ff7970':'#ffdc56',INK,4.6);
   }else if(kind==='ping'){
     const col=e.owner===0?'#176454':'#bf562b';
     ring(c,x,y,20+(f*4%1)*39,col,'#f7ffd126',3.6,[]);
     inkText(c,'!',x,y-29+sin(f*35)*4,42,col,'#fff3d5',6);
   }else if(kind==='tunnel'){
     if(!prefs.reduce)tunnelLine(c,x,y,e.tx,e.ty,f);
     for(const p of [[x,y],[e.tx,e.ty]])oval(c,...p,27+b*8,15+b*6,'#fff19665','#9b502c',3.1);
   }else if(kind==='clear'){
     if(e.feature>=CAMP&&e.feature<14)inkText(c,'已拆除',x,y-16-f*15,19,'#fff2a7','#394926',4);
     if(!prefs.reduce)for(let i=0;i<6;i++)oval(c,x+cos(i*1.047)*(14+29*f),y+sin(i*1.047)*f*30-34*sin(f*PI),6*b,3*b,'#adc759','#425a1e',1.35,i+f*3);
   }else if(kind==='camp'||kind==='hatch'||kind==='spirit'){
     ring(c,x,y,Math.max(8,(r||42)*(.37+.63*f)),campInk[e.feature-5]||'#864062',null,3.1*b,[10,8]);
   }else if(kind==='blizzard'){
     c.globalAlpha=b*.18;c.fillStyle='#eafaff';c.fillRect(0,0,W,H);
     c.globalAlpha=b;
     for(let j=0;j<30;j++)Art.paint(c,'ice',(j*457)%W+f*55,69+(j*76)%610+f*97,13+j%3*6,1,f*2);
    }else if(kind==='web'||kind==='thorn'){
     const col=kind==='web'?'#f98caa':'#bc4748';
     const pts=[[x,y-14],[e.tx,e.ty-11]];
     line(c,pts,'#4b392c9f',4.11);
     c.setLineDash([7,3]);line(c,pts,col,2.66);
     oval(c,e.tx,e.ty-11,4*b+2,4*b+2,col,INK,1.56);
   }else if(kind==='heal'||kind==='wake'){
     inkText(c,kind==='heal'?'+':'✦',x,y-36-f*22,23,kind==='heal'?'#4fa56b':'#fff399',INK,3.2);
   }else if(kind==='poof'){
     if(e.charge&&game?.cart&&!prefs.reduce)chargeMote(c,e,f);
     if(f<.53||!e.charge)for(let j=0;j<5;j++){
       const a=j*1.257;
       oval(c,x+cos(a)*(7+20*f),y-19+sin(a)*(8+16*f)-12*f,10*b,9*b,'#fff3d2','#725d40',1.35);
     }
   }else{
     const col=({frost:'#b8ffff',clear:'#ffe071',upgrade:'#f4d652',build:'#668e38',stomp:'#94673f',aura:'#f4db60',meteor:'#e75e33',cleanse:'#6cbf7b',seeds:'#fffadd',rally:'#e46b45'})[kind]||TOWERS[k]?.color||'#fff2bd';
     if(kind==='stomp'||kind==='frost'||kind==='aura'||kind==='cleanse')ring(c,x,y,r*(1-b),col,null,4*b,[]);
     else if(['meteor','splash','mine','rind','berry','haze','seeds','acid'].includes(kind)){
       c.globalAlpha=b*.23;oval(c,x,y,r*(.35+.65*f),r*(.35+.65*f),col);c.globalAlpha=b;
     }
     const n=prefs.reduce?2:r>68?9:6;
     for(let j=0;j<n;j++){
       const a=j*TAU/n;
       const d=(.17+f*.84)*r*(.78+.21*sin(j*67));
       if(kind==='rind'&&d<40)continue;
       oval(c,x+d*cos(a),y+d*sin(a)-14*(1-f),3.2*b+1,1.8+1.45*b,col,'#4a3721',1.18,a);
     }
   }
   c.restore();
 }
}

// Reading a move should be possible without opening a menu. The effect is
// anchored to its source, with a short arc when it reaches a second target.
const MOVE_TINT={
  wool:['#c85b7d','#ffc1cd'],wind:['#267772','#a1ecda'],earth:['#9f5729','#ffc777'],
  leaf:['#47803e','#c3e46f'],honey:['#ac640d','#ffdf68'],petal:['#b0506d','#ffb7c8'],
  star:['#6951a3','#ead5ff'],ice:['#2876a1','#c8f7ff']
};
const MOVE_ART=[
 'wool','wind','earth','wind','leaf','leaf','star','honey','earth',
 'ice','honey','wind','petal','ice','leaf','petal','earth','honey',
 'honey','ice','earth','petal','honey','wool','wind','leaf','wind',
 ...Array(9).fill(null),'ice','petal','earth','ice','star','leaf','leaf','earth','honey'
];
function drawTalent(c,e,f,live){
 const {x,y,tx,ty,skin:k}=e,kind=MOVE_ART[k-9],tint=MOVE_TINT[kind];
 if(!tint)return;
 const [dark,light]=tint;
 const z=Math.sin(Math.PI*Math.min(1,f*1.12)),phase=prefs.reduce?.42:f;
 const linked=(tx-x)**2+(ty-y)**2>12;
 const u=Math.min(1,phase*2.3);
 const at=i=>[lerp(x,tx,i),lerp(y,ty,i)-19-38*4*i*(1-i)];
 if(linked&&!prefs.reduce){
   const trail=Array.from({length:8},(_,i)=>at(Math.max(0,u-(7-i)/20)));
   if(u<1){
     line(c,trail,dark,7);line(c,trail,light,4);
     const [a,b]=at(u);oval(c,a,b,7,7,light,dark,2.3);oval(c,a-2,b-2,2.4,2.1,'#fff');
   }
 }
 const a=linked?tx:x,b=(linked?ty:y)-12;
 const t=linked?clamp01((phase-.32)*1.47):phase;
 const lift=prefs.reduce?0:10*Math.sin(t*PI);
 c.save();c.translate(a,b-lift);c.globalAlpha*=linked?clamp01(t*8):1;
 if(k===49){
   for(let j=0;j<3;j++){
     c.save();c.rotate(t*1.6+j*PI*2/3);c.translate(26+46*t,0);
     pathInk(c,'M4 -13 A14 14 0 1 0 12 7 Q-4 6 4 -13Z','#ffe876',dark,2.5);
     gleam(c,9,-6,6,'#fff4ba',t);c.restore();
   }
 }else if(k===48||k===22){
   for(let j=0;j<6;j++){
     c.save();c.rotate(j*PI/3+t*.73);c.translate(17+t*53,0);
     pathInk(c,'M-9 0 L0 -5 L9 0 L0 5Z',light,dark,1.9);line(c,[[-4,0],[5,0]],'#fff',1.6);c.restore();
   }
 }else if(k===27||k===11||k===52){
   for(let j=0;j<2;j++){
     const rad=24+61*clamp01(t*1.4-j*.3);
     oval(c,0,13,rad,rad*.44,null,dark,4.9*(1-t));oval(c,0,12,rad,rad*.44,null,light,3.4*(1-t));
   }
 }else if(kind==='wind'){
   for(let j=0;j<3;j++){
     c.save();c.translate((j-1)*6,1-j*13);c.rotate(-.13+phase*.18);
     c.beginPath();c.moveTo(-51+48*t,5);c.quadraticCurveTo(-8,19,41+32*t,-7);
     c.bezierCurveTo(66+32*t,-21,47+32*t,-43,34+32*t,-21);
     c.lineWidth=6;c.strokeStyle=dark;c.stroke();c.lineWidth=3.6;c.strokeStyle=light;c.stroke();c.restore();
   }
 }else for(let j=0;j<5;j++){
   const angle=j*PI*.4+t*(k%2?1:-1),rad=24+t*(j%2?51:29);
   c.save();c.translate(cos(angle)*rad,sin(angle)*rad*.8-16*t);c.rotate(angle);
   if(kind==='leaf'||kind==='petal'){
     pathInk(c,'M-8 0 Q0 -12 10 -2 Q8 9 -8 0Z',light,dark,1.85);
     line(c,[[-5,0],[4,-2]],'#fff7d1',1.6);
   }else if(kind==='ice'||kind==='wool'){
     oval(c,0,0,j%2?6:9,j%2?6:9,light+'cd',dark,1.7);oval(c,-2,-2,2.4,1.6,'#fff');
   }else if(k===53||k===31){
     oval(c,0,0,8,9,'#fbd057','#865629',2.1);c.fillStyle='#965225';c.fillRect(-2,-2,4,4);
   }else{
     gleam(c,0,0,10,dark,angle);gleam(c,0,0,7,light,angle);
   }
   c.restore();
 }
 c.restore();
 // Keep the footprint legible: at most one unselected move name at a time.
 if(!live||!game||aim||picked>=0||prefs.reduce)return;
 const focus=game.players[me]?.focusId;
 if(focus!==e.id&&(focus||effects.some(a=>a.kind==='talent'&&a.age<e.age)))return;
 const src=game.foes.find(v=>v.id===e.id);
 const text=CAST[k].tag,w=text.length*23+20;
 const left=cap(src?.x??x,90,W-90),top=Math.max(49,(src?.y??y)-83-10*z);
 c.beginPath();c.roundRect(left-w/2,top-16,w,32,14);c.fillStyle='#fff7da';c.fill();
 c.lineWidth=2.6;c.strokeStyle=dark;c.stroke();
 inkText(c,text,left,top,22,dark);
}
