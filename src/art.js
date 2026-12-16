// Plant portraits, woodland props and field guide paintings use embedded atlases.
// The animated cast is drawn as articulated bodies in the combat layers.
const INK='#332a20';
const Art=(()=>{
 const sprites={};
 const glyphs=['heart','coin','ice','comet','bell','book','gift','flag','sprout'];
 function labels(name,n){
   if(name==='tokens')return [glyphs[n]];
   if(name.startsWith('flora')){
     const j=(+name.slice(-1)-1)*9+n;
     return ['p'+(j===35?9:j<9?j:j+1)];
   }
   const group=['sprig','fest','bell','river','gentry','mascot'].indexOf(name);
   if(group>=0){
     const i=group*9+n;
     const list=['ink'+i];
     if(i!==10){
       list.push('e'+i+'_0','e'+i+'_1');
       for(const [id,h] of HERO.entries())if(h.skin===i)list.push('b'+id);
     }
     return list;
   }
   if(name==='confetti'||name==='spell')return ['fleck'+(n+(name==='spell'?9:0))];
   if(name==='propsA')return ['f'+[0,1,2,3,4,5,14,15,16][n]];
   if(name==='propsB')return ['f'+(17+n)];
   if(name==='propsC')return n===8?['portal']:['f'+(6+n)];
   if(['longlogs','tallpine','pastel','fairhood','egg','cart','crossing'].includes(name))return [name+n];
   if(name.startsWith('tools'))return ['p'+(36+(+name.slice(-1)-1)*6+n)];
   return [];
 }
 // Full-sized portraits are a CSS crop into the same sheet. Small button
 // icons use a filtered thumbnail so thin ink lines don't alias on phones.
 // Only create a canvas when its character first appears.
 const pixel='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
 async function loadSheet(name,{data,rects}){
   const raw=atob(data.split(',')[1]),bytes=new Uint8Array(raw.length);
   for(let j=0;j<raw.length;j++)bytes[j]=raw.charCodeAt(j);
   const src=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));
   const img=new Image();img.src=src;await img.decode();
   const pct=v=>(v*100).toFixed(5)+'%';
   for(const [n,[x,y,a,b,clip]] of rects.entries()){
     const w=a-x,h=b-y,cell=Math.max(w,h)*256/248;
     const left=x+(w-cell)/2,top=y+(h-cell)/2;
     const mask=clip?'polygon('+clip.map(([px,py])=>pct((px-left)/cell)+' '+pct((py-top)/cell)).join(',')+')':
       'inset('+pct((1-h/cell)/2)+' '+pct((1-w/cell)/2)+')';
     const style='background:url('+src+') '+pct(left/(img.width-cell))+' '+pct(top/(img.height-cell))+
       ' / '+pct(img.width/cell)+' '+pct(img.height/cell)+' no-repeat;clip-path:'+mask;
     let buffer;
     const sprite={url:pixel,style,source:img,box:[x,y,a,b],h:h/cell,w:w/cell,get canvas(){
       if(buffer)return buffer;
       buffer=document.createElement('canvas');buffer.width=buffer.height=256;
       const c=buffer.getContext('2d');c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
       c.scale(256/cell,256/cell);c.translate(-left,-top);
       if(clip){c.beginPath();for(const pt of clip)c.lineTo(...pt);c.closePath();c.clip()}
       c.drawImage(img,x,y,w,h,x,y,w,h);return buffer;
     }};
     for(const key of labels(name,n))sprites[key]=sprite;
   }
 }
 async function load(){
   await Promise.all(Object.entries(GARDEN_ART).map(([name,data])=>loadSheet(name,data)));
   for(const key of glyphs)if(!sprites[key])throw Error('Missing illustration '+key);
   // The knitting workshop has exactly the same layered sign on the card and field.
   const yarn=document.createElement('canvas');yarn.width=yarn.height=256;
   const c=yarn.getContext('2d');c.imageSmoothingQuality='high';
   c.drawImage(sprites.f8.canvas,0,0,256,256);c.drawImage(sprites.p47.canvas,102,72,140,140);
   sprites.f10={w:sprites.f8.w,h:sprites.f8.h,canvas:yarn,url:yarn.toDataURL('image/webp',.97)};
 }
 function tag(key,cls='',text='',size=0){
   let q=sprites[key];
   if(!q&&/^(e\d+_[01]|b\d+)$/.test(key)){
     const skin=key[0]==='e'?parseInt(key.slice(1),10):HERO[+key.slice(1)]?.skin;
     if(CAST[skin])q=sprites[key]=makePortrait(skin);
   }
   if(!q)throw Error('Missing art '+key);
   if(q.style&&(glyphs.includes(key)||['tiny','seed','portrait','thumb','card-face'].includes(cls))){
     const dim=cls==='tiny'||(glyphs.includes(key)&&key!=='ice'&&key!=='comet')?66:128;
     const name='small'+dim;
     if(!q[name]){
       const small=document.createElement('canvas');small.width=small.height=dim;
       const c=small.getContext('2d');c.imageSmoothingQuality='high';
       c.drawImage(q.canvas,0,0,dim,dim);q[name]=small.toDataURL('image/webp',.96);
     }
     const style=size?'style="width:'+size+'px;height:'+size+'px" ':'';
     return '<img '+style+'draggable="false" class="'+cls+'" src="'+q[name]+'" alt="'+text+'">';
   }
   return '<img draggable="false" class="'+cls+'" src="'+q.url+'" style="'+(q.style||'')+'" alt="'+text+'">';
 }
 function paint(c,key,x,y,size,dir=1,tilt=0){
   const record=sprites[key];if(!record)return;
   let sprite=record.canvas;
   // Preserve the ink contour at small sizes without resampling the full
   // 256px sprite at every limb position and rotation. Reuse at most four
   // sizes per sprite on the moving canvas.
   const px=(c===ctx?resolution:c.poseScale||0)*size;
   if(px>0&&px<=172){
     const dim=px<=47?56:px<=74?80:px<=105?112:176;
     if(!record[dim]){
       const tile=document.createElement('canvas');tile.width=tile.height=dim;
       const b=tile.getContext('2d');b.imageSmoothingQuality='high';
       b.drawImage(sprite,0,0,dim,dim);record[dim]=tile;
     }
     sprite=record[dim];
   }
   if(dir===1&&!tilt){c.drawImage(sprite,x-size/2,y-size/2,size,size);return}
   c.save();c.translate(x,y);c.rotate(tilt);c.scale(dir,1);c.drawImage(sprite,-size/2,-size/2,size,size);c.restore();
 }
 function plant(c,k,x,y,size,tilt){
   paint(c,'p'+k,x,y,size,1,tilt);
 }
 return {load,tag,paint,plant,sprites,glyphs};
})();
