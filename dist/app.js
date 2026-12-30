'use strict';
const $=id=>document.getElementById(id);
const icons={
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M9.25 9a2.8 2.8 0 1 1 4.4 2.25Q12 12 12 13.6 M12 17h.01',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M12 11v5 M12 7.5v.2',
 folder:'M3 5q0-1 1-1h5l2 2h9q1 0 1 1v11q0 2-2 2H5q-2 0-2-2z M3 10h18',
 link:'M9 15l6-6 M10 6l1.8-1.8a5.65 5.65 0 1 1 8 8L18 14 M6 10l-1.8 1.8a5.65 5.65 0 0 0 8 8L14 18',
 pen:'M3 21l5-1L21 7q1-1 0-2l-2-2q-1-1-2 0L4 16z M14 6l4 4 M3 21h17',
 type:'M4 7V4h16v3 M12 4v16 M8 20h8',
 shuffle:'M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2q2 0 4-3m5-6q2-3 4-3h3m-3-3 3 3-3 3',
 bookmark:'M5 5q0-2 2-2h10q2 0 2 2v16l-7-4-7 4z',
 expand:'M3 9V4q0-1 1-1h5 M15 3h5q1 0 1 1v5 M21 15v5q0 1-1 1h-5 M9 21H4q-1 0-1-1v-5',
 download:'M12 3v12 M7 10l5 5 5-5 M4 15v4q0 2 2 2h12q2 0 2-2v-4',
 down:'M6 9l6 6 6-6',copy:'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2z M15 5q0-2-2-2H5Q3 3 3 5v8q0 2 2 2',
 lock:'M6 10h12q1 0 1 1v9q0 1-1 1H6q-1 0-1-1v-9q0-1 1-1z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
 close:'M5 5l14 14M5 19 19 5',check:'M5 12l4.5 4.5L19 7',verified:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M7.9 12l2.75 2.75 5.5-5.5',
 plus:'M5 12h14M12 5v14',trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15 M10 10v7 M14 10v7'
};
const icon=k=>'<i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg></i>';
document.querySelectorAll('[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i));
let filler='doodles',style='Happy',color='#191821',isDrawing=false,lines=[],candidate=null,job=0,delay,toastTimer,activePen=null;
const colors={'Graphite':'#191821','Violet':'#6842e4','Blue':'#2859cb','Teal':'#08786d','Rose':'#bf285a','Rust':'#bd491d'};
const storeName='doodleqr.saved.v1';
let library=[];
try{library=JSON.parse(localStorage.getItem(storeName)||'[]').filter(v=>v.url&&v.style&&v.color).slice(0,40).map(o=>({...o,filler:o.filler||"stars",star:o.star||defaultStar}))}catch{}
const actions=['save','expand','download','formats','copy'];
function toast(s){
 clearTimeout(toastTimer);$('toast').textContent=s;$('toast').hidden=false;
 toastTimer=setTimeout(()=>$('toast').hidden=true,3200);
}
function modal(title,body){
 $('modalTitle').textContent=title;$('content').innerHTML=body;
 if(!$('modal').open)$('modal').showModal();
}
$('close').onclick=()=>$('modal').close();
$('modal').onclick=e=>{if(e.target===$('modal')&&!e.target.matches(':hover'))$('modal').close()};
$('help').onclick=()=>modal('How it works','<p><strong>Choose a destination.</strong> Paste a web link. If you omit the protocol, we add HTTPS. The example preview updates as you enter your own details. You can download the example or customize it first.</p><p><strong>Make it yours.</strong> Type up to six words (36 characters) or draw with a finger, stylus or mouse. The words fit between the three corner squares. Pick a doodle style to change the illustration. Choose Stars, Lines or Doodles to carry your link. Doodles mix 25 tiny shapes. Pick a custom filler color for Stars or Doodles. Light colors are darkened for scanning.</p><p><strong>Check the result.</strong> We scan the rendered QR locally and compare the decoded address with your destination. This does not test whether the page is online.</p><p><strong>Save or share.</strong> Download a PNG or SVG, or bookmark it on this browser. Artistic codes can be sensitive to angle and light. Test on your phone and use print-friendly mode for posters.</p>');
$('info').onclick=()=>modal('Print-friendly mode','<p>This places the artwork below a complete QR pattern. Links over 78 characters and designs that fail the artistic scan check use this layout automatically.</p><p>Keep the white margin and test a sample with your phone before printing a batch.</p>');
function art(k){return '<svg class="art" viewBox="0 0 100 100" aria-hidden="true"><path d="'+doodles[k]+'"/></svg>'}
for(const k of Object.keys(doodles)){
 let b=document.createElement('button');b.innerHTML=art(k)+k;b.onclick=()=>{style=k;refresh()};$('styles').append(b);
}
for(const [name,val] of Object.entries(colors)){
 let b=document.createElement('button');b.style.setProperty('--swatch',val);b.title=name;b.setAttribute('aria-label',name);b.dataset.color=val;
 b.onclick=()=>{color=val;refresh()};$('swatches').append(b);
}
$('swatches').insertAdjacentHTML('beforeend','<label class="picker" title="Custom ink color">'+icon('plus')+'<input type="color" id="picker" aria-label="Custom ink color"></label>');
$('picker').oninput=e=>{color=e.target.value;refresh(75)};
$('stars').onclick=()=>{filler='stars';refresh()};
$('brush').onclick=()=>{filler='lines';refresh()};
$('miniDoodles').onclick=()=>{filler='doodles';refresh()};
$('starColor').oninput=()=>refresh(110);
$('resetStar').onclick=()=>{$('starColor').value=defaultStar;refresh()};
function updateLooks(){
 const star=$('starColor').value,tone=starTone(star);
 $('fillOptions').hidden=$('safe').checked||destination($('url').value).length>78;
 $('stars').setAttribute('aria-pressed',filler==='stars');
 $('brush').setAttribute('aria-pressed',filler==='lines');
 $('miniDoodles').setAttribute('aria-pressed',filler==='doodles');
 $('starTools').hidden=filler==='lines';
 $('fillerColorLabel').textContent=filler==='doodles'?'Doodle color':'Star color';
 $('starColor').setAttribute('aria-label',$('fillerColorLabel').textContent);
 $('starDot').style.background=tone.main;
 $('starHex').textContent=tone.main.toUpperCase();
 $('toneNote').hidden=filler==='lines'||tone.main===star;
 $('resetStar').disabled=star===defaultStar;
 [...$('styles').children].forEach(b=>b.setAttribute('aria-pressed',b.textContent===style));
 document.querySelectorAll('[data-color]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.color===color);b.innerHTML=b.dataset.color===color?icon('check'):''});
 const picker=$('picker');picker.value=color;picker.parentElement.style.setProperty('--swatch',color);
 picker.parentElement.classList.toggle('chosen',!Object.values(colors).includes(color));
 $('hex').textContent=color.toUpperCase();
}
function setMode(draw){
 isDrawing=draw;$('sketch').hidden=!draw;$('typing').hidden=draw;
 $('mode').innerHTML=draw?icon('type')+'Type instead':icon('pen')+'Draw instead';
 $('messageLabel').textContent=draw?'Your drawing':'Your message';
 $('messageLabel').htmlFor=draw?'pad':'message';
 redraw();
}
$('mode').onclick=()=>{setMode(!isDrawing);refresh();if(!isDrawing)$('message').focus()};
let example=-1;
const examples=['Scan for a surprise!','Made with love','Hello there!','Meet me here','Check out my work','Coffee on me?','Nice to meet you!'];
$('random').onclick=()=>{$('message').value=examples[++example%examples.length];refresh()};
function redraw(){
 const ctx=$('pad').getContext('2d');ctx.setTransform(2.5,0,0,2.5,0,0);ctx.clearRect(0,0,400,126);ctx.lineWidth=5.6;ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle=color;
 for(let l of lines){ctx.beginPath();for(let p of l)ctx.lineTo(...p);ctx.lineTo(l.at(-1)[0]+.01,l.at(-1)[1]);ctx.stroke()}
 $('undo').disabled=$('clear').disabled=!lines.length;
}
function point(e){
 let r=$('pad').getBoundingClientRect();
 return [Math.round(Math.max(0,Math.min(400,(e.clientX-r.x)*400/r.width))),Math.round(Math.max(0,Math.min(126,(e.clientY-r.y)*126/r.height)))];
}
$('pad').onpointerdown=e=>{
 if(activePen!==null||e.button!==0)return;
 if(lines.flat().length>=5000)return toast('Drawing full. Undo or clear to keep drawing.');
 activePen=e.pointerId;$('pad').setPointerCapture(activePen);lines.push([point(e)]);redraw();invalidate('Drawing…');
};
$('pad').onpointermove=e=>{
 if(e.pointerId!==activePen)return;
 let p=point(e),l=lines.at(-1),last=l.at(-1);
 if(Math.hypot(p[0]-last[0],p[1]-last[1])>=1.4&&l.length<1500){l.push(p);redraw()}
};
$('pad').onlostpointercapture=e=>{if(e.pointerId===activePen){activePen=null;refresh()}};
$('undo').onclick=()=>{lines.pop();refresh()};
$('clear').onclick=()=>{lines=[];refresh()};
function destination(v){
 let u=v.trim();
 if(!u||/\s|\\/.test(u))return '';
 if(!/^https?:\/\//i.test(u))u='https://'+u;
 try {
  let p=new URL(u);
  if(p.username||p.password||!p.hostname||!['https:','http:'].includes(p.protocol))return '';
  if(!/^(?:localhost|\[.+\]|[\w-]+(?:\.[\w-]+)+)$/.test(p.hostname)||p.hostname.split('.').some(s=>s.startsWith('-')||s.endsWith('-')||s.length>63))return '';
  if(!/^https?:\/\//i.test(v.trim())&&/^[a-z][a-z0-9.+-]*:(?!\d)/i.test(v.trim()))return '';
  return p.href.endsWith('/')&&!u.endsWith('/')&&!p.search&&!p.hash&&/^https?:\/\/[^/]+$/i.test(u)?p.origin:p.href;
 }catch{return ''}
}
function read(){
 const urlInput=$('url').value.trim(),url=destination(urlInput),raw=$('message').value,text=raw.trim().replace(/\s+/g,' '),words=text?text.split(' ').length:0;
 $('count').textContent=words+' / 6 words';
 $('urlError').textContent=urlInput&&!url?'Enter a complete website address.':url.length>512?'Use a shorter link (up to 512 URL characters).':'';
 $('textError').textContent=isDrawing?'':(words>6?'Keep your message to six words or fewer.':Array.from(raw).length>36?'Use 36 characters or fewer.':'');
 let [r,g,b]=color.match(/\w\w/g).map(v=>parseInt(v,16));
 $('colorError').textContent=.299*r+.587*g+.114*b>141?'Choose a darker ink for a clear scan.':'';
 for(const [id,err] of [['url','urlError'],['message','textError']]){
  $(id).setAttribute('aria-invalid',!!$(err).textContent);$(id).setAttribute('aria-describedby',err);
  $(id).closest('.field').classList.toggle('errorbox',!!$(err).textContent&&!$(id).closest('.field').hidden)
 }
 if(['urlError','textError','colorError'].some(id=>$(id).textContent))return null;
 const drawing=isDrawing?structuredClone(lines):[];
 const preview=!url||(!drawing.length&&(isDrawing||!text));
 return {preview,o:{url:url||'https://example.com',text:drawing.length?'':(isDrawing||!text?'Hello there!':text),style,color,filler,star:$('starColor').value,safe:$('safe').checked,drawing}};
}
function invalidate(status){
 job++;clearTimeout(delay);candidate=null;
 for(const k of actions)$(k).disabled=true;
 $('save').setAttribute('aria-pressed','false');$('status').disabled=true;$('status').textContent=status;$('menu').hidden=true;$('formats').setAttribute('aria-expanded','false');
}
function empty(text){
 $('code').hidden=true;$('empty').hidden=false;$('empty').textContent=text;
}
const toURL=svg=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
function raster(img,width){
 const a=document.createElement('canvas');a.width=a.height=width;
 const c=a.getContext('2d',{willReadFrequently:true});c.drawImage(img,0,0,width,width);return a;
}
async function matches(canvas,url,classic){
 let w=canvas.width,data=canvas.getContext('2d').getImageData(0,0,w,w),ok=false;
 try {ok=(await readQR(data))===url}catch{classic=true;ok=true}
 if(ok&&classic)return decodeQR(data.data,w,w,{inversionAttempts:'dontInvert'})?.data===url;
 return ok;
}
async function prepareDoodle(o) {
 const base=baseArt(o),img=new Image();
 img.src=toURL(base.svg);await img.decode();
 const size=(base.n+8)*20;
 const data=raster(img,size).getContext('2d').getImageData(0,0,size,size);
 const cells=analyzeInk(base,data);
 const codes=bestFits(base,cells);return {base,cells,codes,code:codes[0]};
}
async function generate(o,id,preview=false){
 const plan=layouts(o);
 const ready=plan[0][0]===4?null:await prepareDoodle(o);
 const attempts=ready?[[0,0],[1,0],[2,0],[0,1],[1,1],[0,2],[1,2],[2,1],[2,2],[3,0],[3,1],[3,2],[4]]:plan;
 for(const [level,mask] of attempts){
  if(id!==job)return;
  const q=level===4?makeSVG(o,level,mask):renderDoodle(o,{...ready,code:ready.codes[mask]},level),img=new Image();
  if(new URL(q.value).href!==new URL(o.url).href)continue;
  img.src=toURL(q.svg);
  await img.decode();
  if(id!==job)return;
  const png=raster(img,q.b*Math.max(10,Math.floor(2048/q.b)));
  if(!await matches(raster(png,480),q.value,false))continue;
  if(!await matches(raster(png,256),q.value,false))continue;
  if(!await matches(raster(png,q.b*10),q.value,level===4))continue;
  if(!await matches(raster(png,Math.max(333,q.b*5)),q.value,false))continue;
  if(level!==4&&!await matches(png,q.value,false))continue;
  if(id!==job)return;
  $('code').src=img.src;$('code').alt=(preview?'Example QR for ':'QR for ')+o.url;$('code').hidden=false;$('empty').hidden=true;
  candidate={o,q,img,png};
  for(const k of actions)$(k).disabled=false;
  $('status').innerHTML=icon('verified')+(preview?'Example · scan verified':level===4&&!o.safe?'Verified · print layout':'Scan verified');$('status').disabled=false;
  markSaved();return;
 }
 if(id===job){invalidate('Scan failed');empty('Try a shorter link or a darker ink.')}
}
function refresh(ms=0){
 invalidate('Checking…');updateLooks();if(isDrawing)redraw();
 let result=read();if(!result){$('status').textContent='Needs input';empty('Your doodle will appear here.');return}
 const {o,preview}=result;
 let id=job;
 delay=setTimeout(()=>generate(o,id,preview).catch(e=>{if(id===job){console.error(e);invalidate('Check failed');empty('Could not render this design. Try a shorter message or link.')}}),ms);
}
$('url').oninput=$('message').oninput=()=>refresh(190);
$('safe').onchange=()=>refresh();
function showQR(info=false){
 if(!candidate)return;
 const {o,q,img}=candidate;
 modal(info?'Scan verified':'Preview','<img alt="QR code"><a target="_blank" rel="noopener noreferrer"></a><p>'+(info?'The rendered image decoded to this address at mobile, medium and export sizes. ':'')+(q.level===4?'The doodle sits below the code to keep it scannable. ':o.filler==='lines'?'The lettering and brush lines carry your link. ':o.filler==='doodles'?'The lettering and mini doodles carry your link. ':'The lettering and small stars carry your link. ')+'Test it on your phone before sharing.</p>');
 $('content').querySelector('img').src=img.src;
 const a=$('content').querySelector('a');a.href=o.url;a.textContent=o.url;
}
$('status').onclick=()=>showQR(true);$('expand').onclick=()=>showQR();
const blobOf=canvas=>new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Image not available')),'image/png'));
function downloadName(o,type){
 const clean=s=>Array.from(s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-+|-+$/g,'')).slice(0,48).join('').replace(/-+$/,'');
 const label=clean(o.text||'')||clean(new URL(o.url).hostname)||'design';
 return 'qrdoodle-'+label+'.'+type;
}
async function download(type){
 if(!candidate)return;
 const {o,png,q}=candidate;
 try{
  const blob=type==='png'?await blobOf(png):new Blob([q.svg],{type:'image/svg+xml;charset=utf-8'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=downloadName(o,type);
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
 }catch{showQR()}
}
$('download').onclick=()=>download('png');
$('formats').onclick=()=>{$('menu').hidden=!$('menu').hidden;$('formats').setAttribute('aria-expanded',!$('menu').hidden)};
document.querySelectorAll('[data-type]').forEach(b=>b.onclick=()=>download(b.dataset.type));
function hideMenu(){$('menu').hidden=true;$('formats').setAttribute('aria-expanded',false)}
document.addEventListener('click',e=>{if(!e.target.closest('#formats'))hideMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideMenu()});
$('copy').onclick=async()=>{
 if(!candidate)return;
 try{await navigator.clipboard.write([new ClipboardItem({'image/png':blobOf(candidate.png)})]);toast('QR image copied')}
 catch{showQR();$('modalTitle').textContent='Press and hold or right-click to copy';$('content').querySelector('img').src=candidate.png.toDataURL()}
};
function savedIndex(){
 if(!candidate)return -1;
 const keys=Object.keys(candidate.o).sort();
 const id=JSON.stringify(candidate.o,keys);
 return library.findIndex(o=>JSON.stringify(o,keys)===id);
}
function markSaved(){
 let saved=savedIndex()!==-1;$('save').setAttribute('aria-pressed',saved);
 $('save').title=saved?'Remove from My codes':'Save to My codes';$('save').setAttribute('aria-label',$('save').title)
}
function persist(next){
 try{localStorage.setItem(storeName,JSON.stringify(next));library=next;markSaved();return true}
 catch{toast('Storage unavailable. Download your QR instead.');return false}
}
$('save').onclick=()=>{
 if(!candidate)return;
 let i=savedIndex();
 if(i<0&&library.length>=40)return toast('Remove a saved code to make room.');
 if(persist(i<0?[candidate.o,...library]:library.filter((_,j)=>i!==j)))toast(i<0?'Saved to My codes':'Removed from My codes');
};
function myCodes(){
 modal('My codes','<p>'+(library.length?'Saved in this browser. Select a code to edit it.':'Use the bookmark above your QR to save a design in this browser.')+'</p>');
 library.forEach((o,i)=>{
  let row=document.createElement('div');row.className='saved';
  row.innerHTML='<button><img alt=""><span>'+esc(o.text||'Hand drawing')+'<small>'+esc(o.url)+'</small></span></button><button aria-label="Delete saved code">'+icon('trash')+'</button>';
  const thumb=row.querySelector('img');
  const [tier,mask]=layouts(o)[0];
  thumb.src=toURL(tier===4?makeSVG(o,tier,mask).svg:baseArt(o).svg);
  if(tier!==4){
   const label=row.querySelector('small');
   label.textContent+=(o.filler==='lines'?' · Lines':(o.filler==='doodles'?' · Doodles ':' · Stars ')+starTone(o.star).main.toUpperCase());
   const preview=async()=>{
    if(!thumb.isConnected||!$('modal').open)return;
    const ready=await prepareDoodle(o);
    thumb.src=toURL(renderDoodle(o,ready,0).svg);
   };
   setTimeout(()=>preview().catch(()=>{}),100*i);
  }
  row.firstElementChild.onclick=()=>{$('url').value=o.url;$('message').value=o.text;style=o.style;color=o.color;filler=o.filler||'stars';$('starColor').value=o.star||defaultStar;lines=structuredClone(o.drawing);$('safe').checked=o.safe;setMode(lines.length>0);$('modal').close();refresh()};
  row.lastElementChild.onclick=()=>{if(persist(library.filter((_,j)=>i!==j)))myCodes()};
  $('content').append(row);
 });
}
$('library').onclick=myCodes;refresh();

// Count one visit per browser-tab session. All tabs share the server-side total.
(async function showVisits(){
 const el = $('visitCount'), key = 'doodleqr.visit-counted';
 let counted = false;
 try { counted = sessionStorage.getItem(key) === '1'; } catch {}
 try {
   const response = await fetch('/api/visits', { method: counted ? 'GET' : 'POST', cache:'no-store' });
   if (!response.ok) throw new Error('Visit counter unavailable');
   const { count } = await response.json();
   if (!Number.isSafeInteger(count) || count < 0) return;
   el.textContent = count.toLocaleString();
   if (!counted) try { sessionStorage.setItem(key,'1'); } catch {}
 } catch {
   el.title = 'Visit count temporarily unavailable';
 }
})();

$('feedback').onclick=()=>{
 modal('Send feedback','<p>Found a bug or have an idea? Tell us how we can improve DoodleQR. Please avoid sharing personal information.</p><form id="feedbackForm"><label for="feedbackCategory">Category</label><select id="feedbackCategory"><option>Bug</option><option>Idea</option><option selected>Other</option></select><label for="feedbackMessage">Your feedback</label><textarea id="feedbackMessage" rows="5" required minlength="5" maxlength="1000" placeholder="What would you change?"></textarea><input id="feedbackWebsite" class="honeypot" tabindex="-1" aria-hidden="true" autocomplete="off"><button class="feedback-submit" type="submit">Send feedback</button><p id="feedbackStatus" role="status"></p></form>');
 const form=$('feedbackForm');
 form.onsubmit=async e=>{
  e.preventDefault();
  const btn=form.querySelector('button');
  const status=$('feedbackStatus');
  const message=$('feedbackMessage').value.trim();
  if(message.length<5){status.textContent='Please enter at least five characters.';return}
  let last=0;
  try{last=Number(sessionStorage.getItem('doodleqr.feedback')||0)}catch{}
  if(Date.now()-last<30000){status.textContent='Please wait a moment before sending more feedback.';return}
  btn.disabled=true;status.textContent='Sending…';
  try{
   const response=await fetch('/api/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({category:$('feedbackCategory').value,message,website:$('feedbackWebsite').value})});
   if(!response.ok)throw Error('Feedback failed');
   try{sessionStorage.setItem('doodleqr.feedback',String(Date.now()))}catch{}
   form.reset();status.textContent='Thanks! Your feedback was saved.';
  }catch{status.textContent='Could not send feedback. Please try again.'}
  finally{btn.disabled=false}
 };
};
