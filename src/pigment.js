// Mix each pigment with the same paper grain. Generate the grain just once
// and reuse it for the hundreds of short strokes in a crowded wave.
const washCache=new Map();
const TOOTH=128;
let paperGrain=null;
function mixPaper(){
 const n=TOOTH,rand=rngSeed(9821);
 const fibre=Array.from({length:n},()=>rand()*9);
 const out=new Float32Array(n*n*3);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=3*(y*n+x),a=TAU*x/n,b=TAU*y/n;
   const dry=rand(),coarse=.7*sin(a*8+cos(b*9))+.55*sin(b*10+sin(a*6))+sin((x+y*.9)*.34)*.5;
   out[i]=(dry*1.4+rand()+rand()-1.7)*26+coarse*5+fibre[(x+y)%n]-4;
   out[i+1]=(-sin(b)*.66-sin(a)*.4+cos(a+b)*.26+cos(b)*.5)*17.5;
   out[i+2]=dry>.886?((dry-.886)/.114)**3*.30:0;
 }
 return out;
}
function pigment(c,hex){
 if(typeof hex!=='string'||hex.length!==7||hex[0]!=='#')return hex;
 if(washCache.has(hex))return washCache.get(hex);
 const color=parseInt(hex.slice(1),16),red=color>>16,g=color>>8&255,b=color&255;
 // Thin outlines, glints and tiny details don't need their own texture.
 if(red<78&&g<70&&b<70||Math.min(red,g,b)>240){
   washCache.set(hex,hex);return hex;
 }
 const t=document.createElement('canvas'),n=TOOTH;t.width=t.height=n;
 const brush=t.getContext('2d'),d=brush.createImageData(n,n),p=d.data;
 const raw=paperGrain||(paperGrain=mixPaper());
 const light=Math.min(red,g,b)>221?.42:1;
 for(let i=0,j=0;i<p.length;i+=4,j+=3){
   const offset=raw[j]*light+raw[j+1],shine=raw[j+2];
   p[i]=red+offset+shine*(254-red);p[i+1]=g+offset+shine*(254-g);
   p[i+2]=b+offset+shine*(254-b);p[i+3]=255;
 }
 brush.putImageData(d,0,0);
 // A shared tile keeps the browser from rebuilding a mipmap as
 // different actors reuse the tile. The texture follows the ink, not the camera.
 const texture=c.createPattern(t,'repeat');
 texture.setTransform(new DOMMatrix().scaleSelf(.36).translateSelf(-n/2,-n/2));
 washCache.set(hex,texture);return texture;
}
