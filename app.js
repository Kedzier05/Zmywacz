const $=id=>document.getElementById(id),c=$('c'),x=c.getContext('2d',{willReadFrequently:true});
let src,isVid,v,areas=[],cur=-1,drag,busy=false,stop=false,name='plik',ac,node;
const say=s=>$('msg').textContent=s, now=()=>isVid?v.currentTime:0;
function boxAt(a,t){const k=a.keys;if(!k.length)return null;if(t<=k[0].t)return k[0];
 for(let i=1;i<k.length;i++)if(t<=k[i].t){const p=k[i-1],n=k[i],f=(t-p.t)/(n.t-p.t||1),m=q=>p[q]+(n[q]-p[q])*f;return{x:m('x'),y:m('y'),w:m('w'),h:m('h')}}
 return k[k.length-1]}
function setKey(a,t,b){a.keys=a.keys.filter(k=>Math.abs(k.t-t)>.08);a.keys.push({...b,t});a.keys.sort((p,q)=>p.t-q.t)}
// Wypełnia prostokąt kolorami z jego brzegów
function erase(b){const X=Math.max(0,Math.floor(b.x)-2),Y=Math.max(0,Math.floor(b.y)-2),
 W=Math.min(c.width-X,Math.ceil(b.w)+4),H=Math.min(c.height-Y,Math.ceil(b.h)+4);if(W<3||H<3)return;
 const im=x.getImageData(X,Y,W,H),d=im.data;
 for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){
  const L=1/i,R=1/(W-1-i),T=1/j,B=1/(H-1-j),s=L+R+T+B,o=(j*W+i)*4,l=j*W*4,r=(j*W+W-1)*4,u=i*4,n=((H-1)*W+i)*4,g=(Math.random()-.5)*6;
  for(let q=0;q<3;q++)d[o+q]=(d[l+q]*L+d[r+q]*R+d[u+q]*T+d[n+q]*B)/s+g}
 x.putImageData(im,X,Y)}
function draw(frames){if(!src)return;x.drawImage(src,0,0,c.width,c.height);const t=now();
 areas.forEach(a=>{const b=boxAt(a,t);if(b)erase(b)});
 if($('show').checked&&frames!==false&&!busy)areas.forEach((a,i)=>{const b=boxAt(a,t);if(!b)return;x.strokeStyle=i==cur?'#ff2d75':'#35bdb2';x.lineWidth=Math.max(2,c.width/300);x.strokeRect(b.x,b.y,b.w,b.h)});
 if(isVid){$('t').value=t;$('time').textContent=t.toFixed(1)+' s'}}
function list(){$('sel').innerHTML='<option value="-1">Nowy obszar</option>'+areas.map((a,i)=>`<option value="${i}">Obszar ${i+1}</option>`).join('');$('sel').value=cur;draw()}
$('file').onchange=e=>{const f=e.target.files[0];if(!f||busy)return;stop=true;if(v)v.pause();
 areas=[];cur=-1;name=f.name.replace(/\.\w+$/,'');isVid=f.type.startsWith('video');$('vid').hidden=!isVid;node=null;
 const u=URL.createObjectURL(f);say('Wczytuję…');
 const ready=(w,h)=>{c.width=w;c.height=h;list();say('Zaznacz napis.')};
 if(isVid){v=src=document.createElement('video');v.playsInline=true;v.preload='auto';
  v.onloadeddata=()=>{$('t').max=v.duration;ready(v.videoWidth,v.videoHeight)};v.onseeked=()=>{if(!busy)draw()};
  v.onplay=function loop(){draw();if(!v.paused&&!v.ended)requestAnimationFrame(loop)}}
 else{v=null;src=new Image();src.onload=()=>ready(src.naturalWidth,src.naturalHeight)}
 src.onerror=()=>say('Nie da się otworzyć tego pliku. Spróbuj JPG, PNG, MP4 lub WebM.');src.src=u};
const pos=e=>{const r=c.getBoundingClientRect();return{x:(e.clientX-r.left)*c.width/r.width,y:(e.clientY-r.top)*c.height/r.height}};
c.onpointerdown=e=>{if(!src||busy)return;if(isVid)v.pause();c.setPointerCapture(e.pointerId);drag=pos(e)};
c.onpointerup=e=>{if(!drag)return;const p=pos(e),b={x:Math.min(p.x,drag.x),y:Math.min(p.y,drag.y),w:Math.abs(p.x-drag.x),h:Math.abs(p.y-drag.y)};drag=null;
 if(b.w<4||b.h<4)return;if(cur<0){areas.push({keys:[]});cur=areas.length-1}setKey(areas[cur],now(),b);list()};
