function path(ctx, points, close = true) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  if (close) ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function limb(ctx, x1, y1, x2, y2, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

const PEOPLE = {
  player: {
    skin: '#8c5538', hair: '#151517', coat: '#d69b42', coatDark: '#9d622f', trousers: '#17333a', accent: '#ead08a', bag: '#4b3028',
  },
  tien: {
    skin: '#8b5135', hair: '#d9d4c8', coat: '#773c43', coatDark: '#4d2732', trousers: '#503b2a', accent: '#e1bd71', bag: '#2c1718',
  },
  damas: {
    skin: '#8d5537', hair: '#191b18', coat: '#687747', coatDark: '#3f4d2f', trousers: '#26343a', accent: '#e4d3a2', bag: '#8c4b2d',
  },
  ningrum: {
    skin: '#8b5237', hair: '#253a40', coat: '#4f8c80', coatDark: '#285b58', trousers: '#1c3039', accent: '#d9ceb0', bag: '#5d3e30',
  },
};

export function drawPerson(ctx, kind, x, floorY, options = {}) {
  const scale = options.scale ?? 1;
  const facing = options.facing ?? 1;
  const walk = options.walk ?? 0;
  const alpha = options.alpha ?? 1;
  const spec = PEOPLE[kind] ?? PEOPLE.player;
  const bob = Math.sin(walk * 2) * 2.2;
  const stride = Math.sin(walk) * 8;

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, floorY);
  ctx.scale(facing * scale, scale);

  ellipse(ctx, 0, 2, 31, 7, 'rgba(0,0,0,.34)');

  // Legs are drawn first, with enough stride to read in a still frame.
  limb(ctx, -9, -63 + bob, -14 - stride * 0.35, -5, 8, spec.trousers);
  limb(ctx, 10, -63 + bob, 15 + stride * 0.35, -5, 8, spec.trousers);
  limb(ctx, -14 - stride * 0.35, -5, -22 - stride * 0.25, -2, 5, '#17191a');
  limb(ctx, 15 + stride * 0.35, -5, 23 + stride * 0.25, -2, 5, '#17191a');

  // A long, wet-weather torso: strong silhouette before small features.
  ctx.fillStyle = spec.coatDark;
  path(ctx, [[-23, -104 + bob], [-33, -44], [-18, -22], [20, -22], [33, -45], [22, -104 + bob]]);
  ctx.fill();
  ctx.fillStyle = spec.coat;
  path(ctx, [[-17, -108 + bob], [-26, -48], [-14, -29], [15, -29], [27, -48], [17, -108 + bob]]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,225,150,.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-9, -103 + bob);
  ctx.lineTo(-13, -31);
  ctx.stroke();

  // Arms bend around the body rather than hanging as flat sticks.
  limb(ctx, -18, -94 + bob, -31 - stride * 0.12, -57, 8, spec.coat);
  limb(ctx, 18, -94 + bob, 30 + stride * 0.12, -57, 8, spec.coat);
  limb(ctx, -31 - stride * 0.12, -57, -27 - stride * 0.1, -42, 6, spec.skin);
  limb(ctx, 30 + stride * 0.12, -57, 27 + stride * 0.1, -42, 6, spec.skin);

  if (kind === 'player') {
    // Cross-body satchel strap and small brass clasp.
    ctx.strokeStyle = spec.bag;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-18, -101 + bob);
    ctx.lineTo(18, -34);
    ctx.stroke();
    ctx.fillStyle = spec.accent;
    ctx.fillRect(8, -51, 7, 5);
  }
  if (kind === 'tien') {
    // Batik panel, shawl edge and the ledger tucked close.
    ctx.fillStyle = '#a14f3f';
    path(ctx, [[-13, -31], [15, -31], [20, -4], [-20, -4]]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(242,207,126,.5)';
    ctx.lineWidth = 1;
    for (let xLine = -13; xLine < 15; xLine += 8) {
      ctx.beginPath();
      ctx.moveTo(xLine, -29);
      ctx.lineTo(xLine + 8, -5);
      ctx.stroke();
    }
    ctx.fillStyle = '#3c221a';
    ctx.fillRect(9, -75 + bob, 15, 21);
  }
  if (kind === 'damas') {
    // Towel over one shoulder.
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(13, -102 + bob);
    ctx.quadraticCurveTo(25, -83, 19, -59);
    ctx.stroke();
  }
  if (kind === 'ningrum') {
    // Rain hood and nurse's satchel.
    ctx.fillStyle = spec.coatDark;
    path(ctx, [[-18, -105 + bob], [-26, -124 + bob], [-10, -143 + bob], [13, -139 + bob], [24, -120 + bob], [19, -104 + bob]]);
    ctx.fill();
    ctx.strokeStyle = spec.bag;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-15, -95 + bob);
    ctx.lineTo(17, -48);
    ctx.stroke();
  }

  // Neck, face, hair/head covering and a tiny amber rim light.
  ctx.fillStyle = spec.skin;
  ctx.fillRect(-7, -119 + bob, 14, 14);
  ellipse(ctx, 0, -132 + bob, 15, 17, spec.skin);
  ctx.fillStyle = spec.hair;
  if (kind === 'tien') {
    ellipse(ctx, 0, -146 + bob, 14, 8, spec.hair);
    ellipse(ctx, -10, -139 + bob, 6, 9, spec.hair);
    ctx.strokeStyle = '#241816';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-6, -131 + bob, 4, 0, Math.PI * 2);
    ctx.arc(7, -131 + bob, 4, 0, Math.PI * 2);
    ctx.moveTo(-2, -131 + bob);
    ctx.lineTo(3, -131 + bob);
    ctx.stroke();
  } else if (kind === 'damas') {
    path(ctx, [[-15, -139 + bob], [-8, -151 + bob], [13, -149 + bob], [18, -137 + bob], [3, -142 + bob], [-9, -137 + bob]]);
    ctx.fill();
    ctx.fillRect(-4, -153 + bob, 27, 5);
  } else if (kind === 'ningrum') {
    ellipse(ctx, 0, -132 + bob, 12, 14, spec.skin);
    ctx.fillStyle = spec.coatDark;
    path(ctx, [[-14, -141 + bob], [-4, -150 + bob], [12, -143 + bob], [15, -126 + bob], [10, -139 + bob], [-5, -145 + bob]]);
    ctx.fill();
  } else {
    path(ctx, [[-15, -139 + bob], [-9, -151 + bob], [8, -150 + bob], [15, -139 + bob], [10, -143 + bob], [1, -136 + bob], [-8, -141 + bob]]);
    ctx.fill();
    ellipse(ctx, 12, -143 + bob, 5, 8, spec.hair);
  }
  ctx.strokeStyle = 'rgba(255,214,126,.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(10, -145 + bob);
  ctx.quadraticCurveTo(21, -122 + bob, 16, -97 + bob);
  ctx.stroke();

  // Face marks are deliberately minimal: readable at distance, not cartoonish.
  ctx.fillStyle = '#17120f';
  ctx.fillRect(5, -132 + bob, 3, 2);
  ctx.fillRect(-6, -132 + bob, 3, 2);

  ctx.restore();
}

