const { chromium, webkit, devices } = require('playwright');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const { once } = require('node:events');
function testServer() {
  const types = {
    html: 'text/html',
    js: 'application/javascript',
    css: 'text/css',
    woff2: 'font/woff2',
    mp4: 'video/mp4',
    svg: 'image/svg+xml',
    webmanifest: 'application/manifest+json',
  };
  return http.createServer((req, res) => {
    const name = req.url === '/' ? 'index.html' : req.url.slice(1);
    if (!/^(?:(?:fonts|clips|art)\/)?[a-z0-9-]+\.[a-z0-9]+$/i.test(name) || !fs.existsSync(name)) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, { 'Content-Type': types[name.split('.').pop()] || 'application/octet-stream' });
    fs.createReadStream(name).pipe(res);
  });
}
async function check(engine, profile) {
  const server = testServer().listen(0, '127.0.0.1');
  await once(server, 'listening');
  const site = 'http://127.0.0.1:' + server.address().port + '/';
  const b = await engine.launch({ args: engine === chromium ? ['--mute-audio'] : [] });
  try {
    const context = await b.newContext({ ...profile, reducedMotion: 'reduce' });
    const errors = [],
      bad = [];
    context.on('page', (p) => p.on('pageerror', (e) => errors.push(String(e))));
    context.on('request', (req) => {
      if (req.url().includes('SecretTest') || req.postData()) bad.push(req.url());
    });
    const p = await context.newPage();
    await p.goto(site);
    await p.waitForSelector('.tile');
    const sw = await p.evaluate(async () => {
      if (!navigator.serviceWorker) return 'unsupported';
      return Promise.race([
        navigator.serviceWorker.ready.then((w) => w.active.state),
        new Promise((r) => setTimeout(() => r('timeout'), 35000)),
      ]);
    });
    console.log(engine.name(), 'service worker', sw);
    assert(sw === 'activated' || sw === 'activating');
    await p.click('#videoLink');
    await p.waitForFunction(() => ready);
    await p.click('#message');
    await p.keyboard.type('SecretTest');
    await p.keyboard.press('Enter');
    await p.keyboard.type('Holiday wishes!');
    await p.fill('#to', 'June');
    await p.fill('#from', 'Lee');
    await p.click('#friends button:last-child');
    await p.selectOption('#effect', 'glitter');
    await p.selectOption('#tune', '2');
    await p.click('#fonts button:nth-child(3)');
    await p.click('#inks button:nth-child(2)');
    await p.setViewportSize({ width: 568, height: 320 });
    await p.click('#large');
    const box = await p.locator('#flip').boundingBox();
    assert(box.y >= 0 && box.y + box.height <= 320);
    await p.click('#large');
    await p.reload();
    await p.waitForFunction(() => ready);
    assert.equal(await p.inputValue('#message'), 'SecretTest\nHoliday wishes!');
    await p.close();
    const q = await context.newPage();
    q.setDefaultTimeout(10000);
    if (sw.startsWith('activat')) {
      server.close();
      server.closeAllConnections();
    }
    await q.goto(site);
    await q.click('#resume');
    await q.waitForFunction(() => ready);
    assert.equal(await q.inputValue('#message'), 'SecretTest\nHoliday wishes!');
    assert.equal(await q.inputValue('#to'), 'June');
    assert.equal(await q.inputValue('#from'), 'Lee');
    assert.equal(await q.inputValue('#effect'), 'glitter');
    assert.equal(await q.inputValue('#tune'), '2');
    assert.equal(await q.evaluate(() => note().character), 'duo');
    assert.equal(await q.evaluate(() => note().pen), 'Kalam');
    assert.equal(await q.evaluate(() => playing), false);
    await q.selectOption('#scene', '38');
    await q.waitForFunction(() => ready && current === 38);
    const download = q.waitForEvent('download');
    await q.click('#download');
    assert.equal(await (await download).failure(), null);
    if (sw.startsWith('activat')) {
      const r = await q.evaluate(async () => {
        const reply = await fetch('clips/village.mp4', { headers: { Range: 'bytes=0-63' } });
        return [reply.status, (await reply.arrayBuffer()).byteLength];
      });
      assert.deepEqual(r, [206, 64]);
    }
    q.on('dialog', (d) => d.accept());
    await q.click('#clear');
    await q.reload();
    await q.waitForFunction(() => ready);
    assert.equal(await q.inputValue('#message'), '');
    await q.goto(site);
    assert(await q.isHidden('#resume'));
    assert.deepEqual(errors, []);
    assert.deepEqual(bad, []);
    console.log('PASS', engine.name(), 'recovery, keyboard, rotate, clear');
  } finally {
    server.close();
    server.closeAllConnections();
    await b.close();
  }
}
(async () => {
  for (const pair of [
    [chromium, { viewport: { width: 1366, height: 768 } }],
    [webkit, devices['iPhone SE']],
  ])
    await check(...pair);
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
