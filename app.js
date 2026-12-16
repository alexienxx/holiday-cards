'use strict';
const $ = (id) => document.getElementById(id);
const paths = {
  heart: 'M20 5C17 2 14 3 12 6C10 3 7 2 4 5S2 13 12 21C22 13 23 8 20 5Z',
  help: 'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2l-2 2v1m0 3v.1',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  tree: 'M12 2L5 11h3l-5 7h18l-5-7h3zM12 18v4',
  spark: 'M10 4Q10 13 2 13Q10 13 10 22Q10 13 18 13Q10 13 10 4ZM19 2v6m-3-3h6',
  left: 'M20 12H4m7-7-7 7 7 7',
  right: 'M3 12h17m-7-7 7 7-7 7',
  expand: 'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
  flip: 'M3 11a9 9 0 0 1 16-5l2 3m0-6v6h-6M21 13a9 9 0 0 1-16 5l-2-3m0 6v-6h6',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3',
  down: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  share: 'M12 15V2m-5 5 5-5 5 5M7 10H4v11h16V10h-3',
  film: 'M3 5h18v14H3zM7 5v14M17 5v14M3 10h4m-4 4h4m10-4h4m-4 4h4',
  close: 'M5 5l14 14M19 5 5 19',
  play: 'M7 4v16l13-8z',
  pause: 'M8 5v14M16 5v14',
};
function icon(k) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + paths[k] + '"/></svg>';
}
document.querySelectorAll('[data-icon]').forEach((i) => (i.outerHTML = icon(i.dataset.icon)));
const media = matchMedia('(prefers-reduced-motion: reduce)'),
  preview = document.querySelector('.preview');
let videoMode = false,
  character = 'snowman',
  previewAt = null,
  abortRecording;
let paused = media.matches,
  filter = 'all',
  saved = [],
  current = -1,
  photo,
  inside = false,
  canFit = true;
let entered = 0,
  automatic,
  flipTimer,
  observer,
  favoriteView = false,
  lastScroll = 0,
  objectURL,
  file;
let pen = penNames[0],
  ink = Object.values(inks)[0],
  ready = false,
  recording = false;
const active = new Map(),
  selections = new Map();
try {
  saved = order.filter((i) => JSON.parse(localStorage.getItem('pine-favorites') || '[]').includes(i));
} catch (e) {}
const fontsReady = document.fonts
  ? Promise.all(
      ['Script', '600 40px Garamond', ...penNames].map((name) =>
        document.fonts.load(name.startsWith('600') ? name : '40px "' + name + '"').catch(() => []),
      ),
    )
  : Promise.resolve();