export function drawCat(ctx, x, floorY, time = 0) {
  ctx.save();
  ctx.translate(x, floorY);
  ellipse(ctx, 0, 2, 32, 6, 'rgba(0,0,0,.28)');
  ellipse(ctx, 0, -18, 28, 15, '#b96a31');
  ellipse(ctx, 25, -28, 14, 12, '#c77736');
  path(ctx, [[17, -36], [19, -50], [27, -39]]);
  ctx.fillStyle = '#c77736';
  ctx.fill();
  path(ctx, [[31, -38], [38, -49], [39, -34]]);
  ctx.fill();
  ctx.strokeStyle = '#a55728';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-25, -20);
  ctx.quadraticCurveTo(-45, -36 + Math.sin(time / 380) * 5, -35, -53);
  ctx.stroke();
  ctx.fillStyle = '#1b1210';
  ctx.fillRect(29, -30, 3, 2);
  ctx.restore();
}

export function portraitSvg(kind, tint = '#d9a84f') {
  const spec = PEOPLE[kind] ?? PEOPLE.player;
  const hair = kind === 'tien'
    ? `<circle cx="52" cy="24" r="16" fill="${spec.hair}"/><circle cx="35" cy="34" r="9" fill="${spec.hair}"/>`
    : kind === 'damas'
      ? `<path d="M24 33 q19-29 55-8 l3 13 q-30-12-58 3z" fill="${spec.hair}"/>`
      : kind === 'ningrum'
        ? `<path d="M25 38 q8-31 31-33 q24 1 29 34 l-9 31 h-43z" fill="${spec.coatDark}"/>`
        : `<path d="M24 36 q14-31 44-18 q15 8 10 27 q-13-20-32-17 q-12 2-22 8z" fill="${spec.hair}"/>`;
  return `<svg viewBox="0 0 104 104" aria-hidden="true">
    <rect width="104" height="104" fill="#071819"/>
    <circle cx="52" cy="42" r="39" fill="${tint}" opacity=".13"/>
    ${hair}
    <circle cx="52" cy="44" r="23" fill="${spec.skin}"/>
    <path d="M28 102 q4-39 24-45 q22 7 25 45z" fill="${spec.coat}"/>
    <path d="M34 99 q5-28 18-35 q14 7 18 35z" fill="${spec.coatDark}" opacity=".72"/>
    <rect x="42" y="43" width="5" height="3" fill="#17120f"/><rect x="58" y="43" width="5" height="3" fill="#17120f"/>
    <path d="M46 57 q7 5 14 0" stroke="#4c241b" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M74 16 q14 26 5 70" stroke="#ffd67b" stroke-width="2" opacity=".45" fill="none"/>
  </svg>`;
}