$('sel').onchange=e=>{cur=+e.target.value;draw()};
$('del').onclick=()=>{if(cur>=0&&!busy){areas.splice(cur,1);cur=-1;list()}};
$('key').onclick=()=>{if(cur<0)return;const a=areas[cur];a.keys=a.keys.filter(k=>Math.abs(k.t-now())>.15);if(!a.keys.length){areas.splice(cur,1);cur=-1}list()};
$('show').onchange=()=>draw();$('t').oninput=e=>{if(!busy){v.pause();v.currentTime=+e.target.value}};
$('play').onclick=()=>{if(!busy)v.paused?v.play():v.pause()};
const seek=t=>new Promise(r=>{if(Math.abs(v.currentTime-t)<.001)return r();v.addEventListener('seeked',r,{once:true});v.currentTime=t});
// Śledzenie: szuka fragmentu o najbardziej podobnych krawędziach
$('track').onclick=async()=>{const btn=$('track');if(busy){stop=true;return}
 if(cur<0)return say('Najpierw zaznacz napis i wybierz jego obszar.');
 v.pause();busy=true;stop=false;btn.textContent='Zatrzymaj śledzenie';
 const k=Math.min(1,480/c.width),W=Math.round(c.width*k),H=Math.round(c.height*k),s=new OffscreenCanvas(W,H),g=s.getContext('2d',{willReadFrequently:true});
 const edges=()=>{g.drawImage(v,0,0,W,H);const d=g.getImageData(0,0,W,H).data,l=i=>d[i*4]+d[i*4+1]*2+d[i*4+2],o=new Float32Array(W*H);
  for(let i=0;i<W*(H-1)-1;i++)o[i]=(Math.abs(l(i+1)-l(i))+Math.abs(l(i+W)-l(i)))/4;return o};
 const a=areas[cur],start=now(),b=boxAt(a,start),w=Math.max(4,Math.round(b.w*k)),h=Math.max(4,Math.round(b.h*k));
 let px=Math.round(b.x*k),py=Math.round(b.y*k),E=edges();const tp=[];
 for(let j=0;j<h;j+=2)for(let i=0;i<w;i+=2)tp.push([i,j,E[(py+j)*W+px+i]||0]);
 a.keys=a.keys.filter(q=>q.t<=start);
 for(let t=start+.1;t<v.duration&&!stop;t+=.1){await seek(t);E=edges();let best=Infinity,bx=px,by=py;const r=Math.max(24,h*2);
  for(let y=Math.max(0,py-r);y<=Math.min(H-h,py+r);y+=1)for(let z=Math.max(0,px-r);z<=Math.min(W-w,px+r);z+=1){
   let s2=0;for(const[i,j,val]of tp){s2+=Math.abs(E[(y+j)*W+z+i]-val);if(s2>=best)break}if(s2<best){best=s2;bx=z;by=y}}
  px=bx;py=by;setKey(a,t,{x:px/k,y:py/k,w:b.w,h:b.h});draw();say(`Śledzę… ${Math.round(t/v.duration*100)}%`);await new Promise(requestAnimationFrame)}
 busy=false;btn.textContent='Śledź napis od tej chwili';say('Gotowe. Przewiń film i popraw ramkę tam, gdzie uciekła.');draw()};
function save(blob,ext){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name+'-czyste.'+ext;a.click()}
$('go').onclick=async()=>{if(!src||busy)return;
 if(!isVid){draw(false);c.toBlob(b=>{save(b,'png');draw()});return}
 if(!window.MediaRecorder)return say('Ta przeglądarka nie zapisuje filmów. Użyj Chrome lub Edge.');
 busy=true;say('Zapisuję. Trwa tyle co film, nie zamykaj i nie zmieniaj karty.');v.pause();await seek(0);draw();
 const out=c.captureStream(30);
 try{ac=ac||new AudioContext();await ac.resume();if(!node){node=ac.createMediaElementSource(v);node.connect(ac.destination)}
  var dest=ac.createMediaStreamDestination();node.connect(dest);dest.stream.getAudioTracks().forEach(q=>out.addTrack(q))}catch{say('Zapisuję bez dźwięku.')}
 const type=['video/mp4;codecs=avc1,mp4a.40.2','video/webm;codecs=vp9,opus','video/webm'].find(q=>MediaRecorder.isTypeSupported(q));
 const rec=new MediaRecorder(out,{mimeType:type,videoBitsPerSecond:8e6}),parts=[];
 rec.ondataavailable=e=>parts.push(e.data);
 rec.onstop=()=>{if(dest)node.disconnect(dest);save(new Blob(parts,{type}),type.includes('mp4')?'mp4':'webm');busy=false;say('Film zapisany.');draw()};
 v.addEventListener('ended',()=>setTimeout(()=>rec.stop(),100),{once:true});rec.start();v.play()};
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
