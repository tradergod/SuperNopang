// Super Nopang: Eclipse Wonderland — Multi-Layer Interactive Parallax Background (v1.0)
// 9 depth layers + depth particles + lighting, per-stage themes (cathedral / catacombs / spire / eclipse).
// Heavy layers are pre-baked once per stage into offscreen canvases; per-frame cost is tiling + light dynamics.
// Interactive: bats scatter near Nopang, grass bends away + landing shockwave, chains/cages/lanterns
// swing with camera inertia, blurred foreground occluders, vertical depth parallax on jumps.

(function () {
  'use strict';

  const wrap = (v, m) => ((v % m) + m) % m;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  function rng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6D2B79F5) >>> 0; let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const hash = (i) => {
    let x = (i * 374761393) ^ 0x5bd1e995;
    x = Math.imul(x ^ (x >>> 13), 1274126177);
    return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
  };
  function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  // ---------------- PRE-BAKE GENERATORS ----------------
  function bakeSoftDot(col) {
    const c = mk(64, 64), g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, rgba(col, 1)); gr.addColorStop(0.35, rgba(col, 0.55)); gr.addColorStop(1, rgba(col, 0));
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return c;
  }

  // Soft blobs (clouds / fog). Baked at half resolution (scale) since they are blurry anyway.
  function bakeBlobs(w, h, seed, col, count, rMin, rMax, aMax, yBias, scale = 0.5) {
    const c = mk(Math.round(w * scale), Math.round(h * scale)), g = c.getContext('2d'), r = rng(seed);
    g.scale(scale, scale);
    for (let i = 0; i < count; i++) {
      const x = r() * w, y = h * (yBias + (r() - 0.5) * 0.5);
      const rad = rMin + r() * (rMax - rMin), a = aMax * (0.4 + r() * 0.6);
      for (const ox of [-w, 0, w]) {
        const gr = g.createRadialGradient(x + ox, y, 0, x + ox, y, rad);
        gr.addColorStop(0, rgba(col, a)); gr.addColorStop(1, rgba(col, 0));
        g.fillStyle = gr;
        g.beginPath(); g.ellipse(x + ox, y, rad * 1.9, rad * 0.62, 0, 0, Math.PI * 2); g.fill();
      }
    }
    c.logicalW = w; c.logicalH = h;
    return c;
  }

  function shadeSilhouette(g, w, h, rimCol, rimA, hazeCol, hazeA, hazeFrom) {
    g.save();
    g.globalCompositeOperation = 'source-atop';
    const rim = g.createLinearGradient(0, 0, 0, h);
    rim.addColorStop(0, rgba(rimCol, rimA)); rim.addColorStop(0.35, rgba(rimCol, rimA * 0.25)); rim.addColorStop(1, rgba(rimCol, 0));
    g.fillStyle = rim; g.fillRect(0, 0, w, h);
    const hz = g.createLinearGradient(0, h * hazeFrom, 0, h);
    hz.addColorStop(0, rgba(hazeCol, 0)); hz.addColorStop(1, rgba(hazeCol, hazeA));
    g.fillStyle = hz; g.fillRect(0, 0, w, h);
    g.restore();
  }

  function gothicWindowPath(g, x, y, w, h) {
    g.moveTo(x, y + h); g.lineTo(x, y + w * 0.5);
    g.quadraticCurveTo(x, y, x + w / 2, y - w * 0.25);
    g.quadraticCurveTo(x + w, y, x + w, y + w * 0.5);
    g.lineTo(x + w, y + h); g.closePath();
  }

  function drawDeadTree(g, x, y, len, ang, wid, depth, r) {
    if (depth <= 0 || len < 6) return;
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
    g.lineWidth = wid; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y);
    g.quadraticCurveTo((x + x2) / 2 + (r() - 0.5) * len * 0.3, (y + y2) / 2, x2, y2); g.stroke();
    const n = depth > 3 ? 2 : 2 + (r() < 0.4 ? 1 : 0);
    for (let i = 0; i < n; i++) drawDeadTree(g, x2, y2, len * (0.62 + r() * 0.18), ang + (r() - 0.5) * 1.3, wid * 0.66, depth - 1, r);
  }

  function bakeCathedralSkyline(w, h, seed, base, rimCol, hazeCol) {
    const c = mk(w, h), g = c.getContext('2d'), r = rng(seed);
    const windows = [];
    g.fillStyle = base; g.strokeStyle = base;
    const groundY = h - 120;
    g.fillRect(0, groundY, w, h - groundY);
    let x = 0;
    const blds = [];
    while (x < w) {
      const bw = 80 + r() * 150, bh = 110 + r() * 200;
      blds.push({ x, bw, bh, spire: r() < 0.45, ruin: r() < 0.35, tree: r() < 0.25 });
      x += bw * (0.75 + r() * 0.55);
    }
    for (const b of blds) {
      for (const ox of [0, -w, w]) {
        const bx = b.x + ox, top = groundY - b.bh;
        g.beginPath();
        if (b.ruin) {
          g.moveTo(bx, groundY); g.lineTo(bx, top + 30);
          let jx = bx; while (jx < bx + b.bw) { jx += 12 + r() * 18; g.lineTo(Math.min(jx, bx + b.bw), top + 20 + r() * 60); }
          g.lineTo(bx + b.bw, groundY);
        } else {
          g.moveTo(bx, groundY); g.lineTo(bx, top);
          g.lineTo(bx + b.bw / 2, top - b.bw * 0.55); g.lineTo(bx + b.bw, top); g.lineTo(bx + b.bw, groundY);
        }
        g.closePath(); g.fill();
        if (!b.ruin) {
          for (const px of [bx - 3, bx + b.bw - 9]) { g.beginPath(); g.moveTo(px, top + 6); g.lineTo(px + 6, top - 34); g.lineTo(px + 12, top + 6); g.fill(); }
        }
        if (b.spire) {
          const sx = bx + b.bw * (0.3 + r() * 0.4), sw = 18 + r() * 14, sh = 120 + r() * 140;
          g.fillRect(sx - sw / 2, top - b.bw * 0.3 - sh * 0.35, sw, sh * 0.4);
          g.beginPath(); g.moveTo(sx - sw / 2 - 3, top - b.bw * 0.3 - sh * 0.35);
          g.lineTo(sx, top - b.bw * 0.3 - sh); g.lineTo(sx + sw / 2 + 3, top - b.bw * 0.3 - sh * 0.35); g.fill();
        }
        if (b.tree) drawDeadTree(g, bx + b.bw * 0.5, groundY, 50 + r() * 30, -Math.PI / 2 + (r() - 0.5) * 0.3, 7, 5, r);
        if (ox === 0) {
          const cols = Math.max(1, Math.floor(b.bw / 38));
          for (let i = 0; i < cols; i++) {
            const ww = 12, wh = 26, wx = bx + 12 + i * ((b.bw - 24 - ww) / Math.max(1, cols - 1)), wy = top + 34 + r() * 30;
            if (wy + wh > groundY - 8) continue;
            windows.push({ x: wx, y: wy, w: ww, h: wh, lit: r() < 0.42, ph: r() * 10 });
          }
        }
      }
    }
    g.save(); g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(0,0,0,0.55)';
    for (const wd of windows) { g.beginPath(); gothicWindowPath(g, wd.x, wd.y, wd.w, wd.h); g.fill(); }
    g.restore();
    shadeSilhouette(g, w, h, rimCol, 0.16, hazeCol, 0.5, 0.45);
    return { canvas: c, lights: windows.filter(wd => wd.lit), kind: 'window' };
  }

  function bakeColonnade(w, h, seed, base, rimCol, hazeCol) {
    const c = mk(w, h), g = c.getContext('2d'), r = rng(seed);
    const candles = [];
    const span = w / 9;
    g.fillStyle = base;
    g.fillRect(0, 0, w, 70);
    g.fillRect(0, h - 110, w, 110);
    for (let i = 0; i < 9; i++) {
      const px = i * span, pw = 44 + r() * 10;
      g.fillRect(px - pw / 2, 0, pw, h);
      if (i === 0) g.fillRect(w - pw / 2, 0, pw, h);
      g.beginPath();
      g.moveTo(px + pw / 2, 70); g.lineTo(px + span - pw / 2, 70);
      g.lineTo(px + span - pw / 2, 230);
      g.quadraticCurveTo(px + span - pw / 2, 120, px + span / 2, 95);
      g.quadraticCurveTo(px + pw / 2, 120, px + pw / 2, 230);
      g.closePath(); g.fill();
      g.fillRect(px, h - 210, span, 10);
      for (let b = 0; b < 8; b++) g.fillRect(px + 10 + b * (span / 8), h - 200, 5, 46);
      g.fillRect(px, h - 156, span, 8);
      for (let k = 0; k < 3; k++) candles.push({ x: px, y: 260 + k * 70 + 26, ph: r() * 10 });
    }
    g.save(); g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(0,0,0,0.6)';
    for (const cd of candles) { g.beginPath(); gothicWindowPath(g, cd.x - 11, cd.y - 30, 22, 32); g.fill(); }
    g.fillStyle = 'rgba(190,170,150,0.16)';
    for (const cd of candles) { g.beginPath(); g.arc(cd.x, cd.y - 14, 5.5, 0, Math.PI * 2); g.fill(); }
    g.restore();
    shadeSilhouette(g, w, h, rimCol, 0.12, hazeCol, 0.55, 0.5);
    return { canvas: c, lights: candles, kind: 'candle' };
  }

  function bakeHornedSpires(w, h, seed, base, rimCol, hazeCol) {
    const c = mk(w, h), g = c.getContext('2d'), r = rng(seed);
    const windows = [];
    const groundY = h - 110;
    g.fillStyle = base;
    g.fillRect(0, groundY, w, h - groundY);
    let x = 0;
    while (x < w + 100) {
      const sw = 40 + r() * 90, sh = 160 + r() * 240;
      const horns = r() < 0.6, lit = r() < 0.7;
      for (const ox of [0, -w]) {
        const bx = x + ox, top = groundY - sh;
        g.beginPath();
        g.moveTo(bx, groundY); g.lineTo(bx + sw * 0.12, top + sh * 0.35);
        g.lineTo(bx + sw * 0.5, top); g.lineTo(bx + sw * 0.88, top + sh * 0.35); g.lineTo(bx + sw, groundY);
        g.closePath(); g.fill();
        if (horns) {
          g.beginPath(); g.moveTo(bx + sw * 0.3, top + sh * 0.3);
          g.quadraticCurveTo(bx - sw * 0.25, top + sh * 0.1, bx - sw * 0.05, top - 10);
          g.quadraticCurveTo(bx + sw * 0.05, top + sh * 0.16, bx + sw * 0.4, top + sh * 0.36); g.fill();
          g.beginPath(); g.moveTo(bx + sw * 0.7, top + sh * 0.3);
          g.quadraticCurveTo(bx + sw * 1.25, top + sh * 0.1, bx + sw * 1.05, top - 10);
          g.quadraticCurveTo(bx + sw * 0.95, top + sh * 0.16, bx + sw * 0.6, top + sh * 0.36); g.fill();
        }
        if (ox === 0 && lit && bx < w) windows.push({ x: bx + sw * 0.5 - 5, y: top + sh * 0.45, w: 10, h: 20, lit: true, ph: r() * 10 });
      }
      x += sw * (0.6 + r() * 0.7);
    }
    shadeSilhouette(g, w, h, rimCol, 0.22, hazeCol, 0.55, 0.45);
    return { canvas: c, lights: windows, kind: 'window' };
  }

  function bakeNear(theme, w, h, seed, base, rimCol, hazeCol) {
    const c = mk(w, h), g = c.getContext('2d'), r = rng(seed);
    const anchors = [];
    const groundY = h - 70;
    g.fillStyle = base; g.strokeStyle = base;
    g.fillRect(0, groundY, w, h - groundY);
    if (theme === 'cathedral') {
      for (let x = 40; x < w - 80; x += 120 + r() * 160) {
        const kind = r();
        if (kind < 0.35) {
          const gw = 26 + r() * 16, gh = 40 + r() * 30;
          if (r() < 0.5) { g.beginPath(); g.moveTo(x, groundY); g.lineTo(x, groundY - gh); g.arc(x + gw / 2, groundY - gh, gw / 2, Math.PI, 0); g.lineTo(x + gw, groundY); g.fill(); }
          else { g.fillRect(x + gw / 2 - 4, groundY - gh - 20, 8, gh + 20); g.fillRect(x + gw / 2 - 16, groundY - gh - 4, 32, 8); }
        } else if (kind < 0.6) {
          const cw = 34 + r() * 14, ch = 90 + r() * 120;
          g.fillRect(x, groundY - ch, cw, ch);
          g.fillRect(x - 6, groundY - 16, cw + 12, 16);
          g.beginPath(); g.moveTo(x - 4, groundY - ch); g.lineTo(x + cw * 0.4, groundY - ch - 14 - r() * 18); g.lineTo(x + cw + 4, groundY - ch + 8); g.fill();
        } else if (kind < 0.8) {
          drawDeadTree(g, x, groundY, 70 + r() * 40, -Math.PI / 2 + (r() - 0.5) * 0.25, 12, 6, r);
        } else {
          g.fillRect(x, groundY - 210, 9, 210);
          g.fillRect(x, groundY - 210, 52, 7);
          anchors.push({ x: x + 46, y: groundY - 203, len: 34, type: 'lantern', ph: r() * 6, swing: 0 });
        }
      }
    } else if (theme === 'catacombs') {
      for (let x = 160; x < w - 300; x += 520 + r() * 220) {
        const pw = 90 + r() * 30;
        g.fillRect(x, 0, pw, h);
        g.fillRect(x - 14, 0, pw + 28, 40);
        g.fillRect(x - 14, groundY - 30, pw + 28, 30);
        g.save(); g.globalCompositeOperation = 'source-atop';
        g.fillStyle = 'rgba(200,180,160,0.10)';
        for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x + pw / 2, 150 + k * 95, 13, 0, Math.PI * 2); g.fill(); }
        g.restore(); g.fillStyle = base;
        const n = 2 + Math.floor(r() * 2);
        for (let k = 0; k < n; k++) anchors.push({ x: x + pw + 70 + k * 120 + r() * 40, y: 0, len: 150 + r() * 160, type: r() < 0.45 ? 'cage' : 'chain', ph: r() * 6, swing: 0 });
      }
    } else {
      for (let x = 20; x < w - 40; x += 60 + r() * 120) {
        const sw = 20 + r() * 40, sh = 40 + r() * 150;
        g.beginPath(); g.moveTo(x, groundY + 2); g.lineTo(x + sw * (0.3 + r() * 0.4), groundY - sh); g.lineTo(x + sw, groundY + 2); g.fill();
      }
    }
    shadeSilhouette(g, w, h, rimCol, 0.12, hazeCol, 0.25, 0.7);
    return { canvas: c, anchors };
  }

  function bakeStalactites(w, h, seed, base) {
    const c = mk(w, h), g = c.getContext('2d'), r = rng(seed);
    g.fillStyle = base; g.fillRect(0, 0, w, 40);
    for (let x = 0; x < w; x += 14 + r() * 30) {
      const sw = 14 + r() * 30, sh = 30 + r() * (r() < 0.15 ? 200 : 90);
      g.beginPath(); g.moveTo(x, 38); g.lineTo(x + sw / 2 + (r() - 0.5) * 6, 38 + sh); g.lineTo(x + sw, 38); g.fill();
    }
    return c;
  }

  // Blurred near-camera occluders, baked at half resolution (drawn 2x)
  function bakeForeground(w, h, seed, base) {
    const s = 0.5;
    const c = mk(Math.round(w * s), Math.round(h * s)), g = c.getContext('2d'), r = rng(seed);
    g.scale(s, s);
    try { g.filter = 'blur(5px)'; } catch (_) {}
    g.fillStyle = base; g.strokeStyle = base;
    for (let x = 200; x < w - 260; x += 700 + r() * 600) {
      const kind = r();
      if (kind < 0.45) {
        const cw = 90 + r() * 50;
        g.fillRect(x, h * 0.18 + r() * 120, cw, h);
        g.fillRect(x - 16, h - 60, cw + 32, 60);
      } else if (kind < 0.75) {
        for (let k = 0; k < 6; k++) {
          const vx = x + k * 18 + r() * 10, vl = 120 + r() * 220;
          g.lineWidth = 4 + r() * 5;
          g.beginPath(); g.moveTo(vx, -10); g.quadraticCurveTo(vx + (r() - 0.5) * 50, vl * 0.5, vx + (r() - 0.5) * 30, vl); g.stroke();
        }
        g.fillRect(x - 40, -10, 160, 26);
      } else {
        g.beginPath(); g.moveTo(x - 60, h); g.quadraticCurveTo(x + 40, h - 150 - r() * 60, x + 180, h); g.fill();
      }
    }
    try { g.filter = 'none'; } catch (_) {}
    c.logicalW = w; c.logicalH = h;
    return c;
  }

  // Vertical spire: side buttress pillars (blurred, tiles vertically)
  function bakeSpireForeground(w, h, seed, base) {
    const s = 0.5;
    const c = mk(Math.round(w * s), Math.round(h * s)), g = c.getContext('2d'), r = rng(seed);
    g.scale(s, s);
    try { g.filter = 'blur(5px)'; } catch (_) {}
    g.fillStyle = base; g.strokeStyle = base;
    // left & right buttress columns with ribs
    g.fillRect(-20, 0, 120, h);
    g.fillRect(w - 100, 0, 130, h);
    for (let y = 60; y < h; y += 240 + r() * 120) {
      g.fillRect(-20, y, 170, 26);
      g.fillRect(w - 150, y + 90, 180, 26);
    }
    // hanging chains
    for (const cx of [190, w - 200]) {
      g.lineWidth = 6;
      for (let y = 0; y < h; y += 26) { g.beginPath(); g.ellipse(cx + Math.sin(y * 0.01) * 6, y, 6, 12, 0, 0, Math.PI * 2); g.stroke(); }
    }
    try { g.filter = 'none'; } catch (_) {}
    c.logicalW = w; c.logicalH = h;
    return c;
  }

  function bakeRock(seed, s, base, crackCol) {
    const r = rng(seed), w = Math.round(180 * s), h = Math.round(150 * s);
    const c = mk(w, h), g = c.getContext('2d');
    g.fillStyle = base;
    g.beginPath();
    g.moveTo(w * 0.05, h * 0.3);
    for (let i = 1; i <= 6; i++) g.lineTo(w * (0.05 + i * 0.15), h * (0.2 + r() * 0.15));
    g.lineTo(w * 0.8, h * 0.55); g.lineTo(w * 0.55, h * 0.98); g.lineTo(w * 0.35, h * 0.7); g.lineTo(w * 0.15, h * 0.6);
    g.closePath(); g.fill();
    g.globalCompositeOperation = 'source-atop';
    const tg = g.createLinearGradient(0, 0, 0, h * 0.5);
    tg.addColorStop(0, 'rgba(255,120,90,0.22)'); tg.addColorStop(1, 'rgba(255,120,90,0)');
    g.fillStyle = tg; g.fillRect(0, 0, w, h);
    g.strokeStyle = crackCol; g.lineWidth = 2 * s;
    g.beginPath(); g.moveTo(w * 0.4, h * 0.3); g.lineTo(w * 0.48, h * 0.5); g.lineTo(w * 0.42, h * 0.7); g.stroke();
    return c;
  }

  // ---------------- THEMES ----------------
  const THEMES = {
    cathedral: {
      sky: ['#05040a', '#151020', '#3a2b3e'], cloud: [92, 78, 108], farTint: [34, 28, 46], farTintA: 0.42,
      mid: '#18121f', near: '#0d0a12', fg: '#040306', rim: [176, 164, 214], haze: [70, 60, 86],
      fog: [128, 118, 150], grass: '#1b1522', light: [255, 176, 96],
      particle: { col: [205, 198, 220], dir: 1, speed: 26, count: 100 }, lightning: [210, 200, 255], bats: true
    },
    catacombs: {
      sky: ['#020103', '#0b0608', '#32100f'], cloud: null, farTint: [26, 8, 10], farTintA: 0.4,
      mid: '#140d0e', near: '#0a0607', fg: '#030202', rim: [220, 120, 80], haze: [80, 20, 22],
      fog: [150, 34, 40], grass: '#1a100d', light: [255, 150, 80],
      particle: { col: [220, 180, 150], dir: 0, speed: 10, count: 70 }, lightning: null, bats: true
    },
    spire: {
      fg: '#05040a', fog: [120, 96, 160], grass: '#191226', light: [200, 170, 255],
      particle: { col: [200, 185, 235], dir: 1, speed: 18, count: 70 }, lightning: null, bats: true, near: '#0e0a16'
    },
    eclipse: {
      sky: ['#090205', '#2c0a10', '#74201e'], cloud: [130, 34, 36], farTint: [64, 12, 16], farTintA: 0.36,
      mid: '#1d0a0e', near: '#110607', fg: '#050203', rim: [255, 104, 76], haze: [110, 24, 26],
      fog: [160, 44, 42], grass: '#1f0c0e', light: [255, 120, 70],
      particle: { col: [255, 150, 70], dir: -1, speed: 40, count: 110 }, lightning: [255, 120, 110], bats: false
    },
    storm_sky: {
      sky: ['#070b18', '#18243d', '#3e2d48'], cloud: [125, 138, 175], farTint: [24, 32, 56], farTintA: 0.30,
      mid: '#131b2e', near: '#0a0f1c', fg: '#04060d', rim: [255, 196, 120], haze: [78, 92, 128],
      fog: [148, 166, 204], grass: '#1c2438', light: [255, 200, 110],
      particle: { col: [220, 238, 255], dir: 1, speed: 55, count: 100 }, lightning: [255, 210, 130], bats: true
    },
    blood_sea: {
      sky: ['#020a10', '#07222b', '#1a3840'], cloud: [40, 130, 148], farTint: [8, 34, 46], farTintA: 0.34,
      mid: '#081b24', near: '#041017', fg: '#02080c', rim: [105, 235, 255], haze: [24, 82, 98],
      fog: [62, 178, 198], grass: '#0e2c33', light: [110, 245, 255],
      particle: { col: [150, 248, 255], dir: -1, speed: 28, count: 95 }, lightning: null, bats: false
    },
    hellforge: {
      sky: ['#0d0302', '#2f0b05', '#6e200a'], cloud: [145, 58, 26], farTint: [48, 14, 6], farTintA: 0.32,
      mid: '#1c0a06', near: '#100503', fg: '#060201', rim: [255, 148, 52], haze: [112, 36, 14],
      fog: [185, 72, 24], grass: '#291008', light: [255, 162, 64],
      particle: { col: [255, 168, 60], dir: -1, speed: 52, count: 120 }, lightning: [255, 160, 70], bats: false
    },
    frost_necropolis: {
      sky: ['#040b14', '#102438', '#294866'], cloud: [140, 178, 210], farTint: [18, 38, 58], farTintA: 0.32,
      mid: '#0e1d2e', near: '#08121f', fg: '#03080f', rim: [145, 228, 255], haze: [72, 112, 148],
      fog: [165, 212, 242], grass: '#1a3247', light: [130, 235, 255],
      particle: { col: [225, 245, 255], dir: 1, speed: 64, count: 120 }, lightning: [170, 235, 255], bats: false
    },
    astral_void: {
      sky: ['#06020f', '#1d0936', '#4c1438'], cloud: [128, 56, 168], farTint: [34, 12, 54], farTintA: 0.30,
      mid: '#140824', near: '#0a0414', fg: '#04010a', rim: [220, 148, 255], haze: [84, 34, 118],
      fog: [148, 72, 185], grass: '#1d0d33', light: [230, 168, 255],
      particle: { col: [232, 180, 255], dir: -1, speed: 24, count: 115 }, lightning: [235, 150, 255], bats: false
    }
  };

  class NopangParallax {
    constructor(VW, VH) {
      this.VW = VW; this.VH = VH;
      this.L = null;
      this.enabled = true;
      this.lowQuality = false;
      this._fpsAcc = 0; this._fpsN = 0; this._slowStreak = 0;
      this.viewY = 0;          // vertical depth offset (horizontal stages: virtual, spire: real camY)
      this.prevCamX = null; this.prevCamY = null;
      this.camVX = 0; this.camVY = 0;
      this.groundRefY = null;
      this.prevOnGround = true; this.prevVy = 0;
      this.landT = -10; this.landX = 0;
      this.flash = 0; this.nextBolt = 5; this.bolt = null;
    }

    // ---------- BUILD (called on stage load) ----------
    buildStage(stage, images) {
      const key = THEMES[stage.theme] ? stage.theme : 'cathedral';
      const th = THEMES[key];
      const L = { key, th, stage, images };
      L.dot = bakeSoftDot(th.particle.col);
      L.lightDot = bakeSoftDot(th.light);
      if (key === 'spire') {
        L.mistA = bakeBlobs(1600, 260, 31, th.fog, 34, 50, 120, 0.22, 0.5);
        L.fg = bakeSpireForeground(this.VW, 1400, 13, th.fg);
        L.bells = [];
        const r = rng(91);
        for (let i = 0; i < 6; i++) L.bells.push({ x: 180 + r() * 920, y: i * 380 + r() * 120, len: 90 + r() * 90, ph: r() * 6, swing: 0, s: 0.7 + r() * 0.5 });
      } else {
        L.clouds1 = th.cloud ? bakeBlobs(2048, 320, 11, th.cloud, 46, 40, 120, 0.22, 0.45) : null;
        L.clouds2 = th.cloud ? bakeBlobs(2048, 260, 23, th.cloud.map(v => Math.min(255, v + 30)), 30, 30, 90, 0.16, 0.5) : null;
        L.stal = key === 'catacombs' ? bakeStalactites(2048, 300, 5, '#080506') : null;
        if (key === 'cathedral') L.mid = bakeCathedralSkyline(2400, 560, 7, th.mid, th.rim, th.haze);
        else if (key === 'catacombs') L.mid = bakeColonnade(2400, 640, 7, th.mid, th.rim, th.haze);
        else L.mid = bakeHornedSpires(2400, 560, 7, th.mid, th.rim, th.haze);
        L.near = bakeNear(key, 2600, key === 'catacombs' ? 720 : 420, 9, th.near, th.rim, th.haze);
        L.fogA = bakeBlobs(1600, 220, 31, th.fog, 40, 50, 130, 0.28, 0.55);
        L.fogB = bakeBlobs(1600, 180, 37, th.fog, 30, 40, 100, 0.22, 0.5);
        L.fg = bakeForeground(3200, this.VH, 13, th.fg);
        L.rocks = [];
        if (key === 'eclipse') {
          const r = rng(77);
          for (let i = 0; i < 7; i++) {
            const s = 0.45 + r() * 0.6;
            L.rocks.push({ x: i * 340 + r() * 160, y: 110 + r() * 220, ph: r() * 6, spr: bakeRock(100 + i, s, '#1a0809', 'rgba(255,90,40,0.9)') });
          }
        }
        L.stars = [];
        if (key === 'cathedral') { const r = rng(3); for (let i = 0; i < 140; i++) L.stars.push({ x: r() * this.VW, y: r() * 300, s: 0.6 + r() * 1.6, ph: r() * 10 }); }
      }
      L.parts = [];
      const r2 = rng(55);
      for (let i = 0; i < th.particle.count; i++) L.parts.push({ x: r2() * (this.VW + 200) - 100, y: r2() * this.VH, z: 0.25 + r2() * 1.45, ph: r2() * 10 });
      L.bats = [];
      if (th.bats) for (let i = 0; i < (key === 'spire' ? 6 : 9); i++) L.bats.push(this._newBat(Math.random() * this.VW));
      L.drips = []; L.splashes = [];
      this.L = L;
      this.prevCamX = null; this.prevCamY = null;
      this.viewY = 0; this.groundRefY = null;
      this.flash = 0; this.bolt = null; this.nextBolt = 4 + Math.random() * 4;
      this.landT = -10;
    }

    _newBat(x) {
      return { x, y: 110 + Math.random() * 260, vx: (Math.random() - 0.5) * 50, vy: 0, ph: Math.random() * 10, s: 0.55 + Math.random() * 0.6, scared: false };
    }

    // ---------- UPDATE (called each gameplay frame after camera update) ----------
    update(dt, game) {
      const L = this.L;
      if (!L || !game.player) return;
      this._dt = dt;
      const VW = this.VW, VH = this.VH, p = game.player;
      const isV = L.key === 'spire';

      // adaptive quality: drop heavy extras if the device can't keep ~45fps
      this._fpsAcc += dt; this._fpsN++;
      if (this._fpsAcc >= 2) {
        const fps = this._fpsN / this._fpsAcc;
        this._slowStreak = fps < 45 ? this._slowStreak + 1 : 0;
        if (this._slowStreak >= 2) this.lowQuality = true;
        this._fpsAcc = 0; this._fpsN = 0;
      }

      if (this.prevCamX === null) { this.prevCamX = game.camX; this.prevCamY = game.camY; }
      const dCX = game.camX - this.prevCamX, dCY = game.camY - this.prevCamY;
      this.prevCamX = game.camX; this.prevCamY = game.camY;
      const inv = 1 / Math.max(dt, 1e-4);
      this.camVX = damp(this.camVX, dCX * inv, 10, dt);
      this.camVY = damp(this.camVY, dCY * inv, 10, dt);

      // vertical depth offset: horizontal stages have a fixed camera Y, so we derive a virtual one from jump height
      let dVY;
      if (isV) {
        dVY = dCY;
        this.viewY = game.camY;
      } else {
        const feet = p.y + p.h;
        if (p.onGround || this.groundRefY === null) this.groundRefY = this.groundRefY === null ? feet : damp(this.groundRefY, feet, 10, dt);
        const lift = clamp(this.groundRefY - feet, 0, 340);
        const prevVY = this.viewY;
        this.viewY = damp(this.viewY, -lift * 0.55, 4, dt);
        dVY = this.viewY - prevVY;
      }

      // landing shockwave detection
      if (p.onGround && !this.prevOnGround && this.prevVy > 380) {
        this.landT = game.time; this.landX = p.x + p.w / 2;
      }
      this.prevOnGround = p.onGround; this.prevVy = p.vy;

      // depth particles
      const pc = L.th.particle;
      const t = game.time;
      for (const q of L.parts) {
        q.x -= dCX * q.z; q.y -= dVY * q.z * 0.8;
        q.x += Math.sin(t * 0.6 + q.ph) * 10 * dt;
        q.y += pc.dir * pc.speed * (0.5 + q.z * 0.5) * dt + (pc.dir === 0 ? Math.sin(t * 0.8 + q.ph) * 8 * dt : 0);
        if (q.x < -110) q.x += VW + 220; else if (q.x > VW + 110) q.x -= VW + 220;
        if (q.y < -20) q.y += VH + 40; else if (q.y > VH + 20) q.y -= VH + 40;
      }

      // bats (mid depth) — scatter when Nopang runs/jumps nearby
      const px = p.x + p.w / 2 - game.camX, py = p.y - game.camY;
      const fast = Math.abs(p.vx) > 170 || !p.onGround || p.slashTimer > 0;
      for (let i = 0; i < L.bats.length; i++) {
        const b = L.bats[i];
        b.x -= dCX * 0.32; b.y -= (isV ? dCY * 0.32 : dVY * 0.2);
        if (!b.scared) {
          b.x += (b.vx + Math.sin(t * 0.8 + b.ph) * 25) * dt;
          b.y += Math.sin(t * 1.4 + b.ph) * 22 * dt;
          const dist = Math.hypot(b.x - px, (b.y - py) * 0.7);
          if (dist < 300 && fast) {
            b.scared = true;
            b.vx = Math.sign((b.x - px) || 1) * (240 + Math.random() * 180);
            b.vy = -(160 + Math.random() * 160);
          }
        } else {
          b.x += b.vx * dt; b.y += b.vy * dt; b.vy -= 50 * dt;
        }
        if (b.x < -140 || b.x > VW + 140 || b.y < -120 || b.y > VH + 40) {
          const face = p.facing || 1;
          const nb = this._newBat(face > 0 ? VW + 60 + Math.random() * 220 : -60 - Math.random() * 220);
          if (isV) { nb.x = Math.random() * VW; nb.y = (p.vy < 0 ? -60 : VH + 20); }
          nb.vx = -face * (15 + Math.random() * 30);
          L.bats[i] = nb;
        }
      }

      // catacomb drips
      if (L.key === 'catacombs') {
        if (!this.lowQuality && Math.random() < dt * 2.2) L.drips.push({ x: Math.random() * VW, y: 120 + Math.random() * 40, vy: 0 });
        const floorY = L.floorY || 650;
        for (let i = L.drips.length - 1; i >= 0; i--) {
          const d = L.drips[i]; d.x -= dCX * 0.62; d.vy += 900 * dt; d.y += d.vy * dt;
          if (d.y > floorY) { L.splashes.push({ x: d.x, life: 1 }); L.drips.splice(i, 1); }
        }
        for (let i = L.splashes.length - 1; i >= 0; i--) {
          const s = L.splashes[i]; s.x -= dCX * 0.62; s.life -= dt * 2.2;
          if (s.life <= 0) L.splashes.splice(i, 1);
        }
      }

      // ambient lightning
      if (L.th.lightning) {
        this.nextBolt -= dt;
        if (this.nextBolt <= 0) {
          this.nextBolt = 5 + Math.random() * 7; this.flash = 1;
          const pts = []; let x = 150 + Math.random() * 980, y = 0;
          while (y < 300) { pts.push([x, y]); x += (Math.random() - 0.5) * 60; y += 20 + Math.random() * 30; }
          this.bolt = { pts, life: 0.35 };
        }
        if (this.bolt) this.bolt.life -= dt;
        this.flash = Math.max(0, this.flash - dt * 2.6);
      }
    }

    // ---------- helpers ----------
    _tile(ctx, img, offX, y, w, h) {
      const VW = this.VW;
      w = w || img.logicalW || img.width; h = h || img.logicalH || img.height;
      let x = -wrap(offX, w);
      for (; x < VW; x += w) ctx.drawImage(img, Math.floor(x), Math.floor(y), Math.ceil(w) + 1, h);
    }
    _tile2D(ctx, img, offX, offY, w, h) {
      const VW = this.VW, VH = this.VH;
      w = w || img.logicalW || img.width; h = h || img.logicalH || img.height;
      const sx = -wrap(offX, w), sy = -wrap(offY, h);
      for (let y = sy; y < VH; y += h) for (let x = sx; x < VW; x += w) ctx.drawImage(img, Math.floor(x), Math.floor(y), Math.ceil(w) + 1, Math.ceil(h) + 1);
    }

    // ---------- RENDER: BACK LAYERS (screen space, before world) ----------
    renderBack(ctx, game) {
      const L = this.L;
      if (!L) return false;
      if (L.key === 'spire') {
        game.art.renderSpireBackground(ctx, this.VW, this.VH, game.camX, game.camY, L.stage.height * 64, game.time, game.wonderActive);
        this._renderSpireMid(ctx, game);
        this._renderParticles(ctx, false);
        return true;
      }
      this._renderSky(ctx, game);
      this._renderClouds(ctx, game);
      this._renderFar(ctx, game);
      this._renderMid(ctx, game);
      if (!this.lowQuality) this._renderFogFar(ctx, game);
      this._renderNear(ctx, game);
      this._renderFogNear(ctx, game);
      this._renderParticles(ctx, false);
      return true;
    }

    _oy(fy) { return -this.viewY * fy; }

    _renderSky(ctx, game) {
      const L = this.L, th = L.th, VW = this.VW, VH = this.VH, t = game.time, oy = this._oy(0.02);
      const g = ctx.createLinearGradient(0, 0, 0, VH);
      g.addColorStop(0, th.sky[0]); g.addColorStop(0.55, th.sky[1]); g.addColorStop(0.9, th.sky[2]); g.addColorStop(1, th.sky[2]);
      ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
      if (L.key === 'cathedral' || L.key === 'storm_sky') {
        for (const s of L.stars) {
          const a = 0.25 + 0.75 * Math.max(0, Math.sin(t * 1.7 + s.ph));
          ctx.fillStyle = `rgba(230,225,255,${a * 0.8})`;
          ctx.fillRect(s.x, s.y + oy, s.s, s.s);
        }
        const mx = 960 - game.camX * 0.01, my = 118 + oy;
        ctx.globalAlpha = 0.6; ctx.drawImage(this._moonGlow(), mx - 170, my - 170, 340, 340); ctx.globalAlpha = 1;
        ctx.fillStyle = L.key === 'storm_sky' ? '#dbeafe' : '#e9dccd'; ctx.beginPath(); ctx.arc(mx, my, 34, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0c0912'; ctx.beginPath(); ctx.arc(mx + 14, my - 8, 31, 0, Math.PI * 2); ctx.fill();
      } else if (L.key === 'catacombs' || L.key === 'hellforge') {
        const pulse = 0.5 + 0.5 * Math.sin(t * 1.5);
        const rg = ctx.createLinearGradient(0, VH * 0.50, 0, VH);
        rg.addColorStop(0, 'rgba(180,30,18,0)');
        rg.addColorStop(1, L.key === 'hellforge' ? `rgba(255,105,24,${0.28 + pulse * 0.16})` : `rgba(170,24,28,${0.22 + pulse * 0.14})`);
        ctx.fillStyle = rg; ctx.fillRect(0, 0, VW, VH);
      } else if (L.key === 'blood_sea') {
        // Underwater surface light shafts & bioluminescent depth glow
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 4; i++) {
          const rx = 160 + i * 310 + Math.sin(t * 0.6 + i * 1.4) * 40;
          const sg = ctx.createLinearGradient(rx, 0, rx + 110, VH * 0.85);
          sg.addColorStop(0, 'rgba(90, 238, 255, 0.16)'); sg.addColorStop(1, 'rgba(20, 120, 150, 0)');
          ctx.fillStyle = sg;
          ctx.beginPath(); ctx.moveTo(rx, 0); ctx.lineTo(rx + 75, 0); ctx.lineTo(rx + 200, VH); ctx.lineTo(rx + 60, VH); ctx.fill();
        }
        ctx.restore();
      } else if (L.key === 'frost_necropolis') {
        // Shimmering Nordic Aurora ribbons across the frozen night sky
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 3; i++) {
          const ay = 90 + i * 52 + oy;
          const ag = ctx.createLinearGradient(0, ay - 35, 0, ay + 45);
          ag.addColorStop(0, 'rgba(56, 228, 255, 0)');
          ag.addColorStop(0.5, i % 2 === 0 ? 'rgba(90, 245, 220, 0.16)' : 'rgba(140, 165, 255, 0.14)');
          ag.addColorStop(1, 'rgba(56, 228, 255, 0)');
          ctx.fillStyle = ag;
          ctx.beginPath(); ctx.moveTo(0, ay);
          for (let x = 0; x <= VW; x += 80) ctx.lineTo(x, ay + Math.sin(t * 0.8 + x * 0.005 + i) * 24);
          ctx.lineTo(VW, ay + 65); ctx.lineTo(0, ay + 65); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      } else {
        // Eclipse & Astral Void: rotating crimson/violet cosmic eclipse corona!
        const boss2 = !!(game.boss && game.boss.alive && game.boss.phase >= 2);
        const ex = 880 - game.camX * 0.012, ey = 170 + oy;
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const cg = ctx.createRadialGradient(ex, ey, 60, ex, ey, 300);
        cg.addColorStop(0, `rgba(255,70,40,${(boss2 ? 0.55 : 0.42) + 0.1 * Math.sin(t * 2.2)})`); cg.addColorStop(1, 'rgba(255,40,30,0)');
        ctx.fillStyle = cg; ctx.fillRect(ex - 320, ey - 320, 640, 640);
        ctx.translate(ex, ey); ctx.rotate(t * (boss2 ? 0.18 : 0.06));
        for (let i = 0; i < 28; i++) {
          const a = (i / 28) * Math.PI * 2, len = 110 + 50 * Math.sin(t * 1.6 + i * 1.9);
          ctx.fillStyle = `rgba(255,${90 + (i % 3) * 30},60,0.10)`;
          ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.03) * 66, Math.sin(a - 0.03) * 66);
          ctx.lineTo(Math.cos(a) * (66 + len), Math.sin(a) * (66 + len));
          ctx.lineTo(Math.cos(a + 0.03) * 66, Math.sin(a + 0.03) * 66); ctx.fill();
        }
        ctx.restore();
        ctx.fillStyle = '#060103'; ctx.beginPath(); ctx.arc(ex, ey, 64, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = `rgba(255,120,80,${0.55 + 0.25 * Math.sin(t * 3)})`; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(ex, ey, 65, 0, Math.PI * 2); ctx.stroke();
      }
      if (this.bolt && this.bolt.life > 0 && th.lightning) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = rgba(th.lightning, Math.min(1, this.bolt.life * 4));
        ctx.lineWidth = 2.5; ctx.shadowColor = rgba(th.lightning, 1); ctx.shadowBlur = 18;
        ctx.beginPath();
        this.bolt.pts.forEach((pt, i) => (i ? ctx.lineTo(pt[0], pt[1] + oy) : ctx.moveTo(pt[0], pt[1] + oy)));
        ctx.stroke();
        ctx.restore();
      }
    }

    _moonGlow() {
      if (!this._moonGlowC) this._moonGlowC = bakeSoftDot([235, 220, 230]);
      return this._moonGlowC;
    }

    _renderClouds(ctx, game) {
      const L = this.L, oy = this._oy(0.04), t = game.time;
      if (L.clouds1) {
        ctx.globalAlpha = 0.9;
        this._tile(ctx, L.clouds1, game.camX * 0.04 + t * 9, 20 + oy);
        if (!this.lowQuality) { ctx.globalAlpha = 0.75; this._tile(ctx, L.clouds2, game.camX * 0.07 - t * 5, 150 + oy); }
        ctx.globalAlpha = 1;
      }
      if (L.stal) this._tile(ctx, L.stal, game.camX * 0.08, -10 + oy * 0.5);
    }

    _renderFar(ctx, game) {
      const L = this.L, th = L.th, VW = this.VW, VH = this.VH;
      const img = L.images[L.stage.bgKey];
      if (img) {
        const h = 560, w = img.width * (h / img.height);
        this._tile(ctx, img, game.camX * 0.12, 70 + this._oy(0.08), w, h);
      }
      const g = ctx.createLinearGradient(0, 0, 0, VH);
      g.addColorStop(0, rgba(th.farTint, th.farTintA * 0.6));
      g.addColorStop(0.7, rgba(th.farTint, th.farTintA));
      g.addColorStop(1, rgba(th.haze, 0.6));
      ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
      if (this.flash > 0 && th.lightning) { ctx.fillStyle = rgba(th.lightning, this.flash * 0.22); ctx.fillRect(0, 0, VW, VH); }
    }

    _renderMid(ctx, game) {
      const L = this.L, m = L.mid, VW = this.VW, VH = this.VH, t = game.time;
      const cw = m.canvas.width, off = game.camX * 0.32;
      const y = (L.key === 'catacombs' ? 30 : VH - m.canvas.height + 40) + this._oy(0.2);
      this._tile(ctx, m.canvas, off, y);
      const light = L.th.light;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const base = -wrap(off, cw);
      for (let rep = base; rep < VW; rep += cw) {
        for (const wd of m.lights) {
          const sx = rep + wd.x; if (sx < -60 || sx > VW + 60) continue;
          const fl = 0.55 + 0.25 * Math.sin(t * 7 + wd.ph) + 0.2 * Math.sin(t * 13.3 + wd.ph * 2);
          if (m.kind === 'window') {
            ctx.globalAlpha = 1;
            ctx.fillStyle = rgba(light, 0.55 * fl);
            ctx.beginPath(); gothicWindowPath(ctx, sx, y + wd.y, wd.w, wd.h); ctx.fill();
            ctx.globalAlpha = 0.35 * fl; ctx.drawImage(L.lightDot, sx - 30 + wd.w / 2, y + wd.y - 20, 60, 60);
          } else {
            ctx.globalAlpha = 0.8 * fl; ctx.drawImage(L.lightDot, sx - 24, y + wd.y - 28, 48, 48);
            ctx.globalAlpha = 1;
            ctx.fillStyle = `rgba(255,220,150,${0.9 * fl})`; ctx.fillRect(sx - 1.5, y + wd.y - 6, 3, 6);
          }
        }
      }
      ctx.restore();
      for (const b of L.bats) this._drawBat(ctx, b, t);
    }

    _drawBat(ctx, b, t) {
      const flap = Math.sin(t * (b.scared ? 26 : 9) + b.ph);
      ctx.save(); ctx.translate(b.x, b.y); ctx.scale(b.s * (b.vx < 0 ? -1 : 1), b.s);
      ctx.fillStyle = '#07050a';
      ctx.beginPath(); ctx.ellipse(0, 0, 6, 4, 0, 0, Math.PI * 2); ctx.fill();
      for (const side of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(side * 12, -10 * flap - 4, side * 24, -14 * flap);
        ctx.quadraticCurveTo(side * 16, -2, side * 12, 2);
        ctx.quadraticCurveTo(side * 7, 0, 0, 2); ctx.fill();
      }
      ctx.restore();
    }

    _renderFogFar(ctx, game) {
      ctx.globalAlpha = 0.55;
      this._tile(ctx, this.L.fogA, game.camX * 0.45 + game.time * 14, this.VH - 330 + this._oy(0.3));
      ctx.globalAlpha = 1;
    }

    _renderNear(ctx, game) {
      const L = this.L, n = L.near, VW = this.VW, VH = this.VH, t = game.time;
      const cw = n.canvas.width, off = game.camX * 0.62;
      const y = (L.key === 'catacombs' ? 0 : VH - n.canvas.height + 40) + this._oy(0.42);
      // eclipse floating rock islands (between mid & near)
      for (const rk of L.rocks) {
        const sx = wrap(rk.x - game.camX * 0.5, 2400) - 200;
        if (sx < -260 || sx > VW + 60) continue;
        const by = rk.y + Math.sin(t * 0.9 + rk.ph) * 14 + this._oy(0.35);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.35 + 0.2 * Math.sin(t * 2 + rk.ph);
        ctx.drawImage(L.lightDot, sx + rk.spr.width * 0.2, by + rk.spr.height * 0.55, rk.spr.width * 0.6, rk.spr.height * 0.7);
        ctx.restore();
        ctx.save(); ctx.translate(sx + rk.spr.width / 2, by + rk.spr.height / 2); ctx.rotate(Math.sin(t * 0.5 + rk.ph) * 0.05);
        ctx.drawImage(rk.spr, -rk.spr.width / 2, -rk.spr.height / 2); ctx.restore();
      }
      this._tile(ctx, n.canvas, off, y);
      // swinging chains / cages / lanterns react to camera inertia
      const base = -wrap(off, cw);
      const inertia = clamp(-this.camVX * 0.0011, -0.5, 0.5);
      const dt = Math.min(0.05, this._dt || 0.016);
      for (let rep = base; rep < VW; rep += cw) {
        for (const a of n.anchors) {
          const ax = rep + a.x, ay = y + a.y;
          if (ax < -200 || ax > VW + 200) continue;
          a.swing = damp(a.swing, inertia, 2.2, dt);
          const ang = Math.sin(t * 1.4 + a.ph) * 0.12 + a.swing;
          const ex = ax + Math.sin(ang) * a.len, ey = ay + Math.cos(ang) * a.len;
          ctx.strokeStyle = L.th.near; ctx.lineWidth = 3;
          const links = Math.max(3, Math.floor(a.len / 12));
          for (let i = 0; i < links; i++) {
            const k = i / links;
            ctx.beginPath(); ctx.ellipse(lerp(ax, ex, k), lerp(ay, ey, k), i % 2 ? 2.4 : 3.6, 5.5, ang, 0, Math.PI * 2); ctx.stroke();
          }
          if (a.type === 'cage') {
            ctx.save(); ctx.translate(ex, ey); ctx.rotate(-ang * 0.6);
            ctx.fillStyle = L.th.near;
            ctx.fillRect(-24, 0, 48, 8); ctx.fillRect(-24, 66, 48, 8);
            for (let b = -22; b <= 22; b += 11) { ctx.beginPath(); ctx.moveTo(b, 6); ctx.lineTo(b, 68); ctx.stroke(); }
            ctx.beginPath(); ctx.arc(0, 2, 24, Math.PI, 0); ctx.stroke();
            ctx.restore();
          } else if (a.type === 'lantern') {
            const fl = 0.7 + 0.3 * Math.sin(t * 11 + a.ph);
            ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.65 * fl;
            ctx.drawImage(L.lightDot, ex - 70, ey - 52, 140, 140); ctx.restore();
            ctx.fillStyle = L.th.near; ctx.fillRect(ex - 9, ey - 2, 18, 4); ctx.fillRect(ex - 7, ey + 20, 14, 4);
            ctx.fillStyle = `rgba(255,190,110,${0.85 * fl})`; ctx.fillRect(ex - 6, ey + 2, 12, 18);
          }
        }
      }
      if (L.key === 'catacombs') {
        const floorY = VH - 70 + this._oy(0.42);
        L.floorY = floorY;
        ctx.fillStyle = 'rgba(190,200,220,0.7)';
        for (const d of L.drips) ctx.fillRect(d.x, d.y, 2, 7);
        ctx.strokeStyle = 'rgba(190,200,220,0.45)'; ctx.lineWidth = 1.5;
        for (const s of L.splashes) {
          ctx.globalAlpha = s.life;
          ctx.beginPath(); ctx.ellipse(s.x, floorY, (1 - s.life) * 22 + 2, (1 - s.life) * 5 + 1, 0, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    }

    _renderFogNear(ctx, game) {
      ctx.globalAlpha = this.L.key === 'catacombs' ? 0.55 : 0.45;
      this._tile(ctx, this.L.fogB, game.camX * 0.85 - game.time * 22, this.VH - 270 + this._oy(0.7));
      ctx.globalAlpha = 1;
    }

    // Vertical spire extras: drifting mist bands + swinging bells (depth 0.5) + bats
    _renderSpireMid(ctx, game) {
      const L = this.L, VW = this.VW, VH = this.VH, t = game.time;
      if (!this.lowQuality) {
        ctx.globalAlpha = 0.4;
        const period = 760;
        const oy = -wrap(game.camY * 0.45, period);
        for (let y = oy - 120; y < VH; y += period) this._tile(ctx, L.mistA, game.camX * 0.4 + t * 12, y);
        ctx.globalAlpha = 1;
      }
      const span = 2280;
      const inertia = clamp(-this.camVY * 0.0008, -0.45, 0.45);
      const dt = Math.min(0.05, this._dt || 0.016);
      for (const b of L.bells) {
        const by = wrap(b.y - game.camY * 0.5, span) - 200;
        if (by < -320 || by > VH + 40) continue;
        const bx = b.x - game.camX * 0.5;
        b.swing = damp(b.swing, inertia, 2.0, dt);
        const ang = Math.sin(t * 1.1 + b.ph) * 0.16 + b.swing + (game.wonderActive ? Math.sin(t * 6 + b.ph) * 0.2 : 0);
        const ex = bx + Math.sin(ang) * b.len, ey = by + Math.cos(ang) * b.len;
        ctx.strokeStyle = 'rgba(60,52,80,0.85)'; ctx.lineWidth = 3;
        const links = Math.floor(b.len / 12);
        for (let i = 0; i < links; i++) {
          const k = i / links;
          ctx.beginPath(); ctx.ellipse(lerp(bx, ex, k), lerp(by, ey, k), i % 2 ? 2.2 : 3.2, 5, ang, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.save(); ctx.translate(ex, ey); ctx.rotate(-ang); ctx.scale(b.s, b.s);
        ctx.fillStyle = '#1b1528';
        ctx.beginPath(); ctx.moveTo(-10, 0); ctx.quadraticCurveTo(-14, 26, -30, 46); ctx.lineTo(30, 46); ctx.quadraticCurveTo(14, 26, 10, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(192,160,255,0.22)'; ctx.fillRect(-28, 40, 56, 4);
        ctx.restore();
      }
      for (const bt of L.bats) this._drawBat(ctx, bt, t);
    }

    _renderParticles(ctx, front) {
      const L = this.L;
      if (!L) return;
      const step = this.lowQuality ? 2 : 1;
      ctx.save();
      ctx.globalCompositeOperation = L.th.particle.dir === -1 ? 'lighter' : 'source-over';
      for (let i = 0; i < L.parts.length; i += step) {
        const q = L.parts[i];
        if ((q.z > 1.0) !== front) continue;
        const s = (2 + q.z * 4) * (front ? 1.8 : 1);
        ctx.globalAlpha = front ? 0.32 : clamp(0.25 + q.z * 0.4, 0, 0.85);
        ctx.drawImage(L.dot, q.x - s, q.y - s, s * 2, s * 2);
      }
      ctx.restore();
    }

    // ---------- RENDER: WORLD (inside camera transform; after tiles) ----------
    renderWorld(ctx, game) {
      const L = this.L;
      if (!L || !game.player) return;
      const TS = 64, grid = game.grid, p = game.player;
      const sx = Math.max(0, Math.floor(game.camX / TS) - 1);
      const ex = Math.min(L.stage.width - 1, Math.ceil((game.camX + this.VW) / TS) + 1);
      const sy = Math.max(1, Math.floor(game.camY / TS) - 1);
      const ey = Math.min(L.stage.height - 1, Math.ceil((game.camY + this.VH) / TS) + 1);
      const t = game.time;
      const pcx = p.x + p.w / 2, feet = p.y + p.h;
      const since = t - this.landT;
      ctx.save();
      ctx.strokeStyle = L.th.grass; ctx.lineCap = 'round'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let ty = sy; ty <= ey; ty++) {
        const row = grid[ty], above = grid[ty - 1];
        if (!row || !above) continue;
        for (let tx = sx; tx <= ex; tx++) {
          if (row[tx] !== 1 || above[tx] !== 0) continue;
          const baseY = ty * TS + 6;
          const nearFeet = clamp(1 - Math.abs(feet - ty * TS) / 110, 0, 1);
          for (let k = 0; k < 7; k++) {
            const x = tx * TS + 4 + k * 9;
            const h0 = hash(tx * 7 + k + ty * 1013);
            if (h0 < 0.3) continue;
            const len = 10 + h0 * 16;
            let bend = Math.sin(t * 2.1 + x * 0.013) * 0.18 + Math.sin(t * 0.7 + x * 0.004) * 0.12;
            const dx = x - pcx;
            const near = Math.exp(-(dx * dx) / (2 * 40 * 40)) * nearFeet;
            if (near > 0.01) bend += near * (Math.sign(dx || 1) * 0.75 + clamp(p.vx / 360, -1, 1) * 0.45);
            if (since < 0.8) {
              const ring = since * 420, d = Math.abs(x - this.landX);
              bend += Math.sign((x - this.landX) || 1) * Math.exp(-((d - ring) ** 2) / (2 * 28 * 28)) * (1 - since / 0.8) * 1.1;
            }
            bend = clamp(bend, -1.25, 1.25);
            ctx.moveTo(x, baseY);
            ctx.quadraticCurveTo(x + bend * len * 0.35, baseY - len * 0.6, x + bend * len * 0.85, baseY - len * Math.cos(bend * 0.8));
          }
        }
      }
      ctx.stroke();
      // Nopang torch light (soft additive glow on surroundings)
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.16 + 0.03 * Math.sin(t * 9);
      ctx.drawImage(L.lightDot, pcx - 170, p.y + p.h * 0.4 - 170, 340, 340);
      ctx.restore();
    }

    // ---------- RENDER: FRONT (screen space, after world, before screen FX) ----------
    renderFront(ctx, game) {
      const L = this.L;
      if (!L || !game.player) return;
      const VW = this.VW, VH = this.VH, t = game.time, p = game.player;
      if (L.key === 'spire') {
        ctx.globalAlpha = 0.85;
        this._tile2D(ctx, L.fg, (game.camX - 192) * 0.25, game.camY * 1.3);
        ctx.globalAlpha = 1;
      } else {
        ctx.globalAlpha = 0.85;
        this._tile(ctx, L.fg, game.camX * 1.38, this._oy(1.15) * 0.6);
        ctx.globalAlpha = 1;
        if (!this.lowQuality) {
          // big front grass, pushed aside when Nopang passes
          const off = game.camX * 1.38, px = p.x + p.w / 2 - game.camX;
          ctx.save();
          ctx.strokeStyle = L.th.fg; ctx.lineCap = 'round';
          const baseY = VH + 30 + this._oy(1.15) * 0.4;
          for (let i = 0; i < 70; i++) {
            const bx = wrap(i * 61 + hash(i) * 40 - off, 1700) - 210;
            if (bx < -60 || bx > VW + 60) continue;
            const len = 50 + hash(i + 7) * 80;
            const dx = bx - px, near = Math.exp(-(dx * dx) / (2 * 70 * 70));
            const bend = Math.sin(t * 1.6 + i) * 0.16 + near * (Math.sign(dx || 1) * 0.5 + clamp(p.vx / 360, -1, 1) * 0.3);
            ctx.lineWidth = 7 + hash(i + 3) * 5;
            ctx.beginPath(); ctx.moveTo(bx, baseY);
            ctx.quadraticCurveTo(bx + bend * len * 0.3, baseY - len * 0.6, bx + bend * len * 0.8, baseY - len);
            ctx.stroke();
          }
          ctx.restore();
        }
      }
      this._renderParticles(ctx, true);
      if (this.flash > 0 && L.th.lightning) {
        ctx.fillStyle = rgba(L.th.lightning, this.flash * 0.08);
        ctx.fillRect(0, 0, VW, VH);
      }
    }
  }

  window.NopangParallax = NopangParallax;
})();
