// Regenerate the four evergreen clips from the same scenes as the editor.
const { chromium } = require('playwright'),
  fs = require('fs'),
  os = require('os'),
  path = require('path'),
  { spawn } = require('child_process'),
  { once } = require('events');
(async () => {
  const b = await chromium.launch({ args: ['--mute-audio'] }),
    p = await b.newPage({ reducedMotion: 'reduce' });
  p.on('pageerror', console.error);
  await p.goto('http://127.0.0.1:4827');
  await p.evaluate(() => fontsReady);
  for (const [id, slug, ch, ef] of [
    [0, 'village', 'duo', ''],
    [5, 'gingerbread', 'bear', 'glitter'],
    [21, 'midnight', 'penguin', ''],
    [22, 'lanterns', '', 'comet'],
  ]) {
    const bytes = await p.evaluate(
      async ([id, ch, ef]) => {
        window.pic = new Image();
        pic.src = 'art/' + id + '.jpg';
        await pic.decode();
        window.n = { character: ch, side: 'right', effect: ef, evergreen: true };
        const ac = new OfflineAudioContext(1, 24000 * 8, 24000);
        song(ac, cards[id][2], ac.destination);
        const data = (await ac.startRendering()).getChannelData(0);
        let parts = '';
        const raw = new Uint8Array(data.buffer);
        for (let i = 0; i < raw.length; i += 16000)
          parts += String.fromCharCode(...raw.subarray(i, i + 16000));
        return btoa(parts);
      },
      [id, ch, ef],
    );
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pine-'));
    const pcm = path.join(tmp, 'audio.raw');
    fs.writeFileSync(pcm, Buffer.from(bytes, 'base64'));
    let out = 'clips/' + slug;
    const proc = spawn(
      'ffmpeg',
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-y',
        '-f',
        'image2pipe',
        '-framerate',
        '24',
        '-i',
        '-',
        '-ar',
        '24000',
        '-f',
        'f32le',
        '-ac',
        '1',
        '-i',
        pcm,
        '-c:v',
        'libx264',
        '-preset',
        'veryfast',
        '-threads',
        '4',
        '-crf',
        '19',
        '-pix_fmt',
        'yuv420p',
        '-profile:v',
        'baseline',
        '-level',
        '3.1',
        '-movflags',
        '+faststart',
        '-c:a',
        'aac',
        '-b:a',
        '96k',
        '-af',
        'afade=t=out:st=7.3:d=0.7',
        '-ar',
        '44100',
        out + '.mp4',
      ],
      { stdio: ['pipe', 'ignore', 'inherit'], windowsHide: true },
    );
    const exit = once(proc, 'exit');
    for (let i = 0; i < 192; i++) {
      let data = await p.evaluate(
        ([i, id]) => {
          filmFrame($('card'), pic, id, n, i / 24);
          return $('card').toDataURL('image/jpeg', 0.955).split(',')[1];
        },
        [i, id],
      );
      let buf = Buffer.from(data, 'base64');
      if (i === 112)
        await require('sharp')(buf)
          .resize(360)
          .jpeg({ quality: 85 })
          .toFile(out + '.jpg');
      if (!proc.stdin.write(buf)) await once(proc.stdin, 'drain');
    }
    proc.stdin.end();
    const [status] = await exit;
    fs.unlinkSync(pcm);
    fs.rmdirSync(tmp);
    if (status) throw Error('FFmpeg failed');
    console.log(slug, 'rendered');
  }
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
