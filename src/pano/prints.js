import {breads,cloths,pantry,photoCoverFor} from '../shared/recipe.js';
import {thumbnailURL} from '../shared/asset-url.js';
import {printLimit,readPrint,savePrint} from './cache.js';

const printer=new URL(document.querySelector('[name=pano-printer]').content,document.baseURI);
const memory=new Map(),pending=new Map(),pictures=new WeakMap();
// Mobile cards can recur across rankings. Keep their compressed previews
// separate so opening a card still requests the full 3D photograph.
const previews=new Map(),previewBudget=3*1024*1024;
let previewBytes=0;
function forgetPreview(id){
  const old=previews.get(id);
  if(old){previewBytes-=old.size;previews.delete(id);}
}
function rememberPreview(id,blob){
  if(blob.size>previewBudget)return;
  forgetPreview(id);
  // WebKit may return a much larger PNG when asked to encode WebP.
  while(previews.size>=printLimit||previewBytes+blob.size>previewBudget){
    forgetPreview(previews.keys().next().value);
  }
  previews.set(id,blob);previewBytes+=blob.size;
}
const mobile=matchMedia('(any-pointer: coarse), (max-width: 700px)').matches||navigator.maxTouchPoints>0;
// A tab restored after its graphics process was killed must not immediately
// render the same portrait a second time. A normal navigation clears the marker.
const renderingKey='sofra.pano.rendering';
let interrupted;
try{interrupted=sessionStorage.getItem(renderingKey);}catch{/* Storage is optional. */}
function markRendering(id){
  if(!mobile)return;
  try{if(id)sessionStorage.setItem(renderingKey,id);else sessionStorage.removeItem(renderingKey);}catch{}
}
window.addEventListener('pagehide',()=>markRendering(null));
let worker,idleTimer,active,cancelPrint,unavailable=false;
let canUseWorker=typeof Worker!=='undefined'&&typeof OffscreenCanvas!=='undefined';
// The production worker URL versions the art and renderer. Raw development modules are mutable.
const versioned=!printer.pathname.endsWith('/worker.js');
const cacheKey=key=>printer.href+'?print='+key;
function remember(job,blob){
  const {key,post,size}=job;
  if(!memory.has(key)&&memory.size>=printLimit)memory.delete(memory.keys().next().value);
  memory.set(key,blob);forgetPreview(post.id);
  if(size===320){
    for(const other of pending.values()){
      if(other.size===640&&other.post.id===post.id&&!other.blob)show(other,blob);
    }
  }else if(mobile){
    for(const box of document.querySelectorAll('.pin .picture')){
      const card=pictures.get(box);
      if(card?.post.id===post.id){show(card,blob);done(card);}
    }
  }
}
function releaseWorker(){worker?.terminate();worker=null;}
async function print(post,size){
  if(canUseWorker){
    let timeout;
    try{
      worker??=new Worker(printer,{type:'module'});
      return await new Promise((resolve,reject)=>{
        cancelPrint=()=>reject(new DOMException('Print dismissed','AbortError'));
        timeout=setTimeout(()=>reject(new DOMException('Print timed out','TimeoutError')),30000);
        worker.onmessage=({data})=>data.blob?resolve(data.blob):reject(Error('Print worker unavailable'));
        worker.onerror=event=>{event.preventDefault();reject(Error('Print worker unavailable'));};
        worker.onmessageerror=reject;
        worker.postMessage({post,size,base:document.baseURI});
      });
    }catch(error){
      releaseWorker();
      if(error.name==='AbortError'||error.name==='TimeoutError')throw error;
      canUseWorker=false;
    }finally{clearTimeout(timeout);cancelPrint=null;}
  }
  const {printRecipe,releasePrintStudio}=await import('./renderer.js');
  const surface=document.querySelector('#studio canvas');
  try{
    const canvas=await printRecipe(post,size,surface);
    return await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.83));
  }finally{
    if(mobile){
      await releasePrintStudio();
      surface.replaceWith(document.createElement('canvas'));surface.width=surface.height=1;
    }
  }
}
const thumbnails=new Map();
function thumbnail(id){
  if(!thumbnails.has(id)){
    const image=new Image();image.src=thumbnailURL(id);
    thumbnails.set(id,image.decode().then(()=>image).catch(()=>{thumbnails.delete(id);return null;}));
  }
  return thumbnails.get(id);
}
const markColors={cream:'#efce86',jam:'#87263a',menemen:'#d98742','domates-salcasi':'#a53c25','biber-salcasi':'#942c1b',ketcap:'#bf3626',mayonez:'#fff2c8','pul-biber':'#a63326',karabiber:'#37352e',kekik:'#697043',nane:'#4b6b45',chia:'#52483e'};
function paintedThumbnail(surface,image,marks,foodWidth){
  const height=Math.max(1,Math.round(128*image.height/image.width));
  if(surface.width!==128)surface.width=128;
  if(surface.height!==height)surface.height=height;
  const ink=surface.getContext('2d');if(!ink)return image;
  ink.globalCompositeOperation='source-over';ink.clearRect(0,0,128,height);ink.drawImage(image,0,0,128,height);
  ink.globalCompositeOperation='source-atop';ink.lineCap=ink.lineJoin='round';
  for(const {food,line} of marks){
    const kind=pantry[food].kind,spice=kind==='spice';
    ink.strokeStyle=ink.fillStyle=markColors[food];ink.lineWidth=(spice?1.5:kind==='sauce'?3:8)/foodWidth;
    ink.beginPath();
    for(const [u,v] of line){
      const px=u/8,py=v*height/1024;
      if(spice||line.length===1)ink.fillRect(px,py,ink.lineWidth,ink.lineWidth);
      else ink.lineTo(px,py);
    }
    ink.stroke();
  }
  return surface;
}
async function preview(job,final=false){
  const {box,post}=job,recipe=post.recipe,size=final?Math.min(job.size,320):job.size;
  box.style.backgroundImage='url("'+thumbnailURL(cloths[recipe.cloth].asset)+'")';
  const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
  canvas.setAttribute('role','img');canvas.setAttribute('aria-label',post.title);box.append(canvas);
  const ctx=canvas.getContext('2d');if(!ctx)return;
  ctx.scale(size,size);
  const base=[['kahvalti-tabagi',0,0,1.67,0]];
  if(!recipe.baseRemoved)base.push([breads[recipe.bread].asset,0,0,1,0,false,recipe.strokes]);
  const foods=recipe.pieces.map(p=>{
    const f=pantry[p.food];return [f.asset||p.food,p.x,p.z,f.size||(f.bread?1:.32),p.a,p.mirrored,p.marks];
  });
  const cover=photoCoverFor(recipe),top=breads[recipe.bread].crown;
  if(cover!=='open'){
    const pose=cover==='custom'?(recipe.photoCover==='custom'&&recipe.photoCoverPose)||recipe.coverPose:null;
    const x=pose?.x??({side:-1.12,half:-.25,full:0}[cover]),z=pose?.z??({side:-.2,half:-.2,full:0}[cover]);
    foods.push([top,x,z,1,pose?.yaw??0]);
  }
  const clothAsset=thumbnail(cloths[recipe.cloth].asset);
  const imagesFor=parts=>Promise.all(parts.map(([id])=>thumbnail(id)));
  const baseImages=imagesFor(base),foodImages=imagesFor(foods);
  const cloth=await clothAsset;
  if(canvas.parentNode!==box||!box.isConnected)return;
  if(cloth)ctx.drawImage(cloth,0,0,1,1);
  let surface,complete=!!cloth;
  function layers(parts,images){
    parts.forEach(([id,x,z,w,angle,mirrored,marks],i)=>{
      const image=images[i];if(!image){complete=false;return;}
      const width=w*.54,height=width*image.height/image.width;
      ctx.save();ctx.translate(.5+x*.54,.5+z*.54);ctx.rotate(-angle);if(mirrored)ctx.scale(-1,1);
      if(id==='kahvalti-tabagi'){ctx.beginPath();ctx.arc(0,0,width*.5,0,2*Math.PI);ctx.clip();}
      let source=image;
      if(marks?.length){
        surface??=document.createElement('canvas');
        source=paintedThumbnail(surface,image,marks,w);
      }
      ctx.drawImage(source,-width/2,-height/2,width,height);ctx.restore();
    });
  }
  const baseArt=await baseImages;
  if(canvas.parentNode!==box||!box.isConnected)return;
  layers(base,baseArt);
  const foodArt=await foodImages;
  if(canvas.parentNode===box&&box.isConnected)layers(foods,foodArt);
  if(surface)surface.width=surface.height=1;
  if(final&&canvas.parentNode===box&&box.isConnected)canvas.toBlob(blob=>{
    if(!blob||canvas.parentNode!==box||!box.isConnected)return;
    if(complete&&job.size===320)rememberPreview(post.id,blob);
    show(job,blob);canvas.width=canvas.height=1;
  },'image/webp',.83);
}
function show(job,blob){
  const img=new Image(),previous=job.url;
  job.blob=blob;job.url=URL.createObjectURL(blob);img.alt=job.post.title;img.src=job.url;
  job.box.replaceChildren(img);job.box.style.backgroundImage='';
  if(previous)URL.revokeObjectURL(previous);
}
function done(job){
  pending.delete(job.box);observer.unobserve(job.box);
}
async function pump(){
  if(document.hidden)return;
  const modal=document.querySelector('#post').open;
  const job=[...pending.values()].find(j=>j!==active&&j.visible&&j.ready&&j.box.isConnected&&(!modal||j.size===640));
  if(!job)return;
  if(active){
    // Fetch the next visible recipe's missing textures while the current photo renders.
    if(worker&&!mobile&&!active.warming){
      active.warming=true;worker.postMessage({warm:job.post.recipe,base:document.baseURI});
    }
    return;
  }
  active=job;clearTimeout(idleTimer);queueMicrotask(pump);
  let retry=false;
  try{
    markRendering(job.post.id);
    const blob=memory.get(job.key)||(!unavailable&&await print(job.post,job.size));
    if(blob){
      if(!memory.has(job.key)){remember(job,blob);if(versioned)void savePrint(cacheKey(job.key),blob);}
      if(pending.has(job.box))show(job,blob);
    }
  }catch(error){
    if(error.name==='ViewerUnavailable')unavailable=true;
    retry=error.name==='AbortError'&&pending.has(job.box);
  }
  finally{
    markRendering(null);
    if(!retry)done(job);
    active=null;
    if(worker){
      if(document.hidden)releaseWorker();
      else idleTimer=setTimeout(releaseWorker,mobile?1000:60000);
    }
    void pump();
  }
}
async function lookup(job){
  job.checked=true;
  // A previously opened portrait can also serve its smaller card on a phone.
  const portraitKey=job.post.id+'-640';
  let blob=versioned&&await readPrint(cacheKey(job.key));
  if(!blob&&mobile&&job.size===320)blob=memory.get(portraitKey)||(versioned&&await readPrint(cacheKey(portraitKey)));
  if(!pending.has(job.box))return;
  if(blob){
    remember(job,blob);
    if(pending.has(job.box))show(job,blob);
    done(job);return;
  }
  if(mobile&&(job.size===320||job.post.id===interrupted)){
    if(!job.box.childElementCount)await preview(job,true);
    done(job);return;
  }
  job.ready=true;
  if(job.visible&&pending.has(job.box)&&!job.box.childElementCount)void preview(job);
  void pump();
}
function activate(job){
  if(!job.checked){
    if(mobile&&!job.box.childElementCount){
      const cached=job.size===320&&previews.get(job.post.id);
      if(cached)show(job,cached);
      else void preview(job,job.size===320||job.post.id===interrupted);
    }
    void lookup(job);return;
  }
  if(job.ready&&!job.box.childElementCount)void preview(job);
  void pump();
}
const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    const job=pending.get(target);if(!job)continue;
    job.visible=isIntersecting;
    if(isIntersecting)activate(job);
  }
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    if(!active)releaseWorker();
    else if(mobile)cancelPrint?.();
  }else void pump();
});
export function picture(post,size,card){
  const box=document.createElement('div');box.className='picture';
  const key=post.id+'-'+size,job={box,key,post,size};
  pictures.set(box,job);
  const printed=(mobile&&size===320&&memory.get(post.id+'-640'))||memory.get(key);
  if(printed){show(job,printed);return box;}
  if(size===640){
    const thumb=pictures.get(card)?.blob||memory.get(post.id+'-320');
    if(thumb)show(job,thumb);
  }
  pending.set(box,job);observer.observe(box);
  return box;
}
export function clearPictures(container){
  for(const box of container.querySelectorAll('.picture')){
    const job=pictures.get(box);if(!job)continue;
    if(mobile&&job===active)cancelPrint?.();
    done(job);if(job.url)URL.revokeObjectURL(job.url);
  }
  container.replaceChildren();
}
export function resumeCards(){void pump();}
