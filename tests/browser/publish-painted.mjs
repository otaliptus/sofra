// Run against a local Wrangler instance with D1 migrations applied.
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {emptyRecipe,shareableRecipe} from '../../src/shared/recipe.js';

const base=new URL(process.env.SOFRA_LOCAL_URL||'http://127.0.0.1:4173/');
assert.ok(['127.0.0.1','localhost','[::1]'].includes(base.hostname));
const engine=process.env.SOFRA_BROWSER==='webkit'?webkit:chromium;
const browser=await engine.launch(engine===chromium?{args:['--enable-unsafe-swiftshader']}:{});
try{
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true});
  const page=await context.newPage();
  const strokes=Array.from({length:100},(_,j)=>({food:'ketcap',line:Array.from({length:100},(_,i)=>
    [220+6*i,420+Math.round(120*Math.sin(i/12+j/7))])}));
  const dish={...emptyRecipe('pogaca','tokat'),strokes,pieces:[{food:'kasar',x:0,z:0,a:.4}]};
  const shared=shareableRecipe(dish);
  const travel=shared.strokes.reduce((total,{line})=>total+line.slice(1).reduce((d,p,i)=>
    d+Math.hypot(p[0]-line[i][0],p[1]-line[i][1]),0),0);
  assert.ok(travel>80000,'the previous release refused this recipe');
  await page.addInitScript(dish=>{
    localStorage.setItem('sofra.simit.workbench.v2',JSON.stringify(dish));
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async link=>{window.copiedRecipe=link;}}});
  },dish);
  await page.goto(base.href);
  await page.waitForFunction(()=>window.render_game_to_text&&JSON.parse(render_game_to_text()).ready);
  const click=id=>page.locator('#'+id).click();
  await click('shutter');await click('zoom-in');await click('shutter');await click('keep');
  await page.locator('#remix').waitFor();await page.locator('#sheet .close').click();await click('back');
  await click('album');await page.locator('.gallery button').first().click();await click('share');
  const link=await page.evaluate(()=>window.copiedRecipe);
  assert.deepEqual(JSON.parse(atob(new URL(link).hash.slice(7))),shared);
  await click('hang');await page.locator('#hang-title').fill('Uzun çizgili kahvaltı');
  await page.locator('#hang-form [type=submit]').click();await page.locator('#see-post').waitFor();
  const permalink=new URL(await page.locator('#see-post').getAttribute('href'));
  const reader=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
  const stored=await reader.request.get(new URL('/api/pano/'+permalink.searchParams.get('p'),base).href);
  assert.equal(stored.status(),200);
  const post=await stored.json();assert.deepEqual(post.recipe,shared);
  assert.equal(post.frame.tan,18/55/1.25,'the public portrait retains the zoomed film gate');
  await reader.goto(permalink.href);
  await reader.waitForFunction(()=>document.querySelector('#portrait img')?.naturalWidth===640,null,{timeout:60000});
  if(process.env.SOFRA_SCREENSHOT)await reader.screenshot({path:process.env.SOFRA_SCREENSHOT});
  await reader.locator('#remix').click();await reader.locator('#import-recipe').click();
  const restored=await reader.evaluate(()=>JSON.parse(render_game_to_text()));
  assert.deepEqual(restored.strokes,shared.strokes);assert.deepEqual(restored.pieces,shared.pieces);
  console.log(engine.name()+': 100 long strokes saved to the album, copied, published, rendered and remixed in another browser context.');
}finally{await browser.close();}
