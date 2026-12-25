/* Optional actual-browser geometry regression. No dependencies in the website.
   Install Playwright separately: npm install --no-save --no-package-lock playwright
   npx playwright install chromium
   node tests/browser-layout.cjs
   Set CHROMIUM_EXECUTABLE_PATH to use an existing browser binary. */
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const {chromium} = require('playwright');
const M = require('../game/model.js');
const viewports = [[1440,900],[1024,768],[768,1024],[390,844],[320,568],[844,390],[640,360]];
(async()=>{
 const browser = await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.CHROMIUM_EXECUTABLE_PATH}:{}),args:['--no-sandbox']});
 try {
  for(const [width,height] of viewports){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',e=>errors.push(String(e)));
   await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);
   await page.locator('#enter-world').click();
   const verify=async()=>{
    const g=await page.evaluate(()=>{
     const r=e=>{const b=e.getBoundingClientRect();return {left:b.left,right:b.right,top:b.top,bottom:b.bottom,width:b.width,height:b.height};};
     const d=document.querySelector('#world-dialog'),box=r(d),body=document.querySelector('#dialog-body'),footer=document.querySelector('.dialog-footer'),tabs=document.querySelector('.dialog-tabs');
     const controls=[...d.querySelectorAll('#close-dialog,.dialog-tabs button,#world-jump,#jump-world,#dialog-back,#dialog-worlds,#next-world')].filter(e=>!e.hidden&&getComputedStyle(e).display!=='none').map(e=>({name:e.id||e.textContent,rect:r(e),clientWidth:e.clientWidth,scrollWidth:e.scrollWidth}));
     return {box,body:r(body),footer:r(footer),tabs:r(tabs),controls,window:{width:innerWidth,height:innerHeight},bodyScroll:body.scrollHeight>body.clientHeight};
    });
    const within=(a,b)=>a.left>=b.left-1&&a.right<=b.right+1&&a.top>=b.top-1&&a.bottom<=b.bottom+1;
    assert(g.box.left>=-1&&g.box.right<=width+1&&g.box.top>=-1&&g.box.bottom<=height+1,JSON.stringify(g));
    assert(g.body.height>55,`Content collapsed at ${width}x${height}: ${g.body.height}`);
    assert(g.tabs.bottom<=g.body.top+1&&g.body.bottom<=g.footer.top+1,`Overlapping panel rows ${width}x${height}`);
    for(const c of g.controls){assert(within(c.rect,g.box),`Clipped ${c.name} ${width}x${height}`);assert(c.rect.width>=34&&c.rect.height>=34,`Squished ${c.name}`);assert(c.scrollWidth<=c.clientWidth+2,`Horizontal text clipping ${c.name}`);}
    return g;
   };
   for(const w of M.worlds){
    await page.locator('#world-jump').selectOption(w.id);await page.locator('#jump-world').click();assert.equal(await page.locator('#dialog-title').textContent(),w.name);
    await verify();
    for(const tab of await page.locator('#dialog-tabs button').evaluateAll(nodes=>nodes.map(x=>x.dataset.tab))){
     await page.locator(`#dialog-tabs [data-tab="${tab}"]`).click();await verify();
     if(tab==='claims'){
      assert.equal(await page.locator('.claim-card .orbit-enter-button').count(),23);
      assert(await page.locator('.claim-card').first().evaluate(card=>card.querySelector('.world-action-row').getBoundingClientRect().top<card.querySelector('p').getBoundingClientRect().top));
      await page.locator('#dialog-body').evaluate(e=>{e.scrollTop=e.scrollHeight;});await verify();
     }
    }
   }
   // Cross-mode route and back action; two images, all eight hotspots each.
   await page.locator('#dialog-worlds').click();await verify();assert.equal(await page.locator('.world-directory-card .orbit-enter-button').count(),8);
   await page.locator('#dialog-back').click();await verify();assert.equal(await page.locator('#dialog-title').textContent(),'Visual Evidence Vault');
   await page.locator('[data-tab="images"]').click();
   for(const image of ['0','1']){await page.locator(`[data-image="${image}"]`).click();for(let j=0;j<8;j++){await page.locator(`.hotspot-list [data-hotspot="${j}"]`).click();const action=page.locator('#hotspot-detail .orbit-enter-button');assert(await action.isVisible());await verify();}}
   await page.locator('#close-dialog').click();assert.equal(await page.locator('#world-dialog').count(),1);assert.equal(await page.locator('#world-dialog').evaluate(e=>e.open),false);
   assert.deepEqual(errors,[],`Browser JS errors ${width}x${height}`);await page.close();console.log(`PASS: ${width}x${height} all worlds/tabs, fixed dock, archive and back navigation`);
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
