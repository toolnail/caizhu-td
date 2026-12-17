// Animated tower joints. The marker and the soil stay fixed to the cell.
// A leaf, arm, lens or thrower brings the actual shot to the release point.
const GLAZE=[
 ['#135579','#229fc0','#91eee7','#184961'],
 ['#9d4121','#ed7734','#ffd485','#823515']
];
// The foot of a planter is enamel, its lip sits in front of the stem.
// Cache the two halves separately. Changing a level adds hardware, never
// another square portrait around the plant.
const bases=new Map();
function pedestal(b,s,view,active,top){
 const art=TECHNIQUE[s.k].grip;
 const shape=s.k>=36?3:art==='sling'||art==='fan'?1:['sun','bud','spark','frost'].includes(art)?2:0;
 const scale=b.c===ctx?Math.max(1.5,Math.round(resolution*2)*.5):2;
 const key=[s.owner,+top,+view.duo,s.l,shape,+handheld,scale].join('/');
 let tile=bases.get(key);
 if(!tile){
   tile=document.createElement('canvas');tile.width=tile.height=80*scale;
   const c=tile.getContext('2d');c.lineCap='round';c.lineJoin='round';
   c.scale(scale,scale);c.translate(40,40);
   paintBase(new GardenInk(c),s,view,shape,top);bases.set(key,tile);
 }
 if(active&&!top)b.ball(0,14,36,19,'#ffec77b3',2.4,0,'#fffce3');
 b.c.drawImage(tile,-40,-40,80,80);
}
function paintBase(b,s,view,shape,top){
 const c=b.c,[dark,blue,rim,edge]=GLAZE[s.owner],l=s.l;
 const gold=l===2?'#ffd454':rim,shade=s.owner?'#bd5129':'#11708f';
 if(!top){
   shadow(c,0,26,33);
   b.ball(0,21.5,30,10.5,edge,3.12);
   b.shape('M-31 13 Q-30 26 -20 27 Q0 34 20 27 Q30 26 31 13Z',blue,2.5);
   b.ball(0,13,31.7,11.2,gold,2.37);
   b.ball(0,13,27,8.6,dark,1.95);
   b.ball(0,14,25,6.8,shape===3?'#8a663e':'#8f5d39',1.5);
   for(const d of [-1,1])b.part(d*24,13,0,()=>{
     if(shape===3){
       b.shape('M-5 2 L-2 -7 L2 -9 L8 -6 L9 2 L3 6Z','#c38842',2.1);
       b.ball(3,-2,3.7,3.7,'#ffdb78',1.54);
       b.line([[2,0],[4,-3]],'#8e4a2d',1.4);
     }else if(shape===1){
       b.shape('M-4 4 Q-11 -5 -7 -16 Q6 -17 8 -6 L5 3Z',shade,2.28);
       b.ball(1,-5,5.3,5.3,'#f9bb50',2.3);
       b.ball(.2,-6.4,2.2,1.4,'#fff4b6');
     }else if(shape===2)b.bloom(1,-4,.89,l?'#ffe388':'#fff3cf');
     else b.leaf(-4,2,.42,.82,'#97c33c');
     if(l){
        b.shape('M-7 5 Q3 5 8 -8 Q12 -2 7 6 Q3 11 -7 10Z',l===2?'#eaa137':blue,1.95);
        b.stroke('M1 7 Q5 6 8 0',gold,2);
     }
     if(l===2)b.star(6,-6,.64,'#ffdd47',.17);
   },d,1);
   return;
 }
 b.shape('M-31 11 C-25 21 20 22 31 11 L29 18 C22 28 -24 29 -29 18Z',blue,2.15);
 b.stroke('M-27 15 Q-18 21 0 20 Q17 21 27 15',gold,3.35);
 b.stroke('M-26 15 Q-22 18 -15 18 M9 19 L14 18.3','#fffade',1.12);
 b.shape('M-24 20 Q0 26 24 20 L20 27 Q0 34 -20 27Z',dark,1.7);
 if(view.duo){
   b.ball(-17.5,23,handheld?14.4:12.9,handheld?11.2:9.8,dark,2.48,0,'#fff4d6');
   inkText(c,(s.owner+1)+'P',-17.5,23.4,handheld?15:12.6,'#fff9e6');
 }
 for(let j=0;j<3;j++){
   const dx=j*9.2+(view.duo?.3:-9.2);
   b.part(dx,24.5-.009*dx*dx,0,()=>{
     if(j<=l)b.star(0,0,l===2?.70:.63,'#ffdb41',-.03);
     else b.ball(0,.35,2.55,2.25,edge,1.27,0,shade);
   });
 }
}
function drawSite(c,s,view=game,choice=selected){
 if(s.object){drawFeature(c,s);return}
 const {x,y,k}=s,q=TOWERS[k],b=new GardenInk(c),id=q.id,selectedPot=choice===s.id;
 const j=prefs.reduce?0:s.jump,aim=s.aim||0,dir=Math.cos(aim)<0?-1:1;
 const spin=(prefs.reduce||s.jam>0)?0:visual;
 const bob=sin(spin*3.17+s.id),sw=sin(spin*2.86+s.id*.4);
 const load=prefs.reduce?0:softStep(clamp01((s.wind||0)/.73));
 const u=clamp01(1-j/.2);
 const recoil=j>0&&j<=.20&&s.shots>0?(u<.55?sin(u*PI/.55):-.29*sin((u-.55)*PI/.45)):0;
 const motion=workPose(s,aim,load,recoil,spin),{u:ux,v:uy,flex}=motion;
 const tilt=Math.atan2(uy,Math.max(.04,Math.abs(ux)))*dir;
 const size=((k<36?62:58)+s.l*(k<36?1.48:1.75))*(handheld&&view===game?1.115:1);
 let {dx,dy}=motion;
 if(j>.2||!s.shots&&j>0)dy-=5*sin(j*10);
 let lean=tilt*.205+sw*.047-(load*motion.bow+recoil*.128)*dir;
 if(s.jam>0){dx=2.6;dy=-3;lean=.34}
 if(s.protect>0)ring(c,x,y,43,'#378a67','#a8f8c241',2.1,[6,5]);
 b.part(x,y,0,()=>{
   pedestal(b,s,view,selectedPot,false);
   if(k<36){
     const vine=k===1?'#388863':k===31?'#438760':'#62983d';
     b.ribbon(0,16,-dx*.45,8,dx,dy+6,vine,5.9,1.78);
     for(const side of [-1,1]){
       const opening=side*dir>0?.23:.12;
       b.part(side*2,14,-.14*sw,()=>{
         b.leaf(0,0,.75+.12*bob+opening*load-.38*recoil,1.02+s.l*.07,side<0?vine:'#90c84a');
       },side,1);
     }
     if((id==='mint'||id==='aloe'||id==='lotus')&&load>.1){
       for(const d of [-1,1])b.leaf(d*12,8,d*(.23+.67*load+.14*sw)-.36,.73,id==='lotus'?'#93b753':'#44bf99');
     }
   }else{
     b.ribbon(0,13,-dx*.76,7,dx,dy+4,'#deaa51',7,2.33);
     for(const d of [-1,1])b.ball(d*12,11,4.5,4.3,'#e9b456',2.2);
   }
   rearRig(b,s,motion);
   // Each object has a physical action in addition to aiming and recoil.
   const key='p'+k;
   if(id==='fan'){
     b.ribbon(0,14,0,5,dx,dy,'#e39d51',4.5,2);
     // Only the vanes rotate. Mask the short mounting pin below the hub.
     b.part(dx,dy,spin*(2.65+.34*s.l)+s.shots*PI+.8*load,()=>{
       c.save();c.beginPath();c.arc(0,0,size*.443,0,TAU);c.clip();Art.paint(c,key,1,1,size);c.restore();
       b.ball(0,0,4,4,'#f6bb42',1.7);
     });
   }else{
     if(id==='kettle'||id==='honey')lean+=dir*(.48*recoil-.15*load);
     if(id==='top')lean+=j*23;
     if(id==='plane')lean=dir*(.34+tilt*dir*.51+.32*recoil);
     if(id==='clock')lean+=.12*sin(spin*39)*Math.max(load,j>.05?1:0);
     if(id==='chime'||id==='lantern')lean+=sw*.14+.19*recoil;
     if(id==='cotton'||id==='dandelion'||id==='berry')dy-=load*3.8;
     if(id==='banana'||id==='chili')lean+=dir*(.25*load-.29*recoil);
     if(id==='yarn')lean+=s.shots*PI+spin*.72;
     if(id==='canola'||id==='sun'||id==='osmanthus')lean+=.14*sw;
     b.part(dx,dy,lean,()=>{
       c.save();c.scale(1+flex,1-flex);Art.paint(c,key,0,0,size,dir);c.restore();
       if(id==='clock'){
         b.line([[0,7],[8*cos(2.6*spin),7+8*sin(2.6*spin)]],'#ce5535',1.2);
         b.ball(0,7,1.68,1.68,'#ebb843');
       }
       if(id==='camera'){
         b.ball(6.3*dir,8.2,6.4-load*2.72,6.4-load*2.72,'#283446',1.9);
         b.ball(4.2*dir,5.4,2.2,1.25,'#eefaff',0,-.66);
         if(load>.4)b.star(6*dir,-16,load*1.14,'#fffbd8',.4);
       }
       if(id==='book'){
         b.part(2,-9,-.26+2.05*load,()=>{
           b.shape('M-1 5 Q-7 -3 -17 -1 L-19 -9 Q-8 -14 0 -8Z','#fff1bc',1.2);
           b.stroke('M-15 -6 L-6 -6 M-11 -4 L-6 -4','#b99864',1.14);
         },dir,1);
       }
       if(id==='stamp'&&load>.16)b.part(dir*2,1,-load*.74*dir,()=>envelope(b),load*.88);
       if(id==='kettle')b.ball(-4*dir,-13-5*Math.max(0,recoil),3.6,2.4,'#f5c860',1.7);
       if(id==='chime'||id==='lantern'){
         const v=id==='chime'?16:20;
         b.ribbon(0,v,1,v+4,5*sw,v+7,'#c67531',1.8,1.06);
         b.ball(5*sw,v+7,3.2,2.9,'#ffcd3d',1.3);
       }
       if(id==='sun'&&s.timer>6.5)Art.paint(c,'coin',13,-15,15);
     });
   }
   pedestal(b,s,view,selectedPot,true);
   chargeMark(c,s,ux,uy,load,j>.069&&j<=.20&&s.shots>0?(j-.069)/.131:0);
   forwardRig(b,s,motion);
   if(s.web>0){
     for(let i=0;i<4;i++)b.line([[26*cos(i*PI/4),26*sin(i*PI/4)],[-26*cos(i*PI/4),-26*sin(i*PI/4)]],'#fffef2',1.75);
     for(let i of [11,21])ring(c,0,0,i,'#fffef2','#fff8e537',1.75,[]);
   }
   if(s.moon>0){
     b.part(-15,-18,.15,()=>{
       b.shape('M5 -10 A11 11 0 1 0 10 6 Q-4 6 5 -10Z','#ffde6c',2.4,'#4d405b');
       b.star(8,-5,.5,'#fff4da',spin*2);
     });
     oval(c,0,0,31,30,'#6859b026','#7053a9',1.6);
   }
   if(s.rime>0)for(let j=0;j<6;j++){
     const a=j*PI/3;
     b.part(cos(a)*25,sin(a)*24,a,()=>b.shape('M-7 0 L0 -4 L9 0 L0 4Z','#d2faff',1.45,'#3194b3'));
   }
   if(s.jam>0)b.star(sin(visual*7)*12,-27,1.04,'#fff756',visual*4);
   if(selectedPot){
     if(k===TYPES.peach)meter(c,0,29,42,4,s.energy/(28-s.l*5),'#ff9e8f');
     if(k===TYPES.potato||k===TYPES.tea)meter(c,0,29,42,4,s.stock/(k===TYPES.tea?3:4),'#f9e171');
   }
 },TOWER_Z);
}

