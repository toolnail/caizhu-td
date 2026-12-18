// Authoring coordinates are pixels in the six untrimmed picture-book sheets.
// Pelvis x, hem y, neck joint, centre of both eyes, eye distance from centre.
// Feet and shoulders have their own kinematics. The still feet in the guide
// paintings are never rendered onto a walking figure.
const SEAMS=[
 [215,346,219,178,145,16],[593,342,221,551,152,16],[1020,354,226,982,161,16],
 [220,765,650,178,570,16],[590,770,650,561,569,16],[985,762,650,938,571,16],
 [212,1206,1064,176,990,16],[580,1207,1068,542,992,16],[1004,1208,1061,958,989,16],
 [210,384,273,200,190,34],[602,386,270,601,184,35],[1020,385,272,1016,190,34],
 [214,788,671,200,581,34],[613,783,670,602,581,34],[1021,793,672,1013,580,34],
 [212,1206,1079,203,982,34],[613,1211,1074,603,983,35],[1027,1210,1075,1015,984,34],
 [220,367,270,193,175,33],[622,366,261,585,175,34],[1015,366,262,982,175,34],
 [225,794,693,193,601,33],[610,793,698,595,603,34],[1017,794,699,991,601,34],
 [227,1201,1090,208,998,33],[622,1200,1096,597,998,34],[1027,1201,1090,998,999,33],
 [224,381,247,221,161,38],[614,381,253,608,162,37],[1016,381,250,1008,162,37],
 [234,797,664,235,563,36],[622,796,667,618,562,38],[1019,796,664,1014,562,39],
 [216,1207,1059,214,970,38],[615,1207,1067,616,964,39],[1023,1206,1067,1018,970,37],
 [211,349,228,173,146,16],[588,348,232,551,150,16],[1015,357,230,978,160,16],
 [219,773,651,179,567,16],[595,773,651,560,567,16],[988,767,651,955,567,16],
 [211,1219,1074,169,981,16],[592,1214,1060,552,980,16],[1001,1209,1064,966,980,16],
 [220,377,251,220,171,34],[620,378,259,617,173,34],[1015,383,256,1013,174,34],
 [224,793,665,227,585,35],[618,793,662,617,584,34],[1025,790,672,1024,586,34],
 [225,1209,1070,225,989,35],[623,1204,1072,619,988,35],[1020,1211,1077,1017,990,36]
];
// Accessories at the edge of a silhouette. Each path is wound in sheet space.
// The attachment point stays fixed while the trailing tip or wing follows.
const FREE_CLOTH={
 1:[[677,150,'M675 125 L724 73 H807 V240 H753 L675 174Z',.16]],
 5:[[1058,654,'M1050 651 L1075 647 L1125 575 H1236 V719 H1111 L1048 685Z',.14]],
 7:[[659,1091,'M653 1096 L694 1071 H792 V1200 L705 1197 L649 1168Z',.11]],
 8:[[1095,1093,'M1091 1091 L1154 1080 L1227 1082 V1236 H1132 L1086 1205Z',.07]],
 10:[[670,90,'M670 55 H803 V167 H742 L678 135Z',.14]],
 12:[[155,695,'M161 671 L119 650 L41 683 V760 H111 L160 715Z',-.34],[276,695,'M271 670 L307 647 L391 683 V752 H322 L274 714Z',.35]],
 19:[[533,289,'M533 265 L513 251 L474 254 V350 L521 349 L550 319 L523 300Z',-.41],[687,281,'M677 261 L731 219 L769 230 V330 L701 340 L688 295Z',.45]],
 20:[[1082,268,'M1068 260 L1118 251 L1167 200 L1222 204 V348 H1145 L1081 308Z',.19]],
 24:[[156,1129,'M157 1090 L121 1071 L59 1090 V1197 H143 L168 1169Z',-.28],[312,1115,'M301 1088 L352 1036 L406 1035 V1190 H337 L298 1158Z',.29]],
 33:[[315,1082,'M308 1077 L362 1041 L439 1042 V1158 H396 L314 1130Z',.15]],
 37:[[674,243,'M652 234 L718 189 H794 V306 H711 L660 265Z',.18]],
 41:[[1055,659,'M1053 660 L1151 595 H1230 V747 H1101 L1048 684Z',.16]],
 43:[[652,1100,'M652 1101 L688 1068 L809 1088 V1218 H725 L645 1167Z',.12]],
 47:[[1120,338,'M1128 320 L1104 290 L1157 215 L1218 225 V374 H1151 L1128 359Z',.17]],
 48:[[140,667,'M138 660 L92 622 L35 650 V741 L69 746 L91 728 L141 691Z',-.28],[308,666,'M308 661 L350 631 L417 656 V754 L380 748 L310 697Z',.29]]
};
// Finger and bell at the chin, separate from the hood, face and torso.
const BELLS=[[212,211],[604,211],[1000,210],[212,639],[614,640],[1012,639],[224,1036],[615,1038],[1019,1037]];
// The hem is not a rectangular crop. Coordinates are relative to the
// bottom of each illustration. The outside joins retain the painted folds,
// while the central ink edge can move independently of the old pose.
const LOWER_INK={
 0:'M-68 -30 C-34 11 34 18 70 -24',
 1:'M-77 -36 C-49 14 32 25 78 -25',
 2:'M-69 -26 C-42 14 31 22 72 -20',
 3:'M-66 -30 C-34 13 34 21 73 -24',
 4:'M-53 -16 Q-25 6 31 4',
 5:'M-71 -38 C-38 18 26 23 75 -27',
 6:'M-59 -17 Q4 26 63 -16',
 7:'M-55 -20 Q-4 23 63 -19',
 8:'M-55 -20 Q-12 12 34 -6',
 9:'M-65 -4 Q0 3 66 -4',
 11:'M-82 -2 Q-56 1 -37 -1 Q-22 2 -10 -2 Q5 2 23 -1 Q49 1 80 -2',
 12:'M-60 -3 Q0 2 64 -4',
 13:'M-73 -6 Q0 3 72 -7',
 14:'M-70 -6 Q1 5 71 -7',
 15:'M-67 -7 Q0 5 65 -6',
 16:'M-78 -5 Q-2 4 74 -5',
 17:'M-72 -5 Q-2 5 60 -7',
 18:'M-63 -8 Q-5 4 57 -8',
 19:'M-54 -10 Q-5 9 56 -10',
 20:'M-52 -14 C-35 5 41 6 57 -14',
 21:'M-54 -14 C-34 5 38 6 56 -11',
 22:'M-50 -11 Q4 9 53 -11',
 23:'M-59 -19 C-40 5 33 7 57 -12',
 24:'M-35 -12 Q4 10 56 -10',
 25:'M-55 -16 Q-2 14 54 -11',
 26:'M-47 -6 Q0 5 43 -9',
 27:'M-67 -14 C-47 5 46 6 69 -13',
 28:'M-71 -13 C-46 5 45 5 70 -13',
 29:'M-69 -11 C-54 1 15 5 51 -2',
 30:'M-72 -15 C-42 5 43 4 69 -15',
 31:'M-67 -11 C-52 4 48 4 65 -10',
 32:'M-68 -10 C-38 4 40 4 67 -10',
 33:'M-68 -13 C-49 4 39 5 66 -13',
 34:'M-72 -9 Q-4 5 68 -9',
 35:'M2 -1 C20 2 56 -3 68 -8',
 36:'M-74 -34 C-45 12 35 22 72 -19',
 37:'M-68 -32 C-42 12 37 24 74 -19',
 38:'M-73 -29 C-42 14 34 19 77 -18',
 39:'M-78 -36 C-45 13 28 23 74 -20',
 40:'M-55 -21 Q-14 12 42 0',
 41:'M-72 -35 C-44 9 28 24 72 -13',
 42:'M-52 -18 Q-5 14 58 -16',
 43:'M-64 -25 Q-2 22 58 -16',
 44:'M-52 -26 Q-16 12 41 0',
 45:'M-69 -9 Q-6 6 62 -8',
 46:'M-67 -3 Q-48 -1 -40 -4 Q-24 2 -12 -1 Q-2 4 11 -1 Q24 2 36 -4 Q48 -1 62 -4',
 47:'M-61 -8 Q1 8 61 -8',
 48:'M-61 -5 Q-5 6 63 -6',
 49:'M-64 0 Q-46 -2 -27 -1 Q1 5 23 0 Q41 -4 65 0',
 50:'M-64 -5 Q-5 5 65 -6',
 51:'M-64 -5 Q-3 2 64 -6',
 52:'M-92 -5 Q-50 11 -9 -5 Q23 10 71 -6',
 53:'M-83 -5 Q-6 5 83 -5'
};
const HEM_ENDS={
 0:[-32,-38],1:[-45,-46],2:[-32,-38],3:[-31,-36],4:[-38,7],5:[-49,-42],
 6:[-8,-40],7:[-4,-8],8:[14,28],12:[32,9],33:[11,11],35:[28,5],
 36:[-44,-43],37:[-42,-42],38:[-39,-39],39:[-44,-42],40:[-36,5],41:[-38,-31],
 42:[-1,-38],43:[-8,-18],44:[21,27]
};
// Secondary tips and cloth extend below the feet on these silhouettes.
const HIP_MARGIN={
 1:'L-92 -47',3:'L-94 -53',5:'L-90 -50',8:'L-100 16 L-78 -6 L-61 -13',12:'L-69 28 L-150 28',
 33:'L-83 15',35:'L3 28 L-120 28',36:'L-94 -48',37:'L-91 -45',38:'L-91 -47',
 39:'L-97 -50',41:'L-97 -50',42:'L-58 -17',43:'L-69 -20',44:'L-61 -8 L-75 26'
};
const HEM_EXTRAS={
 1:'L91 -37 L104 -59 H300',2:'L92 -38 H300',3:'L89 -40 H300',5:'L94 -43 H300',
 36:'L87 -32 H300',37:'L90 -34 H300',38:'L96 -35 H300',39:'L96 -36 H300',41:'L94 -28 H300',42:'L90 -47 H300',
 4:'L53 4 98 -5 118 -33 H300',
 7:'L89 -18 L120 -51 H300',
 8:'L45 -6 L87 22 L208 30 H300',
 12:'L129 4 H300',35:'L142 1 H300',
 40:'L86 -1 140 -7 H300',
 43:'L93 -17 106 -54 H300',44:'L56 0 L84 22 L125 32 H300'
};
function cropHem(a,k,px,hem,pig,draw){
 const [left,right]=HEM_ENDS[k]||[4,4],d=LOWER_INK[k];
 const profile=new Path2D(d+' '+(HEM_EXTRAS[k]||'L300 '+right)+' V-350 H-300 V'+left+' '+(HIP_MARGIN[k]||'')+'Z');
 a.save();a.translate(px,hem);a.clip(profile);a.translate(-px,-hem);draw(a);
 a.translate(px,hem);
 if(pig){
   // Cover just the two joins of the original running feet. Preserve the
   // pouch, drum and cape that sit in front of the belly.
   const legX=[-17,-44,-34,-36,-33,-49,-41,-39,-36,-41,-36,-42,-48,-38,-39,-60,-51,-42][k<9?k:k-27];
   const paint=bellyPink(a);
   a.fillStyle=paint;
   a.beginPath();a.ellipse(legX,-7,k===6||k===42?8:11,14,.27,0,TAU);a.fill();
   a.beginPath();a.ellipse(legX+19,-5,15,7,-.73,0,TAU);a.fill();
   if(k!==4&&k!==40){
     a.beginPath();a.ellipse(legX+28,-2,12,7,-.33,0,TAU);a.fill();
     if(k===8){a.beginPath();a.ellipse(-13,-6,13,9,0,0,TAU);a.fill()}
   }
   if([1,5,37,41].includes(k)){
     a.beginPath();a.ellipse(64,-10,10,11,0,0,TAU);a.fill();
   }
 }
 // The line is centred on the curve; restore the outer half after clipping.
 a.restore();
 a.save();a.translate(px,hem);
 a.strokeStyle=pig?'#2b1913':'#362119';a.lineWidth=pig?8.5:k>=19&&k<36?5.45:4.75;
 a.stroke(new Path2D(d));a.restore();
}
const puppetParts=[];
function costumeWidth(k){
 const [x,h]=SEAMS[k],box=Art.sprites['ink'+k].box;
 return Math.max(98,Math.ceil(2*Math.max(x-box[0],box[2]-x)*88/(h-box[1])+16));
}
function costumeParts(k){
 if(puppetParts[k])return puppetParts[k];
 const sprite=Art.sprites['ink'+k],img=sprite.source;
 const [x,y,right,floor]=sprite.box,[px,hem,neck,ex,ey,eye]=SEAMS[k];
 const pig=true,sc=88/(hem-y),factor=.66;
 const cut=(x0,y0,x1,y1,draw)=>{
   const w=x1-x0,h=y1-y0,can=document.createElement('canvas');
   can.width=Math.ceil(w*factor);can.height=Math.ceil(h*factor);
   const a=can.getContext('2d');
   a.scale(can.width/w,can.height/h);a.translate(-x0,-y0);a.lineCap=a.lineJoin='round';
   a.imageSmoothingQuality='high';draw(a);
   return (c,u=0,v=0)=>c.drawImage(can,x0-u,y0-v,w,h);
 };
 const paint=a=>{a.drawImage(img,x,y,right-x,floor-y,x,y,right-x,floor-y);liftForeleg(a,k)};
 const cloth=(FREE_CLOTH[k]||[]).map(([ax,ay,d,f])=>{
   const shape=new Path2D(d);
   const tile=cut(x,y,right,k===8?floor:hem,a=>{a.clip(shape);paint(a)});
   return {tile,ax,ay,shape,f};
 });
 let bell;
 if(k>=18&&k<=26){
   const [ax,ay]=BELLS[k-18];
   const p=new Path2D('M10 7 Q18 -3 36 8 Q49 17 66 52 C76 71 49 86 40 71 L25 46 L8 48 Q2 49 1 37 Q-5 17 10 7Z');
   const shape=new Path2D();shape.addPath(p,new DOMMatrix().translate(ax,ay));
   const tile=cut(ax-4,ay-3,ax+76,ay+84,a=>{a.clip(shape);paint(a)});
   bell={tile,ax:ax+56,ay:ay+58,shape};
 }
 function paintBody(a){
   paint(a);
   if(cloth.length){
     a.globalCompositeOperation='destination-out';
     for(const s of cloth)a.fill(s.shape);
     // Keep the original ink at the cloth seam under the animated part.
     a.globalCompositeOperation='source-over';
     for(const s of cloth){
       a.save();a.beginPath();a.arc(s.ax,s.ay,k===8?139:[7,43].includes(k)?84:48,0,TAU);a.clip();paint(a);a.restore();
     }
   }
   if(bell){
     a.globalCompositeOperation='source-atop';a.fillStyle='#fffdfc';a.fill(bell.shape);
   }
   a.globalCompositeOperation='source-over';
 }
 const head=cut(x,y,right,neck+5,paintBody);
 const base=cut(x,neck-14,right,Math.min(floor,hem+32),a=>cropHem(a,k,px,hem,pig,paintBody));
 return puppetParts[k]={px,hem,ex,ey,eye,neck,sc,pig,head,base,cloth,bell};
}

