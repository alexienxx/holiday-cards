'use strict';
const tau = 2 * Math.PI;
function halo(c, x, y, r, color = '#ffb337', amount = 0.6) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color + '00');
  c.save();
  c.globalAlpha *= amount;
  c.globalCompositeOperation = 'screen';
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
  c.restore();
}
function star(c, x, y, r) {
  c.save();
  c.translate(x, y);
  c.fillStyle = '#ffedb3';
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8,
      d = i % 2 ? r * 0.19 : r;
    c.lineTo(Math.cos(a) * d * 0.78, Math.sin(a) * d);
  }
  c.fill();
  c.restore();
}
function dot(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
}
function scene(c, img, id, h, t, evergreen = false) {
  const [, kind, , lights] = cards[id],
    w = 1080,
    cover = Math.max(w / img.width, h / img.height);
  const iw = cover * img.width,
    ih = cover * img.height;
  const dx = (w - iw) / 2,
    dy = (h - ih) / 2;
  c.save();
  c.beginPath();
  c.rect(0, 0, w, h);
  c.clip();
  if (id === 2) {
    const drift = Math.sin((t * tau) / 9);
    c.translate(-48 + 44 * drift, -44 - 30 * drift);
    c.scale(1.09, 1.09);
  }
  c.translate(dx, dy);
  c.drawImage(img, 0, 0, iw, ih);
  const phase = t % 9;
  lights.forEach((v, j) => {
    if (j % 2) return;
    const x = v * iw,
      y = lights[j + 1] * ih,
      s = Math.sin(t * 2 + j) * 0.5 + 0.5;
    const lit = Math.min(1, Math.max(0, (phase - j * 0.18) * 3), 9 - phase);
    halo(c, x, y, iw * 0.077, '#ffb332', lit * (0.44 + 0.42 * s));
    if (kind !== 'snow') star(c, x, y, lit * (7 + 16 * s));
    if (id === 0 && j < 8) halo(c, x, y, iw * 0.035, '#ffb32a', lit * 0.91);
  });
  if (id === 0 || kind === 'steam') {
    const x = iw * (id === 0 ? 0.735 : 0.649),
      y = ih * (id === 0 ? 0.532 : 0.435);
    for (let i = 0; i < 13; i++) {
      const a = (t * 0.22 + i / 13) % 1;
      halo(
        c,
        x + iw * (a * 0.09 + 0.012 * Math.sin(10 * a + t)),
        y - ih * 0.2 * a,
        iw * (0.015 + 0.05 * a),
        '#fffafa',
        0.26 * (1 - a),
      );
    }
  }
  if (['snow', 'steam', 'frost', 'aurora'].includes(kind)) {
    for (let i = 0; i < 74; i++) {
      const d = 1 + (i % 4);
      c.globalAlpha = 0.35 + (i % 6) / 10;
      dot(
        c,
        ((i * 0.618 + t * 0.004 * d) % 1) * iw + 12 * Math.sin(i + t),
        ((i * 0.27183 + t * 0.013 * d) % 1) * ih,
        d * 1.25,
        'white',
      );
    }
    c.globalAlpha = 1;
  }
  if (id !== 0) extras(c, id, kind, iw, ih, t, phase);
  if (id === 2) {
    for (let j = 0; j < 28; j++) {
      const a = (j * 0.27 + t * 0.4) % 1;
      star(c, iw * (0.23 - a * 0.24), ih * (0.4 + a * 0.08 + 0.018 * Math.sin(j)), (1 - a) * 13);
    }
  }
  if (id === 1) {
    for (let j = 0; j < 3; j++) {
      const a = Math.sin(Math.PI * Math.min(1, Math.max(0, phase - 3.1 - j * 0.4)));
      halo(c, iw * (0.315 + j * 0.21), ih * 0.855, iw * 0.14, '#ffc75e', a * 0.8);
    }
  }
  c.restore();
  const year = isNewYear(id);
  const g = c.createLinearGradient(0, 0, 0, Math.min(800, h * 0.67));
  g.addColorStop(0, 'rgba(9,17,32,.48)');
  g.addColorStop(0.52, 'rgba(9,17,32,.42)');
  g.addColorStop(1, 'rgba(9,17,32,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.save();
  c.translate(540, h > 1700 ? (id === 2 ? 170 : 245) : h < 1220 ? 55 : id === 2 ? 95 : 132);
  const scale = h < 1220 ? 0.74 : h < 1600 ? 0.87 : 1;
  c.scale(scale, scale);
  c.textAlign = 'center';
  c.shadowColor = '#22182aaa';
  c.shadowBlur = 8;
  c.shadowOffsetY = 3;
  c.fillStyle = '#fff5d5';
  if (year) {
    c.font = '600 74px Garamond,serif';
    c.fillText('H A P P Y', 0, 96);
    c.font = '170px Script,cursive';
    c.fillText('New Year', -10, 258);
    c.font = '600 86px Garamond,serif';
    if ((id === 20 || id === 21) && t % 9 < 3) {
      c.globalAlpha = 1 - Math.pow(t % 1, 3);
      c.fillText(String(3 - Math.floor(t % 9)), 0, 363);
    } else if (!evergreen) c.fillText(String(comingYear(new Date())).split('').join(' '), 0, 363);
    else star(c, 0, 334, 30);
  } else {
    c.font = '143px Script,cursive';
    c.fillText('Merry', -7, 112);
    c.font = '176px Script,cursive';
    c.fillText('Christmas', -12, 288);
  }
  star(c, -258, 71, 19);
  star(c, 244, 64, 16);
  c.restore();
}
function wrapLines(c, value, width) {
  const lines = [];
  for (const p of value.split('\n')) {
    let line = '';
    for (const word of p.split(/(\s+)/)) {
      if (c.measureText(line + word).width <= width) {
        line += word;
        continue;
      }
      if (line.trim()) lines.push(line.trimEnd());
      line = word.trimStart();
      if (c.measureText(line).width > width) {
        let part = '';
        for (const ch of line) {
          if (c.measureText(part + ch).width > width) {
            lines.push(part);
            part = '';
          }
          part += ch;
        }
        line = part;
      }
    }
    lines.push(line.trimEnd());
  }
  return lines;
}
function noteLayout(c, n) {
  if (n.to.length + n.from.length + n.message.length > 1600) return null;
  for (let size = 74; size >= 38; size -= 2) {
    const lines = [];
    for (const [value, factor] of [
      [n.to, 1.15],
      [n.message, 1],
      [n.from && '— ' + n.from, 1.03],
    ]) {
      if (!value) continue;
      const px = size * factor,
        font = px + 'px "' + n.pen + '",serif';
      c.font = font;
      if (lines.length) lines.push({ height: size * 0.36 });
      for (const text of wrapLines(c, value, 900)) lines.push({ text, font, height: px * 1.4 });
    }
    const height = lines.reduce((sum, l) => sum + l.height, 0);
    if (height <= 820) return { height, lines };
  }
  return null;
}
function decorateAt(c, n, t, h) {
  c.save();
  c.beginPath();
  c.rect(0, 0, 1080, h);
  c.clip();
  decorate(c, n, t, h);
  c.restore();
}
function paint(canvas, img, id, n, t, inside) {
  const c = canvas.getContext('2d'),
    h = (canvas.height * 1080) / canvas.width;
  c.setTransform(canvas.width / 1080, 0, 0, canvas.width / 1080, 0, 0);
  if (!inside) {
    scene(c, img, id, h, t, n && n.evergreen);
    decorateAt(c, n, t, h);
    return true;
  }
  const layout = noteLayout(c, n);
  if (!layout) {
    scene(c, img, id, h, t);
    return false;
  }
  const cut = Math.min(1320, 1920 - layout.height - 144);
  c.fillStyle = '#fffaf0';
  c.fillRect(0, 0, 1080, h);
  scene(c, img, id, cut, t);
  decorateAt(c, n, t, cut);
  c.fillStyle = '#c19c60';
  c.fillRect(0, cut, 1080, 5);
  dot(c, 540, cut, 46, '#fffaf0');
  star(c, 540, cut, 29);
  c.textAlign = 'center';
  c.fillStyle = n.ink;
  let y = (1920 + cut - layout.height) / 2 + 10;
  if (!layout.lines.length) {
    c.font = '68px "' + n.pen + '",serif';
    c.fillText('A little note for you', 540, cut + 310);
  }
  for (const l of layout.lines) {
    if (l.text) {
      c.font = l.font;
      c.fillText(l.text, 540, y + l.height * 0.71);
    }
    y += l.height;
  }
  return true;
}

// In-scene accents follow the painting's coordinates, including when cropped.
function extras(c, id, kind, w, h, t, p) {
  c.save();
  const gold = '#ffe090';
  if (kind === 'sand') {
    for (let j = 0; j < 57; j++)
      dot(c, w * 0.5 + 3 * Math.sin(j), h * (0.53 + 0.15 * ((t * 1.3 + j * 0.24) % 1)), 2, gold);
  }
  if (id === 9) {
    c.save();
    c.translate(0.65 * w, 0.32 * h);
    c.rotate(0.14 * Math.sin(t * 1.2));
    const ray = c.createLinearGradient(-0.64 * w, 0, 0, 0);
    ray.addColorStop(0, '#ffecaa00');
    ray.addColorStop(1, '#ffecaa80');
    c.fillStyle = ray;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(-0.67 * w, -108);
    c.lineTo(-0.67 * w, 108);
    c.fill();
    c.restore();
  }
  if (kind === 'flame') {
    for (let i = 0; i < 18; i++) {
      const a = (i * 0.382 + t * 0.29) % 1;
      const x = w * (0.901 + (i % 7) * 0.016),
        y = h * (0.046 + 0.435 * a);
      dot(c, x, y, 1 + (i % 4), '#fffcf5');
    }
    for (let i = 0; i < 6; i++) {
      const x = w * (0.26 + 0.034 * i),
        y = h * 0.65,
        z = h * (0.06 + 0.036 * Math.sin(t * 5 + i) + 0.021 * Math.sin(i + 3 * t));
      c.save();
      c.globalCompositeOperation = 'screen';
      c.fillStyle = '#ffb12b8c';
      c.beginPath();
      c.moveTo(x - 17, y);
      c.quadraticCurveTo(x - 34, y - z * 0.52, x + 18 * Math.sin(t * 6 + i), y - z);
      c.quadraticCurveTo(x + 55, y - z * 0.23, x + 14, y);
      c.fill();
      c.restore();
    }
  }
  if (kind === 'flame' || kind === 'candles') {
    const [x, y] = cards[id][3];
    for (let i = 0; i < 18; i++) {
      const a = (t * 0.55 + i / 18) % 1;
      const xx = (x + 0.05 * Math.sin(i * 17) + 0.01 * Math.sin(t * 5 + i)) * w,
        yy = (y - 0.14 * a) * h;
      halo(c, xx, yy, 80 * (1 - a), '#ff8219', 0.48);
      if (a > 0.23) dot(c, xx, yy, (1 - a) * 5, gold);
    }
  }
  if (kind === 'aurora') {
    for (let j = 0; j < 20; j++)
      halo(c, (j * w) / 18, h * (0.28 + 0.07 * Math.sin(t * 0.84 + j * 0.34)), 152, '#32ffb5', 0.12);
    if (id === 4) halo(c, 0.605 * w, 0.451 * h, 105, '#ffffff', 0.24 + 0.17 * Math.sin(t * 3));
  }
  if (kind === 'tree') {
    halo(c, 0.5 * w, 0.24 * h, 210, '#ffc742', Math.max(0, Math.sin((p - 3) * 1.3)));
    for (let j = 0; j < 44; j++) {
      let u = j / 44,
        a = Math.cos(j * 0.8);
      const on = Math.min(1, Math.max(0, p * 13 - j), 9 - p);
      dot(c, w * (0.5 + a * (0.03 + 0.29 * u)), h * (0.29 + u * 0.48), on * 5, gold);
    }
  }
  if (kind === 'clock') {
    c.save();
    c.translate(w * 0.57, h * 0.633);
    c.rotate((-Math.max(0, 3 - p) * tau) / 60);
    c.strokeStyle = '#65401c';
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(0, 20);
    c.lineTo(0, -h * 0.222);
    c.stroke();
    c.restore();
    if (p > 3) halo(c, 0.57 * w, 0.63 * h, 420, '#fffaae', Math.max(0, 4 - p) * 0.67);
  }
  if (kind === 'burst') {
    for (let i = 0; i < 3; i++) {
      const u = (t / 2.5 + i / 3) % 1;
      const x = cards[id][3][i * 2] || 0.68,
        y = cards[id][3][i * 2 + 1] || 0.37;
      const r = (1 - Math.pow(1 - u, 3)) * (id === 25 ? 118 : 245);
      for (let k = 0; k < 34; k++) {
        const angle = k * 2.4,
          radius = r * (0.72 + (k % 5) * 0.069),
          a = Math.sin(angle) * radius,
          b = Math.cos(angle) * radius;
        c.globalAlpha = Math.sin(Math.PI * u);
        c.strokeStyle = k % 3 ? gold : '#fff';
        c.lineWidth = k % 3 ? 4 : 6;
        c.beginPath();
        c.moveTo(w * x + a, h * y + b + 100 * u * u);
        c.lineTo(w * x + a * 0.88, h * y + b * 0.88 + 88 * u * u);
        c.stroke();
      }
      c.globalAlpha = 1;
      if (id === 20) halo(c, w * x, h * 0.92, 138, '#ffb580', 0.3 * Math.sin(u * Math.PI));
    }
  }
  if (kind === 'bubbles' || kind === 'clock') {
    for (let i = 0; i < 26; i++) {
      const x = ((i * 0.382) % 1) * w,
        y = h * (1 - ((i * 0.24 + t * 0.089) % 1));
      c.strokeStyle = '#f9de8d99';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(x, y, 3 + (i % 9), 0, tau);
      c.stroke();
    }
  }
  if (kind === 'lantern') {
    for (let i = 1; i <= 8; i++) {
      const u = (i * 0.33 + t * 0.058) % 1,
        x = ((i * 0.618) % 1) * w + Math.cos(i + t) * 16,
        y = (0.63 - 0.66 * u) * h;
      c.globalAlpha = Math.sin(u * Math.PI);
      halo(c, x, y, 76);
      c.fillStyle = '#ffae4a';
      c.fillRect(x - 11, y - 23, 22, 32);
      dot(c, x, y + 6, 7, '#fff6b8');
    }
  }
  if (kind === 'party' || (kind === 'clock' && p > 3)) {
    for (let i = 0; i < 52; i++) {
      c.save();
      c.translate(
        w * ((i * 0.618) % 1) + 18 * Math.sin(t + i),
        h * ((i * 0.277 + (kind === 'clock' ? p - 3 : p) * 0.166) % 1),
      );
      c.rotate(i + t * 2);
      c.fillStyle = ['#ffd574', '#ff8090', '#fffde8'][i % 3];
      c.fillRect(0, 0, Math.cos(i + t * 3) * 11, 22);
      c.restore();
    }
  }
  if (kind === 'stars' || kind === 'frost' || kind === 'tree') {
    for (let i = 0; i < 27; i++)
      star(c, w * ((i * 0.618) % 1), h * ((i * 0.359) % 1), Math.max(0, Math.sin(i + t * 2)) * 15);
  }
  c.restore();
}
