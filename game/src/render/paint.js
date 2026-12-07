export function mulberry32(seed) {
  let value = seed >>> 0;
  return function random() {
    value += 0x6d2b79f5;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function verticalGradient(ctx, x, y, w, h, stops) {
  const gradient = ctx.createLinearGradient(0, y, 0, y + h);
  for (const [at, color] of stops) gradient.addColorStop(at, color);
  ctx.fillStyle = gradient;
  ctx.fillRect(x, y, w, h);
}

export function radialGlow(ctx, x, y, radius, color, strength = 0.55) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, colorWithAlpha(color, strength));
  gradient.addColorStop(0.42, colorWithAlpha(color, strength * 0.28));
  gradient.addColorStop(1, colorWithAlpha(color, 0));
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

export function colorWithAlpha(hex, alpha) {
  const value = hex.replace('#', '');
  const bigint = Number.parseInt(value.length === 3 ? value.split('').map((part) => part + part).join('') : value, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

export function roughRect(ctx, x, y, w, h, fill, stroke = null, wobble = 2, seed = 1) {
  const random = mulberry32(seed);
  const points = [];
  const addEdge = (x1, y1, x2, y2) => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const length = Math.hypot(dx, dy) || 1;
    const nx = -dy / length;
    const ny = dx / length;
    for (let step = 0; step <= 3; step += 1) {
      const t = step / 3;
      const endDamping = step === 0 || step === 3 ? 0.25 : 1;
      points.push([
        x1 + dx * t + nx * (random() - 0.5) * wobble * 2 * endDamping,
        y1 + dy * t + ny * (random() - 0.5) * wobble * 2 * endDamping,
      ]);
    }
  };
  addEdge(x, y, x + w, y);
  addEdge(x + w, y, x + w, y + h);
  addEdge(x + w, y + h, x, y + h);
  addEdge(x, y + h, x, y);
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

export function brushTexture(ctx, seed, x, y, w, h, color, count = 90, alpha = 0.08) {
  const random = mulberry32(seed);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i += 1) {
    const sx = x + random() * w;
    const sy = y + random() * h;
    const length = 12 + random() * 65;
    const lean = (random() - 0.5) * 14;
    ctx.lineWidth = 0.5 + random() * 2.4;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx + length * 0.45, sy + lean, sx + length, sy + (random() - 0.5) * 5);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawWetFloor(ctx, y, base = '#102b2c', shine = '#d59a4a', seed = 22) {
  verticalGradient(ctx, 0, y, 1280, 720 - y, [
    [0, colorWithAlpha(base, 0.44)],
    [0.55, colorWithAlpha(base, 0.34)],
    [1, 'rgba(6,19,21,.68)'],
  ]);
  const random = mulberry32(seed);
  ctx.save();
  ctx.globalAlpha = 0.23;
  for (let i = 0; i < 65; i += 1) {
    const yy = y + 8 + random() * (700 - y);
    const xx = random() * 1280;
    const length = 18 + random() * 110;
    ctx.strokeStyle = random() > 0.78 ? shine : '#6c9b92';
    ctx.lineWidth = 0.7 + random() * 1.4;
    ctx.beginPath();
    ctx.moveTo(xx, yy);
    ctx.lineTo(xx + length, yy + (random() - 0.5) * 3);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(180,220,205,.08)';
  ctx.lineWidth = 1;
  for (let x = -60; x < 1340; x += 95) {
    ctx.beginPath();
    ctx.moveTo(x, 720);
    ctx.lineTo(x + 170, y);
    ctx.stroke();
  }
}

export function drawRain(ctx, time, intensity = 1, options = {}) {
  const count = Math.floor((options.count ?? 90) * intensity);
  const wind = options.wind ?? -90;
  const random = mulberry32(options.seed ?? 13);
  ctx.save();
  ctx.strokeStyle = options.color ?? 'rgba(176,215,209,.36)';
  ctx.lineWidth = options.width ?? 1.25;
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i += 1) {
    const speed = 1.8 + random() * 2.8;
    const lane = random() * 1450;
    const start = random() * 780;
    const x = ((lane + time / speed) % 1450) - 90;
    const y = (start + time * speed) % 790 - 45;
    const len = 18 + random() * 33;
    ctx.globalAlpha = 0.16 + random() * 0.28;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + wind / 12, y + len);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSteam(ctx, x, y, time, count = 5, color = 'rgba(216,232,214,.28)') {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i += 1) {
    const phase = time / 900 + i * 1.7;
    const xx = x + Math.sin(phase) * (7 + i * 2);
    const yy = y - ((time / 24 + i * 21) % 72);
    ctx.globalAlpha = Math.max(0, 0.32 - (y - yy) / 240);
    ctx.beginPath();
    ctx.moveTo(xx, yy + 34);
    ctx.bezierCurveTo(xx - 13, yy + 18, xx + 14, yy + 8, xx + Math.sin(phase + 1) * 12, yy - 10);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawPaper(ctx, x, y, w, h, rotation = 0, textLines = 4, tint = '#d9c48f') {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(rotation);
  ctx.translate(-w / 2, -h / 2);
  roughRect(ctx, 0, 0, w, h, tint, 'rgba(65,44,27,.55)', 1.5, x + y);
  ctx.strokeStyle = 'rgba(67,54,38,.55)';
  ctx.lineWidth = 1;
  for (let i = 0; i < textLines; i += 1) {
    ctx.beginPath();
    ctx.moveTo(9, 10 + i * 8);
    ctx.lineTo(w - 8 - (i % 2) * 14, 10 + i * 8);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawBrickLines(ctx, x, y, w, h, seed = 5, color = 'rgba(0,0,0,.12)') {
  const random = mulberry32(seed);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  const row = 44;
  for (let yy = y + row; yy < y + h; yy += row) {
    ctx.beginPath();
    ctx.moveTo(x, yy + (random() - 0.5) * 3);
    ctx.lineTo(x + w, yy + (random() - 0.5) * 3);
    ctx.stroke();
  }
  for (let xx = x + 75; xx < x + w; xx += 128) {
    ctx.beginPath();
    ctx.moveTo(xx + (random() - 0.5) * 4, y);
    ctx.lineTo(xx + (random() - 0.5) * 4, y + h);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawPuddleReflection(ctx, x, y, w, color = '#d59a4a', alpha = 0.2) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, w);
  gradient.addColorStop(0, colorWithAlpha(color, alpha));
  gradient.addColorStop(0.45, colorWithAlpha(color, alpha * 0.35));
  gradient.addColorStop(1, colorWithAlpha(color, 0));
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.ellipse(x, y, w, w * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawHotspotHalo(ctx, hotspot, time, mode = 'hover') {
  const cx = hotspot.x + hotspot.w / 2;
  const cy = hotspot.y + hotspot.h / 2;
  const pulse = 0.5 + Math.sin(time / 220) * 0.5;
  ctx.save();
  ctx.strokeStyle = mode === 'selected' ? '#9ce5c5' : '#ffd67b';
  ctx.lineWidth = mode === 'selected' ? 3 : 2;
  ctx.globalAlpha = 0.7 + pulse * 0.25;
  ctx.setLineDash([9, 7]);
  ctx.lineDashOffset = -time / 80;
  roundRectPath(ctx, hotspot.x - 5, hotspot.y - 5, hotspot.w + 10, hotspot.h + 10, 8);
  ctx.stroke();
  ctx.setLineDash([]);
  radialGlow(ctx, cx, cy, Math.max(hotspot.w, hotspot.h) * 0.68, mode === 'selected' ? '#9ce5c5' : '#ffd67b', 0.13 + pulse * 0.08);
  ctx.restore();
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
}
