// Fit the entire field once. The CSS rails use the remaining space and
// do not take any cells out of the visible or tappable area.
function setupBoardLayout(){
 const shell=$('game'),span=W+outer*2;
 handheld=ANDROID||matchMedia('(pointer:coarse)').matches||Math.min(innerWidth,innerHeight)<=560;
 const cellsW=COLS*TILE,cellsH=ROWS*TILE;
 BOARD_SCALE=handheld?Math.min(720/cellsH,(span-268)/cellsW):.81;
 BOARD_X=(W-W*BOARD_SCALE)/2;
 BOARD_Y=(handheld?444-cellsH*BOARD_SCALE/2:101)-(Y0-TILE/2)*BOARD_SCALE;
 const space=(span-cellsW*BOARD_SCALE)/2;
 const rail=handheld?Math.min(283,Math.floor(space-20)):Math.min(244,116+outer);
 shell.style.setProperty('--rail',rail+'px');
 shell.style.setProperty('--gutter',Math.floor((space-rail)/2)+'px');
 shell.classList.toggle('handheld',handheld);
 shell.classList.toggle('compact-rail',handheld&&rail<192);
 shell.classList.toggle('broad-rail',handheld&&rail>=233);
 shell.classList.toggle('slim',span<1600);
 shell.classList.toggle('wide',handheld?rail>=192:outer>=82);
 shell.classList.toggle('roomy',handheld?span>=1680:outer>=128);
}
function cameraPixels(){
 const density=(devicePixelRatio||1)*uiScale;
 const budget=Math.sqrt(5000000/((W+outer*2)*H));
 return cap(density,1,Math.min(budget,ANDROID?1.85:2));
}
function boardPoint(p){return {x:BOARD_X+p.x*BOARD_SCALE,y:BOARD_Y+p.y*BOARD_SCALE}}
function toLocal(x,y){
 const p=toUI(x,y);
 return {x:(p.x-BOARD_X)/BOARD_SCALE,y:(p.y-BOARD_Y)/BOARD_SCALE};
}
