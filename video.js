'use strict';
for (const id of order) $('scene').add(new Option(cards[id][0], id));
$('scene').onchange = () => location.replace('#video-' + $('scene').value);
$('position').onchange = $('effect').onchange = () => {
  previewAt = null;
  sync();
  face(false);
};
for (const name of ['none', 'snowman', 'penguin', 'bear', 'duo']) {
  const b = document.createElement('button'),
    value = name === 'none' ? '' : name;
  const cv = document.createElement('canvas');
  cv.width = 160;
  cv.height = 132;
  const c = cv.getContext('2d');
  if (value === 'duo') {
    friend(c, 'snowman', 41, 120, 0.31, 0);
    friend(c, 'penguin', 114, 120, 0.31, 0.8);
  } else if (value) friend(c, value, 80, 128, 0.38, 0);
  else {
    c.fillStyle = '#42645d';
    c.font = '60px serif';
    c.textAlign = 'center';
    c.fillText('∅', 80, 84);
  }
  b.appendChild(cv);
  b.appendChild(document.createTextNode(name[0].toUpperCase() + name.slice(1)));
  b.setAttribute('aria-pressed', character === value);
  b.onclick = () => {
    character = value;
    $('position').disabled = !value || value === 'duo';
    for (const item of $('friends').children) item.setAttribute('aria-pressed', item === b);
    $('effect').onchange();
  };
  $('friends').appendChild(b);
}
for (const [title, slug] of [
  ['Village friends', 'village'],
  ['Gingerbread', 'gingerbread'],
  ['Midnight', 'midnight'],
  ['Lanterns', 'lanterns'],
]) {
  const el = document.createElement('div');
  el.innerHTML =
    '<video controls playsinline preload="none" aria-label="' +
    title +
    '" poster="clips/' +
    slug +
    '.jpg" src="clips/' +
    slug +
    '.mp4"></video><a download href="clips/' +
    slug +
    '.mp4">' +
    icon('down') +
    title +
    '</a>';
  el.firstChild.onplay = () => {
    sound(false);
    document.querySelectorAll('video').forEach((v) => {
      if (v !== el.firstChild) v.pause();
    });
  };
  $('previews').appendChild(el);
}
function filmFrame(cv, img, id, n, t) {
  const open = hasNote(n) && t >= 3;
  const flip = hasNote(n) && Math.abs(t - 3) < 0.38;
  paint(cv, img, id, n, t, open);
  if (flip) {
    const temp = document.createElement('canvas');
    temp.width = cv.width;
    temp.height = cv.height;
    temp.getContext('2d').drawImage(cv, 0, 0);
    const c = cv.getContext('2d'),
      scale = Math.sin((Math.abs(t - 3) * Math.PI) / 0.76);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#102e29';
    c.fillRect(0, 0, cv.width, cv.height);
    c.drawImage(temp, (cv.width * (1 - scale)) / 2, 0, cv.width * scale, cv.height);
  }
}
$('previewMovie').onclick = () => {
  if (!ready || recording) return;
  document.querySelectorAll('video').forEach((v) => v.pause());
  clearTimeout(automatic);
  clearTimeout(flipTimer);
  if (previewAt !== null) {
    previewAt = null;
    sound(false);
    face(hasNote(note()));
    return;
  }
  fullscreen(true);
  sound(true);
  const start = performance.now();
  previewAt = start;
  const n = note();
  function loop(now) {
    if (previewAt !== start) return;
    const t = (now - start) / 1000;
    if (t >= 8) {
      previewAt = null;
      sound(false);
      face(hasNote(n));
      return;
    }
    filmFrame($('card'), photo, current, n, t);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
};
const formats = [
  'video/mp4;codecs=avc1.42E01F,mp4a.40.2',
  'video/mp4',
  'video/webm;codecs=vp8,opus',
  'video/webm',
];
const format =
  window.MediaRecorder &&
  MediaRecorder.isTypeSupported &&
  $('card').captureStream &&
  formats.find((f) => MediaRecorder.isTypeSupported(f));
$('videoInfo').hidden = !format;
$('animate').hidden = !format;
$('experimental').hidden = false;
$('experimental').textContent = format
  ? 'Experimental · ' + (format.includes('mp4') ? 'MP4' : 'WebM')
  : 'Custom recording unavailable. See Videos for MP4s.';
function record() {
  if (recording || !ready || !format) return;
  sound(false);
  clearTimeout(automatic);
  clearTimeout(flipTimer);
  const n = note(),
    id = current,
    img = photo,
    track = $('tune').value;
  const cv = document.createElement('canvas');
  const mobile = packaged || /Android|iPhone|iPad/.test(navigator.userAgent);
  cv.width = mobile ? 540 : 720;
  cv.height = mobile ? 960 : 1280;
  const fps = mobile ? 15 : 24;
  const parts = [];
  let recorder,
    stream,
    stopSong,
    mixer,
    timer,
    aborted = false,
    ended = false,
    failed = false;
  recording = true;
  sync();
  previewAt = -1;
  const controls = Array.from(
    document.querySelectorAll('#editor input,#editor textarea,#editor select,#editor button:not(#back)'),
  ).filter((b) => !b.disabled);
  controls.forEach((b) => (b.disabled = true));
  $('status').textContent = 'Starting video… Keep this page open.';
  function done() {
    if (ended) return;
    ended = true;
    clearTimeout(timer);
    if (stopSong) stopSong();
    if (mixer) mixer.close().catch(() => {});
    if (stream) stream.getTracks().forEach((tr) => tr.stop());
    controls.forEach((b) => (b.disabled = false));
    recording = false;
    abortRecording = null;
    previewAt = null;
    if (img !== photo || id !== current) return;
    sync();
    face(hasNote(n));
    if (aborted || failed || !parts.length) {
      $('status').textContent = aborted
        ? 'Recording canceled. Your note is still here.'
        : 'This browser could not record. Try the PNG or a ready-made video.';
      return;
    }
    const type = (recorder.mimeType || format).split(';')[0];
    offer(new Blob(parts, { type }), type.includes('mp4') ? 'mp4' : 'webm', false);
  }
  function abort() {
    aborted = true;
    if (recorder && recorder.state === 'recording') recorder.stop();
    done();
  }
  abortRecording = abort;
  try {
    filmFrame(cv, img, id, n, 0);
    stream = cv.captureStream(fps);
    if (track !== 'off') {
      mixer = new (window.AudioContext || window.webkitAudioContext)();
      const destination = mixer.createMediaStreamDestination();
      stream.addTrack(destination.stream.getAudioTracks()[0]);
      stopSong = song(mixer, +track, destination);
      mixer.resume().catch(abort);
    }
    recorder = new MediaRecorder(stream, { mimeType: format, videoBitsPerSecond: mobile ? 1900000 : 4000000 });
    recorder.ondataavailable = (e) => {
      if (e.data.size) parts.push(e.data);
    };
    recorder.onstop = done;
    recorder.onerror = () => {
      failed = true;
      done();
    };
    recorder.start();
    const start = performance.now();
    let last = -Infinity;
    function step(now) {
      if (ended) return;
      const t = (now - start) / 1000;
      if (t >= 8) {
        recorder.stop();
        return;
      }
      if (now - last < 1000 / fps - 2) { requestAnimationFrame(step); return; }
      last = now;
      filmFrame(cv, img, id, n, t);
      const ctx = $('card').getContext('2d');
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(cv, 0, 0, $('card').width, $('card').height);
      $('status').textContent = 'Recording… ' + Math.ceil(8 - t) + ' seconds left. Keep this page open.';
      requestAnimationFrame(step);
    }
    timer = setTimeout(abort, 15000);
    requestAnimationFrame(step);
  } catch (e) {
    failed = true;
    done();
  }
}
$('animate').onclick = record;
$('gif').onclick = async () => {
  if (recording) return;
  const items = Array.from(
    document.querySelectorAll('#editor input,#editor textarea,#editor select,#editor button:not(#back)'),
  ).filter((b) => !b.disabled);
  items.forEach((el) => (el.disabled = true));
  const restore = () => items.forEach((el) => (el.disabled = false));
  const operation = makeGif();
  const stop = abortRecording;
  if (stop)
    abortRecording = () => {
      stop();
      restore();
      sync();
    };
  await operation;
  if (photo && current >= 0 && !recording) {
    restore();
    $('position').disabled = !character || character === 'duo';
  }
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden && abortRecording) abortRecording();
});
addEventListener('hashchange', () => document.querySelectorAll('video').forEach((v) => v.pause()));
setupDevice();route();