function updateFavorite(btn, id) {
  const on = saved.includes(id);
  btn.setAttribute('aria-pressed', String(on));
  btn.setAttribute('aria-label', (on ? 'Unsave ' : 'Save ') + cards[id][0]);
  $('count').textContent = saved.length ? '(' + saved.length + ')' : '';
  btn.onclick = () => {
    saved = on ? saved.filter((i) => i !== id) : saved.concat(id);
    try {
      localStorage.setItem('pine-favorites', JSON.stringify(saved));
    } catch (e) {}
    updateFavorite(btn, id);
    if (current < 0 && favoriteView) gallery();
  };
}
function thumb(canvas) {
  const id = +canvas.dataset.id,
    img = new Image();
  img.onload = () => {
    if (canvas.isConnected && canvas.visible) {
      active.set(canvas, img);
      paint(canvas, img, id, null, 5, false);
    }
  };
  img.onerror = () => {
    if (canvas.isConnected) canvas.parentNode.classList.add('missing');
  };
  img.src = 'art/' + id + '.jpg';
}
function cleanGrid() {
  if (observer) observer.disconnect();
  active.clear();
  $('grid').textContent = '';
}
function gallery() {
  cleanGrid();
  $('collection').textContent = favoriteView
    ? 'Saved cards'
    : filter === 'all'
      ? 'All cards'
      : filter === 'new'
        ? 'New Year'
        : 'Christmas';
  const ids = order.filter(
    (id) =>
      (!favoriteView || saved.includes(id)) &&
      (filter === 'all' || (filter === 'christmas') === !isNewYear(id)),
  );
  $('total').textContent = ids.length;
  $('empty').hidden = !!ids.length;
  if ('IntersectionObserver' in window)
    observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const cv = e.target;
          cv.visible = e.isIntersecting;
          if (!cv.visible) {
            active.delete(cv);
            cv.width = 1;
          } else {
            cv.width = 486;
            thumb(cv);
          }
        }
      },
      { rootMargin: '90px' },
    );
  for (const id of ids) {
    const el = document.createElement('article');
    el.className = 'tile';
    el.innerHTML =
      '<a href="#card-' +
      id +
      '"><div class="art"><canvas width="486" height="642" data-id="' +
      id +
      '" aria-hidden="true"></canvas></div><div class="caption">' +
      cards[id][0] +
      icon('right') +
      '</div></a><button class="favorite">' +
      icon('heart') +
      '</button>';
    updateFavorite(el.lastChild, id);
    $('grid').appendChild(el);
    const cv = el.querySelector('canvas');
    if (observer) observer.observe(cv);
    else {
      cv.visible = true;
      thumb(cv);
    }
  }
  document
    .querySelectorAll('[data-filter]')
    .forEach((b) => b.setAttribute('aria-pressed', b.dataset.filter === filter));
}
document.querySelectorAll('[data-filter]').forEach(
  (b) =>
    (b.onclick = () => {
      filter = b.dataset.filter;
      gallery();
    }),
);
function note() {
  return {
    to: $('to').value.trim(),
    message: $('message').value.trim(),
    from: $('from').value.trim(),
    ink,
    pen,
    character: videoMode ? character : '',
    side: $('position').value,
    effect: videoMode ? $('effect').value : '',
  };
}
function hasNote(n) {
  return !!(n.to || n.from || n.message);
}
function draw(t) {
  if (!ready || current < 0 || previewAt !== null) return;
  const n = note();
  if (!canFit) {
    paint($('card'), photo, current, n, t, false);
    return;
  }
  canFit = paint($('card'), photo, current, n, t, inside);
  $('turn').setAttribute('aria-label', inside ? 'Show cover' : 'Open card');
}
function motion() {
  for (const id of ['motion', 'pauseArt']) {
    $(id).innerHTML = icon(paused ? 'play' : 'pause') + (paused ? 'Play motion' : 'Pause motion');
    $(id).setAttribute('aria-pressed', paused);
    $(id).onclick = () => {
      paused = !paused;
      motion();
    };
  }
  if (paused) {
    clearTimeout(automatic);
    draw(5);
    active.forEach((img, cv) => paint(cv, img, +cv.dataset.id, null, 5, false));
  }
}
let previous = 0;
function frame(now) {
  requestAnimationFrame(frame);
  if (paused || document.hidden || now - previous < 50 || !$('shade').hidden) return;
  previous = now;
  if (current < 0) active.forEach((img, cv) => paint(cv, img, +cv.dataset.id, null, now / 1000, false));
  else if (previewAt === null) draw((now - entered) / 1000);
}
function face(open) {
  clearTimeout(automatic);
  clearTimeout(flipTimer);
  inside = open;
  $('flip').innerHTML = icon('flip') + (open ? 'Show cover' : 'Open card');
  draw(5);
}
function turn() {
  if (previewAt !== null && !recording) {
    previewAt = null;
    sound(false);
  }
  clearTimeout(automatic);
  if (paused || !$('turn').animate) return face(!inside);
  $('turn').animate(
    [
      { transform: 'perspective(1000px) rotateY(0)' },
      { transform: 'perspective(1000px) rotateY(-89deg)', offset: 0.49 },
      { transform: 'perspective(1000px) rotateY(89deg)', offset: 0.51 },
      { transform: 'perspective(1000px) rotateY(0)' },
    ],
    { duration: 760, easing: 'ease-in-out' },
  );
  clearTimeout(flipTimer);
  flipTimer = setTimeout(() => face(!inside), 380);
}
$('turn').onclick = $('flip').onclick = turn;
function fullscreen(on) {
  if (!on && previewAt !== null && !recording) {
    previewAt = null;
    sound(false);
    face(hasNote(note()));
  }
  preview.classList.toggle('full', on);
  document.body.classList.toggle('modal', on);
  $('large').innerHTML = icon(on ? 'close' : 'expand');
  if (on) $('large').focus();
  $('large').setAttribute('aria-label', on ? 'Exit full screen' : 'Full-screen preview');
}
$('large').onclick = () => fullscreen(!preview.classList.contains('full'));
function clearFile() {
  if (objectURL) URL.revokeObjectURL(objectURL);
  objectURL = file = null;
  $('output').hidden = true;
  $('openFile').removeAttribute('href');
  $('status').textContent = '';
}
function sync() {
  const n = note();
  clearFile();
  const len = Array.from($('message').value).length;
  $('counter').textContent = len + ' / 240';
  canFit = !!noteLayout($('card').getContext('2d'), n);
  $('alert').textContent = !canFit
    ? 'Your note needs more space. Shorten it to fit the card.'
    : len > 240
      ? 'A shorter note is easier to read on a phone.'
      : '';
  document.documentElement.style.setProperty('--ink', ink);
  document.documentElement.style.setProperty('--pen', '"' + pen + '"');
  for (const id of ['download', 'share', 'animate', 'gif'])
    $(id).disabled = !ready || !canFit || recording;
  $('previewMovie').disabled = !ready || !canFit || recording;
}
function edit() {
  previewAt = null;
  sync();
  face(true);
}
for (const id of ['to', 'from', 'message']) $(id).oninput = edit;
$('clear').onclick = () => {
  if (!hasNote(note()) || confirm('Clear the names and message?')) {
    for (const id of ['to', 'from', 'message']) $(id).value = '';
    sync();
    face(false);
  }
};
function choices(root, options, select) {
  for (const [i, name] of options.entries()) {
    const b = document.createElement('button');
    b.title = name;
    b.setAttribute('aria-label', name);
    b.setAttribute('aria-pressed', i === 0);
    if (root === 'inks') b.style.setProperty('--color', inks[name]);
    else {
      b.style.fontFamily = '"' + name + '"';
      b.textContent = 'Aa';
    }
    b.onclick = () => {
      for (const other of $(root).children) other.setAttribute('aria-pressed', other === b);
      select(name);
      edit();
    };
    $(root).appendChild(b);
  }
}
choices('fonts', penNames, (name) => (pen = name));
choices('inks', Object.keys(inks), (name) => (ink = inks[name]));
scores.forEach(([name], i) => $('tune').add(new Option(name, i)));
$('tune').add(new Option('No music', 'off'));
$('soundPlay').onclick = $('listen').onclick = () => {
  if ($('tune').value === 'off') $('tune').value = cards[current][2];
  sound(!playing);
  selections.set(current, $('tune').value);
};
$('tune').onchange = () => {
  selections.set(current, $('tune').value);
  sound(playing);
  clearFile();
};
function route() {
  if (abortRecording) abortRecording();
  previewAt = null;
  $('card').getContext('2d').setTransform(1, 0, 0, 1, 0, 0);
  const match = /^#(?:card|video)-(\d+)$/.exec(location.hash);
  const id = match && order.includes(+match[1]) ? +match[1] : -1;
  const back = current >= 0 && id < 0;
  if (current < 0 && id >= 0) lastScroll = window.scrollY;
  videoMode = id >= 0 && location.hash.startsWith('#video');
  $('videoLink').href = '#video-' + (id >= 0 ? id : 0);
  for (const key of ['movieTools', 'clips']) $(key).hidden = !videoMode;
  $('mode').innerHTML = videoMode
    ? icon('left') + 'Back to still card'
    : icon('film') + 'Make a video with this card';
  $('mode').onclick = () => (location.hash = (videoMode ? 'card-' : 'video-') + id);
  current = id;
  if(id>=0&&!hasNote(note()))restoreDraft();
  ready = false;
  clearFile();
  fullscreen(false);
  sound(false);
  face(false);
  $('editor').hidden = id < 0;
  $('gallery').hidden = id >= 0;
  for (const k of ['saved', 'gallery', 'video']) $(k + 'Link').removeAttribute('aria-current');
  if (id < 0) {
    favoriteView = location.hash === '#saved';
    $(favoriteView ? 'savedLink' : 'galleryLink').setAttribute('aria-current', 'page');
    gallery();
    scrollTo(0, back ? lastScroll : 0);
    return;
  }
  cleanGrid();
  scrollTo(0, 0);
  if (videoMode) $('videoLink').setAttribute('aria-current', 'page');
  $('scene').value = id;
  $('cardTitle').textContent = cards[id][0];
  $('back').setAttribute('aria-label', favoriteView ? 'Back to saved cards' : 'Back to gallery');
  $('back').onclick = () => (location.hash = favoriteView ? 'saved' : 'gallery');
  updateFavorite($('saveDesign'), id);
  $('tune').value = selections.get(id) || cards[id][2].toString();
  if(hasNote(note())&&$('resume').hidden)saveDraft();
  $('card').getContext('2d').clearRect(0, 0, 1080, 1920);
  sync();
  $('status').textContent = 'Loading your card…';
  const image = new Image();
  photo = image;
  image.onload = async () => {
    await fontsReady;
    if (photo !== image || id !== current) return;
    ready = true;
    entered = performance.now();
    sync();
    face(paused && hasNote(note()));
    if (!paused && (!videoMode || hasNote(note())))
      automatic = setTimeout(() => {
        if (!inside) turn();
      }, 3500);
  };
  image.onerror = () => {
    if (photo === image)
      $('status').textContent =
        'The picture could not load. Check your connection and reopen this card.';
  };
  image.src = 'art/' + id + '.jpg';
}
function renderStill() {
  const n = note(),
    cv = document.createElement('canvas');
  cv.width = 1080;
  cv.height = 1920;
  paint(cv, photo, current, n, 5, hasNote(n));
  return cv;
}
// A returning visitor may still have the previous device.js in the browser cache.
function countAction(action, id) {
  if (typeof totals !== 'undefined') totals.record(action, id);
}
async function offer(blob, ext, share) {
  if(packaged){clearFile();return nativeExport(blob,ext,share)}
  const design = current;
  if (blob.size) countAction(ext === 'png' ? 'png' : ext === 'gif' ? 'gif' : 'video', design);
  const name = 'post-and-pine-' + (current + 1) + '.' + ext;
  clearFile();
  objectURL = URL.createObjectURL(blob);
  const a = $('openFile');
  a.href = objectURL;
  try {
    file = new File([blob], name, { type: blob.type });
  } catch (e) {}
  $('output').hidden = false;
  let can = false;
  try {
    can = !!(file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] }));
  } catch (e) {}
  $('shareFile').hidden = !can;
  const shareOutput = async () => {
    try {
      await navigator.share({ files: [file] });
      $('status').textContent = 'File sent to the share menu.';
    } catch (e) {
      $('status').textContent =
        e.name === 'AbortError' ? 'Sharing canceled.' : 'Open the file and share it from your device.';
    }
  };
  $('shareFile').onclick = () => { countAction('share'); return shareOutput(); };
  if (share && can) return shareOutput();
  const link = document.createElement('a');
  link.download = name;
  link.href = objectURL;
  document.body.appendChild(link);
  link.click();
  if (ext === 'png' && blob.size) countAction('save', design);
  link.remove();
  $('status').textContent =
    (share ? 'File sharing is unavailable here. ' : '') +
    'Check Downloads, or open the file and save it from there.';
}
function still(share) {
  const image = photo,
    cv = renderStill();
  cv.toBlob((blob) => {
    if (photo !== image || current < 0) return;
    if (blob) offer(blob, 'png', share);
    else $('status').textContent = 'Could not save your card. Please try again.';
  }, 'image/png');
}
$('download').onclick = () => still(false);
$('share').onclick = () => { countAction('share'); still(true); };
$('animate').hidden = $('experimental').hidden = true;
function modal(title, text) {
  $('modalHeading').textContent = title;
  $('details').innerHTML = text;
  $('shade').hidden = false;
  document.body.classList.add('modal');
  $('close').focus();
}
$('help').onclick = () =>
  modal(
    'How it works',
    '<p>Pick a design and tap the picture to turn it over. Add names and a message on the lined paper. Your note follows you as you try other designs until you clear it. A draft can be recovered on this device for up to 24 hours.</p><p>Choose Videos to add characters, a special effect and music. Preview the clip or download a ready-made MP4. Animated recording depends on your browser.</p><p>Tap play to hear the music. Download card saves the illustration and your note together as a still PNG. Share sends the picture to your device’s share menu where supported.</p><p>Hearts save your favorite designs on this device. No account needed.</p>',
  );
