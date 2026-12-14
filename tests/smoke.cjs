// Run against a static server. See README for the Playwright setup.
const { chromium, webkit, firefox, devices } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const host = process.env.SITE || 'http://127.0.0.1:4827/';
const matrix = [
  ['android', chromium, devices['Pixel 5']],
  ['ios', webkit, devices['iPhone SE']],
  ['desktop', chromium, { viewport: { width: 1440, height: 950 } }],
  ['tablet', webkit, devices['iPad Mini']],
  ['firefox', firefox, { viewport: { width: 1280, height: 720 } }],
];
async function run([name, engine, options]) {
  const browser = await engine.launch({ args: engine === chromium ? ['--mute-audio'] : [] });
  try {
    const p = await browser.newPage({ ...options, reducedMotion: 'reduce', acceptDownloads: true });
    const errors = [],
      requests = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('console', (e) => {
      if (e.type() === 'error') errors.push(e.text());
    });
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push([r.status(), r.url()]);
    });
    p.on('request', (r) => {
      if (!/^(blob|data):/.test(r.url())) requests.push([r.url(), r.method()]);
    });
    p.setDefaultTimeout(7500);
    async function fit() {
      const size = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
      assert(size[0] <= size[1] + 1, name + ' horizontal overflow ' + size.join('/'));
    }
    async function save(button) {
      const download = p.waitForEvent('download');
      await p.click(button);
      const item = await download;
      assert.equal(await item.failure(), null);
      return fs.readFile(await item.path());
    }
    await p.goto(host, { waitUntil: 'domcontentloaded' });
    await p.waitForSelector('.tile');
    assert.equal(await p.locator('.tile').count(), 40);
    await fit();
    assert.equal(await p.evaluate(() => !!audio), false);
    assert.equal(await p.evaluate(() => paused), true);
    await p.click('[data-filter="christmas"]');
    assert.equal(await p.locator('.tile').count(), 20);
    await p.click('[data-filter="new"]');
    assert.equal(await p.locator('.tile').count(), 20);
    await p.click('[data-filter="all"]');
    await p.click('.favorite');
    await p.click('#savedLink');
    await p.waitForFunction(() => document.querySelectorAll('.tile').length === 1);
    await p.click('.tile a');
    await p.waitForFunction(() => ready);
    await fit();
    await p.fill('#to', 'Sofía');
    await p.fill('#message', 'PrivateNoteTest\nWarm wishes from home.');
    await p.fill('#from', 'Anna');
    await p.click('#fonts button:nth-child(2)');
    await p.click('#inks button:nth-child(3)');
    assert.equal(await p.evaluate(() => inside && canFit), true);
    const hash = () => p.evaluate(() => $('card').toDataURL().slice(-1024));
    const still = await hash();
    await p.waitForTimeout(200);
    assert.equal(await hash(), still);
    await p.click('#large');
    await fit();
    await p.click('#large');
    const img = await save('#download');
    assert.equal(img.readUInt32BE(16), 1080);
    assert.equal(img.readUInt32BE(20), 1920);
    if (!(await p.evaluate(() => navigator.canShare && navigator.share)))
      assert((await save('#share')).equals(img));
    await p.fill('#message', 'A long winter wish. '.repeat(13));
    assert(await p.evaluate(() => canFit));
    await p.fill('#message', 'Many lines\n'.repeat(60));
    assert(await p.isDisabled('#download'));
    await p.fill('#message', 'PrivateNoteTest');
    const { width, height } = p.viewportSize();
    await p.setViewportSize({ width: height, height: width });
    await fit();
    await p.click('#back');
    await p.waitForSelector('.tile');
    await fit();
    await p.click('#galleryLink');
    await p.waitForFunction(() => document.querySelectorAll('.tile').length === 40);
    await p.click('a[href="#card-21"]');
    await p.waitForFunction(() => current === 21 && ready);
    assert.equal(await p.inputValue('#message'), 'PrivateNoteTest');
    await p.setViewportSize({ width, height });
    await p.click('#mode');
    await p.waitForFunction(() => videoMode && ready);
    await fit();
    await p.click('#friends button:last-child');
    await p.selectOption('#effect', 'glitter');
    await p.selectOption('#scene', '5');
    await p.waitForFunction(() => current === 5 && ready);
    assert.equal(await p.evaluate(() => note().character), 'duo');
    await p.fill('#from', 'Jo');
    const changed = await save('#download');
    assert(!changed.equals(img));
    await p.setViewportSize({ width: height, height: width });
    await fit();
    if (name === 'desktop') {
      await p.click('#listen');
      await p.waitForFunction(() => playing && audio.state === 'running');
      await p.selectOption('#tune', '1');
      await p.click('#soundPlay');
      assert.equal(await p.evaluate(() => playing), false);
      await p.click('#pauseArt');
      await p.click('#flip');
      await p.waitForTimeout(650);
      assert.equal(await p.evaluate(() => inside), false);
      const checks = await p.evaluate(async () => {
        const cv = document.createElement('canvas');
        cv.width = 270;
        cv.height = 480;
        for (let id = 0; id < 40; id++) {
          const im = new Image();
          im.src = 'art/' + id + '.jpg';
          await im.decode();
          paint(cv, im, id, note(), 1, true);
          const a = cv.toDataURL();
          paint(cv, im, id, note(), 5, true);
          if (a === cv.toDataURL()) return id;
        }
        return -1;
      });
      assert.equal(checks, -1);
    }
    if (['android', 'ios'].includes(name)) {
      p.setDefaultTimeout(25000);
      const gif = await save('#gif');
      assert.equal(gif.toString('ascii', 0, 6), 'GIF89a');
      assert.equal(gif.readUInt16LE(6), 360);
      assert.equal(gif.readUInt16LE(8), 640);
      if (process.env.OUTPUT) await fs.writeFile(process.env.OUTPUT + '/' + name + '.gif', gif);
    }
    if (['desktop', 'ios', 'android'].includes(name) && (await p.isVisible('#animate'))) {
      p.setDefaultTimeout(22000);
      const clip = await save('#animate');
      assert(clip.length > 15000);
      console.log(name, 'recorded', clip.length, await p.textContent('#experimental'));
      if (process.env.OUTPUT) await fs.writeFile(process.env.OUTPUT + '/' + name + '.video', clip);
    }
    assert.deepEqual(errors, []);
    assert(
      requests.every(
        ([url, m]) =>
          m === 'GET' && url.startsWith(host) && !url.includes('PrivateNoteTest') && !url.includes('?'),
      ),
    );
    console.log('PASS', name, width, height, img.length, 'bytes', requests.length, 'same-site requests');
  } finally {
    await browser.close();
  }
}
(async () => {
  for (const entry of matrix) {
    if (process.argv[2] && entry[0] !== process.argv[2]) continue;
    try {
      await run(entry);
    } catch (e) {
      console.error(entry[0], e);
      process.exitCode = 1;
    }
  }
})();
