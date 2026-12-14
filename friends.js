'use strict';
// A palm-size cast drawn in independent pieces, in local coordinates.
// The hands wave about the shoulders and the eyes blink on a slower beat.
function friend(c, who, x, y, scale, t) {
  if (!who) return;
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  const snow = who === 'snowman',
    bird = who === 'penguin';
  const coat = snow ? '#fffcf0' : bird ? '#17324a' : '#ae623b',
    cream = '#fff0d3',
    dark = '#211a20',
    red = '#bf2036';
  const wave = Math.sin(t * 5),
    breath = Math.cos(t * 2.7),
    squint = t % 3.9 > 3.76;
  function oval(x, y, a, b, color, angle = 0) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, a, b, angle, 0, tau);
    c.fill();
  }
  function line(color, width, ...points) {
    c.beginPath();
    c.strokeStyle = color;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.lineWidth = width;
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.stroke();
  }
  oval(0, 0, 124, 18, '#07163042');
  if (!snow) for (const d of [-1, 1]) oval(d * 46, -10, 42, 19, bird ? '#f59d2d' : '#713b28', d * 0.14);
  c.scale(1, 1 + 0.012 * breath);
  for (const d of [-1, 1]) {
    c.save();
    c.translate(d * 66, -126);
    c.rotate(d === 1 ? -0.7 + 0.32 * wave : 2.1 + 0.08 * wave);
    if (snow) {
      line('#632c21', 10, 0, 0, 63, -29, 87, -60);
      line('#632c21', 8, 60, -28, 95, -30);
    } else {
      oval(35, -21, 68, 24, coat, -0.55);
      if (!bird) oval(68, -42, 19, 15, '#65332c', -0.52);
    }
    c.restore();
  }
  oval(0, -90, 99, 94, coat);
  if (!snow) oval(0, -85, 74, 78, cream);
  if (snow) for (let i = 0; i < 3; i++) dot(c, 0, -118 + i * 36, 8, dark);
  line('#862132', 32, 30, -164, 50, -122, 49 + 6 * breath, -87);
  line('#fab955', 7, 34, -102, 65, -105);
  oval(0, -164, 92, 28, red);
  c.translate(0, -224);
  c.rotate(0.066 * Math.sin(t * 2.5));
  if (!snow && !bird)
    for (const d of [-1, 1]) {
      dot(c, d * 72, -45, 29, coat);
      dot(c, d * 72, -45, 17, '#542c25');
    }
  oval(0, 0, 89, 75, coat);
  if (bird) for (const d of [-1, 1]) oval(d * 31, 12, 43, 50, cream, d * 0.32);
  for (const d of [-1, 1]) {
    oval(d * 51, 21, 15, 8, '#ff848681');
    oval(d * 33, 3, 9, squint ? 2 : 11, dark);
    if (!squint) dot(c, d * 33 - 2, -1, 3, 'white');
  }
  if (snow) {
    c.fillStyle = '#ed7324';
    c.beginPath();
    c.moveTo(-5, 5);
    c.lineTo(32, 16);
    c.lineTo(-5, 21);
    c.fill();
    for (let j = -2; j <= 2; j++) dot(c, j * 11, 41 - j * j * 2, 3.8, dark);
  } else if (bird) oval(0, 19, 16, 10, '#ee8926');
  else {
    oval(0, 26, 34, 25, cream);
    oval(0, 17, 14, 9, dark);
    line(dark, 3, 0, 23, 0, 34, 9, 38, 15, 34);
    line(dark, 3, 0, 34, -9, 38, -15, 34);
  }
  c.rotate(-0.08);
  oval(0, -52, 76, 53, red);
  for (let i = -2; i <= 2; i++) line('#e7564a', 6, i * 19, -51, i * 15, -86);
  line('#ffedc7', 25, -77, -40, 0, -45, 77, -40);
  dot(c, 5 + breath * 4, -108, 20, '#fff6d8');
  c.restore();
}
function decorate(c, n, t, h) {
  if (!n) return;
  const time = t % 8;
  if (n.effect === 'snow') {
    for (let j = 0; j < 82; j++) {
      const x = ((0.618 * j + 0.02 * t) % 1) * 1080,
        y = ((0.277 * j + 0.075 * t) % 1) * h;
      dot(c, x, y, 3 + (j % 7), '#ffffffe0');
    }
  }
  if (n.effect === 'comet') {
    for (let i = 0; i < 36; i++) {
      const u = (time - i * 0.007) / 3.3;
      if (u < 0 || u > 1) continue;
      const x = 1180 - u * 1320,
        y = h * (0.17 + 0.36 * u);
      if (!i) {
        star(c, x, y, 35);
        halo(c, x, y, 110);
      } else dot(c, x, y, 6 - i * 0.16, '#ffe7a9');
    }
  }
  if (n.effect === 'glitter') {
    for (let i = 0; i < 44; i++)
      star(
        c,
        ((i * 0.618) % 1) * 1080,
        h * (1 - ((i * 0.27 + t * 0.074) % 1)),
        (1 + Math.sin(i + t * 2)) * 15,
      );
  }
  const s = Math.min(1.05, h / 1460),
    y = h - 48;
  if (n.character === 'duo') {
    friend(c, 'snowman', 175, y, s, t);
    friend(c, 'penguin', 888, y, s, t + 0.76);
  } else friend(c, n.character, n.side === 'left' ? 180 : n.side === 'right' ? 888 : 540, y, s, t);
}
