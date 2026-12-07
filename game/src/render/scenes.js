import {
  brushTexture,
  colorWithAlpha,
  drawBrickLines,
  drawPaper,
  drawPuddleReflection,
  drawRain,
  drawSteam,
  drawWetFloor,
  radialGlow,
  roughRect,
  verticalGradient,
  mulberry32,
} from './paint.js';
import { drawCat } from './people.js';

function poly(ctx, points, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawWindow(ctx, x, y, w, h, lit = false) {
  roughRect(ctx, x, y, w, h, lit ? '#d89a45' : '#0a2227', '#503323', 1, x + y);
  line(ctx, x + w / 2, y, x + w / 2, y + h, 'rgba(29,24,19,.7)', 2);
  line(ctx, x, y + h / 2, x + w, y + h / 2, 'rgba(29,24,19,.7)', 2);
  if (lit) radialGlow(ctx, x + w / 2, y + h / 2, w * 0.85, '#e6ad55', 0.25);
}

function drawDoor(ctx, x, y, w, h, number = '', lit = false) {
  roughRect(ctx, x - 9, y - 9, w + 18, h + 18, '#553523', '#281812', 2, x);
  roughRect(ctx, x, y, w, h, lit ? '#172d2d' : '#101e20', '#6f442b', 2, x + y);
  drawWindow(ctx, x + w * 0.18, y + 28, w * 0.64, 76, lit);
  ellipse(ctx, x + w - 20, y + h * 0.55, 5, 5, '#d4a24e');
  if (number) {
    ctx.fillStyle = '#e7c878';
    ctx.font = '700 32px Georgia';
    ctx.textAlign = 'center';
    ctx.fillText(number, x + w / 2, y - 20);
  }
}

function drawRoofTiles(ctx, x, y, w, h, seed = 1) {
  poly(ctx, [[x, y + h], [x + 40, y], [x + w - 30, y], [x + w, y + h]], '#3d241e');
  ctx.save();
  ctx.strokeStyle = 'rgba(168,83,55,.58)';
  ctx.lineWidth = 3;
  for (let xx = x + 15; xx < x + w; xx += 34) {
    ctx.beginPath();
    ctx.moveTo(xx, y + 5);
    ctx.quadraticCurveTo(xx + 7, y + h * 0.55, xx + 3, y + h);
    ctx.stroke();
  }
  brushTexture(ctx, seed, x, y, w, h, '#d0834c', 35, 0.08);
  ctx.restore();
}

function drawBananaLeaf(ctx, x, y, size, angle, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size, size);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(44, -26, 98, -21, 130, 4);
  ctx.bezierCurveTo(90, 18, 46, 19, 0, 0);
  ctx.fill();
  line(ctx, 2, 0, 122, 3, 'rgba(217,246,196,.25)', 2 / size);
  for (let i = 18; i < 115; i += 17) line(ctx, i, 1, i + 8, i % 2 ? -9 : 10, 'rgba(217,246,196,.11)', 1 / size);
  ctx.restore();
}

function drawCrate(ctx, x, y, w, h, label = '') {
  roughRect(ctx, x, y, w, h, '#5b3b25', '#2a1b13', 2, x + y);
  line(ctx, x, y + h * 0.35, x + w, y + h * 0.35, 'rgba(30,18,12,.45)', 2);
  line(ctx, x + w * 0.5, y, x + w * 0.5, y + h, 'rgba(30,18,12,.38)', 2);
  if (label) {
    ctx.fillStyle = '#b9a06e';
    ctx.font = '700 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, y + h / 2 + 3);
  }
}

function drawWheel(ctx, x, y, r) {
  ellipse(ctx, x, y, r, r, '#111619');
  ellipse(ctx, x, y, r * 0.62, r * 0.62, '#263136');
  ellipse(ctx, x, y, r * 0.18, r * 0.18, '#83918b');
}

function skyline(ctx, horizon = 430) {
  ctx.save();
  ctx.fillStyle = '#071116';
  for (let x = -20; x < 1300; x += 85) {
    const height = 55 + ((x * 17) % 83 + 83) % 83;
    ctx.fillRect(x, horizon - height, 72, height);
    if (x % 3 === 0) {
      ctx.fillStyle = 'rgba(223,157,70,.35)';
      ctx.fillRect(x + 18, horizon - height + 18, 8, 12);
      ctx.fillStyle = '#071116';
    }
  }
  ctx.restore();
}

function drawBookRow(ctx, x, y, count, seed = 4) {
  const random = mulberry32(seed);
  let cursor = x;
  const colors = ['#8b4a3a', '#bd8b45', '#406d66', '#c4ad72', '#5c7380', '#6e3f35'];
  for (let i = 0; i < count; i += 1) {
    const width = 8 + random() * 8;
    const height = 28 + random() * 20;
    roughRect(ctx, cursor, y - height, width, height, colors[i % colors.length], 'rgba(25,18,14,.45)', 1, seed + i);
    if (i % 3 === 0) line(ctx, cursor + width / 2, y - height + 5, cursor + width / 2, y - 5, 'rgba(238,214,154,.2)', 1);
    cursor += width + 2;
  }
}

function drawPhotoCard(ctx, x, y, w, h, rotation, seed, warm = false) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(rotation);
  ctx.translate(-w / 2, -h / 2);
  roughRect(ctx, 0, 0, w, h, '#d8caa0', 'rgba(40,28,20,.55)', 1, seed);
  roughRect(ctx, 5, 5, w - 10, h - 15, warm ? '#9a6844' : '#31565b', null, 1, seed + 1);
  ellipse(ctx, w * 0.36, h * 0.42, w * 0.12, h * 0.13, warm ? '#d1a66c' : '#78958e');
  poly(ctx, [[5, h - 15], [w * 0.42, h * 0.38], [w * 0.7, h - 17], [w - 5, h * 0.48], [w - 5, h - 15]], warm ? '#6e4430' : '#1d383e');
  line(ctx, w * 0.18, h - 7, w * 0.82, h - 7, 'rgba(65,45,31,.38)', 1);
  ctx.restore();
}

