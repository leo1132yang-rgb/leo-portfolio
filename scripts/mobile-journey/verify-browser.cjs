const fs=require('fs'),assert=require('assert');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const out='artifacts/mobile-journey',base=process.env.MOBILE_TEST_URL||process.env.TEST_URL||'http://127.0.0.1:3000';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const results=[],errors=[];const record=x=>{results.push(x);console.log(x)};
 try{
  for(const width of [390,320,430]){
   const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
   const page=await context.newPage();const requests=[];page.on('request',r=>requests.push(r.url()));page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base,{waitUntil:'domcontentloaded',timeout:120000});await page.locator('[data-mobile-journey]').waitFor({timeout:120000});await page.locator('#featured').waitFor();
   assert.deepEqual(await page.locator('[data-mobile-chapter]').evaluateAll(nodes=>nodes.map(n=>n.dataset.mobileChapter)),['home','world']);
   assert.equal(await page.locator('main').count(),1);assert.equal(await page.locator('header.site-nav').count(),1);assert.equal(await page.locator('footer.site-footer').count(),1);assert.equal(await page.locator('[data-timeline-entry],#projects').count(),0);
   assert.equal(await page.locator('canvas,iframe,.leo-room').count(),0);assert.equal(await page.locator('.sound-toggle').count(),0);assert(await page.locator('audio').evaluate(el=>el.paused));assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   const historyLength=await page.evaluate(()=>history.length);
   await page.screenshot({path:`${out}/home-${width}.png`});
   const cdp=await context.newCDPSession(page);
   const swipe=async()=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:width-18,y:720}]});for(let i=1;i<=6;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:width-18,y:720-i*80}]});await page.waitForTimeout(18)}await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(180)};
   await swipe();assert(await page.evaluate(()=>scrollY)>150);
   assert.equal(await page.evaluate(()=>history.length),historyLength);
   await page.locator('#world').scrollIntoViewIfNeeded();
   await page.locator('#world').screenshot({path:`${out}/world-${width}.png`});
   assert.equal(await page.locator('canvas,iframe,.leo-room').count(),0);assert(!requests.some(url=>/\.(glb|gltf|ktx2)(\?|$)|childhood-game|rapier.*wasm/.test(url)),'No room or game assets before entering');assert(await page.locator('audio').evaluate(el=>el.paused));
   assert(await page.locator('#home picture[data-photo]').count()===4,'Four local photographs in the cover');
   const scrollables=await page.locator('[data-mobile-chapter], [data-mobile-chapter] section').evaluateAll(nodes=>nodes.filter(el=>['auto','scroll'].includes(getComputedStyle(el).overflowY)&&el.scrollHeight>el.clientHeight+2).map(el=>el.id||el.className));assert.deepEqual(scrollables,[]);
   record(width+'px: native touch/scroll, no overflow or early Room/assets/audio');
   if(width===390){
    const enter=page.getByRole('button',{name:'进入我的世界',exact:false});await enter.scrollIntoViewIfNeeded();await page.waitForTimeout(200);const worldY=await page.evaluate(()=>scrollY);await enter.tap();await page.waitForURL('**/other-side?enter=1&from=mobile-home');await page.locator('.leo-room').waitFor({timeout:180000});await page.locator('[class*="directLoading"]').waitFor({state:'detached',timeout:180000});assert.equal(await page.getByRole('button',{name:'进入我的世界',exact:true}).count(),0);await page.screenshot({path:out+'/room-entered-390.png'});await page.getByRole('link',{name:'退出房间',exact:false}).tap();await page.waitForURL('**/#world');await page.locator('[data-mobile-journey]').waitFor();await page.waitForTimeout(500);console.log('world return',worldY,await page.evaluate(()=>({y:scrollY,saved:sessionStorage.getItem('leo-mobile-journey-v1')})));assert(Math.abs(await page.evaluate(()=>scrollY)-worldY)<8,'Room exit position');assert.equal(await page.locator('.leo-room,canvas').count(),0);assert(await page.locator('audio').evaluate(el=>el.paused));await page.screenshot({path:out+'/room-return-390.png'});record('Actual Room loaded after click; no repeated invitation; exit returns to World cover position');
   }
   const nav = page.locator('header.site-nav');
   await nav.locator('a[href="/projects"]').tap();
   const projects = page.locator('#projects');
   await projects.getByRole('button',{name:'影像与写作',exact:true}).tap();
   const work = projects.locator('a[href="/projects/articles"]');
   await work.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
   const before = await page.evaluate(()=>scrollY);
   await page.screenshot({path:`${out}/projects-${width}.png`});
   await work.tap();
   await page.waitForURL('**/projects/articles');
   await nav.locator('a[data-turn=back]').tap();
   await page.waitForURL('**/projects?group=stories');
   await page.locator('#projects[data-filter=stories]').waitFor();
   await page.waitForTimeout(400);
   assert(Math.abs(await page.evaluate(()=>scrollY)-before)<8,'Project return must restore position');
   await nav.getByRole('button',{name:'打开探索导航'}).tap();
   const menu = page.locator('dialog[open]');
   await menu.getByRole('button',{name:'EN',exact:true}).tap();
   await menu.getByRole('link',{name:/02.*Profile/}).tap();
   await page.waitForURL('**/profile');
   await page.locator('[data-timeline-entry]').last().waitFor();
   assert.equal(await page.locator('[data-timeline-entry]').count(),7);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   await page.screenshot({path:`${out}/profile-${width}.png`});
   await nav.locator('a[href="/"]').tap();
   await page.locator('#world').screenshot({path:`${out}/world-en-${width}.png`});
   record(width+'px English, timeline, project filter and return');
   await context.close();
  }
  const desktop=await browser.newContext({viewport:{width:1440,height:1000}});const page=await desktop.newPage();await page.goto(base,{waitUntil:'domcontentloaded'});await page.locator('.leo-hero').waitFor();assert.equal(await page.locator('[data-mobile-journey]').count(),0);assert.equal(await page.locator('main').count(),1);assert.equal(await page.locator('header.site-nav a[href="/profile"]').count(),1);await page.screenshot({path:out+'/desktop-home.png'});await page.goto(base+'/profile');await page.locator('[data-timeline-entry]').last().waitFor();assert.equal(await page.locator('[data-timeline-entry]').count(),7);assert.equal(await page.locator('main').count(),1);await page.goto(base+'/projects');assert.equal(await page.locator('.projects-gallery__card').count(),12);record('Desktop retains independent Homepage/Profile/Projects routes and seven records/twelve projects');
  assert.equal(errors.length,0);fs.writeFileSync(out+'/browser-check.json',JSON.stringify({results,errors},null,2));
 }catch(e){fs.writeFileSync(out+'/browser-check.json',JSON.stringify({results,errors,failure:String(e)},null,2));throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
