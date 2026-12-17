// A cycle is measured in travelled board pixels, after the actor's native
// scale. Never switch its length in the middle of a dash or on a bend.
const RUN_LENGTH=[49,60,46,50,48,54,48,51,54,42,66,47,52,50,42,48,49,43,44,46,50,44,41,49,46,46,48];
const KID_LENGTH=[43,52,42,45,44,50,44,47,49];
function strideLength(kind,kid){
 return kid&&kind<9?KID_LENGTH[kind]:RUN_LENGTH[kind];
}
// Hermite tangents are in the local time domain of this segment.
function gaitCurve(a,b,da,db,t){
 const u=1-t;
 return a+(b-a)*t*t*(3-2*t)+t*u*(da*u-db*t);
}
function toeBeat(t,length,sprint,heavy,kid){
 const hold=sprint?.36:heavy?.47:.421;
 const start=length*hold*.5;
 // During support the ground point moves back exactly as far as the body
 // travels. Both the departing and arriving swing have the same tangent.
 if(t<hold){
   const v=t/hold;
   return {forward:start-t*length,up:0,pitch:.24*softStep(clamp01((v-.66)/.34)),planted:true};
 }
 const u=(t-hold)/(1-hold),drift=length*(1-hold);
 const back=-start-drift*(sprint?.135:.102),front=start+drift*.078;
 const height=(kid?5.94:7.82)*(sprint?1.09:heavy?.83:1);
 let forward,up,pitch;
 if(u<.243){
   const v=u/.243;
   forward=gaitCurve(-start,back,-drift*.243,0,v);
   up=height*gaitCurve(0,1,.82,0,v);
   pitch=lerp(.24,1.01,softStep(v));
 }else if(u<.845){
   const v=(u-.243)/.602;
   forward=gaitCurve(back,front,0,0,v);
   up=height*gaitCurve(1,.38,0,-.36,v);
   pitch=lerp(1.01,-.42,softStep(v));
 }else{
   const v=(u-.845)/.155;
   forward=gaitCurve(front,start,0,-drift*.155,v);
   up=height*gaitCurve(.38,0,-.36*.155/.602,-.41,v);
   pitch=lerp(-.42,0,softStep(v));
 }
 return {forward,up,pitch,planted:false};
}
function groundStride(q){
 const {kind:i,e,wind,side,breath,drive,hit,hop,phase,kid}=q;
 const sprint=q.sped||i===5,heavy=i===2||i===8||i===11||i===14;
 const air=e.drop>0?1:i===20&&e.glide>0?clamp01(q.lift/8):((i===12||i===19)&&e.land<=0)?1:0;
 const stamp=i===11?clamp01((e.pulse-3.81)/.33):i===14&&e.shell>0?1:0;
 // An early weight catch, then both feet are clear of the ground for a
 // few frames. The hood can follow a lighter, later beat of its own.
 const rise=.5-.5*cos(TAU*2*(phase-(heavy?.137:sprint?.09:kid?.101:.118)));
 const weight=drive*(1-air)*(1-hop);
 const charge=e.charge>0?sin(PI*clamp01(e.charge/.28)):0;
 const dip=charge||q.prep,release=charge?0:q.cast;
 const sway=wind*(1-Math.abs(side))*(kid?2.12:2.46);
 const hip=side*(.52-2.46*hit+release*1.72-dip*1.51)+sway;
 const floor=kid?9.65:10.96;
 const lift=rise*(sprint?5.18:heavy?2.26:kid?4.38:3.39)*weight;
 const y=-floor-lift-air*1.62-hop*2.14+hit*1.53+stamp*3.04+.53*breath+dip*2.86-release*2.18;
 const slope=side*((air?.17+q.bank*.14:sprint?.14:heavy?.029:.057)+hop*.127-hit*.22+release*.074-dip*.084)+wind*(heavy?.017:.036);
 // Height and width respond in opposite directions, centred on the hem.
 // The leg solver still uses the unscaled, planted road contact.
 const squash=(.5-rise)*(heavy?.026:kid?.033:.045)*weight+.048*dip-.033*release+hit*.041;
 return {hip,y,slope,air,sprint,heavy,squash};
}
function groundFoot(q,pose,s){
 const {phase,kid,dir,drive,side,depth,span,hop,a}=q;
 const {hip,y,slope,air,sprint,heavy}=pose;
 const breadth=Math.abs(side),front=s===-dir;
 const track=toeBeat(frac(phase+(s>0?.5:0)),span,sprint,heavy,kid);
 const active=drive*(1-hop)*(1-air);
 const relax=(1-drive)*(1-air);
 const float=air+hop*(1-air);
 const along=track.forward*active+s*dir*(1.32*relax);
 // As a turn approaches, open the stance across the screen and shorten
 // the horizontal component. Keep the two soles at different depths.
 const width=(kid?8.15:8.52)-breadth*(kid?6.59:7.28);
 const x=s*(width+relax*2.7*breadth)+side*along+float*(s*4.3-side*(6.36+s*2.65*sin(a)));
 const ground=depth*along*.122-(front?0:1.24*breadth);
 const sole=ground-track.up*active*(front?(kid?.83:.91):.64)-float*(2.8+1.96*s*cos(a));
 const pitch=(track.pitch*active+.39*float)*breadth+depth*.035;
 const lane=s*((kid?8.1:7.95)-breadth*(kid?5.1:5.84));
 const rootX=hip+lane+slope*2.67+.26*side*along;
 const rootY=y+lane*slope-(kid?3.14:3.42)-(1-breadth)*1.13;
 const fold=clamp01(track.up/7)*active;
 return {x,sole,pitch,rootX,rootY,front,s,breadth,fold,ground,planted:float===0&&(drive===0||track.planted)};
}

// Trot in diagonal pairs. A short charge compresses the rear joints and
// folds both forelegs. The hooves keep the same cycle through a speed-up.
function ponyBeat(q,front,near,rear,breadth){
 const {phase,span,drive,depth,side,sped}=q;
 const step=toeBeat(frac(phase+(front===near?0:.5)),span,true,false,false);
 const reach=step.forward*drive,up=step.up*drive;
 const strength=sped?1.33:1.08;
 const x=(front?1:-1)*19.5*breadth+(near?-2.7:2.7)+reach*Math.abs(side)+(front?rear*6.4:0);
 const sole=(near?0:-2.67)+depth*reach*.133-up*strength-(front?rear*18.8:0);
 const bend=(front?1:-1)*(1.24+up*.46+(front?3.28:1.17)*rear);
 const tilt=step.pitch*drive*.68+(front?rear*.97:0);
 return {x,sole,bend,tilt};
}
