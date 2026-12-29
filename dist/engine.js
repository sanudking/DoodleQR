// Each doodle is drawn in a 100 x 100 coordinate system.
const doodles = {
 Plain: 'M9 77 L30 21 L50 77 M17 56 H42 M86 50 C63 30 47 78 69 77 Q84 77 86 47 Q84 75 93 76',
 Happy: 'M49 10 C24 7 6 29 9 54 C10 79 32 94 55 91 C81 88 95 67 90 42 C86 20 67 7 49 10 Z M36 34 Q34 40 35 46 M64 33 L63 45 M28 58 C35 78 65 81 73 57',
 Love: 'M48 86 C34 75 6 55 7 33 C8 10 34 5 48 32 C65 -2 96 15 91 39 Q87 62 48 86 Z M69 25 Q76 22 79 30',
 Stars: 'M41 17 Q42 53 74 57 Q43 59 39 92 Q38 62 7 56 Q37 52 41 17 Z M77 5 Q77 21 95 25 Q79 25 76 43 Q75 26 60 24 Q74 23 77 5 Z M14 10 L14 26 M6 18 H22 M77 76 L87 87 M87 76 L76 87',
 Bolt: 'M59 7 L21 57 L46 54 L36 94 L81 39 L55 42 Z M12 29 L23 35 M22 14 L31 25 M71 68 L85 76 M78 59 L92 61'
};
const esc = s => s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const linePath=(d,w)=>'<path d="'+d+'" stroke-width="'+w+'" fill="none"/>';
function motif(k,x,y,d){
 return '<g transform="translate('+x+' '+y+') scale('+d/100+')">'+linePath(doodles[k],7)+'</g>';
}
function lettering(s,x,y,w,h,heavy=15){
 if(!s)return '';
 let left=Infinity,right=-Infinity,top=-Infinity,bottom=Infinity,at=0,g='';
 if([...s].some(c=>!glyphs[c]))return unicodeLettering(s,x,y,w,h);
 for(const c of s){
  let [advance,d,b]=glyphs[c];
  if(b) {
   left=Math.min(left,at+b[0]);right=Math.max(right,at+b[2]);top=Math.max(top,b[3]);bottom=Math.min(bottom,b[1]);
   g+='<path transform="translate('+at+' 0)" d="'+d+'"/>';
  }
  at+=advance+58;
 }
 if(!(right>left))return '';
 const sx=Math.min(w/(right-left),1.35*h/(top-bottom)),sy=Math.min(h/(top-bottom),(heavy===23?1.77:1.5)*sx);
 return '<g transform="translate('+(x+w/2)+' '+(y+h/2)+') scale('+sx+' '+(-sy)+') translate('+(-(left+right)/2)+' '+(-(top+bottom)/2)+')" stroke-width="'+heavy+'">'+g+'</g>';
}
// Freeze system-rendered text into a transparent image for portable multilingual exports.
function unicodeLettering(s,x,y,w,h){
 let a=document.createElement('canvas'),c=a.getContext('2d'),font='bold 140px sans-serif';
 c.font=font;const m=c.measureText(s);
 a.width=Math.ceil(m.width+48);a.height=240;c.font=font;c.fillStyle=inkForText;c.fillText(s,24,162);
 return '<image x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" preserveAspectRatio="xMidYMid meet" href="'+a.toDataURL()+'"/>';
}
let inkForText='#16151c';
function wrap(s){
 let words=s.trim().split(/\s+/),lines=[s];
 if(s.length>12) {
  if(words.length===1) {
   let chars=Array.from(s);let i=Math.ceil(chars.length/2);
   lines=[chars.slice(0,i).join(''),chars.slice(i).join('')];
  }else{
   let best=Infinity;
   for(let i=1;i<words.length;i++){
    const a=words.slice(0,i).join(' '),b=words.slice(i).join(' ');
    if(Math.abs(a.length-b.length)<best){best=Math.abs(a.length-b.length);lines=[a,b]}
   }
  }
 }
 return lines;
}
function strokes(data,x,y,w,h) {
 if(!data.length)return '';
 const pts=data.flat(),xs=pts.map(a=>a[0]),ys=pts.map(a=>a[1]);
 const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 const scale=Math.min(w/(x1-x0+10),h/(y1-y0+10),w/95);
 return '<g transform="translate('+(x+w/2)+' '+(y+h/2)+') scale('+scale+') translate('+(-(x1+x0)/2)+' '+(-(y1+y0)/2)+')">'+data.map(p=>linePath('M'+p.join(' L')+' l.01 0',5.6)).join('')+'</g>';
}
// The artwork lives inside an empty rectangle. Only the message (or the
// visitor's own drawing) and one optional illustration appear inside it.
function messageArt(o,x,y,w,h) {
 const pad = Math.min(h*.12,1.1);
 x+=pad;y+=pad;w-=2*pad;h-=2*pad;
 let art='';
 const drawing=o.drawing?.length;
 const lines=drawing?['']:wrap(o.text);
 const gap=lines.length>1?h*.13:0;
 const lh=(h-gap)/lines.length;
 lines.forEach((s,i)=>{
  const top=y+i*(lh+gap);
  const iconSize=i===0&&o.style!=='Plain'?Math.min(lh*1.04,w*.22):0;
  const offset=iconSize?iconSize+Math.min(.85,lh*.25):0;
  let area=w;
  if(!drawing&&[...s].every(c=>glyphs[c])){
   let width=0,hi=0,lo=0;
   for(const c of s){
    let [adv,,b]=glyphs[c];width+=adv+58;
    if(b){hi=Math.max(hi,b[3]);lo=Math.min(lo,b[1])}
   }
   area=Math.min(w,offset+lh*width/Math.max(1,hi-lo)*1.02);
  }
  const left=x+(w-area)/2;
  if(iconSize)art+=motif(o.style,left,top+(lh-iconSize)/2,iconSize);
  if(drawing)art+=strokes(o.drawing,left+offset,top,area-offset,lh);
  else art+=lettering(s,left+offset,top,area-offset,lh,13);
 });
 return art;
}
function finder(x,y,print){
 const radius=0;
 return '<g transform="translate('+x+' '+y+')"><rect x=".5" y=".5" width="6" height="6" fill="none" stroke-width="1" rx="'+radius+'"/><rect stroke="none" x="2" y="2" width="3" height="3" rx="'+(print?0:.65)+'"/></g>';
}
// Trace adjacent dark modules as a single path, rounding the outer corners
// only. There are no decoration marks or sampled dots over the letters.
function contours(modules,box,print) {
 const n=modules.size;
 const dark=(x,y)=>x>=0&&y>=0&&x<n&&y<n&&
  !((x<7&&(y<7||y>=n-7))||(x>=n-7&&y<7))&&
  !(x>=box.x&&x<box.x+box.w&&y>=box.y&&y<box.y+box.h)&&modules.get(y,x);
 let d='';
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  if(!dark(x,y))continue;
  const t=dark(x,y-1),r=dark(x+1,y),b=dark(x,y+1),l=dark(x-1,y);
  const bend=print ? 0 : (t||r||b||l) ? .36 : .13;
  const tl=!(t||l)?bend:0,tr=!(t||r)?bend:0,br=!(b||r)?bend:0,bl=!(b||l)?bend:0;
  const X=x+1,Y=y+1;
  d+='M'+(x+tl)+' '+y+'H'+(X-tr)+(tr?'Q'+X+' '+y+' '+X+' '+(y+tr):'')+
    'V'+(Y-br)+(br?'Q'+X+' '+Y+' '+(X-br)+' '+Y:'')+
    'H'+(x+bl)+(bl?'Q'+x+' '+Y+' '+x+' '+(Y-bl):'')+
    'V'+(y+tl)+(tl?'Q'+x+' '+y+' '+(x+tl)+' '+y:'')+'Z';
 }
 return '<path stroke="none" d="'+d+'"/>';
}
function makeSVG(o,level=4,mask){
 const code=QR.create(o.url,{errorCorrectionLevel:'Q',maskPattern:mask});
 const n=code.modules.size,b=n+20;
 inkForText=o.color;
 const art=messageArt(o,-2,n+4,n+4,12);
 const left=-10,print=true,box={x:0,y:0,w:0,h:0};
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+b*40+'" height="'+b*40+'" viewBox="'+left+' -4 '+b+' '+b+'"><rect x="'+left+'" y="-4" width="'+b+'" height="'+b+'" fill="white"/><g fill="'+o.color+'" stroke="'+o.color+'" stroke-linecap="round" stroke-linejoin="round">'+finder(0,0,print)+finder(n-7,0,print)+finder(0,n-7,print)+contours(code.modules,box,print)+art+'</g></svg>';
 return {svg,b,level,mask:code.maskPattern,value:o.url};
}
function layouts(o){
 if(o.safe||o.url.length>78)return [[4]];
 return [[0],[1],[2],[3],[4]];
}
