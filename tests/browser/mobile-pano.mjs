import assert from 'node:assert/strict';
import {emptyRecipe} from '../../src/shared/recipe.js';

export async function checkMobilePano(browser,base){
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
  const errors=[],workers=[];let documents=0;
  page.on('pageerror',e=>errors.push(e.message));page.on('worker',w=>workers.push(w.url()));
  page.on('response',r=>{if(r.status()===200&&r.request().resourceType()==='document'&&r.frame()===page.mainFrame())documents++;});
  const post={id:'c'.repeat(32),created:Date.now(),total:1,title:'Kalabalık sofra',
    recipe:{...emptyRecipe(),pieces:Array.from({length:80},()=>({food:'tas-kapak',x:0,z:0,a:0,marks:[{food:'jam',line:[[512,512]]}]}))},
    pose:{yaw:.1,elevation:.8},angle:'free'};
  const posts=Array.from({length:8},(_,i)=>({...post,id:(i+1).toString(16).padStart(32,'0')}));
  try{
    await page.addInitScript(id=>{
      sessionStorage.setItem('sofra.pano.rendering',id);
      window.previewEncodes={};
      const encode=HTMLCanvasElement.prototype.toBlob;
      HTMLCanvasElement.prototype.toBlob=function(...args){
        const card=this.closest('.pin');
        if(card)window.previewEncodes[card.href]=(window.previewEncodes[card.href]||0)+1;
        return encode.apply(this,args);
      };
      const getContext=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(type,...args){
        if(type.startsWith('webgl'))throw Error('Unexpected 3D on mobile feed or interrupted portrait');
        return getContext.call(this,type,...args);
      };
    },posts[0].id);
    await page.route('**/api/pano**',route=>route.fulfill({json:route.request().url().includes('sort=')?{posts,after:null}:posts[0]}));
    await page.goto(new URL('/pano.html',base).href);
    const card=page.locator('.pin').first();
    const painted=selector=>page.waitForFunction(s=>document.querySelector(s)?.naturalWidth>0,selector);
    await painted('.pin .picture img');await page.locator('.pin').last().scrollIntoViewIfNeeded();
    await painted('.pin:last-child .picture img');await page.locator('[data-sort=week]').click();
    await painted('.pin .picture img');
    assert.equal(await card.evaluate(a=>window.previewEncodes[a.href]),1,'an already visible recipe reuses its preview across rankings');
    await card.click();
    await page.locator('#ingredients').waitFor();await painted('#portrait .picture img');await page.locator('#close').click();
    assert.equal(documents,1);assert.deepEqual(workers,[]);assert.deepEqual(errors,[]);
    console.log('Mobile Pano: scroll, sort and interrupted portrait used one document and zero 3D workers.');
  }finally{await page.close();}
}
