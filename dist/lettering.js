// The top, middle and lower-right regions form one hand-lettered composition.
function paper(x,y,w,h,picture){
 return '<g transform="translate('+x+' '+y+') scale('+(w/13)+' '+(h/7)+')">'+picture+'</g>';
}
const sparkle=(x,y,r)=>'<path stroke="none" transform="translate('+x+' '+y+') scale('+r+')" d="M0 -1 Q.18 -.15 1 0 Q.16 .18 0 1 Q-.16 .16 -1 0 Q-.16 -.18 0 -1Z"/>';
function scene(style){
 switch(style){
  case 'Love':return linePath('M1.14 1.56 Q6 .21 11.7 .78 L12.30 5.83 Q7 5.64 1.71 6.56 Z M1.25 1.62 L5.3 3.5 M11.55 .87 L8.46 3.17 M1.85 6.36 L4.46 3.32 M12 5.65 L8.88 2.87',.4)+'<path stroke="none" d="M6.88 5.17 C6.45 4.71 4.72 3.88 4.82 2.85 C4.97 1.8 6.05 1.64 6.68 2.68 C7.29 1.39 8.62 1.8 8.62 2.71 Q8.58 3.69 6.88 5.17Z"/>';
  case 'Bolt':return linePath('M.88 1.03 L11.98 .58 6.79 6.31 5.6 3.85 Z M5.6 3.85 L11.98 .58 M5.6 3.91 L4.12 5.61 3.82 2.78',.43)+sparkle(10.9,4.84,1.13)+sparkle(1.14,4.7,.9);
  case 'Stars':return linePath('M3.54 3.51 C3.07 1.33 6.45 -.47 8.39 1.01 Q10.03 2.3 9.41 4 Q8.52 6.74 5.59 6.11 Q4.72 5.91 4.34 5.13 M2.9 3.54 C-2 6.84 5.39 5.3 8.53 3.86 C12.26 2.17 13.23 -.14 9.81 1.05',.41)+sparkle(1.74,1.25,1)+sparkle(11.53,5.51,1.33);
  case 'Plain':return linePath('M1.2 4.57 C4.6 4 7.48 5.29 11.85 1.88 M8.66 1.02 L11.88 1.83 10.22 4.77',.52);
  default:return linePath('M3.54 6.02 C.33 6.39 .03 2.54 2.92 2.64 C3.09 1.03 4.86 .12 6.15 1.34 C7.58 -.56 10.48 .4 10.23 2.55 C12.99 2.30 13.16 5.88 10.39 5.89 Q6.07 6.26 3.54 6.02Z',.43)+linePath('M4.61 3.01 L4.61 3.62 M8.57 2.91 L8.55 3.55 M5.63 4.01 Q6.55 5.30 7.53 3.92',.42)+sparkle(1.30,1.18,1.07)+sparkle(11.84,1.01,.93)
 }
}
function textLayout(o,n) {
 const mid=n-15.6, gap=n-15.4, bottom=n-7.1;
 let top='',center='',tail='',g='';
 let a=o.text.trim().split(/\s+/);
 if(o.drawing?.length) {
  g+=strokes(o.drawing,.53,7.8,n-1.06,mid);
 }else{
  if(a.length>=2&&a[0].length<=Math.floor(gap*1.13)){
   top=a.shift();
   if(a.length>=3&&a.slice(0,2).join(' ').length<=Math.round(gap*.9)&&top.length<=5)
    top+='\n'+a.splice(0,2).join(' ');
   else if(a.length>=2&&a[0].length<=4&&top.length<=5&&a.slice(1).join(' ').length>6)
    top+='\n'+a.shift();
  }
  if(a.length>1&&a.join(' ').length>Math.round(n*.55)) {
   let split=1;
   for(let i=1;i<a.length;i++)if(a.slice(0,i).join(' ').length<=Math.round(n*.61))split=i;
   tail=a.slice(split).join(' ');a=a.slice(0,split)
  }
  center=a.join(' ');
  if(o.style==='Plain'&&!tail&&top.includes('\n')&&a.length===1){
   const t=top.split('\n');tail=center;center=t[1];top=t[0];
  }
  const words=wrap(center);
  const lh=mid/words.length;
  words.forEach((s,i)=>g+=lettering(s,.36,7.8+lh*i+.18,n-.72,lh-.36,23));
 }
 if(top) {
  let t=top.split('\n'),lh=7.12/t.length;
  t.forEach((s,i)=>g+=lettering(s,7.58,.13+i*lh,n-15.16,lh-.48,17));
 } else {
  g+=motif(o.style==='Plain'?'Stars':o.style,n/2-3.38,.2,6.76);
 }
 if(tail){
  let size=o.style==='Plain'?0:Math.min(4.7,(n-8)*.28);
  if(size)g+=motif(o.style,n-size-.3,bottom+3.35-size/2,size);
  const rows=wrap(tail),lh=6.7/rows.length;
  rows.forEach((s,i)=>g+=lettering(s,8.07,bottom+.09+lh*i,n-8.65-size,lh-.45,22));
 }else g+=paper(7.98,bottom,n-8.14,6.88,scene(o.style));
 return g;
}
function makePaper(o,n,art,extra=''){
 const b=n+8;
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+b*48+'" height="'+b*48+'" viewBox="-4 -4 '+b+' '+b+'"><rect x="-4" y="-4" width="'+b+'" height="'+b+'" fill="#fff"/><g fill="'+o.color+'" stroke="'+o.color+'" stroke-linecap="round" stroke-linejoin="round">'+finder(0,0,true)+finder(0,n-7,true)+finder(n-7,0,true)+art+extra+'</g></svg>';
}
function baseArt(o) {
 const compact=/^https?:\/\/[a-z0-9.:-]+\/?$/i.test(o.url)&&o.url.length<=25;
 const value=compact?o.url.toUpperCase():o.url;
 const opts={errorCorrectionLevel:'L'};
 const version=QR.create(value,opts).version;
 const n=17+version*4;
 inkForText='#000';
 const art=textLayout(o,n);
 return {value,art,n,version,opts,compact,svg:makePaper({...o,color:'#000'},n,art)};
}
function analyzeInk(base,img) {
 const {n}=base,step=img.width/(n+8);
 const cells=[];base.img=img;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  if((x<7&&(y<7||y>=n-7))||(x>=n-7&&y<7))continue;
  const px=(x+4.5)*step,py=(y+4.5)*step;
  let lo=1e6,hi=1e6,dx=0,dy=0,wx=0,wy=0;
  const rad=step*1.5;
  for(let j=-rad;j<rad;j++)for(let i=-rad;i<rad;i++){
   const u=i+.5,v=j+.5,d=u*u+v*v;
   if(d>=lo&&d>=hi)continue;
   let p=4*((py+j)*img.width+px+i);
   if(img.data[p]+img.data[p+1]+img.data[p+2]<480){
    if(d<lo){lo=d;dx=u/step;dy=v/step}
   }else if(d<hi){hi=d;wx=u/step;wy=v/step}
  }
  const a=Math.sqrt(lo)/step,b=Math.sqrt(hi)/step;
  cells.push({x,y,a,b,dx,dy,wx,wy,delta:Math.min(a,1.45)**1.6-1.6*Math.min(b,.55)**1.4});
 }
 return cells;
}
// Alternate segment boundaries and eight QR masks encode the same URL.
function bestFits(base,cells,limit=3) {
 const {value,version,compact}=base;
 const variants=[value];
 if(value.length<95){
  for(let i=1;i<value.length;i+=Math.max(1,Math.floor(value.length/18))){
   const mode=compact?'alphanumeric':'byte';
   variants.push([{data:value.slice(0,i),mode},{data:value.slice(i),mode}]);
  }
 }
 const byMask=new Map();
 for(let variant of variants)for(let k=0;k<8;k++){
  let code;
  try{code=QR.create(variant,{version,errorCorrectionLevel:'L',maskPattern:k})}catch{break}
  let score=0;
  for(const p of cells)if(code.modules.get(p.y,p.x))score+=p.delta;
  if(!byMask.has(k)||score<byMask.get(k).score)byMask.set(k,{score,code});
 }
 return [...byMask.values()].sort((a,b)=>a.score-b.score).slice(0,limit).map(x=>x.code);
}
function bestFit(base,cells){return bestFits(base,cells,1)[0]}
// Convert the outlines to a signed distance field. Deform the existing
// contours around scan points so that the lettering stays continuous.
function outline(base){
 const {img,n}=base,w=img.width,step=w/(n+8),g=new Float32Array(w*w),mask=new Uint8Array(w*w);
 g.fill(1e3);
 for(let i=0;i<g.length;i++) {
  const tone=(img.data[4*i]+img.data[4*i+1]+img.data[4*i+2])/765;
  mask[i]=tone<.64?1:0;
  if(tone>0&&tone<1)g[i]=Math.abs(tone-.64);
 }
 for(const a of [1,-1]){
  for(let i=a>0?w+1:g.length-w-2;i>0&&i<g.length;i+=a){
   const l=i-a,u=i-a*w;
   g[i]=Math.min(g[i],mask[l]===mask[i]?g[l]+1:.5,mask[u]===mask[i]?g[u]+1:.5,g[u-a]+1.414,g[u+a]+1.414);
  }
 }
 for(let i=0;i<g.length;i++)g[i]*=(mask[i]?1:-1)/step;
 return g;
}
function trace(g,n,offsets){
 const w=(n+8)*20,m=new Map(),pts=new Map();
 function put(u,v) {
  const key=Math.min(u,v)*2+(Math.abs(u-v)===1?0:1);
  if(!pts.has(key)){
   let t=g[u]/(g[u]-g[v]);
   let point=[(u%w+(v-u===1?t:0)+.5)/20-4,(Math.floor(u/w)+(v-u===w?t:0)+.5)/20-4];
   const [x,y]=point;
   for(let j=Math.floor(y)-1;j<=Math.floor(y)+1;j++)for(let i=Math.floor(x)-1;i<=Math.floor(x)+1;i++){
    const o=offsets.get(j*n+i);
    if(!o)continue;
    const k=((x-o.x)**2+(y-o.y)**2)/.51;
    if(k<1){point[0]+=o.dx*(1-k)**2;point[1]+=o.dy*(1-k)**2}
   }
   pts.set(key,point);
  }
  return key;
 }
 function edge(a,b){
  if(!m.has(a))m.set(a,[]);
  if(!m.has(b))m.set(b,[]);
  m.get(a).push(b);m.get(b).push(a);
 }
 for(let y=67;y<w-67;y++)for(let x=67;x<w-67;x++){
  const j=y*w+x,k=j+w,a=g[j]>0,b=g[j+1]>0,c=g[k+1]>0,d=g[k]>0;
  if(a===b&&b===c&&c===d)continue;
  let z=[];
  if(a!==b)z.push(put(j,j+1));
  if(b!==c)z.push(put(j+1,k+1));
  if(c!==d)z.push(put(k,k+1));
  if(d!==a)z.push(put(j,k));
  edge(z[0],z[1]);if(z.length>2)edge(z[2],z[3]);
 }
 let path='';
 const fix=p=>p.map(v=>+v.toFixed(3)).join(' ');
 const mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2];
 for(const key of m.keys()){
  let loop=[],i=key;
  while(m.has(i)){
   const [a,b]=m.get(i);m.delete(i);
   loop.push(pts.get(i));i=m.has(a)?a:b;
  }
  if(loop.length<7)continue;
  const [x,y]=loop[0];
  if((x<7.1&&(y<7.1||y>n-7.1))||(x>n-7.1&&y<7.1))continue;
  const skip=Math.max(1,Math.min(4,Math.floor(loop.length/6)));
  loop=loop.filter((_,i)=>i%skip===0);
  path+='M'+fix(mid(loop.at(-1),loop[0]))+'Q';
  loop.forEach((p,j)=>path+=fix(p)+' '+fix(mid(p,loop[(j+1)%loop.length]))+' ');
  path+='Z';
 }
 return '<path stroke="none" fill-rule="evenodd" d="'+path+'"/>';
}
const defaultStar='#7956c6';
function starTone(hex=defaultStar){
 if(!/^#[0-9a-f]{6}$/i.test(hex))hex=defaultStar;
 const rgb=hex.slice(1).match(/../g).map(c=>parseInt(c,16));
 const y=rgb[0]*.299+rgb[1]*.587+rgb[2]*.114;
 const shade=(f,t)=>'#'+rgb.map(c=>Math.round(c*f+t).toString(16).padStart(2,'0')).join('');
 const scale=Math.min(1,115/y);
 return {main:shade(scale,0),light:hex===defaultStar?'#d4c9f6':shade(.32,173)};
}
// Small, solid hand-drawn silhouettes. Each covers the module's center so
// the QR reader can still distinguish dark and light samples.
const miniDoodles=[
 ['heart','M0 .92 C-.24 .76 -1 .18 -1 -.36 C-1 -.98 -.27 -1.06 0 -.46 C.27 -1.06 1 -.98 1 -.36 C1 .18 .24 .76 0 .92Z'],
 ['sparkle','M0 -1 Q.25 -.24 1 0 Q.25 .24 0 1 Q-.25 .24 -1 0 Q-.25 -.24 0 -1Z'],
 ['lightning','M.21 -1 L-.76 .23 L-.1 .23 L-.31 1 L.87 -.22 L.17 -.22Z'],
 ['cloud','M-.56 .56 C-1.19 .63 -1.21 -.33 -.59 -.39 C-.54 -1 .34 -1 .48 -.45 C1.22 -.53 1.23 .55 .59 .56Z'],
 ['leaf','M-.87 .78 Q-1.02 -.87 .96 -.96 Q1.04 .6 -.51 .75 L-.87 .99Z'],
 ['flower','M0 -.95 Q.37 -1 .42 -.55 Q.95 -.75 1 -.24 Q1 .19 .57 .28 Q.83 .74 .37 .91 Q0 1.04 -.14 .56 Q-.73 .97 -.91 .49 Q-1 .15 -.54 -.04 Q-1 -.44 -.63 -.71 Q-.32 -.9 0 -.55Z'],
 ['butterfly','M-.12 -.25 Q-1.12 -1.2 -1 -.32 Q-.98 .25 -.45 .29 Q-1.09 .94 -.42 .92 Q-.16 .7 0 .27 Q.16 .7 .42 .92 Q1.09 .94 .45 .29 Q.98 .25 1 -.32 Q1.12 -1.2 .12 -.25 L.05 -.72 L-.05 -.72Z'],
 ['fish','M-.97 0 Q-.49 -.98 .48 -.28 L.98 -.69 L.88 .05 L.98 .69 L.48 .28 Q-.49 .98 -.97 0Z'],
 ['mountain','M-1 .78 L-.34 -.65 L.02 -.09 L.42 -.94 L1 .78 Q0 .88 -1 .78Z'],
 ['moon','M.71 -.82 C-.57 -1.37 -1.35 -.05 -.67 .77 C-.17 1.36 .72 1 .92 .32 C.02 .71 -.43 -.39 .71 -.82Z'],
 ['paper plane','M-.95 -.72 L1 -.48 L.12 1 L-.14 .32 L-.58 .66 L-.54 .05Z'],
 ['crown','M-.98 -.53 L-.42 -.18 L0 -.93 L.42 -.18 L.98 -.53 L.66 .68 L-.66 .68Z'],
 ['diamond','M0 -1 L.85 -.05 Q.7 .29 0 1 L-.87 -.05Z'],
 ['bow','M-1 -.76 Q-.52 -.55 0 -.16 Q.52 -.55 1 -.76 L.85 .76 Q.32 .57 0 .18 Q-.32 .57 -.85 .76Z'],
 ['cup','M-.87 -.74 L.52 -.74 L.52 -.45 Q1.17 -.56 1 -.02 Q.91 .44 .46 .46 Q.27 .93 -.15 .93 Q-.75 .93 -.87 .27Z M.52 -.23 L.49 .23 Q.78 .21 .79 -.05 Q.8 -.24 .52 -.23Z'],
 ['house','M-1 -.15 L0 -1 L1 -.15 L.67 -.15 L.67 .87 L-.67 .87 L-.67 -.15Z'],
 ['kite','M0 -1 L.84 -.22 L0 .73 L-.84 -.22Z M-.07 .65 L.12 .67 L-.16 1 L-.35 .91Z'],
 ['clover','M0 -.42 C-.84 -1.23 -1.33 -.19 -.55 0 C-1.33 .19 -.84 1.23 0 .42 C.84 1.23 1.33 .19 .55 0 C1.33 -.19 .84 -1.23 0 -.42Z'],
 ['mushroom','M-.98 -.09 Q-1 -1 0 -1 Q1 -1 .98 -.09 Q.55 .08 .25 .02 L.38 .86 Q0 1.13 -.38 .86 L-.25 .02 Q-.55 .08 -.98 -.09Z'],
 ['tulip','M-.76 -.85 L-.18 -.42 L0 -.96 L.24 -.45 L.77 -.85 Q.99 .18 .24 .39 L.2 .99 L-.2 .99 L-.24 .39 Q-.99 .18 -.76 -.85Z'],
 ['bird','M-.98 -.5 Q-.26 -.91 .17 -.26 Q.58 -.87 1 -.63 Q.55 -.4 .68 .12 Q.46 .85 -.28 .59 Q-.72 .45 -.98 -.5Z'],
 ['shell','M0 -1 Q.35 -1.09 .46 -.68 Q.88 -.88 .89 -.38 Q1.24 -.31 .97 .17 L.28 .87 Q0 1 -.28 .87 L-.97 .17 Q-1.24 -.31 -.89 -.38 Q-.88 -.88 -.46 -.68 Q-.35 -1.09 0 -1Z'],
 ['wave','M-1 .52 Q-.62 -.59 -.06 -.76 Q.59 -1.04 .92 -.32 Q.22 -.51 .25 -.06 Q.34 .3 1 .15 L.96 .68 Q.25 .86 -.22 .43 Q-.64 .84 -1 .71Z'],
 ['flame','M.2 -1 Q.24 -.44 .7 -.16 Q1.06 .36 .68 .76 Q0 1.18 -.65 .75 Q-1.05 .36 -.56 -.26 Q-.38 .09 -.14 .03 Q-.3 -.51 .2 -1Z'],
 ['music note','M-.08 -.91 L.94 -.65 L.94 -.25 L.26 -.43 L.26 .38 C.23 1.07 -1.02 1.06 -.93 .42 Q-.86 -.08 -.08 .05Z']
];
function miniDoodle(x,y,s,mask){
 // Stable pseudo-random selection by position and mask: saved codes and
 // exports keep their pattern, with variety across different destinations.
 let h=Math.imul(x*2+1,0x9e3779b1)^Math.imul(y*2+1,0x85ebca6b)^Math.imul(mask+1,0xc2b2ae35);
 h=Math.imul(h^(h>>>16),0x7feb352d);h=(h^(h>>>15))>>>0;
 const [name,d]=miniDoodles[h%miniDoodles.length];
 const angle=((h>>>8)%5-2)*8;
 return '<path data-doodle="'+name+'" fill-rule="evenodd" transform="translate('+x+' '+y+') rotate('+angle+') scale('+s+')" d="'+d+'"/>';
}
function flowInk(base,cells,code,tier,tone,useDoodles=false){
 let stars='',holes='';
 const r=[.161,.176,.19,.203][tier],s=[.37,.394,.42,.46][tier];
 const w=base.img.width;
 base.field??=outline(base);
 let g=base.field,offsets=new Map();
 for(const p of cells){
  const x=p.x+.5,y=p.y+.5,cx=(x+4)*20,cy=(y+4)*20;
  let dark=code.modules.get(p.y,p.x);
  const center=(cy*w+cx);
  const d=-(dark?1:-1)*(base.field[center]+base.field[center-1]+base.field[center-w]+base.field[center-w-1])/4;
  if(d<-r)continue;
  if(d<.178){
   let dx=dark?p.dx:p.wx,dy=dark?p.dy:p.wy;
   if(d<0){dx=dark?-p.wx:-p.dx;dy=dark?-p.wy:-p.dy}
   const h=Math.hypot(dx,dy);
   dx/=h;dy/=h;
   offsets.set(p.y*base.n+p.x,{x:x+dx*d,y:y+dy*d,dx:-dx*(d+r),dy:-dy*(d+r)});
  }else{
   const star=useDoodles?miniDoodle(x,y,s,code.maskPattern):'<path transform="translate('+x+' '+y+') scale('+s+')" d="M0 -1 Q.30 -.30 1 0 Q.30 .30 0 1 Q-.30 .30 -1 0 Q-.30 -.30 0 -1Z"/>';
   if(dark)stars+=star;else holes+=star;
  }
 }
 return trace(g,base.n,offsets)+'<g stroke="none"><g fill="'+tone.main+'">'+stars+'</g><g fill="'+tone.light+'">'+holes+'</g></g>';
}

function renderDoodle(o,{base,cells,code},level){
 const art=o.filler==='lines'
  ?base.art+inkPaths(code.modules,base.n,level,base.img)
  :flowInk(base,cells,code,level,starTone(o.star),o.filler==='doodles');
 return {svg:makePaper(o,base.n,art),b:base.n+8,level,value:base.value};
}

// Follow neighboring dark samples with continuous pen strokes. Short isolated
// runs become ticks or sparkles. No circle stamps or stippled background.
function inkPaths(grid, n, level,samples){
 let pen='',spaces='',used=new Set();
 const finderZone=(x,y)=>(x<7&&(y<7||y>=n-7))||(x>=n-7&&y<7);
 function nearest(x,y) {
   if(!samples)return;
   const step=20;
   let cx=(x+4)*step+10,cy=(y+4)*step+10, best=225, point;
   for(let j=-15;j<=15;j++)for(let i=-15;i<=15;i++){
    let dd=i*i+j*j;
    if(dd<best&&samples.data[4*((cy+j)*samples.width+cx+i)]<140){best=dd;point=[i/step,j/step,Math.sqrt(dd)/step]}
   }
   return point;
 }
 const available=(x,y)=>x>=0&&y>=0&&x<n&&y<n&&!finderZone(x,y)&&grid.get(y,x)&&!used.has(y*n+x);
 const f=z=>Math.round(z*100)/100;
 const r=[.16,.19,.22,.25][level], sw=[.32,.385,.45,.5][level];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  if(finderZone(x,y))continue;
  const a=x+.5,b=y+.5;
  if(!grid.get(y,x)){
   spaces+='M'+f(a-r)+' '+f(b-r)+'h'+f(2*r)+'v'+f(2*r)+'h-'+f(2*r)+'Z';
   continue;
  }
  if(!available(x,y))continue;
  const near=nearest(x,y);
  if(near&&near[2]<.57){
    pen+='M'+a+' '+b+'l'+(near[2]>.01?f(near[0]*1.3)+' '+f(near[1]*1.3):'.08 .04');
    continue;
  }
  const seed=(x*317+y*29+x*y*71)%13;
  let len=1;
  while(len<5&&available(x+len,y)&&!(nearest(x+len,y)?.[2]<.58))len++;
  let d='';
  if(len>1){
   let path=(t,h)=>f(a+t)+' '+f(b+h);
   const bend=.09*(seed%3+1);
   d='M'+path(-.1,.02)+' L'+path(0,0);
   for(let i=1;i<len;i++)d+=' Q'+path(i-.5,bend*(i%2?1:-1))+' '+path(i,0);
   d+=' L'+path(len-1+.1,-.02);
  }else{
   d='M'+a+' '+b+[
   'm-.32 .25l.64 -.5','m-.32 -.19q.32 .38 .64 0',
   'm-.34 .17l.68 -.34','m-.26 -.22l.52 .44',
   'm-.24 -.25l.48 .5m-.47 -.02l.46 -.47',
   'm-.36 .14q.36 -.28 .72 0',
   'm-.18 .32l.36 -.64'
   ][seed%7];
  }
  pen+=d;
  for(let i=0;i<len;i++)used.add(y*n+x+i);
 }
 return '<g opacity=".97">'+linePath(pen,sw)+'</g>'+'<path fill="white" stroke="none" d="'+spaces+'"/>';
}
