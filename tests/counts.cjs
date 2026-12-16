// Run from the repository root. Serve the release locally at its production origin
// inside the test browser. No real events are sent to the collector.
const { chromium, webkit, firefox, devices } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const home = 'https://alexienxx.github.io/holiday-cards/';
const endpoint = 'https://post-pine-counts.aerobridge-cloudflare-relay.workers.dev/count';
async function test(engine, profile, type) {
  const b = await engine.launch({args:engine===chromium?['--mute-audio']:[]});
  try {
    const ctx = await b.newContext({...profile, serviceWorkers:'block',reducedMotion:'reduce'});
    const sent = [], bad = [];
    let fail = false;
    await ctx.route('**/*', async r => {
      const req=r.request();
      const url=req.url();
      if (url.startsWith('blob:https://alexienxx.github.io/')) return r.continue();
      if (url === endpoint) {
        const headers = await req.allHeaders();
        if (headers.cookie || headers.referer || headers.authorization ||
            req.method() !== 'POST' || headers.origin !== new URL(home).origin) bad.push('unexpected header');
        sent.push(req.postData());
        if (fail) return r.abort();
        return r.fulfill({status:200,body:'ok', headers:{'Access-Control-Allow-Origin':new URL(home).origin}});
      }
      const name=url.slice(home.length).split('#')[0] || 'index.html';
      if (url.startsWith(home) && req.method()==='GET' && /^(?:(?:fonts|clips|art)\/)?[a-z0-9-]+\.[a-z0-9]+$/i.test(name) && fs.existsSync(name))
        return r.fulfill({path:name});
      bad.push('unexpected destination ' + new URL(url).origin);
      return r.abort();
    });
    const page=await ctx.newPage();
    page.on('pageerror',e=>bad.push(e.name));
    page.setDefaultTimeout(7500);
    const save=async()=>{
      const f=page.waitForEvent('download');
      await page.click('#download');
      assert.equal(await (await f).failure(),null);
    };
    const seen=async n=>{for(let i=0;i<80 && sent.length<n;i++)await page.waitForTimeout(30);assert.equal(sent.length,n)};
    await page.goto(home);
    assert(await page.isVisible('#statsChoice'));
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.click('#statsNo');
    await page.goto(home+'#card-0');
    await page.waitForFunction(()=>ready);
    await page.fill('#message','Only on device');
    await save();
    await page.reload();
    await page.waitForFunction(()=>ready);
    assert(await page.isHidden('#statsChoice'));
    assert.deepEqual(sent,[]);
    await page.click('#statsSettings');
    await page.click('#statsYes');
    await seen(1);
    await save();
    await seen(3);
    await page.goto(home+'#card-22');
    await page.waitForFunction(()=>ready&&current===22);
    await save();
    await seen(5);
    await page.goto(home+'#video-5');
    await page.waitForFunction(()=>ready&&videoMode);
    await page.click('#previews a');
    await seen(6);
    await page.reload();
    await page.waitForFunction(()=>ready);
    await seen(7);
    fail=true;
    await save();
    await seen(9);
    assert.deepEqual(sent,['load.'+type,'png.00','save.00','png.22','save.22','clip','load.'+type,'png.05','save.05']);
    await page.click('#statsSettings');
    await page.click('#statsNo');
    await save();
    await page.reload();
    await page.waitForTimeout(120);
    assert.equal(sent.length,9);
    assert.deepEqual(bad,[]);
    await page.addInitScript(()=>{Object.defineProperty(navigator,'globalPrivacyControl',{value:true});localStorage.setItem('post-pine-optional-counts-v1','yes')});
    await page.reload();
    assert(await page.isHidden('#statsSettings'));
    assert.equal(sent.length,9);
    console.log('PASS',engine.name(),type,'opt in / out, scope, headers, fallback, GPC');
  } finally {await b.close()}
}
(async()=>{
  for(const args of [[chromium,devices['Pixel 5'],'phone'],[webkit,devices['iPad Mini'],'tablet'],[firefox,{},'desktop']]) await test(...args);
})().catch(e=>{console.error(e);process.exitCode=1});