$('credits').onclick = () =>
  modal(
    'Art & music',
    '<p>Illustrations created with OpenAI ImageGen for Post &amp; Pine. Artwork and original instrumental scores released under MIT.</p><p>' +
      scores.map((s) => s[0]).join(' · ') +
      '</p><p>DM Sans, Cormorant Garamond, Great Vibes, Caveat, Dancing Script and Kalam under the SIL Open Font License.</p>',
  );
$('close').onclick = () => {
  $('shade').hidden = true;
  document.body.classList.remove('modal');
  ($('modalHeading').textContent === 'How it works' ? $('help') : $('credits')).focus();
};
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!$('shade').hidden) $('close').click();
    else fullscreen(false);
  }
  if (e.key === 'Tab' && !$('shade').hidden) e.preventDefault();
  if (e.key === 'Tab' && preview.classList.contains('full')) {
    const buttons = preview.querySelectorAll('button'),
      first = buttons[0],
      last = buttons[buttons.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    }
    if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});
addEventListener('hashchange', route);
addEventListener('pagehide', () => sound(false));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    sound(false);
    if (!recording) previewAt = null;
  }
});
if (media.addListener)
  media.addListener((e) => {
    paused = e.matches;
    motion();
  });
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
motion();
fontsReady.then(() => {
  if (paused) motion();
});
requestAnimationFrame(frame);
