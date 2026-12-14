'use strict';
// Four original sixteen-beat miniatures. Render the note tails across the
// loop point so neither the speakers nor the movie need a network track.
const scores = [
  [
    'Snowfall Bells',
    0.43,
    [76, 79, 83, 0, 81, 79, 76, 74, 72, 76, 79, 84, 83, 79, 74, 0],
    [48, 45, 41, 43],
  ],
  [
    'Fireside Waltz',
    0.52,
    [69, 0, 72, 76, 74, 72, 67, 0, 65, 69, 72, 0, 71, 69, 67, 64],
    [41, 40, 38, 43],
  ],
  [
    'Midnight Lights',
    0.35,
    [74, 78, 81, 85, 83, 81, 78, 0, 76, 79, 83, 86, 85, 81, 76, 0],
    [50, 47, 43, 45],
  ],
  ['First Light', 0.56, [71, 74, 0, 78, 76, 74, 69, 0, 67, 71, 74, 78, 76, 0, 74, 69], [43, 42, 40, 45]],
];
let audio,
  live,
  playing = false;
function song(ctx, id, destination) {
  const [, beat, melody, bass] = scores[id],
    rate = 24000;
  const buffer = ctx.createBuffer(1, Math.round(16 * beat * rate), rate),
    data = buffer.getChannelData(0);
  function note(at, key, amp, decay, bell = false) {
    const pitch = 2 * Math.PI * 440 * Math.pow(2, (key - 69) / 12);
    const start = Math.round(at * beat * rate);
    for (let i = 0; i < rate * decay * 7; i++) {
      const t = i / rate,
        v = pitch * t;
      data[(start + i) % data.length] +=
        amp *
        Math.min(1, t / 0.024) *
        Math.exp(-t / decay) *
        (Math.sin(v) + 0.23 * Math.sin(v * 2) + 0.13 * Math.sin(v * (bell ? 4.012 : 3)));
    }
  }
  melody.forEach((key, i) => {
    if (key) note(i, key, 0.118, 0.41, id === 0 || id === 2);
  });
  bass.forEach((key, i) => {
    note(i * 4, key, 0.092, 0.78);
    note(i * 4 + 0.14, key + 7, 0.061, 0.66);
    note(i * 4 + 0.29, key + 12, 0.05, 0.6);
  });
  const source = ctx.createBufferSource(),
    gain = ctx.createGain(),
    now = ctx.currentTime;
  source.buffer = buffer;
  source.loop = true;
  source.connect(gain);
  gain.connect(destination);
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.68, now + 0.35);
  source.start();
  return () => {
    gain.gain.cancelScheduledValues(ctx.currentTime);
    gain.gain.setTargetAtTime(0, ctx.currentTime, 0.045);
    source.stop(ctx.currentTime + 0.25);
  };
}
function sound(on) {
  if (live) live();
  live = null;
  playing = false;
  $('musicStatus').textContent = '';
  if (on && $('tune').value !== 'off') {
    try {
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      audio.resume().catch(() => sound(false));
      live = song(audio, +$('tune').value, audio.destination);
      playing = true;
    } catch (e) {
      $('musicStatus').textContent = 'Audio unavailable';
    }
  }
  for (const id of ['listen', 'soundPlay']) {
    $(id).innerHTML = icon(playing ? 'pause' : 'play');
    $(id).setAttribute('aria-label', playing ? 'Pause music' : 'Play music');
  }
}