// Read affordability on the final pass. Gold from a kill or a gift can
// light up the badge without waiting for the tower panel to refresh.
const badgeTiles=new Map();
function drawUpgradeHints(c){
 if(game.finished)return;
 const scale=resolution>1.22?2:1.5;
 let tile=badgeTiles.get(scale);
 for(const site of game.sites){
   if(!game.canUpgrade(site,me))continue;
   if(!tile){
     tile=document.createElement('canvas');tile.width=tile.height=44*scale;
     const p=tile.getContext('2d'),b=new GardenInk(p);
     p.scale(scale,scale);p.translate(22,22);p.lineCap=p.lineJoin='round';
     b.ball(0,1.5,15,15,'#764425',2,0,'#532e18');
     b.ball(0,-.5,15,15,'#ffdb68',2.2,0,'#5e381e');
     b.ball(0,-1.6,12.6,12.4,'#fff7ce',1.23,0,'#fffbe8');
     b.shape('M-5 9 L-5 1 L-10 1 Q-11 0 -10 -1 L-1 -11 Q0 -12 1 -11 L10 -1 Q11 1 10 1 L5 1 L5 9 Q0 10 -5 9Z','#178750',2.12,'#124632');
     b.stroke('M-6 -1 L0 -7 L3 -4','#9ce575',2.3);b.stroke('M-2 1 V6','#57c46b',1.63);
     badgeTiles.set(scale,tile);
   }
   const rise=prefs.reduce?0:Math.pow(Math.max(0,sin(visual*3.4)),3)*2;
   const radius=handheld?25:22;
   c.drawImage(tile,site.x+30-radius,site.y-32-radius-rise,radius*2,radius*2);
 }
}
