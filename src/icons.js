// Ink icons for the parchment UI.
const ICONS={
  music:'<path d="M12 24V8L29 4v18M12 13l17-4"/><ellipse cx="7.5" cy="26" rx="5" ry="4" fill="#e8af45"/><ellipse cx="24.5" cy="23" rx="5" ry="4" fill="#e8af45"/>',
  users:'<circle cx="12" cy="12" r="6"/><path d="M2 30v-3a10 9 0 0120 0v3ZM21 7a6 6 0 010 11m4 2q7 1 7 10h-6"/>',
  single:'<circle cx="17" cy="11" r="7"/><path d="M4 30a13 11 0 0126 0Z"/>',
  book:'<path d="M2 6Q10 3 17 8Q24 3 32 6V29Q25 26 17 30Q9 26 2 29ZM17 8V30M6 12Q10 11 13 13M6 18Q10 17 13 19M21 14L27 12M21 19L27 17"/>',
  sprout:'<path d="M16 31Q16 20 24 12M17 25Q16 19 10 15M19 19Q16 5 31 4Q32 19 19 19ZM14 21Q3 23 3 10Q15 10 14 21Z"/>',
  close:'<path d="M7 7L27 27M27 7L7 27"/>',
  back:'<path d="M15 6L4 17L15 28M5 17H30"/>',
  next:'<path d="M12 6L23 17L12 28"/>',
  prev:'<path d="M22 6L11 17L22 28"/>',
  sound:'<path d="M3 13H9L17 5V29L9 21H3ZM22 11Q28 17 22 23M26 6Q37 17 26 28"/>',
  mute:'<path d="M3 13H9L17 5V29L9 21H3ZM23 12L32 22M32 12L23 22"/>',
  pause:'<path d="M10 7V27M24 7V27" stroke-width="7"/>',
  play:'<path fill="currentColor" d="M9 5L29 17L9 29Z"/>',
  options:'<path d="M4 8H30M4 17H30M4 26H30" stroke-width="3.8"/>',
  settings:'<path d="M5 10H29M5 24H29"/><circle cx="12" cy="10" r="4.5" fill="#ffecc3"/><circle cx="22" cy="24" r="4.5" fill="#ffecc3"/>',
  arrow:'<path d="M4 17H29M20 8L29 17L20 26"/>',
  map:'<path d="M3 7L12 4L23 8L31 5V27L23 30L12 26L3 29ZM12 5V25M23 9V30"/>',
  bell:'<path d="M4 26Q9 20 8 15C7 2 26 2 26 15Q25 20 30 26ZM14 30H19M17 4V2"/>',
  flag:'<path d="M6 31V4Q14 1 20 6Q26 9 31 5V19Q25 23 20 20Q14 16 6 20"/>',
  gift:'<path d="M3 12H31V18H3ZM6 18V30H28V18M17 12V30M17 12C1 10 9 -3 17 12C27 -4 35 12 17 12Z"/>',
  home:'<path d="M2 16L17 3L32 16M6 13V30H14V20H20V30H28V13"/>',
  copy:'<rect x="11" y="10" width="19" height="21" rx="3"/><path d="M22 6V3H4V24H7"/>',
  expand:'<path d="M4 13V4H13M21 4H30V13M30 21V30H21M13 30H4V21"/>',
  refresh:'<path d="M28 15A12 12 0 105 22M29 5V15H19M5 29V20H15"/>',
  target:'<circle cx="17" cy="17" r="11"/><circle cx="17" cy="17" r="4"/><path d="M17 1V6M33 17H28M17 33V28M1 17H6"/>',
  shovel:'<path d="M19 28Q12 34 4 30Q2 23 6 17L12 12L23 23ZM16 18L26 8M24 10Q17 7 25 2L32 9Q28 17 24 10Z"/>',
  up:'<path d="M5 15L17 4L29 15M17 5V30" stroke-width="4"/>',
  heart:'<path d="M17 30Q-5 14 6 6Q11 2 17 9Q24 2 29 7Q37 16 17 30Z"/>',
  check:'<path d="M5 18L13 26L29 8" stroke-width="4"/>',
  shuffle:'<path d="M3 9H9C17 9 17 25 25 25H31M3 25H9C17 25 17 9 25 9H31M26 4L31 9L26 14M26 20L31 25L26 30"/>',
  link:'<path d="M12 15L19 8Q28 0 32 10Q33 15 25 21M22 19L14 27Q5 34 2 24Q0 19 9 12M11 23L23 11"/>',
  clock:'<circle cx="17" cy="17" r="14"/><path d="M17 8V17L24 21"/>',
  bolt:'<path fill="#f1bc42" d="M19 2L5 20H15L13 32L30 13H19Z"/>'
};
function ico(name,size=28){
 if(Art.glyphs.includes(name))return Art.tag(name,'icon','',size);
 return '<svg class="icon" aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">'+ICONS[name]+'</svg>';
}
function btn(action,text,cls='',tip=''){
 return '<button type="button" data-do="'+action+'" class="'+cls+'"'+(tip?' aria-label="'+tip+'" title="'+tip+'"':'')+'>'+text+'</button>';
}
function circle(action,icon,hint,size=27){return btn(action,ico(icon,size),'circle',hint)}
function coin(n){return '<span class="coins">'+Art.tag('coin')+n+'</span>'}
