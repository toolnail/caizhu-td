// Painted pigs face left in the local frame. The near foreleg can fold
// against the belly, grip a prop, or reach past the outline of the cheek.
const PIG_INK='#311c16',PIG_PINK='#ffb7ab',PIG_SHADE='#b6695d';
class PigPencil extends Sticker{
 path(d,col,w=2.34,edge=PIG_INK){super.path(d,pigment(this.c,col),w,edge)}
 dot(x,y,r,col,ry=r,w=0,a=0,edge=PIG_INK){super.dot(x,y,r,pigment(this.c,col),ry,w,a,edge)}
 chain(x,y,u,v,x1,y1,col,w){super.chain(x,y,u,v,x1,y1,pigment(this.c,col),w)}
 line(d,col=PIG_INK,w=2.25){super.line(d,col,w)}
 hoof(x,y,u,v,X,Y,fold=false){
   const skin=bellyPink(this.c);
   this.chain(x,y,u,v,X,Y,PIG_INK,10.35);
   this.chain(x,y,u,v,X,Y,skin,5.69);
   if(fold&&y<25)this.dot(x,y,5.38,skin);
   const a=Math.atan2(Y-v,X-u);
   this.local(X,Y,a,()=>{
     this.line('M-.3 .1 Q1.6 -1 4.26 .5',PIG_INK,1.55);
     this.line('M-3.8 1.95 L-1.63 2.1','#e58c7a',1.15);
   });
 }
 baton(x,y,a,len=15,color='#faaf44'){
   this.local(x,y,a,()=>{
     this.chain(0,3,0,-len/2,0,-len,PIG_INK,4.86);
     this.chain(0,3,0,-len/2,0,-len,'#f8bf68',1.98);
     this.dot(0,-len,4.41,color,4.33,2.06);
     this.dot(-1.34,-len-1.03,1.31,'#fff7c7',.81,0,-.42);
   });
 }
}
// Cover the original stationary three-stroke foreleg only within the inked
// silhouette. Preserve the seam of each scarf, hood, pouch and collar.
const SLEEVE_PATCH={
 0:'M231 205 Q256 161 287 183 L293 203 293 220 293 229 Q279 238 238 228 L231 216Z',
 1:'M608 218 Q635 171 659 197 L666 240 H622Z',
 3:'M231 631 Q247 596 279 605 L291 637 274 658 245 661Z',
 4:'M611 634 Q639 591 664 613 L670 661 H633Z',
 5:'M994 627 Q1017 595 1044 610 L1046 628 1011 641 993 637Z',
 6:'M233 1052 Q249 1012 281 1031 L286 1058 248 1076Z',
 7:'M594 1051 Q615 1015 647 1030 L646 1049 614 1066 593 1062Z',
 8:'M1014 1052 Q1037 1014 1057 1026 L1063 1055 1044 1054 1014 1053Z',
 36:'M229 210 Q246 170 282 185 L285 219 264 240 236 233Z',
 37:'M611 220 L631 193 658 205 658 229 633 234 610 226Z',
 38:'M1030 228 L1047 206 1076 220 1059 245 1031 244Z',
 39:'M231 633 Q258 587 288 613 L286 645 263 657 234 649Z',
 40:'M608 631 Q637 584 662 607 L668 657 628 662Z',
 41:'M1006 632 Q1036 586 1063 614 L1062 645 1008 645Z',
 42:'M220 1049 Q243 1004 274 1023 L281 1056 242 1077Z',
 43:'M593 1046 Q621 1005 648 1024 L644 1046 611 1064 596 1059Z',
 44:'M1015 1044 Q1036 1005 1064 1020 L1069 1046 1042 1045 1017 1052Z'
};
function liftBatons(a,k){
 // The left stick extends past the silhouette. Cut it free, restore the
 // contour at the drum rim, and sample the belly under the right stick.
 const red=k===42;
 a.save();
 a.translate(0,red?-2:0);
 a.globalCompositeOperation='destination-out';
 a.fill(new Path2D('M60 1045 H114 L115 1077 128 1098 87 1106 61 1082Z'));
 a.fill(new Path2D('M34 1086 H88 V1152 H34Z'));
 a.globalCompositeOperation='source-over';
 const b=new PigPencil(a);
 b.path('M132 1054 Q124 1066 120 1097 L141 1097 143 1052',PIG_PINK,0);
 b.line('M132 1053 Q124 1067 120 1098',PIG_INK,8);
 a.save();a.clip(new Path2D('M183 1068 Q186 1046 217 1042 L242 1056 248 1099 229 1119 184 1096Z'));
 a.drawImage(Art.sprites.ink0.source,175,244,74,71,180,1040,75,79);a.restore();
 b.line('M217 1111 Q230 1118 238 1116',PIG_INK,8);
 b.line('M219 1112 L238 1116',red?'#c75c38':'#e9b34a',3.6);
 b.line('M100 1111 Q125 1091 189 1104',PIG_INK,7.3);
 a.restore();
}
function liftForeleg(a,k){
 if(k===6||k===42)liftBatons(a,k);
 const mask=SLEEVE_PATCH[k];
 if(!mask)return;
 a.save();a.globalCompositeOperation='source-atop';
 // Use full-size pigment here because the parent atlas is in pixel space.
 const src=Art.sprites.ink0.source;
 a.clip(new Path2D(mask));
 const [x,,,,y]=SEAMS[k];
 a.drawImage(src,171,235,91,82,x+6,y+16,91,101);
 a.restore();
}
// Each offset is measured from that actor's own eyes. The drummer's wrists
// stay over the rim while the sticks take turns striking the drum.
function paintedHands(c,q,px,ey){
 const k=q.skin,t=q.cast-.43*q.prep,w=q.wind;
 const b=new PigPencil(c),s=.306;
 b.local(px,ey,0,()=>{
   if(k===6||k===42){
     const beat=q.quiet||q.locked?0:sin(q.time*14+q.e.id)*.78;
     b.hoof(-21,26,-28,23,-31,34+beat);
     b.baton(-31,34+beat,.06+beat*.75,13,'#ffd351');
     b.baton(4,35-beat,-.68-beat*.77,15,'#ffcc3d');
     b.hoof(17,23,18,32,4,35-beat,true);
     b.dot(-31,34+beat,3.21,bellyPink(c),3.32,1.74);
   }else if(k===7||k===43){
     b.local(-24-4*t,35-3*t,-.26+.1*w-.43*t,()=>{
       b.line('M0 10 V-23',PIG_INK,5);b.line('M0 10 V-23','#dba157',2.24);
       b.star(0,-23,k===7?'#ffd455':'#ffcd47',1.09,.21);
       b.dot(-1.33,-25,1.38,'#fffac8');
     });
     b.hoof(-16,30,-19,40,-24-4*t,35-3*t);
   }else if(k===4||k===40){
     // Keep one hoof on the medical satchel, lift the remedy on the cue.
     b.hoof(15,18,21,22,13,31,true);
     if(t>.03){
       const y=32-t*9;
       b.dot(-29,y,5.1,k===4?'#82daba':'#ff908d',6.5,2);
       b.line('M-31 22 L-27 22','#714631',3);
       b.hoof(-20,31,-25,40,-28,y+3);
     }
   }else if(k===8||k===44){
     b.hoof(12,20,19,25,18,13-2*q.breath,true);
     b.local(-24,38,-.12+.14*w,()=>{
       b.line('M0 12 V-18',PIG_INK,5.7);b.line('M0 11 V-18','#e9a73b',2.76);
       b.path('M-6 -20 L0 -27 6 -20 0 -13Z',k===44?'#ed4b64':'#f6a333',2);
       b.line('M-2 -20 L0 -23','#fff3c1',1.7);
     });
     b.hoof(-16,32,-21,43,-24,39);
   }else if(k===1||k===37){
     b.hoof(15,19,22+3*w,27,27+6*w,21-5*w,true);
     b.hoof(-22,30,-28-2*w,34,-32-3*w,28+3*w);
   }else if(k===2||k===38){
     b.hoof(15,34,23,46,12,45,true);
     b.local(-25,38,-.13*w,()=>{
       b.path('M-10 -6 L0 -10 10 -6 Q10 7 0 12 Q-10 7 -10 -6Z',k===2?'#b592b8':'#317287',2.42);
       b.star(0,0,'#ffcf63',.92);
     });
   }else if(k===5||k===41){
     b.hoof(16,21,25,14,14,8-w*2);
   }else if(k===3||k===39){
     b.hoof(16,21,22,12,10,15+1.4*w,true);
     b.hoof(-15,46,-7,54,3,47-2*q.breath,true);
   }else if(k===36){
     b.hoof(16,20,27,13+2*w,19,-3+1.4*w,true);
   }else{
     b.hoof(15,20,19+w*5,32,9+9*w,35-5*w*w,true);
   }
 },1/s);
}
