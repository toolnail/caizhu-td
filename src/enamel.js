// Flat shapes with a single light edge. Keep the faces and the moving
// parts legible when one grid square is only 34 CSS pixels wide.
const ENAMEL={
 sea:['#affff5','#36ded9','#0697ac','#165779'],
 blue:['#94eaff','#38abff','#3772dc','#233f8f'],
 navy:['#92aecc','#5275a3','#334777','#213355'],
 metal:['#fffefd','#d7eeff','#8ab3dc','#324a78'],
 cream:['#fffeed','#fff1c0','#fac379','#944826'],
 white:['#ffffff','#fffefa','#c9e9f7','#4f5970'],
 gold:['#fff89a','#ffcc30','#f6900f','#a6551d'],
 orange:['#ffce65','#ff9026','#ed4e22','#9e3418'],
 red:['#ff9585','#ff4d46','#db2240','#912339'],
 berry:['#ffc0db','#ff6bac','#ce357a','#96305c'],
 plum:['#e3c3ff','#b58aff','#8852d9','#5b3492'],
 grape:['#c8c3fe','#9283ee','#5e51bd','#3c3083'],
 leaf:['#e3ff81','#96df40','#49ae3d','#286839'],
 grass:['#acff90','#51d760','#23a66c','#18633f'],
 lime:['#ffff8e','#ccec3d','#8ec422','#477421'],
 mint:['#c1ffea','#5beac4','#20be9e','#166d75'],
 teal:['#6fe7dc','#29b7b2','#197e93','#1b4c63'],
 wood:['#ffd18a','#d68943','#a45127','#66331f'],
 cocoa:['#e5ac73','#b4693e','#763325','#542729'],
 glass:['#e4ffff','#74e5ff','#5e96ee','#2a5496']
};
const VECTOR_PATHS=new Map();
class ToyInk{
 constructor(c){this.c=c}
 at(x,y,rot,fn,sx=1,sy=sx){
   const c=this.c;c.save();c.translate(x,y);if(rot)c.rotate(rot);
   if(sx!==1||sy!==1)c.scale(sx,sy);
   fn();c.restore();
 }
 fill(path,paint,top=-20,bottom=20,w=2.05,edge){
   const c=this.c,p=ENAMEL[paint];
   if(p){
     const g=c.createLinearGradient(-4,top,4,bottom);
     g.addColorStop(0,p[0]);g.addColorStop(.32,p[1]);g.addColorStop(.73,p[1]);
     g.addColorStop(1,p[2]);c.fillStyle=g;
   }else c.fillStyle=paint;
   c.fill(path);
   if(w){c.strokeStyle=edge||p?.[3]||'#51393c';c.lineWidth=w;c.stroke(path)}
 }
 path(d){
   let p=VECTOR_PATHS.get(d);
   if(!p){p=new Path2D(d);VECTOR_PATHS.set(d,p)}
   return p;
 }
 cut(d,paint,top,bottom,w,edge){this.fill(this.path(d),paint,top,bottom,w,edge)}
 stroke(d,color,w=1.8){
   this.c.strokeStyle=color;this.c.lineWidth=w;this.c.stroke(this.path(d));
 }
 oval(x,y,a,h,paint,w,rot=0,edge){
   const p=new Path2D();p.ellipse(x,y,a,h,rot,0,Math.PI*2);
   this.fill(p,paint,y-h,y+h,w,edge);
 }
 rect(x,y,a,h,r,paint,w,edge){
   const p=new Path2D();p.roundRect(x,y,a,h,r);
   this.fill(p,paint,y,y+h,w,edge);
 }
 light(x,y,a=4,h=2,rot=-.36){
   this.oval(x,y,a,h,'#ffffffdc',0,rot);
 }
 ball(x,y,r,paint,w=2){
   this.oval(x,y,r,r,paint,w);
   this.light(x-r*.37,y-r*.50,r*.33,r*.16,-.59);
 }
 stud(x,y,r=4.6,paint='gold'){
   this.oval(x,y,r,r,paint,1.55);this.light(x-.24*r,y-.42*r,r*.51,r*.19);
 }
 star(x,y,r,paint='gold',a=0){
   this.at(x,y,a,()=>this.cut('M0 -10 Q1 -10 4 -4 L10 -3 Q11 -2 6 3 L6 9 Q5 10 0 7 L-6 9 Q-7 8 -6 3 L-10 -2 Q-10 -4 -4 -4Z',paint,-9,9,1.9),r/10);
 }
 lightning(x,y,s=1){
   this.at(x,y,0,()=>this.cut('M-2 -12 L8 -12 L2 -2 L8 -2 L-6 13 L-2 3 L-8 3Z','gold',-12,12,1.7),s);
 }
 eyes(x=0,y=0,s=1,style=0){
   this.at(x,y,0,()=>{
     for(const d of [-1,1])this.at(d*7,0,0,()=>{
       if(style===1||style===2&&d===1)this.stroke('M-2.35 0 Q0 -4 2.35 0','#3a2a38',2.55);
       else{
         this.oval(0,0,2.25,3.24,'#362537',0);
         this.oval(-.51,-1.54,.98,.87,'#fff',0);
       }
       if(style===3)this.stroke('M-1.8 -3 L2 -5.2','#432639',1.8);
       if(style!==3)this.oval(2.9,3.4,3.05,1.66,'#fd77688c',0);
     },d,1);
     if(style===4)this.cut('M-3.1 2 Q0 3 3.1 2 Q.9 10 -3.1 2Z','#d54846',0,6,1.2,'#5c2727');
     else this.stroke('M-2.2 2.5 Q0 5.4 2.2 2.5','#452534',1.74);
   },s);
 }
 visor(x=0,y=0,s=1){
   this.at(x,y,0,()=>{
     this.rect(-13,-5.9,26,12,6,'#234269',1.7,'#193657');
     for(const d of [-1,1])this.rect(5*d-1.45,-3.1,2.9,6.2,1.45,'#b4fffc',0);
   },s);
 }
 leaf(x,y,angle,s=1,col='leaf',wide=1){
   this.at(x,y,angle,()=>{
     this.cut('M0 0 C-13 -1 -11 -14 -5 -19 Q0 -24 0 -27 Q4 -23 8 -18 C17 -7 9 1 0 0Z',col,-25,0,2.12);
     this.stroke('M0 -2 Q2 -10 0 -18',ENAMEL[col][3]+'a6',1.45);
     this.stroke('M-6 -10 Q-6 -14 -3 -17','#ffffffa3',2.7);
   },s*wide,s);
 }
}
// Render each portrait from the same model and palette as play. No external
// files or font glyphs are used for any of the workshop parts.
function modelTile(size,scale,draw){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
 const c=canvas.getContext('2d');c.translate(size*.5,size*.5);
 c.scale(scale,scale);c.lineJoin=c.lineCap='round';draw(new ToyInk(c));
 return canvas;
}
function toyIcon(k){
 const canvas=modelTile(240,3.26,b=>{
   // The baby supplies the face. Keep miniature food and gadgets plain.
   b.eyes=()=>{};
   if(k>=INVENTION_START)drawToyHead(b,k,{aim:-.39,load:.15,recoil:0,spin:.32,l:1,shots:0,id:4,preview:true});
   else if(k<36)drawGardenHead(b,k);
   else drawCounterHead(b,k);
 });
 return {canvas,w:240,h:240,get url(){
   if(!this.uri)this.uri=canvas.toDataURL('image/webp',.97);
   return this.uri;
 }};
}