function drawHangingWire(ctx, x1, y1, x2, y2, sag, color = 'rgba(19,31,31,.72)', width = 3) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.stroke();
}

function drawWallStain(ctx, x, y, rx, ry, color, seed = 2) {
  const random = mulberry32(seed);
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 14; i += 1) {
    const angle = (i / 14) * Math.PI * 2;
    const radius = 0.75 + random() * 0.34;
    const px = x + Math.cos(angle) * rx * radius;
    const py = y + Math.sin(angle) * ry * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawScene(ctx, state, time) {
  const painter = {
    porch: drawPorch,
    kitchen: drawKitchen,
    corridor: drawCorridor,
    room13: drawRoom13,
    alley: drawAlley,
    rooftop: drawRooftop,
  }[state.scene] ?? drawPorch;
  painter(ctx, state, time);
}

function drawPorch(ctx, state, time) {
  verticalGradient(ctx, 0, 0, 1280, 720, [
    [0, '#07161d'], [0.35, '#153a39'], [1, '#081b1d'],
  ]);
  brushTexture(ctx, 101, 0, 90, 1280, 500, '#9fc0ad', 120, 0.045);

  // Heavy tiled awning and its wet edge.
  drawRoofTiles(ctx, 50, 115, 1160, 92, 15);
  line(ctx, 85, 205, 1205, 205, 'rgba(218,139,69,.35)', 5);
  for (let x = 110; x < 1190; x += 52) line(ctx, x, 205, x - 8, 232 + ((x * 7) % 19), 'rgba(158,205,195,.19)', 2);

  // Wall, pillars and warm porch lamp.
  roughRect(ctx, 118, 214, 1040, 350, '#24483e', '#132b2a', 3, 111);
  drawBrickLines(ctx, 118, 220, 1040, 340, 14, 'rgba(0,0,0,.13)');
  brushTexture(ctx, 103, 120, 220, 1035, 335, '#a4b98c', 90, 0.045);
  for (const x of [126, 1130]) {
    roughRect(ctx, x - 8, 200, 34, 385, '#5c3425', '#291a14', 3, x);
    radialGlow(ctx, x + 8, 260, 90, '#dd9848', 0.08);
  }
  radialGlow(ctx, 664, 242, 175, '#e0a24e', 0.36);
  ellipse(ctx, 664, 229, 11, 15, '#f0bc61');

  // Door, pasted notice and handwritten kost number.
  drawDoor(ctx, 590, 232, 150, 338, '', true);
  ctx.fillStyle = '#f2cf76';
  ctx.font = '700 27px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText('KOST 13', 665, 225);
  drawPaper(ctx, 516, 268, 65, 95, -0.06, 5);
  ctx.fillStyle = 'rgba(105,24,19,.65)';
  ctx.beginPath();
  ctx.arc(554, 340, 9, 0, Math.PI * 2);
  ctx.fill();
  line(ctx, 520, 329, 575, 318, 'rgba(122,42,31,.8)', 2);

  // Bench, mosquito coil, sandals and household traces.
  roughRect(ctx, 280, 456, 170, 20, '#5b3825', '#241611', 2, 38);
  line(ctx, 302, 476, 292, 528, '#402518', 7);
  line(ctx, 420, 476, 435, 529, '#402518', 7);
  ctx.strokeStyle = '#6e9181';
  ctx.lineWidth = 1.5;
  for (let x = 289; x < 438; x += 12) line(ctx, x, 458, x + 18, 474, 'rgba(145,185,161,.32)', 1);
  ellipse(ctx, 309, 439, 13, 5, '#403328');
  ctx.strokeStyle = '#a7a091';
  ctx.beginPath();
  ctx.arc(309, 439, 13, 0.2, Math.PI * 1.55);
  ctx.stroke();
  drawSteam(ctx, 309, 430, time, 2, 'rgba(205,216,196,.13)');
  ellipse(ctx, 510, 574, 20, 7, '#24303a');
  ellipse(ctx, 545, 576, 20, 7, '#24303a');

  // Motorbike, with enough mechanical detail to read as a vehicle.
  drawWheel(ctx, 773, 552, 37);
  drawWheel(ctx, 930, 552, 40);
  line(ctx, 795, 535, 850, 482, '#283439', 9);
  line(ctx, 850, 482, 910, 536, '#283439', 9);
  line(ctx, 820, 518, 900, 518, '#a64e32', 10);
  roughRect(ctx, 842, 464, 78, 32, '#a64e32', '#401f18', 2, 39);
  line(ctx, 899, 476, 950, 438, '#273037', 7);
  line(ctx, 950, 438, 968, 454, '#d5a652', 3);
  ellipse(ctx, 840, 460, 26, 8, '#20282c');
  radialGlow(ctx, 956, 447, 35, '#e0b35f', 0.12);

  // Jasmine mass at right.
  roughRect(ctx, 1036, 525, 112, 52, '#6b3e29', '#291811', 2, 17);
  for (let i = 0; i < 18; i += 1) {
    const angle = -1.2 + i * 0.14;
    const x = 1088 + Math.cos(angle) * (18 + i * 2.1);
    const y = 516 - Math.sin(angle + i) * 23 - i * 5;
    drawBananaLeaf(ctx, x, y, 0.28, angle * 0.28, i % 2 ? '#2f704e' : '#3d8a5d');
  }
  for (let i = 0; i < 22; i += 1) ellipse(ctx, 1036 + (i * 37) % 118, 444 + (i * 23) % 94, 2.2, 2.2, '#e7edd4');
  line(ctx, 1070, 457, 1094, 443, '#a83c32', 2);

  // Porch clutter with a household logic: broom, slippers, wires and rain-darkened plaster.
  drawHangingWire(ctx, 120, 224, 1140, 236, 48, 'rgba(15,28,28,.62)', 3);
  drawHangingWire(ctx, 140, 244, 1010, 252, 28, 'rgba(20,36,34,.5)', 2);
  line(ctx, 190, 320, 177, 486, '#6e452b', 6);
  for (let i = 0; i < 9; i += 1) line(ctx, 178, 483, 164 + i * 5, 523 + (i % 2) * 7, '#b18b55', 2);
  roughRect(ctx, 148, 496, 58, 17, '#8c6d42', '#3a2617', 1, 16);
  drawWallStain(ctx, 910, 278, 75, 32, 'rgba(16,35,32,.18)', 22);
  drawWallStain(ctx, 474, 405, 58, 22, 'rgba(16,35,32,.14)', 23);
  drawPhotoCard(ctx, 754, 280, 54, 68, 0.06, 31, true);
  drawPhotoCard(ctx, 818, 282, 48, 62, -0.05, 32, false);
  ellipse(ctx, 618, 585, 17, 6, '#283336');
  ellipse(ctx, 650, 585, 17, 6, '#283336');

  // Drain and its iron teeth.
  roughRect(ctx, 75, 601, 180, 38, '#101b1e', '#334d4d', 1, 12);
  for (let x = 87; x < 245; x += 18) line(ctx, x, 605, x + 6, 634, '#273e42', 6);
  if (!state.flags.drainKeyFished) {
    radialGlow(ctx, 210, 620, 32, '#e2b355', 0.38);
    ellipse(ctx, 210, 620, 7, 4, '#d8ab4d');
  }
  drawPuddleReflection(ctx, 658, 598, 150, '#d59a4a', 0.17);
  drawWetFloor(ctx, 558, '#102b2c', '#d59a4a', 81);
  drawRain(ctx, time, 1.18, { seed: 21, count: 100, wind: -115 });
}

function drawKitchen(ctx, state, time) {
  verticalGradient(ctx, 0, 0, 1280, 720, [
    [0, '#09201f'], [0.45, '#385549'], [1, '#102827'],
  ]);
  brushTexture(ctx, 121, 0, 80, 1280, 500, '#d0bd80', 125, 0.045);

  // Tiled backsplash and open rear doorway showing the rain.
  roughRect(ctx, 90, 105, 1040, 440, '#36584c', '#182e2b', 3, 78);
  drawBrickLines(ctx, 92, 105, 1035, 438, 52, 'rgba(255,244,190,.055)');
  roughRect(ctx, 1112, 238, 126, 335, '#0a1a1d', '#5d3522', 2, 18);
  verticalGradient(ctx, 1120, 252, 110, 315, [[0, '#06151b'], [1, '#102c2b']]);
  drawRain(ctx, time + 900, 0.65, { seed: 94, count: 50, wind: -65, width: 1, color: 'rgba(154,207,196,.27)' });

  // Cabinet and crowded shelves.
  roughRect(ctx, 138, 146, 250, 176, '#6a422e', '#2a1911', 3, 87);
  line(ctx, 263, 150, 263, 318, '#2a1911', 4);
  ellipse(ctx, 244, 235, 5, 5, '#d39b4d');
  ellipse(ctx, 282, 235, 5, 5, '#d39b4d');
  for (const y of [145, 230]) {
    roughRect(ctx, 430, y, 270, 16, '#5e3a27', '#291811', 1, y);
    for (let i = 0; i < 8; i += 1) {
      const x = 444 + i * 30;
      roughRect(ctx, x, y - 34 + (i % 2) * 4, 20, 34 - (i % 2) * 4, i % 3 === 0 ? '#b56d39' : i % 3 === 1 ? '#3d7568' : '#c19a51', '#251a14', 1, i * 7 + y);
    }
  }
  radialGlow(ctx, 575, 220, 118, '#dda04d', 0.2);

  // Hanging utensils and skewers.
  line(ctx, 762, 145, 998, 145, '#3d261c', 7);
  for (let i = 0; i < 8; i += 1) {
    const x = 780 + i * 28;
    line(ctx, x, 147, x, 190 + (i % 3) * 11, '#a8aca0', 3);
    ellipse(ctx, x, 201 + (i % 3) * 11, 6 + (i % 2) * 3, 12 + (i % 2) * 4, i % 2 ? '#777f78' : '#a1a79c');
  }
  for (let i = 0; i < 6; i += 1) line(ctx, 958 + i * 4, 166, 946 + i * 3, 222, '#c79b58', 2);
  drawPaper(ctx, 803, 238, 78, 48, 0.08, 3);

  // Sink and counter.
  roughRect(ctx, 302, 392, 154, 115, '#60736a', '#253832', 2, 29);
  ellipse(ctx, 380, 405, 58, 14, '#243b39');
  line(ctx, 376, 350, 376, 386, '#aa8c55', 6);
  line(ctx, 376, 350, 416, 350, '#aa8c55', 6);
  if (!state.flags.sinkTightened && Math.floor(time / 700) % 2 === 0) ellipse(ctx, 414, 382 + (time / 9) % 42, 2.2, 4.4, '#9fcfc6');

  // Stove, rice cooker and steam.
  roughRect(ctx, 466, 435, 270, 91, '#262423', '#141010', 2, 67);
  ellipse(ctx, 552, 410, 53, 31, '#c9c7b8');
  roughRect(ctx, 500, 390, 104, 73, '#aeb5aa', '#4a514a', 2, 63);
  ellipse(ctx, 552, 390, 50, 14, '#d8d6c9');
  ellipse(ctx, 638, 470, 45, 18, '#101313');
  line(ctx, 604, 400, 630, 386, '#333', 4);
  ellipse(ctx, 630, 386, 6, 6, '#d6a94f');
  drawSteam(ctx, 552, 378, time, 7);
  radialGlow(ctx, 553, 421, 95, '#d8a34e', 0.12);

  // Brazier, wood table and rear traces.
  roughRect(ctx, 690, 496, 112, 50, '#5e3223', '#261510', 2, 76);
  for (let i = 0; i < 8; i += 1) ellipse(ctx, 706 + i * 11, 503 + (i % 2) * 5, 7, 5, i % 2 ? '#221817' : '#7b3b25');
  radialGlow(ctx, 748, 510, 62, '#d56a32', 0.16);
  drawSteam(ctx, 745, 493, time + 500, 3, 'rgba(209,170,126,.14)');

  // Icebox with magnets and drawing.
  roughRect(ctx, 948, 254, 143, 300, '#91aaa0', '#314842', 2, 54);
  line(ctx, 951, 350, 1088, 350, '#314842', 3);
  ellipse(ctx, 1064, 319, 4, 12, '#d5e0d8');
  drawPaper(ctx, 972, 278, 45, 55, -0.07, 3, '#d7c99b');
  drawPaper(ctx, 1024, 380, 42, 48, 0.09, 3, '#c9d3b2');
  ellipse(ctx, 1000, 430, 7, 7, '#b84d38');
  ellipse(ctx, 1040, 300, 7, 7, '#4e8c72');

  // Floor and foreground objects.
  drawWetFloor(ctx, 546, '#173331', '#d9a14d', 88);
  drawCrate(ctx, 222, 500, 88, 54, 'BERAS');
  drawPuddleReflection(ctx, 565, 592, 160, '#d99b4a', 0.13);
}

function drawCorridor(ctx, state, time) {
  verticalGradient(ctx, 0, 0, 1280, 720, [
    [0, '#061820'], [0.42, '#25484a'], [1, '#10272b'],
  ]);
  brushTexture(ctx, 141, 0, 80, 1280, 510, '#a6c3b5', 90, 0.04);

  // Long wall, skirting and doors receding in a deliberate side-view rhythm.
  roughRect(ctx, 65, 112, 1145, 440, '#25484a', '#132b2e', 3, 95);
  drawBrickLines(ctx, 66, 116, 1140, 432, 33, 'rgba(0,0,0,.11)');
  line(ctx, 70, 548, 1210, 548, '#132225', 9);

  // Tube light and electrical chase.
  if (state.flags.powerRestored) {
    radialGlow(ctx, 628, 116, 230, '#d8e8bc', 0.28);
    roughRect(ctx, 510, 96, 238, 22, '#e2e4c9', '#57645e', 1, 12);
  } else {
    roughRect(ctx, 510, 96, 238, 22, '#405653', '#1c2929', 1, 12);
    if (Math.floor(time / 900) % 5 === 0) radialGlow(ctx, 628, 116, 120, '#d8e8bc', 0.12);
  }
  line(ctx, 254, 134, 254, 398, 'rgba(19,34,36,.65)', 5);

  // Fuse box.
  roughRect(ctx, 136, 244, 106, 150, '#52645b', '#1e2b28', 2, 44);
  ellipse(ctx, 188, 262, 7, 7, state.flags.powerRestored ? '#98d18b' : '#83382d');
  for (let i = 0; i < 4; i += 1) {
    roughRect(ctx, 154 + i * 20, 292, 14, 54, i === 1 && !state.flags.powerRestored ? '#182422' : '#cfc3a0', '#202923', 1, i);
  }
  line(ctx, 152, 366, 226, 366, '#23312e', 2);

  // Notice board crowded with overlapping papers.
  roughRect(ctx, 314, 211, 184, 168, '#5d3d28', '#251711', 3, 43);
  drawPaper(ctx, 326, 224, 52, 72, -0.09, 4);
  drawPaper(ctx, 386, 232, 45, 60, 0.06, 3, '#cdbb8c');
  drawPaper(ctx, 438, 224, 43, 80, -0.02, 5, '#ddcfa1');
  drawPaper(ctx, 353, 306, 71, 50, 0.03, 3, '#b8c5a2');
  if (state.flags.ledgerAligned) {
    drawPaper(ctx, 420, 304, 62, 52, -0.04, 3, '#e4d098');
    for (const [x, y] of [[431, 316], [459, 319], [445, 341], [472, 347]]) ellipse(ctx, x, y, 2, 2, '#251711');
    line(ctx, 431, 316, 459, 319, '#743a2c', 1.5);
    line(ctx, 459, 319, 445, 341, '#743a2c', 1.5);
    line(ctx, 445, 341, 472, 347, '#743a2c', 1.5);
  }

  // Laundry overhead.
  line(ctx, 416, 144, 780, 132, '#232f31', 3);
  const cloth = [
    [448, '#6f9b90', 54, 78], [522, '#b98654', 62, 88], [605, '#d0c7a2', 58, 70], [684, '#557b82', 60, 84],
  ];
  for (const [x, color, w, h] of cloth) {
    roughRect(ctx, x, 143, w, h, color, 'rgba(28,28,24,.35)', 2, x);
    line(ctx, x, 143, x + w, 143, '#28221e', 3);
  }
  line(ctx, 533, 190, 577, 218, 'rgba(30,25,20,.45)', 4);

  // Numbered doors.
  drawDoor(ctx, 588, 224, 164, 350, '13', state.flags.powerRestored);
  drawDoor(ctx, 1080, 214, 132, 360, 'ATAP', false);
  if (!state.flags.roofDoorOpen) line(ctx, 1095, 380, 1198, 380, 'rgba(137,91,55,.6)', 5);
  drawDoor(ctx, 918, 242, 96, 306, '11', false);
  drawDoor(ctx, 274, 248, 88, 300, '10', false);

  // Calendar and slipper rack.
  drawPaper(ctx, 797, 224, 88, 126, 0.02, 7, '#d9c99d');
  ctx.fillStyle = '#8a342b';
  ctx.font = '700 15px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText('06:00', 842, 294);
  roughRect(ctx, 758, 520, 158, 20, '#4a3022', '#211510', 1, 91);
  for (let i = 0; i < 5; i += 1) {
    ellipse(ctx, 778 + i * 27, 511 - (i % 2) * 5, 12, 5, i === 3 ? '#354247' : '#6a4731');
    ellipse(ctx, 785 + i * 27, 511 - (i % 2) * 5, 12, 5, i === 3 ? '#354247' : '#6a4731');
  }
  // Formal shoes remain, painfully polished.
  ellipse(ctx, 872, 493, 14, 6, '#171b1d');
  ellipse(ctx, 895, 493, 14, 6, '#171b1d');
  radialGlow(ctx, 886, 491, 25, '#d5b06a', 0.08);

  // Stairs at left and wet footprints.
  poly(ctx, [[0, 604], [205, 604], [155, 688], [0, 700]], '#0b1c20');
  for (let i = 0; i < 5; i += 1) line(ctx, 10 + i * 24, 620 + i * 12, 176 + i * 7, 620 + i * 12, '#233c3e', 5);
  for (let i = 0; i < 8; i += 1) ellipse(ctx, 392 + i * 44, 590 + (i % 2) * 8, 12, 4, 'rgba(96,129,119,.18)');
  drawWetFloor(ctx, 552, '#132d30', '#d6a655', 89);
}

function drawRoom13(ctx, state, time) {
  const lit = state.flags.powerRestored;
  verticalGradient(ctx, 0, 0, 1280, 720, lit ? [
    [0, '#102629'], [0.44, '#3a5044'], [1, '#142c2a'],
  ] : [
    [0, '#06161e'], [0.5, '#172c31'], [1, '#081b1e'],
  ]);
  brushTexture(ctx, 171, 0, 90, 1280, 510, lit ? '#cfb783' : '#77969a', 120, 0.05);

  // Intimate walls and barred window.
  roughRect(ctx, 86, 105, 1090, 468, lit ? '#3a5044' : '#20383b', '#142927', 3, 98);
  drawBrickLines(ctx, 88, 108, 1085, 460, 27, 'rgba(0,0,0,.13)');
  roughRect(ctx, 506, 145, 190, 200, '#0b1d23', '#6a402b', 3, 28);
  verticalGradient(ctx, 516, 155, 170, 180, [[0, '#071821'], [1, '#102d31']]);
  for (let x = 525; x <= 670; x += 29) line(ctx, x, 150, x, 340, '#56635c', 6);
  radialGlow(ctx, 602, 236, 150, '#527f88', lit ? 0.08 : 0.22);
  drawRain(ctx, time + 1500, 0.38, { seed: 87, count: 45, wind: -50, width: 1 });

  // Ceiling stain, leak and bucket.
  ctx.fillStyle = 'rgba(100,62,35,.28)';
  ctx.beginPath();
  ctx.ellipse(448, 140, 86, 28, -0.1, 0, Math.PI * 2);
  ctx.fill();
  if (Math.floor(time / 620) % 3 !== 0) line(ctx, 447, 150, 447, 315 + (time / 8) % 95, 'rgba(155,204,198,.3)', 2);
  ellipse(ctx, 446, 478, 31, 12, '#3d5553');
  roughRect(ctx, 418, 472, 57, 66, '#53665f', '#24332f', 1, 14);

  // Narrow bed with blanket geometry and stitched seam.
  roughRect(ctx, 112, 448, 338, 85, '#5a3a2c', '#251712', 2, 82);
  roughRect(ctx, 126, 412, 318, 58, '#b99b68', '#503626', 2, 83);
  poly(ctx, [[126, 412], [444, 412], [427, 455], [137, 463]], '#7d4b45');
  line(ctx, 150, 450, 430, 438, 'rgba(235,205,142,.25)', 2);
  line(ctx, 298, 426, 326, 462, '#2e1e18', 3);
  if (!state.flags.cassetteTaken && lit) radialGlow(ctx, 314, 447, 38, '#d7b264', 0.12);
  if (state.flags.tapeHeard && !state.flags.signalLanternTaken) radialGlow(ctx, 260, 443, 45, '#d7b264', 0.14);
  roughRect(ctx, 132, 530, 40, 40, '#33211a', '#160f0c', 1, 1);
  roughRect(ctx, 402, 530, 40, 40, '#33211a', '#160f0c', 1, 2);

  // Loose floor tile.
  roughRect(ctx, 487, 585, 138, 43, lit ? '#2d4741' : '#172c2e', state.flags.ledgerScrapTaken ? '#15201e' : '#647267', 2, 5);
  if (!state.flags.ledgerScrapTaken && lit) radialGlow(ctx, 552, 596, 42, '#d8c078', 0.1);

  // Radio desk, wires and cassette deck.
  roughRect(ctx, 668, 352, 250, 38, '#65402c', '#251711', 2, 49);
  line(ctx, 690, 390, 675, 528, '#3a2419', 8);
  line(ctx, 890, 390, 907, 528, '#3a2419', 8);
  drawPaper(ctx, 688, 300, 75, 50, -0.07, 4, '#d2c18f');
  drawPaper(ctx, 770, 292, 82, 58, 0.04, 5, '#c8d0a8');
  roughRect(ctx, 730, 384, 176, 82, '#263235', '#10191b', 2, 61);
  ellipse(ctx, 770, 425, 20, 20, '#101819');
  ellipse(ctx, 850, 425, 20, 20, '#101819');
  ellipse(ctx, 770, 425, 8, 8, '#5f7f78');
  ellipse(ctx, 850, 425, 8, 8, '#5f7f78');
  ellipse(ctx, 884, 397, 5, 5, lit ? '#9fd18e' : '#26302b');
  for (let i = 0; i < 4; i += 1) {
    ctx.strokeStyle = i % 2 ? '#8f4c35' : '#6e9b8f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(682 + i * 12, 350);
    ctx.bezierCurveTo(680 + i * 20, 320, 735 + i * 18, 315, 780 + i * 12, 348);
    ctx.stroke();
  }

  // Wardrobe mirror.
  roughRect(ctx, 988, 190, 170, 362, '#5f3a29', '#251711', 3, 21);
  const mirror = ctx.createLinearGradient(1005, 205, 1140, 530);
  mirror.addColorStop(0, '#1d3d42');
  mirror.addColorStop(0.45, '#6f8d83');
  mirror.addColorStop(0.52, '#d0b36d');
  mirror.addColorStop(1, '#13292e');
  ctx.fillStyle = mirror;
  ctx.fillRect(1006, 210, 132, 320);
  line(ctx, 1044, 210, 1044, 530, 'rgba(237,223,175,.14)', 2);
  for (let y = 250; y < 410; y += 28) line(ctx, 1012, y, 1035, y - 5, 'rgba(36,25,19,.48)', 2);

  // Small personal traces: photographs, books, a shirt still drying and the noise of a life interrupted.
  drawHangingWire(ctx, 150, 170, 480, 182, 30, 'rgba(16,28,28,.55)', 2);
  drawPhotoCard(ctx, 180, 190, 48, 60, -0.08, 71, true);
  drawPhotoCard(ctx, 244, 184, 52, 65, 0.04, 72, false);
  drawPhotoCard(ctx, 315, 190, 45, 56, -0.02, 73, true);
  roughRect(ctx, 142, 282, 220, 14, '#553622', '#251711', 1, 74);
  drawBookRow(ctx, 152, 280, 15, 75);
  roughRect(ctx, 378, 246, 66, 98, '#5f7e76', '#1d3030', 2, 76);
  line(ctx, 382, 246, 440, 246, '#1d3030', 4);
  line(ctx, 408, 246, 408, 222, '#1d3030', 3);
  ellipse(ctx, 282, 590, 14, 5, '#273337');
  ellipse(ctx, 308, 590, 14, 5, '#273337');
  drawWallStain(ctx, 910, 160, 64, 28, 'rgba(18,35,32,.22)', 77);
  drawWallStain(ctx, 240, 360, 50, 20, 'rgba(18,35,32,.16)', 78);
  roughRect(ctx, 942, 472, 35, 62, '#202b2e', '#101819', 1, 55);
  drawPaper(ctx, 928, 340, 44, 60, 0.1, 3, '#d4c695');
  ellipse(ctx, 972, 365, 6, 6, '#a84f32');
  drawWetFloor(ctx, 572, lit ? '#142c2a' : '#0d2226', '#d5a151', 91);
  if (lit) radialGlow(ctx, 755, 350, 260, '#dda24e', 0.14);
}

function drawAlley(ctx, state, time) {
  verticalGradient(ctx, 0, 0, 1280, 720, [
    [0, '#061721'], [0.5, '#213d36'], [1, '#0b2223'],
  ]);
  brushTexture(ctx, 191, 0, 90, 1280, 520, '#7fa189', 110, 0.045);

  // Tall enclosing walls and back door.
  roughRect(ctx, 60, 100, 1120, 492, '#243f36', '#102421', 3, 121);
  drawBrickLines(ctx, 62, 104, 1115, 486, 77, 'rgba(0,0,0,.16)');
  drawDoor(ctx, 404, 274, 124, 310, '', true);

  // Banana tree: layered leaves, trunk ribs and pendant flower.
  roughRect(ctx, 166, 235, 52, 345, '#315d3e', '#173725', 3, 63);
  for (let y = 260; y < 540; y += 38) line(ctx, 172, y, 214, y + 12, 'rgba(197,222,154,.15)', 2);
  const leaves = [
    [192, 230, 1.25, -2.75, '#3f8c5e'], [190, 210, 1.08, -0.4, '#4e9a67'], [188, 185, 1.2, -2.05, '#32764f'],
    [194, 174, 0.94, -1.15, '#58a56d'], [188, 156, 0.92, -3.1, '#3e865c'], [190, 142, 0.76, -0.05, '#2f714d'],
  ];
  for (const [x, y, size, angle, color] of leaves) drawBananaLeaf(ctx, x, y, size, angle, color);
  line(ctx, 201, 251, 235, 315, '#2c5e3c', 6);
  ellipse(ctx, 239, 331, 18, 31, '#6a3551');
  for (let i = 0; i < 4; i += 1) ellipse(ctx, 238, 304 + i * 13, 13 - i, 8, '#7c4860');
  if (!state.flags.roofKeyTaken && (state.flags.tapeHeard || state.flags.ledgerAligned)) radialGlow(ctx, 239, 332, 45, '#d5dacd', 0.22);

  // Chalk wall and tally rhythm.
  roughRect(ctx, 538, 258, 154, 178, '#20372f', 'rgba(0,0,0,.2)', 2, 41);
  ctx.strokeStyle = '#d4d4bf';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 2; i += 1) line(ctx, 562 + i * 15, 292, 556 + i * 15, 333, '#d4d4bf', 4);
  line(ctx, 609, 296, 603, 337, '#d4d4bf', 4);
  for (let i = 0; i < 3; i += 1) line(ctx, 640 + i * 13, 294, 635 + i * 13, 337, '#d4d4bf', 4);
  ctx.globalAlpha = 0.42;
  line(ctx, 560, 370, 678, 397, '#d4d4bf', 12);
  ctx.globalAlpha = 1;

  // Crates and plastic sheet.
  drawCrate(ctx, 282, 500, 108, 64, 'TEA');
  drawCrate(ctx, 304, 454, 92, 52, 'HOLD');
  poly(ctx, [[270, 452], [396, 441], [408, 482], [278, 492]], 'rgba(117,156,146,.22)');

  // Wedang cart: canvas, glass boxes, urn and winch.
  roughRect(ctx, 724, 406, 300, 125, '#6b3f2d', '#271812', 3, 45);
  poly(ctx, [[704, 404], [748, 350], [1010, 350], [1042, 404]], '#7c3f31');
  for (let x = 722; x < 1015; x += 44) line(ctx, x, 355, x + 10, 402, 'rgba(234,164,84,.35)', 4);
  ctx.fillStyle = '#e0b463';
  ctx.font = '700 30px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText('WEDANG', 874, 443);
  ctx.font = '700 15px Georgia';
  ctx.fillText('MALAM', 874, 466);
  for (let i = 0; i < 4; i += 1) drawWindow(ctx, 756 + i * 55, 481, 38, 32, i === 0);
  drawWheel(ctx, 794, 553, 39);
  drawWheel(ctx, 974, 553, 43);
  line(ctx, 1016, 385, 980, 426, '#3c271e', 8);
  if (!state.flags.crankTaken) {
    ellipse(ctx, 994, 400, 13, 13, state.flags.crankOiled ? '#c38c45' : '#854b2c');
    line(ctx, 994, 400, 1018, 432, state.flags.crankOiled ? '#c38c45' : '#854b2c', 6);
  }
  radialGlow(ctx, 835, 408, 100, '#dd9848', 0.22);

  // Cat, gutter and runoff.
  drawCat(ctx, 585, 590, time);
  roughRect(ctx, 1094, 96, 52, 470, '#485850', '#202d2a', 2, 88);
  for (let y = 126; y < 540; y += 82) line(ctx, 1092, y, 1148, y, '#243430', 5);
  if (Math.floor(time / 800) % 2) ellipse(ctx, 1122, 560, 16, 7, 'rgba(142,197,188,.24)');
  drawWetFloor(ctx, 566, '#102828', '#c98742', 92);
  drawPuddleReflection(ctx, 865, 596, 145, '#c98742', 0.18);
  drawRain(ctx, time, 1.25, { seed: 35, count: 105, wind: -100 });
}