Object.assign(GardenInk.prototype,{
 costumed(q){
   const {skin:k,kind:i,e,wind,side,dir,breath,drive,hit,hop,spring,panic}=q;
   const {px,hem,neck,ex,ey,eye,sc,pig,head,base,cloth,bell}=costumeParts(k);
   const c=this.c,abs=Math.abs(side),pose=groundStride(q);
   const {hip,y,slope,sprint:run}=pose;
   const cast=q.portrait?0:q.cast,prep=q.portrait?0:q.prep;
   const facing=k===31?1:-dir;
   const back=groundFoot(q,pose,dir),near=groundFoot(q,pose,-dir);
   const joint=openHip(q);
   if(!q.portrait&&!e.bite&&!pose.air&&!hop){
     shadeSole(c,back,q.kid);shadeSole(c,near,q.kid);
     if(run&&pig&&abs>.5&&drive>.7&&!e.dash&&!e.boost)kickMarks(c,q,back,near);
   }
   drawShortLeg(c,q,back);
   if(!joint)drawShortLeg(c,q,near);
   this.part(hip,y,slope,()=>{
     c.translate(-px,-hem);
     // Pin each edge at its stitch, so the wind is free to catch the tip.
     for(const s of cloth){
       const wings=[12,19,24,48].includes(k);
       const flap=wings?sin(q.time*(i===19?25:15)+e.id)*drive:wind*.87-.42*(e.dash||e.boost?1:0)+q.bank;
       this.part(s.ax,s.ay,s.f*flap,()=>s.tile(c,s.ax,s.ay),1.043,wings?.93+.16*flap:1.026);
     }
     if(pig&&i===0&&abs>.41){
       this.part(px+81,hem-59,.28*wind,()=>{
         this.stroke('M0 -3 Q13 6 21 -8 C31 -30 3 -17 21 -7 Q36 -2 41 -21','#321c14',12);
         this.stroke('M0 -3 Q13 6 21 -8 C31 -30 3 -17 21 -7 Q36 -2 41 -21','#ffaca3',5.6);
       });
     }
     base(c);
     const nod=wind*(run?.077:pose.heavy?.025:.047)+.018*breath+sin(q.a*2-.6)*drive*.028+hit*.125-.092*cast+.083*prep;
     this.part(px,neck,nod,()=>{
       head(c,px,neck);
       // Place eyes in hood space. Blinks and winces follow head rotation,
       // with the painted resting expression left intact between gestures.
       const happy=!pig&&((i===13&&hop>.2)||(k===18&&spring>.82)||(k===28&&wind>.54)||cast>.62&&k!==31);
       if(pig&&(e.dash||prep>.21||cast>.18||e.boost)&&!panic&&!q.blink&&!hit){
         this.part(ex-px,ey-neck,0,()=>{
           const action=Math.max(cast,prep,e.dash?.86:.4);
           for(const d of [-1,1])this.curve(d*(eye-7),-14,d*eye,-15-5*action,d*(eye+8),-14-8*action,'#321f17',4.3);
         });
       }
       if(q.asleep||q.blink||hit>.24||happy||panic){
         this.part(ex-px,ey-neck,0,()=>{
           for(const s of [-1,1]){
             const x=s*eye;
             const color=pig?'#ffb7ae':'#fffefd';
             if(q.asleep||q.blink||hit>.24||happy){
               this.ball(x,0,pig?7.7:10,pig?10.4:10.3,color);
               if(hit>.24&&!q.asleep)this.line([[x+8*s,-6],[x-6*s,0],[x+8*s,6]],'#301e16',6);
               else this.curve(x-10,2,x,q.asleep?10:happy?-14:-3,x+10,2,'#321f17',6.63);
             }else if(panic&&(!pig||i!==2))this.line([[x-8*s,-17],[x+8*s,-21]],'#361e16',5.7);
           }
           if(!pig&&(hit>.24||q.asleep||panic)){
             this.ball(0,27,34,13.8,'#fffefd');
             if(q.asleep)this.curve(-14,25,0,33,14,25,'#40271c',5.95);
             else if(hit>.24)this.ball(0,28,10,11.5,'#9d4b46',6.3);
             else this.curve(-17,32,0,18,17,32,'#301e16',6);
           }
         });
       }
     });
     paintedHands(c,q,px,ey);
     if(bell){
       const a=.18*wind+cast*.54-.19*prep-.025;
       this.part(bell.ax,bell.ay,a,()=>bell.tile(c,bell.ax,bell.ay));
     }
   },sc*facing*(1+pose.squash),sc*(1-pose.squash));
   if(joint)drawShortLeg(c,q,near);
   if(panic&&!q.quiet)this.dew(hip-dir*29,y-43+3*wind,-dir*.35);
 }
});
