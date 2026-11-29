import assert from 'node:assert/strict';

export async function checkZoom(browser,base){
  const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true});
  try{
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>localStorage.setItem('sofra.simit.workbench.v2',JSON.stringify({
      v:2,bread:'simit',cloth:'kareli',strokes:[],pieces:[{food:'kasar',x:0,z:0,a:0}]
    })));
    await page.goto(base.href);await page.waitForFunction(()=>window.render_game_to_text&&JSON.parse(render_game_to_text()).ready);
    const state=()=>page.evaluate(()=>JSON.parse(render_game_to_text()));
    const scene=page.locator('#scene'),box=await scene.boundingBox();
    const center={x:Math.round(box.x+box.width/2),y:Math.round(box.y+box.height/2)};
    const original=await state();
    await page.locator('#zoom-in').click();assert.equal((await state()).zoom,1.25);
    await scene.press('-');assert.equal((await state()).zoom,1);
    await scene.dispatchEvent('wheel',{clientX:center.x,clientY:center.y,deltaY:100});
    const spun=await state();assert.notEqual(spun.pieces[0].a,original.pieces[0].a);
    assert.equal(spun.zoom,1);await page.locator('#undo-action').click();
    await scene.dispatchEvent('wheel',{clientX:box.x+8,clientY:box.y+box.height-18,deltaY:100});
    assert.ok((await state()).zoom<1);await scene.press('0');

    if(browser.browserType().name()==='chromium'){
      const cdp=await ctx.newCDPSession(page);
      const touch=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
      const first={...center,id:1},second={...center,x:center.x+50,id:2};
      await page.locator('[data-food=ketcap]').click();
      await page.waitForFunction(()=>JSON.parse(render_game_to_text()).brush==='ketcap');
      await touch('touchStart',[first]);assert.equal((await state()).gesture,'ink');
      await touch('touchStart',[first,second]);
      await touch('touchMove',[first,{...second,x:center.x+100}]);
      const pinched=await state();
      assert.equal(pinched.gesture,'pinch');assert.ok(Math.abs(pinched.zoom-2)<.03);
      await touch('touchEnd',[]);assert.equal((await state()).gesture,null);
      assert.deepEqual((await state()).pieces,original.pieces);assert.deepEqual((await state()).camera,original.camera);
      await touch('touchStart',[first,second]);await touch('touchCancel',[]);
      assert.equal((await state()).gesture,null);
      await scene.press('Escape');await page.touchscreen.tap(center.x,center.y);assert.equal((await state()).selected,0);
    }
    await page.locator('#zoom-fit').click();await page.locator('#zoom-out').click();
    await page.locator('#shutter').click();assert.equal((await state()).zoom,1);
    const print=async()=>{
      await page.locator('#shutter').click();
      await page.waitForFunction(()=>JSON.parse(render_game_to_text()).photo==='preview');
      const image=page.locator('#sheet[open] .print');
      const pixels=await image.evaluate(async i=>{
        await i.decode();const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;
        const ctx=c.getContext('2d');ctx.drawImage(i,0,0);
        const digest=await crypto.subtle.digest('SHA-256',ctx.getImageData(0,0,c.width,c.height).data);
        return Array.from(new Uint8Array(digest)).join(',');
      });
      await page.locator('#sheet .close').click();return pixels;
    };
    const normal=await print();await page.locator('#zoom-in').click();const close=await print();
    assert.notEqual(normal,close,'Foto exports the zoomed crop');
    await page.locator('[data-angle=low]').click();assert.equal((await state()).zoom,1.25);
    await page.locator('[data-angle=tilt]').click();await page.locator('#zoom-fit').click();
    assert.equal(normal,await print(),'reset restores the original export');
    await page.locator('#back').click();assert.equal((await state()).zoom,.8);
    assert.deepEqual(errors,[]);
    console.log('Zoom: buttons, keyboard, wheel ownership, photo crop and reset, and independent editor framing passed.');
  }finally{await ctx.close();}
}