function drawRooftop(ctx, state, time) {
  verticalGradient(ctx, 0, 0, 1280, 720, [
    [0, '#061522'], [0.44, '#15323e'], [1, '#0b2429'],
  ]);
  skyline(ctx, 438);
  radialGlow(ctx, 1015, 95, 190, '#456d7a', 0.14);
  if (Math.floor(time / 5000) % 7 === 0) radialGlow(ctx, 830, 130, 520, '#c8d7d1', 0.08);

  // Concrete plane and parapet.
  roughRect(ctx, 0, 420, 1280, 178, '#263e43', '#102328', 2, 145);
  brushTexture(ctx, 201, 0, 420, 1280, 176, '#a8bfb6', 105, 0.05);
  line(ctx, 0, 500, 1280, 500, '#152a2e', 8);
  drawWetFloor(ctx, 520, '#122d33', '#dca34f', 93);

  // Water tank with stilt legs and chalk 13.
  ellipse(ctx, 214, 234, 112, 44, '#5c7a78');
  roughRect(ctx, 102, 232, 224, 220, '#54716f', '#1d3334', 3, 66);
  ellipse(ctx, 214, 452, 112, 35, '#3d5858');
  line(ctx, 137, 452, 114, 564, '#243b3c', 9);
  line(ctx, 291, 452, 314, 564, '#243b3c', 9);
  line(ctx, 132, 515, 297, 515, '#243b3c', 6);
  ctx.fillStyle = '#d1d2b8';
  ctx.font = '700 24px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText('13', 214, 342);
  ctx.fillStyle = 'rgba(223,226,202,.28)';
  ctx.font = '700 26px monospace';
  ctx.fillText('TANDON', 214, 378);

  // Stairwell hut.
  roughRect(ctx, 354, 342, 158, 232, '#263b3e', '#102126', 3, 74);
  drawDoor(ctx, 386, 390, 92, 181, '', false);
  if (state.flags.roofDoorOpen) radialGlow(ctx, 430, 455, 80, '#d79a45', 0.16);

  // Pulley frame and clothesline geometry.
  line(ctx, 498, 425, 548, 206, '#4c3528', 9);
  line(ctx, 728, 425, 680, 206, '#4c3528', 9);
  line(ctx, 548, 206, 680, 206, '#4c3528', 8);
  ellipse(ctx, 615, 207, 23, 23, '#1e2c2d');
  ellipse(ctx, 615, 207, 9, 9, '#a67842');
  line(ctx, 615, 230, 615, 432, '#283638', 4);
  if (state.flags.pulleyRaised) {
    line(ctx, 680, 206, 900, 170, '#a67842', 7);
    line(ctx, 900, 170, 900, 358, '#283638', 4);
  } else {
    line(ctx, 680, 206, 812, 318, '#6f553e', 6);
  }
  for (const [x, color] of [[532, '#668d84'], [575, '#b27b52'], [648, '#c9b98e']]) {
    roughRect(ctx, x, 232, 46, 65, color, 'rgba(20,20,20,.35)', 1, x);
    line(ctx, x, 231, x + 46, 231, '#202a2a', 2);
  }
  if (!state.flags.pulleyRaised) ellipse(ctx, 615, 432, 15, 10, '#3b2920');

  // Signal frame.
  line(ctx, 846, 425, 862, 185, '#593b2b', 8);
  line(ctx, 944, 425, 928, 185, '#593b2b', 8);
  line(ctx, 862, 185, 928, 185, '#593b2b', 8);
  ellipse(ctx, 895, 186, 18, 18, '#1c292b');
  roughRect(ctx, 872, 248, 48, 24, '#6e4b30', '#2a1a12', 1, 48);
  ctx.fillStyle = '#d7b86e';
  ctx.font = '700 9px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('LENTERA', 896, 263);
  if (state.flags.roofSignalRaised) {
    line(ctx, 895, 204, 895, 285, '#2b3739', 3);
    roughRect(ctx, 875, 282, 42, 62, '#2c3838', '#111b1c', 2, 67);
    ctx.fillStyle = '#d94737';
    ctx.fillRect(881, 292, 12, 38);
    ctx.fillStyle = '#f0d795';
    ctx.fillRect(897, 292, 12, 38);
    radialGlow(ctx, 896, 315, 190, '#e65b3f', 0.34);
    radialGlow(ctx, 896, 315, 110, '#f0d795', 0.24);
    for (let ring = 0; ring < 3; ring += 1) {
      const pulse = ((time / 1300) + ring / 3) % 1;
      ctx.save();
      ctx.globalAlpha = (1 - pulse) * 0.34;
      ctx.strokeStyle = ring % 2 ? '#f0d795' : '#e65b3f';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(896, 315, 38 + pulse * 120, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    drawPuddleReflection(ctx, 900, 590, 150, '#e65b3f', 0.22);
    for (const [x, y, color] of [[790, 486, '#f0d795'], [850, 493, '#e65b3f'], [1098, 476, '#f0d795'], [936, 397, '#e65b3f']]) {
      radialGlow(ctx, x, y, 62, color, 0.28);
    }
  }

  // Antenna mast and wire nest.
  line(ctx, 1034, 430, 1034, 104, '#7b8985', 7);
  for (let y = 140; y < 350; y += 54) line(ctx, 1002, y, 1067, y - 12, '#83908b', 4);
  for (let i = 0; i < 5; i += 1) {
    ctx.strokeStyle = 'rgba(132,168,158,.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(1034, 130 + i * 28);
    ctx.quadraticCurveTo(930 - i * 35, 180 + i * 28, 690, 210 + i * 12);
    ctx.stroke();
  }
  ellipse(ctx, 1034, 100, 12, 12, state.flags.roofSignalRaised ? '#d94f3a' : '#5f302d');
  if (state.flags.roofSignalRaised) radialGlow(ctx, 1034, 100, 60, '#d94f3a', 0.22);

  // Roof edge/city focus, vent and solar lamp.
  roughRect(ctx, 748, 510, 412, 54, '#172b30', '#0c1c20', 2, 19);
  for (let x = 770; x < 1135; x += 60) drawWindow(ctx, x, 455 + (x % 3) * 6, 28, 38, x % 5 === 0);
  roughRect(ctx, 382, 464, 78, 68, '#526460', '#223330', 2, 23);
  ellipse(ctx, 421, 459, 42, 14, '#6f8079');
  line(ctx, 385, 458, 456, 458, '#253634', 4);
  roughRect(ctx, 250, 474, 58, 58, '#293f42', '#182a2d', 2, 31);
  poly(ctx, [[240, 474], [318, 474], [306, 452], [252, 452]], '#1d3034');
  radialGlow(ctx, 279, 477, 55, '#d9b15d', 0.1);

  drawRain(ctx, time, 1.34, { seed: 48, count: 112, wind: -130 });
}

export function drawAtmosphere(ctx, state, time) {
  // Foreground rain splashes: tiny, asymmetric impact crowns that survive as crisp marks in stills.
  const outdoor = state.scene === 'porch' || state.scene === 'alley' || state.scene === 'rooftop';
  const random = mulberry32(500 + state.scene.length * 37);
  if (outdoor) {
    ctx.save();
    ctx.strokeStyle = 'rgba(186,224,214,.34)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 30; i += 1) {
      const x = random() * 1280;
      const baseY = 552 + random() * 142;
      const phase = (time / 520 + random() * 8) % 1;
      const radius = 2 + phase * 11;
      ctx.globalAlpha = (1 - phase) * 0.42;
      ctx.beginPath();
      ctx.ellipse(x, baseY, radius * 1.8, radius * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();
      if (phase < 0.32) {
        line(ctx, x - 3, baseY - 1, x - 8, baseY - 7, 'rgba(186,224,214,.25)', 1);
        line(ctx, x + 3, baseY - 1, x + 8, baseY - 6, 'rgba(186,224,214,.25)', 1);
      }
    }
    ctx.restore();
  }

  // A humid color grade and vignette unify the hand-built shapes without hiding their edges.
  const warm = ctx.createLinearGradient(0, 0, 1280, 720);
  warm.addColorStop(0, 'rgba(12,45,45,0)');
  warm.addColorStop(0.48, 'rgba(225,151,61,0.035)');
  warm.addColorStop(1, 'rgba(3,12,16,0.24)');
  ctx.fillStyle = warm;
  ctx.fillRect(0, 0, 1280, 720);

  const vignette = ctx.createRadialGradient(640, 360, 260, 640, 360, 760);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(0.72, 'rgba(0,0,0,0.08)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, 1280, 720);

  // Low foreground haze makes the wet floor feel occupied rather than merely painted.
  const haze = ctx.createLinearGradient(0, 510, 0, 720);
  haze.addColorStop(0, 'rgba(126,174,161,0)');
  haze.addColorStop(0.58, 'rgba(126,174,161,0.045)');
  haze.addColorStop(1, 'rgba(5,14,16,0.24)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, 510, 1280, 210);
}
