'use strict';
// A small GIF89a writer for devices without a canvas video encoder.
// One global palette is learned from both sides. Unchanged pixels in
// subsequent frames are transparent, so the painting need not be repeated.
function paletteOf(samples) {
  const histogram = new Int32Array(32768);
  for (const pixels of samples) {
    for (let i = 0; i < pixels.length; i += 4) histogram[bin(pixels, i)]++;
  }
  const colors = [];
  histogram.forEach((n, key) => {
    if (n) colors.push({ rgb: [key >> 10, (key >> 5) & 31, key & 31], weight: Math.sqrt(n) });
  });
  function box(entries) {
    const lo = [31, 31, 31],
      hi = [0, 0, 0];
    let mass = 0;
    for (const { rgb, weight } of entries) {
      mass += weight;
      for (let i = 0; i < 3; i++) {
        lo[i] = Math.min(lo[i], rgb[i]);
        hi[i] = Math.max(hi[i], rgb[i]);
      }
    }
    const ranges = hi.map((v, i) => v - lo[i]),
      span = Math.max(...ranges);
    return { entries, score: span * Math.sqrt(mass), axis: ranges.indexOf(span), mass };
  }
  const boxes = [box(colors)];
  while (boxes.length < 255) {
    boxes.sort((a, b) => a.score - b.score);
    const item = boxes.pop();
    if (!item.score) {
      boxes.push(item);
      break;
    }
    const { entries, axis, mass } = item;
    entries.sort((a, b) => a.rgb[axis] - b.rgb[axis]);
    let total = 0,
      k = 0;
    while (k < entries.length - 1 && total < mass / 2) total += entries[k++].weight;
    boxes.push(box(entries.slice(0, k)), box(entries.slice(k)));
  }
  const rgb = [];
  for (const { entries, mass } of boxes) {
    for (let i = 0; i < 3; i++)
      rgb.push(Math.round(4 + (8 * entries.reduce((s, e) => s + e.rgb[i] * e.weight, 0)) / mass));
  }
  while (rgb.length < 768) rgb.push(0);
  return rgb;
}
function bin(data, i) {
  return ((data[i] & 248) << 7) | ((data[i + 1] & 248) << 2) | (data[i + 2] >> 3);
}
function gifWriter(w, h, samples) {
  const colors = paletteOf(samples),
    cache = new Int16Array(32768).fill(-1);
  const word = (n) => [n & 255, n >> 8];
  const ascii = (s) => Array.from(s, (c) => c.charCodeAt(0));
  const chunks = [
    new Uint8Array([
      ...ascii('GIF89a'),
      ...word(w),
      ...word(h),
      247,
      0,
      0,
      ...colors,
      33,
      255,
      11,
      ...ascii('NETSCAPE2.0'),
      3,
      1,
      0,
      0,
      0,
    ]),
  ];
  const prev = new Uint8Array(w * h).fill(255);
  function index(pixels, i) {
    const key = bin(pixels, i);
    if (cache[key] >= 0) return cache[key];
    const r = (key >> 10) * 8 + 4,
      g = ((key >> 5) & 31) * 8 + 4,
      b = (key & 31) * 8 + 4;
    let d = Infinity,
      at = 0;
    for (let k = 0; k < 765; k += 3) {
      const score = (r - colors[k]) ** 2 + (g - colors[k + 1]) ** 2 + (b - colors[k + 2]) ** 2;
      if (score < d) {
        d = score;
        at = k / 3;
      }
    }
    cache[key] = at;
    return at;
  }
  function append(pixels) {
    const bytes = [33, 249, 4, 5, 10, 0, 255, 0, 44, 0, 0, 0, 0, ...word(w), ...word(h), 0, 8];
    const dict = new Map();
    let code = 258,
      bits = 9,
      pack = 0,
      used = 0,
      block = bytes.length;
    bytes.push(0);
    function emit(value) {
      pack |= value << used;
      used += bits;
      while (used >= 8) {
        if (bytes[block] === 255) {
          block = bytes.length;
          bytes.push(0);
        }
        bytes.push(pack & 255);
        bytes[block]++;
        pack >>>= 8;
        used -= 8;
      }
    }
    emit(256);
    let prefix = -1;
    for (let j = 0; j < w * h; j++) {
      const next = index(pixels, j * 4),
        value = prev[j] === next ? 255 : next;
      prev[j] = next;
      if (prefix < 0) {
        prefix = value;
        continue;
      }
      const key = (prefix << 8) | value,
        found = dict.get(key);
      if (found !== undefined) {
        prefix = found;
        continue;
      }
      emit(prefix);
      if (code === 1 << bits && bits < 12) bits++;
      if (code < 4096) dict.set(key, code++);
      else {
        emit(256);
        dict.clear();
        bits = 9;
        code = 258;
      }
      prefix = value;
    }
    emit(prefix);
    if (code === 1 << bits && bits < 12) bits++;
    emit(257);
    if (used) {
      bits = 8 - used;
      emit(0);
    }
    bytes.push(0);
    chunks.push(new Uint8Array(bytes));
  }
  return { append, finish: () => new Blob([...chunks, new Uint8Array([59])], { type: 'image/gif' }) };
}
async function makeGif() {
  if (recording || !ready || !canFit) return;
  const n = note(),
    img = photo,
    id = current;
  const cv = document.createElement('canvas');
  cv.width = 360;
  cv.height = 640;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  const frameAt = (t) => {
    filmFrame(cv, img, id, n, t);
    return ctx.getImageData(0, 0, 360, 640).data;
  };
  let stopped = false;
  recording = true;
  sync();
  abortRecording = () => {
    stopped = true;
    recording = false;
    abortRecording = null;
  };
  try {
    const writer = gifWriter(360, 640, [frameAt(1.3), frameAt(5)]);
    for (let i = 0; i < 80; i++) {
      if (stopped) return;
      writer.append(frameAt(i / 10));
      $('status').textContent = 'Making silent animation… ' + Math.round((i + 1) * 1.25) + '%';
      await new Promise((resolve) => setTimeout(resolve, 1));
    }
    if (!stopped) await offer(writer.finish(), 'gif', false);
  } catch (e) {
    if (!stopped) $('status').textContent = 'Could not finish the animation. Try Download card.';
  } finally {
    if (!stopped) {
      recording = false;
      abortRecording = null;
      for (const key of ['download', 'share', 'animate', 'previewMovie', 'gif'])
        $(key).disabled = !ready || !canFit;
    }
  }
}
