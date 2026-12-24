// Super Nopang: Eclipse Wonderland — Procedural Dark Gothic Art Renderer (v2.1)
// Figure-Ground Clarity guaranteed: 2px dark ink outlines + signature rim-lights + animated joints
// Renders: Princess Seraphina (Altar/Freed), Bosses (Valtor, Morgoth, Lunaris, Malakor P3),
//          Purified Mini-Pets (Belli, Bony, Lulu), Stage 3 Vertical Spire BG, New Tiles/Hazards, Cutscene Scenes & Portraits

(function () {
  class NopangGothicArt {
    constructor() {
      this._spireBgCache = null;
    }

    // === STAGE 3 VERTICAL SPIRE PRE-BAKED STAINED GLASS & STONE STRIP ===
    _ensureSpireBg() {
      if (this._spireBgCache) return this._spireBgCache;
      const c = document.createElement('canvas');
      c.width = 1280;
      c.height = 720;
      const g = c.getContext('2d');

      // Deep gothic masonry walls on left/right sides
      g.fillStyle = '#130e1d';
      g.fillRect(0, 0, 1280, 720);
      g.strokeStyle = 'rgba(72, 62, 94, 0.25)';
      g.lineWidth = 2;
      for (let y = 0; y < 720; y += 48) {
        g.beginPath(); g.moveTo(0, y); g.lineTo(1280, y); g.stroke();
        const off = (y / 48) % 2 === 0 ? 0 : 48;
        for (let x = off; x < 1280; x += 96) {
          g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 48); g.stroke();
        }
      }

      // Tall arched gothic stained glass lancet windows in center background
      const winXs = [320, 640, 960];
      winXs.forEach((wx, idx) => {
        const w = idx === 1 ? 150 : 108;
        const h = 420;
        const top = 140;
        g.save();
        g.beginPath();
        g.moveTo(wx - w / 2, top + h);
        g.lineTo(wx - w / 2, top + 90);
        g.quadraticCurveTo(wx - w / 2, top, wx, top - 24);
        g.quadraticCurveTo(wx + w / 2, top, wx + w / 2, top + 90);
        g.lineTo(wx + w / 2, top + h);
        g.closePath();
        const wg = g.createLinearGradient(wx, top, wx, top + h);
        wg.addColorStop(0, 'rgba(130, 38, 72, 0.22)');
        wg.addColorStop(0.5, 'rgba(72, 34, 98, 0.20)');
        wg.addColorStop(1, 'rgba(26, 20, 44, 0.14)');
        g.fillStyle = wg;
        g.fill();
        g.strokeStyle = 'rgba(110, 96, 138, 0.34)';
        g.lineWidth = 4;
        g.stroke();
        // Mullion tracery lines
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(wx, top - 16); g.lineTo(wx, top + h);
        for (let my = top + 90; my < top + h; my += 76) {
          g.moveTo(wx - w / 2, my); g.lineTo(wx + w / 2, my);
        }
        g.stroke();
        g.restore();
      });

      this._spireBgCache = c;
      return c;
    }

    renderSpireBackground(ctx, VW, VH, camX, camY, stageH, time, wonderActive) {
      const altRatio = Math.max(0, Math.min(1, 1 - camY / Math.max(1, stageH - VH)));
      // Z0 Vertical Altitude Sky Gradient (deep indigo abyss at bottom -> crimson eclipse dawn at top!)
      const sky = ctx.createLinearGradient(0, 0, 0, VH);
      const rTop = Math.round(11 + altRatio * 54);
      const gTop = Math.round(7 + altRatio * 6);
      const bTop = Math.round(24 + (1 - altRatio) * 14);
      sky.addColorStop(0, `rgb(${rTop}, ${gTop}, ${bTop})`);
      sky.addColorStop(0.6, '#140b20');
      sky.addColorStop(1, '#090612');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, VW, VH);

      // Stained glass tiled vertically with 0.25x parallax
      const strip = this._ensureSpireBg();
      const py = ((camY * 0.25) % VH + VH) % VH;
      ctx.save();
      ctx.globalAlpha = 0.65;
      ctx.drawImage(strip, 0, -py, VW, VH);
      ctx.drawImage(strip, 0, VH - py, VW, VH);
      ctx.restore();

      // Z1 Rotating Giant Gothic Clockwork Gears (reverse 4x speed during Wonder Event #3!)
      const gearSpeed = wonderActive ? -2.2 : 0.32;
      const gears = [
        { x: 240, y: 260, r: 190, teeth: 14, dir: 1 },
        { x: 990, y: 460, r: 240, teeth: 18, dir: -1 },
        { x: 640, y: 120, r: 150, teeth: 12, dir: 1 }
      ];
      ctx.save();
      for (const gr of gears) {
        const gy = ((gr.y - camY * 0.35) % (VH + 420) + (VH + 420)) % (VH + 420) - 210;
        ctx.save();
        ctx.translate(gr.x - camX * 0.08, gy);
        ctx.rotate(time * gearSpeed * gr.dir);
        ctx.strokeStyle = wonderActive ? 'rgba(192, 132, 252, 0.32)' : 'rgba(128, 114, 158, 0.18)';
        ctx.lineWidth = wonderActive ? 4 : 3;
        ctx.beginPath(); ctx.arc(0, 0, gr.r, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, gr.r * 0.62, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, gr.r * 0.22, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < gr.teeth; i++) {
          const a = (i / gr.teeth) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * gr.r * 0.96, Math.sin(a) * gr.r * 0.96);
          ctx.lineTo(Math.cos(a) * (gr.r + 18), Math.sin(a) * (gr.r + 18));
          ctx.stroke();
          if (i % 3 === 0) {
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * gr.r * 0.22, Math.sin(a) * gr.r * 0.22);
            ctx.lineTo(Math.cos(a) * gr.r * 0.62, Math.sin(a) * gr.r * 0.62);
            ctx.stroke();
          }
        }
        ctx.restore();
      }

      // Z2 Vertical Cathedral Chains (0.55x parallax)
      ctx.strokeStyle = 'rgba(85, 76, 102, 0.38)';
      ctx.lineWidth = 4;
      const chainXs = [150, 410, 870, 1130];
      const chainOff = ((camY * 0.55) % 28 + 28) % 28;
      for (const cx of chainXs) {
        for (let y = -chainOff; y < VH + 28; y += 28) {
          ctx.beginPath();
          ctx.ellipse(cx, y, 5, 11, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // === PRINCESS SERAPHINA (CAPTIVE ON THORN ALTAR / FREED — MATCHING NOPANG SPRITE ART!) ===
    renderPrincessAltar(ctx, x, y, freed, dawnBurstTimer, time, showLabel = true, images = null) {
      ctx.save();
      const bob = freed ? 0 : Math.sin(time * 2.4) * 5;
      const py = y + bob;

      // Golden dawn god-rays when freed or surging Dawn Wave!
      if (freed || dawnBurstTimer > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const alpha = freed ? 0.42 : Math.min(0.75, dawnBurstTimer * 0.7);
        const rayG = ctx.createLinearGradient(x, py - 240, x, py + 120);
        rayG.addColorStop(0, `rgba(255, 240, 165, ${alpha})`);
        rayG.addColorStop(0.7, `rgba(126, 242, 255, ${alpha * 0.55})`);
        rayG.addColorStop(1, 'rgba(255, 232, 148, 0)');
        ctx.fillStyle = rayG;
        ctx.beginPath();
        ctx.moveTo(x - 45, py - 260); ctx.lineTo(x + 45, py - 260);
        ctx.lineTo(x + 115, py + 130); ctx.lineTo(x - 115, py + 130);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // 4 Diagonal Forged Crimson-Iron Chain Links when captive (drawn BEHIND sprite)
      if (!freed) {
        const anchors = [[-136, -138], [136, -138], [-144, 88], [144, 88]];
        const pulse = 0.55 + 0.45 * Math.sin(time * 5.2);
        anchors.forEach(([ax, ay]) => {
          const dist = Math.hypot(ax, ay);
          const ang = Math.atan2(ay, ax);
          const links = Math.floor(dist / 16);
          ctx.save();
          ctx.translate(x, py);
          ctx.rotate(ang);
          for (let i = 1; i <= links; i++) {
            const lx = i * 16;
            ctx.strokeStyle = '#18060c';
            ctx.lineWidth = 4.8;
            ctx.beginPath(); ctx.ellipse(lx, 0, 7.5, i % 2 === 0 ? 4.2 : 2.6, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = i % 2 === 0 ? `rgba(220, 38, 38, ${0.65 + pulse * 0.3})` : '#7f1d1d';
            ctx.lineWidth = 2.0;
            ctx.stroke();
          }
          ctx.restore();
        });

        // Subtle dark-crimson magic seal halo behind Princess
        ctx.strokeStyle = `rgba(185, 28, 60, ${0.42 + pulse * 0.25})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(x, py + 4, 62, 80, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Silver Dawn Core Rim-Light Aura
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const ag = ctx.createRadialGradient(x, py, 12, x, py, freed ? 86 : 74);
      ag.addColorStop(0, freed ? 'rgba(255, 245, 190, 0.62)' : 'rgba(126, 242, 255, 0.46)');
      ag.addColorStop(0.55, freed ? 'rgba(255, 210, 80, 0.22)' : 'rgba(165, 243, 252, 0.16)');
      ag.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = ag;
      ctx.beginPath(); ctx.arc(x, py, freed ? 86 : 74, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      ctx.translate(x, py);

      const spr = images && (freed ? images.princess_freed : images.princess_captive);
      if (spr) {
        const w = 112, h = 132;
        ctx.drawImage(spr, -w / 2, -h / 2 - 2, w, h);
        if (showLabel) {
          ctx.font = 'bold 12px "Malgun Gothic", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(14, 9, 22, 0.88)';
          ctx.strokeStyle = freed ? '#ffd84d' : '#7ef2ff';
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.roundRect(-52, -88, 104, 20, 7); ctx.fill(); ctx.stroke();
          ctx.fillStyle = freed ? '#fff4b8' : '#e0f2fe';
          ctx.fillText(freed ? '👑 세라피나 해방!' : '👑 세라피나 공주', 0, -74);
        }
        ctx.restore();
        return;
      }

      // Flowing Golden Hair Back (layered curls)
      const hairG = ctx.createLinearGradient(0, -44, 0, 42);
      hairG.addColorStop(0, '#fef08a');
      hairG.addColorStop(0.5, '#eab308');
      hairG.addColorStop(1, '#a16207');
      ctx.fillStyle = hairG;
      ctx.strokeStyle = '#120a18';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-20, -36);
      ctx.bezierCurveTo(-36, -12, -34, 18, -24 + Math.sin(time * 3) * 3, 42);
      ctx.quadraticCurveTo(-12, 34, 0, 44);
      ctx.quadraticCurveTo(12, 34, 24 - Math.sin(time * 3) * 3, 42);
      ctx.bezierCurveTo(34, 18, 36, -12, 20, -36);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // White-Silver Royal Gown with Gothic Pleats & Gold Trim
      const dressG = ctx.createLinearGradient(-22, -16, 22, 58);
      dressG.addColorStop(0, '#ffffff');
      dressG.addColorStop(0.45, '#e0ecff');
      dressG.addColorStop(0.8, '#a5b4fc');
      dressG.addColorStop(1, '#6366f1');
      ctx.fillStyle = dressG;
      ctx.beginPath();
      ctx.moveTo(-13, -15);
      ctx.lineTo(13, -15);
      ctx.bezierCurveTo(22, 8, 30, 32, 35, 56);
      ctx.quadraticCurveTo(16, 62, 0, 58);
      ctx.quadraticCurveTo(-16, 62, -35, 56);
      ctx.bezierCurveTo(-30, 32, -22, 8, -13, -15);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Royal Azure Waist Sash & Dress Pleat Lines
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(-13, 2, 26, 7);
      ctx.strokeStyle = '#ffd86b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-13, 2); ctx.lineTo(13, 2);
      ctx.moveTo(-29, 49); ctx.quadraticCurveTo(0, 56, 29, 49);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(99, 102, 241, 0.35)';
      ctx.lineWidth = 1.6;
      [-12, 0, 12].forEach(px => {
        ctx.beginPath(); ctx.moveTo(px * 0.5, 10); ctx.lineTo(px * 1.4, 52); ctx.stroke();
      });

      // Sleeves & Clasped Praying Hands
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#120a18';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-13, -12); ctx.quadraticCurveTo(-24, -2, -10, 4); ctx.lineTo(-4, -2); ctx.closePath();
      ctx.moveTo(13, -12); ctx.quadraticCurveTo(24, -2, 10, 4); ctx.lineTo(4, -2); ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Head & Delicate Chin
      ctx.fillStyle = '#ffedd5';
      ctx.strokeStyle = '#120a18';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, -28, 13.5, 15, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Side Locks & Layered Golden Bangs
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, -32, 15, Math.PI * 0.92, Math.PI * 2.08);
      ctx.lineTo(14, -20); ctx.lineTo(8, -28); ctx.lineTo(2, -23);
      ctx.lineTo(-3, -29); ctx.lineTo(-9, -23); ctx.lineTo(-14, -20);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Ornate Royal Crown Tiara with Ruby/Sapphire Gem
      ctx.fillStyle = '#ffd84d';
      ctx.beginPath();
      ctx.moveTo(-13, -41); ctx.lineTo(-9, -53); ctx.lineTo(-4, -46);
      ctx.lineTo(0, -56); ctx.lineTo(4, -46); ctx.lineTo(9, -53); ctx.lineTo(13, -41);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(0, -45, 2.5, 0, Math.PI * 2); ctx.fill();

      // Expressive Anime Eyes + Subtle Blush
      ctx.fillStyle = 'rgba(251, 113, 133, 0.35)';
      ctx.beginPath();
      ctx.ellipse(-7.5, -22, 3, 1.6, 0, 0, Math.PI * 2);
      ctx.ellipse(7.5, -22, 3, 1.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1d4ed8';
      ctx.beginPath();
      ctx.ellipse(-5, -26, 2.4, 3.2, 0, 0, Math.PI * 2);
      ctx.ellipse(5, -26, 2.4, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-5.6, -27.2, 1.1, 0, Math.PI * 2);
      ctx.arc(4.4, -27.2, 1.1, 0, Math.PI * 2);
      ctx.fill();

      // Silver Star Pendant Glowing on Chest
      ctx.fillStyle = '#7ef2ff';
      ctx.beginPath(); ctx.arc(0, -5, 5.2 + Math.sin(time * 7) * 1.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(0, -5, 2.4, 0, Math.PI * 2); ctx.fill();

      // Floating Label Tag (World altar only — hidden inside cutscene stage & portraits)
      if (showLabel) {
        ctx.font = 'bold 12px "Malgun Gothic", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(14, 9, 22, 0.85)';
        ctx.strokeStyle = freed ? '#ffd84d' : '#7ef2ff';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(-52, -78, 104, 20, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = freed ? '#fff4b8' : '#e0f2fe';
        ctx.fillText(freed ? '👑 세라피나 해방!' : '👑 세라피나 공주', 0, -64);
      }

      ctx.restore();
    }

    // === STAGE 1 BOSS: VALTOR (BELL KEEPER OF ASH — SPRITE FIRST!) ===
    renderBossValtor(ctx, b, time, images = null) {
      const cx = b.x + b.w / 2;
      const by = b.y + b.h;
      ctx.save();
      const jitterX = b.hurtTimer > 0 ? Math.sin(time * 85) * 5 : 0;
      ctx.translate(cx + jitterX, by);
      const breath = 1 + Math.sin(b.animTime * 1.1) * 0.03;
      const sc = b.renderScale || (b.phase >= 2 ? 1.24 : 1.08);
      ctx.scale((b.facing > 0 ? -1 : 1) * breath * sc, (2 - breath) * sc);
      if (b.hurtTimer > 0) ctx.filter = 'brightness(2.8)';

      // Warm Amber-Orange Rim Light (amplified in P2!)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const rg = ctx.createRadialGradient(0, -96, 18, 0, -96, b.phase >= 2 ? 172 : 142);
      rg.addColorStop(0, b.phase >= 2 ? 'rgba(255, 165, 42, 0.65)' : 'rgba(255, 140, 36, 0.34)');
      rg.addColorStop(1, 'rgba(255, 80, 0, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(0, -96, b.phase >= 2 ? 172 : 142, 0, Math.PI * 2); ctx.fill();
      if (b.phase >= 2) {
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, -108, 108 + Math.sin(time * 8) * 6, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();

      if (images && images.boss_valtor) {
        ctx.drawImage(images.boss_valtor, -124, -236, 248, 242);
        ctx.restore();
        return;
      }

      // Tattered Ashen Priest Robe Body
      const robeG = ctx.createLinearGradient(0, -145, 0, 0);
      robeG.addColorStop(0, '#3a2b28');
      robeG.addColorStop(0.6, '#23191b');
      robeG.addColorStop(1, '#120b0f');
      ctx.fillStyle = robeG;
      ctx.strokeStyle = '#120a18';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-48, -110);
      ctx.lineTo(48, -110);
      ctx.lineTo(66, -4);
      ctx.lineTo(36, -14); ctx.lineTo(14, -2); ctx.lineTo(-10, -14); ctx.lineTo(-34, -2); ctx.lineTo(-64, -8);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Verdigris & Crimson Stole Sash
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(-14, -108, 28, 92);
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2;
      ctx.strokeRect(-14, -108, 28, 92);

      // Giant Melted Cracked Bronze Cathedral Bell Helmet!
      const bellG = ctx.createLinearGradient(-46, -188, 46, -98);
      bellG.addColorStop(0, '#a68253');
      bellG.addColorStop(0.45, '#7c5d36');
      bellG.addColorStop(0.85, '#4c3820');
      bellG.addColorStop(1, '#3d7a6c'); // oxidized verdigris edge
      ctx.fillStyle = bellG;
      ctx.strokeStyle = '#120a18';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-22, -184);
      ctx.quadraticCurveTo(0, -198, 22, -184);
      ctx.quadraticCurveTo(46, -156, 56, -102);
      ctx.quadraticCurveTo(0, -90, -56, -102);
      ctx.quadraticCurveTo(-46, -156, -22, -184);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Bell Crown Loop
      ctx.strokeStyle = '#b08952';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(0, -188, 12, Math.PI, Math.PI * 2); ctx.stroke();

      // Glowing Jagged Crack + Crimson Eyes Peering Through Bell!
      ctx.strokeStyle = b.phase >= 2 ? '#ffe066' : '#ff2a3c';
      ctx.lineWidth = b.phase >= 2 ? 4.5 : 3;
      ctx.beginPath();
      ctx.moveTo(-16, -148); ctx.lineTo(-4, -134); ctx.lineTo(14, -142); ctx.lineTo(24, -124);
      ctx.stroke();

      ctx.fillStyle = '#ff2a3c';
      ctx.beginPath();
      ctx.ellipse(-18, -128, 7, 3.5, 0.2, 0, Math.PI * 2);
      ctx.ellipse(8, -128, 7, 3.5, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.arc(-18, -128, 2.5, 0, Math.PI * 2);
      ctx.arc(8, -128, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Swinging Flaming Iron Censer on Left Arm
      const swing = Math.sin(time * (b.phase >= 2 ? 7 : 4.2)) * 22;
      ctx.strokeStyle = '#57534e';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-54, -92); ctx.lineTo(-78 + swing, -42); ctx.stroke();
      ctx.fillStyle = '#78350f';
      ctx.strokeStyle = '#120a18';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(-78 + swing, -36, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = b.phase >= 2 ? '#fef08a' : '#ff8c24';
      ctx.beginPath(); ctx.arc(-78 + swing, -40, 10 + Math.sin(time * 16) * 2, 0, Math.PI * 2); ctx.fill();

      ctx.restore();
    }

    // === STAGE 2 BOSS: MORGOTH (BONE WARDEN KNIGHT — SPRITE FIRST!) ===
    renderBossMorgoth(ctx, b, time, images = null) {
      const cx = b.x + b.w / 2;
      const by = b.y + b.h;
      ctx.save();
      const jitterX = b.hurtTimer > 0 ? Math.sin(time * 85) * 5 : 0;
      ctx.translate(cx + jitterX, by);
      const breath = 1 + Math.sin(b.animTime * 1.2) * 0.03;
      const sc = b.renderScale || (b.phase >= 2 ? 1.24 : 1.08);
      ctx.scale((b.facing > 0 ? -1 : 1) * breath * sc, (2 - breath) * sc);
      if (b.hurtTimer > 0) ctx.filter = 'brightness(2.8)';

      // Soul-Cyan Rim Light (amplified in P2!)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const rg = ctx.createRadialGradient(0, -104, 20, 0, -104, b.phase >= 2 ? 178 : 148);
      rg.addColorStop(0, b.phase >= 2 ? 'rgba(56, 189, 248, 0.65)' : 'rgba(163, 230, 255, 0.34)');
      rg.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(0, -104, b.phase >= 2 ? 178 : 148, 0, Math.PI * 2); ctx.fill();
      if (b.phase >= 2) {
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.70)';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, -114, 114 + Math.sin(time * 9) * 6, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();

      if (images && images.boss_morgoth) {
        ctx.drawImage(images.boss_morgoth, -130, -252, 260, 256);
        ctx.restore();
        return;
      }

      // 4 Fan-Shaped Glowing Bone Spears on Back
      for (let i = 0; i < 4; i++) {
        const ang = -0.7 + i * 0.42;
        ctx.save();
        ctx.translate(18, -118);
        ctx.rotate(ang);
        ctx.fillStyle = '#e2ddd3';
        ctx.strokeStyle = '#120a18';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-5, 0); ctx.lineTo(0, -92); ctx.lineTo(5, 0); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#a3e6ff';
        ctx.beginPath(); ctx.moveTo(-4, -68); ctx.lineTo(0, -92); ctx.lineTo(4, -68); ctx.closePath(); ctx.fill();
        ctx.restore();
      }

      // Crimson Tattered Knight Cape
      ctx.fillStyle = '#7a1322';
      ctx.strokeStyle = '#120a18';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-42, -138); ctx.lineTo(54, -138); ctx.lineTo(74, -8); ctx.lineTo(-32, -14); ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Heavy Bleached Bone-Carapace Armor Torso
      const armG = ctx.createLinearGradient(-50, -146, 50, -24);
      armG.addColorStop(0, '#ebe6dc');
      armG.addColorStop(0.55, '#b8b0a2');
      armG.addColorStop(1, '#57524c');
      ctx.fillStyle = armG;
      ctx.beginPath();
      ctx.roundRect(-52, -144, 104, 108, 18);
      ctx.fill(); ctx.stroke();

      // Fused Skulls on Pauldrons & Chest Ribcage
      ctx.fillStyle = '#f5f0e6';
      [-48, 48].forEach(sx => {
        ctx.beginPath(); ctx.arc(sx, -126, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = b.phase >= 2 ? '#38bdf8' : '#1e1b24';
        ctx.beginPath(); ctx.arc(sx - 6, -128, 3.5, 0, Math.PI * 2); ctx.arc(sx + 6, -128, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f5f0e6';
      });
      // Rib bars
      ctx.strokeStyle = '#47423c';
      ctx.lineWidth = 4;
      for (let ry = -112; ry <= -64; ry += 16) {
        ctx.beginPath(); ctx.moveTo(-30, ry); ctx.lineTo(30, ry); ctx.stroke();
      }

      // Horned Skull Commander Helm
      ctx.fillStyle = '#e7e2d8';
      ctx.strokeStyle = '#120a18';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(-4, -166, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Visor + Soul Eyes
      ctx.fillStyle = '#14101c';
      ctx.fillRect(-24, -172, 34, 12);
      ctx.fillStyle = b.phase >= 2 ? '#38bdf8' : '#ff3b5c';
      ctx.beginPath();
      ctx.arc(-14, -166, 4.2, 0, Math.PI * 2);
      ctx.arc(0, -166, 4.2, 0, Math.PI * 2);
      ctx.fill();

      // Massive Iron Morningstar Mace-Axe
      const maceAng = Math.sin(time * 4.5) * 0.16;
      ctx.save();
      ctx.translate(-56, -86);
      ctx.rotate(maceAng);
      ctx.fillStyle = '#525866';
      ctx.strokeStyle = '#120a18';
      ctx.lineWidth = 2.5;
      ctx.fillRect(-8, -76, 12, 134); ctx.strokeRect(-8, -76, 12, 134);
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath(); ctx.arc(-2, -78, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();

      ctx.restore();
    }

    // === STAGE 3 BOSS: LUNARIS (PALE CHOIRMASTER GARGOYLE ANGEL — SPRITE FIRST!) ===
    renderBossLunaris(ctx, b, time, images = null) {
      const cx = b.x + b.w / 2;
      const cy = b.y + b.h / 2;
      ctx.save();
      const jitterX = b.hurtTimer > 0 ? Math.sin(time * 85) * 5 : 0;
      ctx.translate(cx + jitterX, cy + Math.sin(time * 4.5) * 5);
      if (b.hurtTimer > 0) ctx.filter = 'brightness(2.8)';

      // Lavender Rim-Light Halo (amplified in P2/P3!)
      const sc = b.renderScale || (b.phase >= 3 ? 1.38 : (b.phase >= 2 ? 1.24 : 1.08));
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const rg = ctx.createRadialGradient(0, 0, 18, 0, 0, 152 * sc);
      rg.addColorStop(0, b.phase >= 2 ? 'rgba(232, 121, 249, 0.65)' : 'rgba(216, 180, 254, 0.40)');
      rg.addColorStop(1, 'rgba(139, 92, 246, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(0, 0, 152 * sc, 0, Math.PI * 2); ctx.fill();
      if (b.phase >= 2) {
        ctx.strokeStyle = 'rgba(232, 121, 249, 0.72)';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, 112 * sc + Math.sin(time * 9) * 6, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();

      if (images && images.boss_lunaris) {
        const wingScale = 1 + Math.sin(time * (b.phase >= 2 ? 9 : 5.5)) * 0.04;
        ctx.scale((b.facing > 0 ? -1 : 1) * wingScale * sc, (2 - wingScale) * sc);
        ctx.drawImage(images.boss_lunaris, -130, -124, 260, 248);
        ctx.restore();
        return;
      }

      // Wide Petrified Marble Razor Wings (Flapping!)
      const flap = Math.sin(time * (b.phase >= 2 ? 9.5 : 6.2)) * 22;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        const wg = ctx.createLinearGradient(16, -40, 118, 30);
        wg.addColorStop(0, '#e2e8f0');
        wg.addColorStop(0.6, '#94a3b8');
        wg.addColorStop(1, '#475569');
        ctx.fillStyle = wg;
        ctx.strokeStyle = '#120a18';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(14, -18);
        ctx.quadraticCurveTo(64, -76 + flap, 116, -42 + flap * 1.2);
        ctx.lineTo(94, -4 + flap * 0.7);
        ctx.lineTo(106, 22 + flap * 0.5);
        ctx.lineTo(66, 20 + flap * 0.3);
        ctx.lineTo(74, 44);
        ctx.lineTo(18, 22);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Glowing feather edge
        ctx.strokeStyle = b.phase >= 2 ? '#ff2e63' : '#e9d5ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(42, -40 + flap * 0.6); ctx.lineTo(110, -40 + flap * 1.15);
        ctx.stroke();
        ctx.restore();
      }

      // Tattered Violet Nun Choir Robe
      ctx.fillStyle = '#3b1d54';
      ctx.strokeStyle = '#120a18';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-26, -34); ctx.lineTo(26, -34);
      ctx.lineTo(42, 66); ctx.lineTo(16, 52); ctx.lineTo(0, 74); ctx.lineTo(-16, 52); ctx.lineTo(-42, 66);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Cracked Marble Choir Veil & Mask
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath(); ctx.ellipse(0, -44, 24, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2e1045';
      ctx.beginPath(); ctx.ellipse(0, -40, 18, 22, 0, 0, Math.PI * 2); ctx.fill();

      // 6 Crimson Eyes in Eerie Triangle Formation!
      const eyes = [[-8, -50], [8, -50], [-11, -40], [11, -40], [-5, -31], [5, -31]];
      ctx.fillStyle = '#ff2e63';
      eyes.forEach(([ex, ey]) => {
        ctx.beginPath(); ctx.arc(ex, ey, 3.2, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = '#ffffff';
      eyes.forEach(([ex, ey]) => {
        ctx.beginPath(); ctx.arc(ex, ey, 1.2, 0, Math.PI * 2); ctx.fill();
      });

      // Cracked Halo Ring above head
      ctx.strokeStyle = b.phase >= 2 ? '#ff2e63' : '#d8b4fe';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.ellipse(0, -82, 28, 7, 0, 0, Math.PI * 2); ctx.stroke();

      ctx.restore();
    }

    // === MALAKOR PHASE 3 BLACK-RED LIGHTNING ARCS ===
    renderMalakorPhase3Aura(ctx, b, time) {
      const cx = b.x + b.w / 2;
      const cy = b.y + b.h * 0.48;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const seed = Math.floor(time * 16);
      for (let i = 0; i < 6; i++) {
        const a0 = (i / 6) * Math.PI * 2 + time * 1.8;
        const r = 98 + (i % 2) * 28;
        const x0 = cx + Math.cos(a0) * r;
        const y0 = cy + Math.sin(a0) * r * 1.1;
        const x1 = cx + Math.cos(a0 + 0.7) * r;
        const y1 = cy + Math.sin(a0 + 0.7) * r * 1.1;
        const mx = (x0 + x1) / 2 + Math.sin(seed * 2.3 + i) * 18;
        const my = (y0 + y1) / 2 + Math.cos(seed * 3.1 + i) * 18;
        ctx.strokeStyle = i % 2 === 0 ? '#ff3864' : '#fde047';
        ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(mx, my); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      ctx.restore();
    }

    // === PURIFIED MINI-PET COMPANIONS (3 GUARDIANS — NOPANG CHIBI SPRITES FIRST!) ===
    renderMiniPet(ctx, pet, time, images = null) {
      ctx.save();
      ctx.translate(pet.x, pet.y);
      const f = pet.facing >= 0 ? 1 : -1;

      const spr = images && images['pet_' + pet.id];
      if (spr) {
        // Signature status auras behind sprite
        if (pet.id === 'bony' && pet.guardCooldown <= 0) {
          ctx.save();
          ctx.strokeStyle = 'rgba(56, 217, 255, 0.52)';
          ctx.lineWidth = 2;
          ctx.rotate(time * 1.8);
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3;
            const px = Math.cos(a) * 28, py = Math.sin(a) * 28;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.closePath(); ctx.stroke();
          ctx.restore();
        }
        ctx.save();
        const wobble = pet.id === 'belli'
          ? Math.sin(time * 5 + (pet.attackAnim > 0 ? 8 : 0)) * (pet.attackAnim > 0 ? 0.24 : 0.08)
          : (pet.id === 'bony' ? Math.sin(time * 9) * 0.08 : Math.sin(time * 6) * 0.06);
        ctx.scale(f, 1);
        ctx.rotate(wobble);
        const sz = pet.id === 'bony' ? 56 : 54;
        ctx.drawImage(spr, -sz / 2, -sz / 2, sz, sz);
        ctx.restore();

        if (pet.id === 'belli' && pet.attackAnim > 0) {
          ctx.strokeStyle = 'rgba(147, 197, 253, 0.78)';
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(0, 0, 26 + (1 - pet.attackAnim / 0.25) * 18, 0, Math.PI * 2); ctx.stroke();
        }
        if (pet.id === 'lulu' && pet.warnTimer > 0) {
          ctx.fillStyle = '#fde047';
          ctx.strokeStyle = '#120a18';
          ctx.lineWidth = 3;
          ctx.font = '900 20px "Malgun Gothic", sans-serif';
          ctx.textAlign = 'center';
          ctx.strokeText('!', 0, -28);
          ctx.fillText('!', 0, -28);
        }
        ctx.restore();
        return;
      }

      if (pet.id === 'belli') {
        // Golden Bronze Mini-Bell Ghost Cleric
        const sway = Math.sin(time * 5 + (pet.attackAnim > 0 ? 8 : 0)) * (pet.attackAnim > 0 ? 0.30 : 0.10);
        ctx.rotate(sway);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 28);
        g.addColorStop(0, 'rgba(254, 240, 138, 0.42)');
        g.addColorStop(1, 'rgba(234, 179, 8, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        // White Ghostly Tail
        ctx.fillStyle = '#f1f5f9';
        ctx.strokeStyle = '#120a18';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-11, 2); ctx.quadraticCurveTo(-14, 18, -4 + Math.sin(time * 9) * 3, 22);
        ctx.quadraticCurveTo(8, 16, 11, 2); ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Mini Golden Bronze Bell Hat
        const bg = ctx.createLinearGradient(-15, -20, 15, 6);
        bg.addColorStop(0, '#fef08a'); bg.addColorStop(0.55, '#eab308'); bg.addColorStop(1, '#a16207');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(-8, -18); ctx.quadraticCurveTo(0, -24, 8, -18);
        ctx.quadraticCurveTo(16, -6, 18, 6); ctx.quadraticCurveTo(0, 11, -18, 6);
        ctx.quadraticCurveTo(-16, -6, -8, -18); ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Gentle Glowing Eyes under Bell Rim
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(f * 3 - 4, 9, 2.2, 0, Math.PI * 2);
        ctx.arc(f * 3 + 4, 9, 2.2, 0, Math.PI * 2);
        ctx.fill();

        if (pet.attackAnim > 0) {
          ctx.strokeStyle = 'rgba(147, 197, 253, 0.78)';
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(0, 0, 24 + (1 - pet.attackAnim / 0.25) * 18, 0, Math.PI * 2); ctx.stroke();
        }
      } else if (pet.id === 'bony') {
        // Chibi Skeleton Royal Knight with Oversized Gold-Trimmed Shield!
        const waddle = Math.sin(time * 9) * 0.12;
        ctx.scale(f, 1);
        ctx.rotate(waddle);

        // Ready Auto-Guard Cyan Hex Ring
        if (pet.guardCooldown <= 0) {
          ctx.save();
          ctx.strokeStyle = 'rgba(56, 217, 255, 0.45)';
          ctx.lineWidth = 2;
          ctx.rotate(time * 1.8);
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3;
            const px = Math.cos(a) * 24, py = Math.sin(a) * 24;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.closePath(); ctx.stroke();
          ctx.restore();
        }

        // Mini Armor Body
        ctx.fillStyle = '#94a3b8';
        ctx.strokeStyle = '#120a18';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(-10, -2, 20, 18, 4); ctx.fill(); ctx.stroke();

        // Skull Head + Iron Helm
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath(); ctx.arc(0, -10, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#64748b';
        ctx.beginPath(); ctx.arc(0, -13, 11.5, Math.PI, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(2, -10, 2.2, 0, Math.PI * 2);
        ctx.arc(7, -10, 2.2, 0, Math.PI * 2);
        ctx.fill();

        // Oversized Gold-Trimmed Knight Shield in Front
        ctx.fillStyle = '#1e3a5f';
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(7, -12); ctx.lineTo(20, -9); ctx.lineTo(19, 10); ctx.lineTo(13, 17); ctx.lineTo(7, 10);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      } else if (pet.id === 'lulu') {
        // Lavender Stone Gargoyle Owl with Big Golden Eyes!
        ctx.scale(f, 1);
        const flap = Math.sin(time * 14) * 7;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 28);
        g.addColorStop(0, pet.warnTimer > 0 ? 'rgba(253, 224, 71, 0.55)' : 'rgba(196, 181, 253, 0.40)');
        g.addColorStop(1, 'rgba(124, 58, 237, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        // Flapping Stone Wings
        ctx.fillStyle = '#8b5cf6';
        ctx.strokeStyle = '#120a18';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-10, -2); ctx.quadraticCurveTo(-24, -14 + flap, -22, 4 + flap); ctx.lineTo(-8, 8); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(10, -2); ctx.quadraticCurveTo(24, -14 + flap, 22, 4 + flap); ctx.lineTo(8, 8); ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Round Owl Body + Ear Tufts
        ctx.fillStyle = '#c4b5fd';
        ctx.beginPath(); ctx.ellipse(0, 0, 14, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-10, -10); ctx.lineTo(-14, -20); ctx.lineTo(-4, -14);
        ctx.moveTo(10, -10); ctx.lineTo(14, -20); ctx.lineTo(4, -14);
        ctx.fill(); ctx.stroke();

        // Big Golden Eyes
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(-4, -4, 4.2, 0, Math.PI * 2);
        ctx.arc(6, -4, 4.2, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath();
        ctx.arc(-3.5, -4, 1.8, 0, Math.PI * 2);
        ctx.arc(6.5, -4, 1.8, 0, Math.PI * 2);
        ctx.fill();

        // Gold Warning '!' Marker during Boss/Elite Telegraph!
        if (pet.warnTimer > 0) {
          ctx.scale(f, 1); // unflip text
          ctx.fillStyle = '#fde047';
          ctx.strokeStyle = '#120a18';
          ctx.lineWidth = 3;
          ctx.font = '900 20px "Malgun Gothic", sans-serif';
          ctx.textAlign = 'center';
          ctx.strokeText('!', 0, -24);
          ctx.fillText('!', 0, -24);
        }
      }
      ctx.restore();
    }

    // === NEW TILES (9=UPDRAFT, 10=BELL PAD, 11=CRUMBLE) & HAZARDS / STAR SHARD ===
    renderUpdraftTile(ctx, x, y, TS, time, isWonder = false) {
      ctx.save();
      const grad = ctx.createLinearGradient(x, y + TS, x, y);
      grad.addColorStop(0, isWonder ? 'rgba(192, 132, 252, 0.38)' : 'rgba(56, 189, 248, 0.28)');
      grad.addColorStop(1, isWonder ? 'rgba(244, 63, 94, 0.14)' : 'rgba(125, 249, 255, 0.10)');
      ctx.fillStyle = grad;
      ctx.fillRect(x + 4, y, TS - 8, TS);

      // Rising wind streaks
      ctx.strokeStyle = isWonder ? 'rgba(233, 213, 255, 0.72)' : 'rgba(186, 230, 253, 0.65)';
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 3; i++) {
        const sx = x + 14 + i * 18;
        const off = ((time * 130 + i * 24) % TS);
        const sy = y + TS - off;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + Math.sin(time * 6 + i) * 3, Math.max(y, sy - 20));
        ctx.stroke();
      }
      ctx.restore();
    }

    renderBellPadTile(ctx, x, y, TS, time, bounceTimer = 0) {
      ctx.save();
      const compress = bounceTimer > 0 ? Math.sin((bounceTimer / 0.25) * Math.PI) * 8 : 0;
      // Stone base
      ctx.fillStyle = '#33293f';
      ctx.strokeStyle = '#120a18';
      ctx.lineWidth = 2;
      ctx.fillRect(x + 2, y + 26, TS - 4, 24);
      ctx.strokeRect(x + 2, y + 26, TS - 4, 24);

      // Golden Bell Dome Spring
      const bg = ctx.createLinearGradient(x, y, x, y + 28);
      bg.addColorStop(0, '#fef08a');
      bg.addColorStop(0.5, '#eab308');
      bg.addColorStop(1, '#a16207');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(x + 6, y + 26);
      ctx.quadraticCurveTo(x + TS / 2, y - 4 + compress, x + TS - 6, y + 26);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // Upward chevron icon
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x + TS / 2 - 8, y + 18 + compress * 0.4);
      ctx.lineTo(x + TS / 2, y + 10 + compress * 0.4);
      ctx.lineTo(x + TS / 2 + 8, y + 18 + compress * 0.4);
      ctx.stroke();
      ctx.restore();
    }

    renderCrumbleTile(ctx, x, y, TS, state, time) {
      if (state && state.broken) {
        // Faint ghostly regeneration outline
        ctx.save();
        ctx.strokeStyle = 'rgba(251, 146, 60, 0.28)';
        ctx.setLineDash([5, 5]);
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 4, y + 4, TS - 8, 26);
        ctx.restore();
        return;
      }
      ctx.save();
      const shaking = state && state.shakeTimer > 0;
      const jx = shaking ? Math.sin(time * 65) * 3.5 : 0;
      ctx.fillStyle = shaking ? '#b45309' : '#7c6240';
      ctx.strokeStyle = '#120a18';
      ctx.lineWidth = 2.5;
      ctx.fillRect(x + 2 + jx, y + 2, TS - 4, 30);
      ctx.strokeRect(x + 2 + jx, y + 2, TS - 4, 30);
      // Top highlight
      ctx.fillStyle = shaking ? '#fde047' : '#d4b483';
      ctx.fillRect(x + 4 + jx, y + 3, TS - 8, 4);
      // Cracks
      ctx.strokeStyle = shaking ? '#fef08a' : '#291d14';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 18 + jx, y + 4); ctx.lineTo(x + 26 + jx, y + 16); ctx.lineTo(x + 20 + jx, y + 28);
      ctx.moveTo(x + 44 + jx, y + 6); ctx.lineTo(x + 38 + jx, y + 20);
      ctx.stroke();
      ctx.restore();
    }

    renderPendulum(ctx, pen, bobX, bobY, time) {
      ctx.save();
      // Anchor Ring
      ctx.fillStyle = '#52525b';
      ctx.strokeStyle = '#120a18';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(pen.anchorX, pen.anchorY, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Iron Chain
      ctx.strokeStyle = '#71717a';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(pen.anchorX, pen.anchorY); ctx.lineTo(bobX, bobY); ctx.stroke();

      // Crimson Glow Danger Warning Ring around Bell Bob
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(bobX, bobY, 6, bobX, bobY, 38);
      g.addColorStop(0, 'rgba(239, 68, 68, 0.45)');
      g.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(bobX, bobY, 38, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Spiked Bronze Bell Weight
      const bg = ctx.createRadialGradient(bobX - 6, bobY - 6, 4, bobX, bobY, 26);
      bg.addColorStop(0, '#d4a359'); bg.addColorStop(0.65, '#785026'); bg.addColorStop(1, '#2c1b0e');
      ctx.fillStyle = bg;
      ctx.strokeStyle = '#120a18';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(bobX, bobY, 25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ff3b5c';
      ctx.beginPath(); ctx.arc(bobX, bobY, 6 + Math.sin(time * 8) * 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    renderStarShard(ctx, s, time) {
      if (!s || s.taken) return;
      const cx = s.x + s.w / 2;
      const cy = s.y + s.h / 2 + Math.sin(time * 4.5) * 6;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 42);
      g.addColorStop(0, 'rgba(224, 242, 254, 0.85)');
      g.addColorStop(0.5, 'rgba(56, 189, 248, 0.42)');
      g.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, 42, 0, Math.PI * 2); ctx.fill();

      ctx.globalCompositeOperation = 'source-over';
      ctx.translate(cx, cy);
      ctx.rotate(Math.sin(time * 2.2) * 0.25);
      ctx.fillStyle = '#e0f2fe';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 18 : 8;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // === CINEMATIC STORY CUTSCENE RENDERER (PROLOGUE & ENDING — 92+ ANIME CRAFT) ===
    _getGradedActor(cacheKey, img, tintColor, rimColor, rimSide = 'left') {
      if (!img) return null;
      if (!tintColor && !rimColor) return img;
      if (!this._gradedActorCache) this._gradedActorCache = {};
      if (this._gradedActorCache[cacheKey]) return this._gradedActorCache[cacheKey];
      const w = img.naturalWidth || img.width || 256;
      const h = img.naturalHeight || img.height || 256;
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const g = c.getContext('2d');
      g.drawImage(img, 0, 0, w, h);
      g.globalCompositeOperation = 'source-atop';
      if (tintColor) {
        g.fillStyle = tintColor;
        g.fillRect(0, 0, w, h);
      }
      if (rimColor) {
        const rg = rimSide === 'right'
          ? g.createLinearGradient(w, 0, w * 0.52, 0)
          : (rimSide === 'top'
            ? g.createLinearGradient(0, 0, 0, h * 0.55)
            : g.createLinearGradient(0, 0, w * 0.48, 0));
        rg.addColorStop(0, rimColor);
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = rg;
        g.fillRect(0, 0, w, h);
      }
      this._gradedActorCache[cacheKey] = c;
      return c;
    }

    _drawCutsceneWedgeLines(ctx, cx, cy, W, H, time, count, innerR, color) {
      // Irregular-angle, irregular-width filled wedge concentration lines stepped on 12fps (twos)
      const step = Math.floor(time * 12);
      const maxR = Math.hypot(W, H);
      ctx.save();
      ctx.fillStyle = color;
      for (let i = 0; i < count; i++) {
        const h1 = Math.sin(i * 127.1 + step * 31.7) * 43758.5453;
        const r1 = h1 - Math.floor(h1);
        const h2 = Math.sin(i * 269.5 + step * 17.3) * 43758.5453;
        const r2 = h2 - Math.floor(h2);
        const ang = (i / count) * Math.PI * 2 + (r1 - 0.5) * (Math.PI * 2 / count) * 0.85;
        const ir = innerR * (0.78 + r2 * 0.52);
        const spread = 0.006 + r1 * 0.016;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * ir, cy + Math.sin(ang) * ir);
        ctx.lineTo(cx + Math.cos(ang - spread) * maxR, cy + Math.sin(ang - spread) * maxR);
        ctx.lineTo(cx + Math.cos(ang + spread) * maxR, cy + Math.sin(ang + spread) * maxR);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    _drawCutsceneCrescentSlash(ctx, cx, cy, radius, sweepProg, time) {
      // Real filled 2-layer tapered crescent slash polygon that sweeps across on a 2.2s cycle + sparks
      if (sweepProg <= 0 || sweepProg >= 1) return;
      const startAng = -Math.PI * 0.92 + Math.max(0, sweepProg - 0.35) * Math.PI * 1.15;
      const endAng = -Math.PI * 0.92 + Math.min(1, sweepProg * 1.25) * Math.PI * 1.28;
      if (endAng <= startAng + 0.05) return;
      const fade = Math.sin(sweepProg * Math.PI);
      const segs = 22;

      const drawLayer = (maxThick, fillStyle) => {
        const outer = [], inner = [];
        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          const a = startAng + (endAng - startAng) * u;
          const taper = Math.pow(Math.sin(u * Math.PI), 0.72) * maxThick;
          outer.push([cx + Math.cos(a) * (radius + taper * 0.55), cy + Math.sin(a) * (radius + taper * 0.55)]);
          inner.push([cx + Math.cos(a) * (radius - taper * 0.45), cy + Math.sin(a) * (radius - taper * 0.45)]);
        }
        ctx.fillStyle = fillStyle;
        ctx.beginPath();
        ctx.moveTo(outer[0][0], outer[0][1]);
        for (let i = 1; i <= segs; i++) ctx.lineTo(outer[i][0], outer[i][1]);
        for (let i = segs; i >= 0; i--) ctx.lineTo(inner[i][0], inner[i][1]);
        ctx.closePath();
        ctx.fill();
      };

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      drawLayer(34, `rgba(56, 212, 255, ${0.58 * fade})`);
      drawLayer(14, `rgba(240, 252, 255, ${0.92 * fade})`);
      // Trailing sword-edge sparks at leading tip
      for (let k = 0; k < 6; k++) {
        const ka = endAng - k * 0.14;
        const kr = radius + Math.sin(time * 24 + k * 2.1) * 16;
        ctx.fillStyle = k % 2 === 0 ? `rgba(255, 248, 195, ${0.85 * fade})` : `rgba(126, 242, 255, ${0.75 * fade})`;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ka) * kr, cy + Math.sin(ka) * kr, 2.6 - k * 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    _drawCutsceneActor(ctx, img, cx, footY, targetH, opts = {}) {
      if (!img) return;
      const {
        flip = false,
        breathAmp = 0.022,
        breathSpd = 2.3,
        hoverAmp = 0,
        hoverSpd = 1.8,
        leanAmp = 0.015,
        time = 0,
        phase = 0,
        shadow = true,
        glowColor = null,
        glowRadius = 68,
        alpha = 1,
        gradeKey = null,
        tintColor = null,
        rimColor = null,
        rimSide = 'left',
        speaking = false
      } = opts;
      const drawImg = gradeKey ? this._getGradedActor(gradeKey, img, tintColor, rimColor, rimSide) : img;
      const spScale = speaking ? 1.048 : 1.0;
      const h = targetH * spScale;
      const w = h * (drawImg.width / Math.max(1, drawImg.height));
      const br = Math.sin(time * breathSpd + phase);
      const hv = hoverAmp ? Math.sin(time * hoverSpd + phase) * hoverAmp : 0;
      const sx = (flip ? -1 : 1) * (1 - br * breathAmp * 0.65);
      const sy = 1 + br * breathAmp;
      const lean = Math.sin(time * 1.15 + phase) * leanAmp;

      if (shadow) {
        ctx.save();
        ctx.fillStyle = 'rgba(6, 3, 12, 0.54)';
        const shScale = Math.max(0.65, 1 - hv * 0.014);
        ctx.beginPath();
        ctx.ellipse(cx, footY - 2, w * 0.34 * shScale, 10 * shScale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      if (glowColor || speaking) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const gr = glowRadius * (speaking ? 1.24 : 1.0);
        const col = glowColor || 'rgba(255, 224, 138, 0.24)';
        const g = ctx.createRadialGradient(cx, footY - h * 0.5 + hv, 6, cx, footY - h * 0.5 + hv, gr);
        g.addColorStop(0, col);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, footY - h * 0.5 + hv, gr, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx, footY + hv);
      ctx.rotate(lean);
      ctx.scale(sx, sy);
      ctx.drawImage(drawImg, -w / 2, -h, w, h);
      ctx.restore();
    }

    _drawCutsceneBackdrop(ctx, img, W, H, zoom, panX, panY, tintOverlay) {
      if (img && img.width > 0) {
        const iw = img.width, ih = img.height;
        const baseScale = Math.max(W / iw, H / ih) * zoom;
        const dw = iw * baseScale, dh = ih * baseScale;
        ctx.drawImage(img, (W - dw) / 2 + panX, (H - dh) / 2 + panY, dw, dh);
      } else {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, '#1a1026'); g.addColorStop(1, '#08050d');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }
      if (tintOverlay) {
        ctx.fillStyle = tintOverlay;
        ctx.fillRect(0, 0, W, H);
      }
    }

    _drawCutsceneParticles(ctx, W, H, time, mode) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const count = mode === 'eclipse' ? 36 : 28;
      for (let i = 0; i < count; i++) {
        const seed = i * 79.31;
        if (mode === 'golden') {
          const px = ((seed * 17 + time * (16 + (i % 5) * 6)) % (W + 60)) - 30;
          const py = H - ((seed * 23 + time * (22 + (i % 4) * 10)) % (H + 40));
          const r = 1.6 + (i % 4) * 0.9;
          const a = 0.32 + 0.35 * Math.sin(time * 2.6 + seed);
          ctx.fillStyle = i % 3 === 0 ? `rgba(180, 248, 255, ${a})` : `rgba(255, 232, 148, ${a})`;
          ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
        } else if (mode === 'eclipse') {
          const px = W - ((seed * 19 + time * (68 + (i % 5) * 26)) % (W + 80)) + 40;
          const py = ((seed * 13 + time * (32 + (i % 3) * 18)) % (H + 40)) - 20;
          const a = 0.45 + 0.35 * Math.sin(time * 5.2 + seed);
          ctx.strokeStyle = i % 2 === 0 ? `rgba(255, 78, 42, ${a})` : `rgba(255, 198, 92, ${a * 0.85})`;
          ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 14, py - 5); ctx.stroke();
        } else if (mode === 'forge') {
          const px = ((seed * 29 + Math.sin(time * 2.2 + seed) * 28) % W + W) % W;
          const py = H - ((seed * 31 + time * (48 + (i % 5) * 18)) % (H + 30));
          const r = 1.4 + (i % 3) * 1.1;
          const a = 0.42 + 0.45 * Math.sin(time * 6.4 + seed);
          ctx.fillStyle = i % 3 === 0 ? `rgba(255, 244, 175, ${a})` : `rgba(255, 112, 32, ${a})`;
          ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
        } else {
          const px = ((seed * 21 - time * (165 + (i % 4) * 55)) % (W + 120) + (W + 120)) % (W + 120) - 60;
          const py = (seed * 37) % H;
          const a = 0.24 + 0.25 * Math.sin(time * 4.0 + seed);
          ctx.strokeStyle = i % 2 === 0 ? `rgba(126, 242, 255, ${a})` : `rgba(255, 212, 128, ${a})`;
          ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 34, py + 7); ctx.stroke();
        }
      }
      ctx.restore();
    }

    renderCutsceneStage(canvas, sceneKey, images, time, activePortrait = '') {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const W = canvas.width, H = canvas.height;
      if (this._lastCutsceneKey !== sceneKey) {
        this._lastCutsceneKey = sceneKey;
        this._cutsceneStartTime = time;
      }
      const localT = Math.max(0, time - (this._cutsceneStartTime || 0));
      const easeOut = 1 - Math.pow(1 - Math.min(1, localT / 4.5), 3);
      const fadeIn = Math.min(1, localT / 0.42);
      const floorY = H - 38; // Cleanly above the 22px bottom letterbox bar!

      ctx.clearRect(0, 0, W, H);
      ctx.save();

      // Entrance camera shake on Eclipse arrival (prologue_2)
      if (sceneKey === 'prologue_2' && localT < 0.75) {
        const amp = (1 - localT / 0.75) * 9;
        ctx.translate(Math.sin(time * 58) * amp, Math.cos(time * 64) * amp * 0.7);
      }

      if (sceneKey === 'prologue_1') {
        this._drawCutsceneBackdrop(ctx, images.cine_stage1 || images.bg_stage1, W, H, 1.05 + easeOut * 0.08, -12 + easeOut * 24, -6, 'rgba(62, 34, 24, 0.34)');
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 4; i++) {
          const rx = W * (0.24 + i * 0.17) + Math.sin(time * 0.45 + i) * 16;
          const rg = ctx.createLinearGradient(rx, 0, rx + 95, H);
          rg.addColorStop(0, `rgba(255, 232, 152, ${0.15 + 0.05 * Math.sin(time * 1.4 + i)})`);
          rg.addColorStop(1, 'rgba(255, 210, 120, 0)');
          ctx.fillStyle = rg;
          ctx.beginPath(); ctx.moveTo(rx - 22, 0); ctx.lineTo(rx + 28, 0); ctx.lineTo(rx + 125, H); ctx.lineTo(rx + 24, H); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
        const fl = ctx.createLinearGradient(0, H - 96, 0, H);
        fl.addColorStop(0, 'rgba(18, 12, 24, 0)'); fl.addColorStop(1, 'rgba(12, 7, 16, 0.88)');
        ctx.fillStyle = fl; ctx.fillRect(0, H - 96, W, 96);

        this._drawCutsceneActor(ctx, images.nopang_idle, W * 0.34, floorY, 154, {
          time, breathAmp: 0.022, glowColor: 'rgba(126, 242, 255, 0.22)', glowRadius: 72,
          gradeKey: 'p1_nopang', tintColor: 'rgba(54, 28, 16, 0.16)', rimColor: 'rgba(255, 224, 148, 0.32)', rimSide: 'top',
          speaking: activePortrait === 'nopang'
        });
        this._drawCutsceneActor(ctx, images.princess_freed, W * 0.65, floorY, 160, {
          time, phase: 1.3, breathAmp: 0.018, hoverAmp: 2.5, glowColor: 'rgba(255, 232, 148, 0.30)', glowRadius: 86,
          gradeKey: 'p1_seraphina', tintColor: 'rgba(54, 28, 16, 0.14)', rimColor: 'rgba(255, 238, 168, 0.34)', rimSide: 'top',
          speaking: activePortrait === 'seraphina_gentle'
        });

        const starX = W * 0.495, starY = H - 122 + Math.sin(time * 2.8) * 6;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const sg = ctx.createRadialGradient(starX, starY, 3, starX, starY, 44 + Math.sin(time * 4) * 6);
        sg.addColorStop(0, 'rgba(255, 255, 240, 0.95)');
        sg.addColorStop(0.4, 'rgba(148, 242, 255, 0.55)');
        sg.addColorStop(1, 'rgba(120, 180, 255, 0)');
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(starX, starY, 50, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fffef0';
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const ang = (k / 8) * Math.PI * 2 + time * 0.8;
          const rr = k % 2 === 0 ? 13 : 5;
          if (k === 0) ctx.moveTo(starX + Math.cos(ang) * rr, starY + Math.sin(ang) * rr);
          else ctx.lineTo(starX + Math.cos(ang) * rr, starY + Math.sin(ang) * rr);
        }
        ctx.closePath(); ctx.fill();
        ctx.restore();
        this._drawCutsceneParticles(ctx, W, H, time, 'golden');

      } else if (sceneKey === 'prologue_2') {
        ctx.save();
        ctx.translate(W / 2, H / 2);
        ctx.rotate(-0.022 + easeOut * 0.015);
        ctx.translate(-W / 2, -H / 2);
        this._drawCutsceneBackdrop(ctx, images.cine_stage4 || images.title_bg_volcano, W, H, 1.08 + easeOut * 0.10, 14 - easeOut * 28, -8, 'rgba(58, 6, 14, 0.34)');
        ctx.restore();

        // 44 irregular filled wedge concentration lines stepped at 12fps (twos)
        this._drawCutsceneWedgeLines(ctx, W * 0.50, H * 0.36, W, H, time, 44, 155, 'rgba(22, 2, 6, 0.42)');

        this._drawCutsceneActor(ctx, images.boss_malakor, W * 0.73, floorY + 2, 254, {
          time, hoverAmp: 9, hoverSpd: 2.1, breathAmp: 0.028, shadow: false,
          glowColor: 'rgba(255, 68, 28, 0.38)', glowRadius: 132,
          gradeKey: 'p2_malakor', tintColor: 'rgba(48, 8, 16, 0.24)', rimColor: 'rgba(255, 96, 42, 0.42)', rimSide: 'left',
          speaking: activePortrait === 'malakor'
        });
        this.renderPrincessAltar(ctx, W * 0.47, H * 0.44, false, 0, time, false, images);
        this._drawCutsceneActor(ctx, images.nopang_idle, W * 0.21, floorY, 146, {
          time, breathAmp: 0.025, leanAmp: 0.025, glowColor: 'rgba(126, 242, 255, 0.24)', glowRadius: 68,
          gradeKey: 'p2_nopang', tintColor: 'rgba(46, 10, 18, 0.26)', rimColor: 'rgba(255, 86, 54, 0.36)', rimSide: 'right',
          speaking: activePortrait === 'nopang'
        });

        // 6-segment Silver Star comet trail arcing from Seraphina -> Nopang + shoulder brand impact flash!
        const arcU = (time * 0.52) % 1;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let k = 5; k >= 0; k--) {
          const u = Math.max(0, arcU - k * 0.045);
          const tx = W * (0.46 - u * 0.24);
          const ty = H * (0.47 + u * 0.21) - Math.sin(u * Math.PI) * 38;
          const ta = (1 - k / 6) * 0.72;
          const tr = (1 - k / 6) * 14 + 3;
          const tg = ctx.createRadialGradient(tx, ty, 1, tx, ty, tr);
          tg.addColorStop(0, `rgba(255, 255, 240, ${ta})`);
          tg.addColorStop(0.5, `rgba(110, 235, 255, ${ta * 0.65})`);
          tg.addColorStop(1, 'rgba(80, 160, 255, 0)');
          ctx.fillStyle = tg; ctx.beginPath(); ctx.arc(tx, ty, tr, 0, Math.PI * 2); ctx.fill();
        }
        // Spinning 8-point silver star core
        const sx = W * (0.46 - arcU * 0.24);
        const sy = H * (0.47 + arcU * 0.21) - Math.sin(arcU * Math.PI) * 38;
        ctx.fillStyle = '#fffef4';
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const ang = (k / 8) * Math.PI * 2 + time * 4.5;
          const rr = k % 2 === 0 ? 11 : 4;
          if (k === 0) ctx.moveTo(sx + Math.cos(ang) * rr, sy + Math.sin(ang) * rr);
          else ctx.lineTo(sx + Math.cos(ang) * rr, sy + Math.sin(ang) * rr);
        }
        ctx.closePath(); ctx.fill();
        // Shoulder brand impact flash pulse when star arrives at Nopang (arcU > 0.86)
        if (arcU > 0.86) {
          const imp = Math.sin(((arcU - 0.86) / 0.14) * Math.PI);
          const ix = W * 0.215, iy = floorY - 96;
          const ig = ctx.createRadialGradient(ix, iy, 2, ix, iy, 54 * imp + 12);
          ig.addColorStop(0, `rgba(255, 255, 245, ${imp * 0.95})`);
          ig.addColorStop(0.45, `rgba(110, 240, 255, ${imp * 0.65})`);
          ig.addColorStop(1, 'rgba(60, 140, 255, 0)');
          ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(ix, iy, 66, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();

        if (Math.sin(time * 3.7) > 0.94) {
          ctx.fillStyle = 'rgba(255, 190, 180, 0.22)';
          ctx.fillRect(0, 0, W, H);
        }
        this._drawCutsceneParticles(ctx, W, H, time, 'eclipse');

      } else if (sceneKey === 'prologue_3') {
        this._drawCutsceneBackdrop(ctx, images.bg_world4_forge || images.cine_stage2, W, H, 1.06 + easeOut * 0.07, -14 + easeOut * 22, 0, 'rgba(34, 12, 8, 0.36)');
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const fPulse = 0.36 + 0.14 * Math.sin(time * 5.2);
        const fg = ctx.createRadialGradient(W * 0.26, H * 0.72, 16, W * 0.26, H * 0.72, 240);
        fg.addColorStop(0, `rgba(255, 188, 72, ${fPulse})`);
        fg.addColorStop(0.5, `rgba(255, 78, 22, ${fPulse * 0.55})`);
        fg.addColorStop(1, 'rgba(180, 24, 10, 0)');
        ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(W * 0.26, H * 0.72, 240, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        if (images.item_sword) {
          this._drawCutsceneActor(ctx, images.item_sword, W * 0.33, floorY - 46, 126, {
            time, hoverAmp: 6, hoverSpd: 2.6, breathAmp: 0.01, shadow: false,
            glowColor: 'rgba(126, 242, 255, 0.44)', glowRadius: 78,
            speaking: activePortrait === 'godo'
          });
        }
        this._drawCutsceneActor(ctx, images.nopang_idle, W * 0.60, floorY, 162, {
          time, flip: true, breathAmp: 0.024, glowColor: 'rgba(255, 136, 52, 0.30)', glowRadius: 84,
          gradeKey: 'p3_nopang', tintColor: 'rgba(42, 16, 8, 0.24)', rimColor: 'rgba(255, 146, 52, 0.44)', rimSide: 'right',
          speaking: activePortrait === 'nopang'
        });
        this._drawCutsceneParticles(ctx, W, H, time, 'forge');

      } else if (sceneKey === 'prologue_4') {
        this._drawCutsceneBackdrop(ctx, images.title_bg_volcano || images.cine_stage1, W, H, 1.06 + easeOut * 0.11, 16 - easeOut * 30, -10, 'rgba(16, 8, 26, 0.32)');
        // Real animated sweeping 2-layer tapered crescent sword slash (2.2s cycle)
        const slashProg = (time % 2.2) / 1.15;
        this._drawCutsceneCrescentSlash(ctx, W * 0.50, H * 0.54, 134, slashProg, time);

        this._drawCutsceneActor(ctx, images.nopang_slash || images.nopang_idle, W * 0.50, floorY, 186, {
          time, breathAmp: 0.028, leanAmp: 0.024, glowColor: 'rgba(126, 242, 255, 0.34)', glowRadius: 108,
          gradeKey: 'p4_nopang', tintColor: 'rgba(24, 12, 28, 0.22)', rimColor: 'rgba(126, 242, 255, 0.36)', rimSide: 'left',
          speaking: activePortrait === 'nopang'
        });
        this._drawCutsceneParticles(ctx, W, H, time, 'resolve');

      } else if (sceneKey === 'ending_1' || sceneKey === 'ending_2') {
        this._drawCutsceneBackdrop(ctx, images.cine_stage4 || images.cine_stage1, W, H, 1.05 + easeOut * 0.08, 0, -8 + easeOut * 14, 'rgba(160, 96, 28, 0.28)');
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const dg = ctx.createRadialGradient(W * 0.5, H * 0.25, 18, W * 0.5, H * 0.25, 340);
        dg.addColorStop(0, 'rgba(255, 250, 210, 0.72)');
        dg.addColorStop(0.5, 'rgba(255, 196, 86, 0.28)');
        dg.addColorStop(1, 'rgba(255, 180, 60, 0)');
        ctx.fillStyle = dg; ctx.fillRect(0, 0, W, H);
        ctx.restore();

        this._drawCutsceneActor(ctx, images.nopang_victory || images.nopang_idle, W * 0.38, floorY, 160, {
          time, breathAmp: 0.022, glowColor: 'rgba(255, 232, 148, 0.28)', glowRadius: 80,
          gradeKey: 'e1_nopang', tintColor: 'rgba(64, 34, 12, 0.14)', rimColor: 'rgba(255, 236, 152, 0.36)', rimSide: 'top',
          speaking: activePortrait === 'nopang'
        });
        this.renderPrincessAltar(ctx, W * 0.60, floorY - 82, true, 1, time, false, images);
        this._drawCutsceneParticles(ctx, W, H, time, 'golden');

      } else {
        this._drawCutsceneBackdrop(ctx, images.bg_world2_sky || images.cine_stage1, W, H, 1.04 + easeOut * 0.08, -10 + easeOut * 20, -6, 'rgba(140, 82, 24, 0.22)');
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const sunG = ctx.createRadialGradient(W * 0.5, H * 0.28, 16, W * 0.5, H * 0.28, 320);
        sunG.addColorStop(0, 'rgba(255, 252, 224, 0.85)');
        sunG.addColorStop(0.45, 'rgba(255, 208, 96, 0.36)');
        sunG.addColorStop(1, 'rgba(255, 190, 72, 0)');
        ctx.fillStyle = sunG; ctx.fillRect(0, 0, W, H);
        ctx.restore();

        this._drawCutsceneActor(ctx, images.nopang_victory || images.nopang_idle, W * 0.37, floorY, 154, {
          time, breathAmp: 0.022, glowColor: 'rgba(255, 232, 148, 0.26)', glowRadius: 76,
          gradeKey: 'e3_nopang', tintColor: 'rgba(64, 34, 12, 0.12)', rimColor: 'rgba(255, 238, 156, 0.36)', rimSide: 'top',
          speaking: activePortrait === 'nopang'
        });
        this.renderPrincessAltar(ctx, W * 0.58, floorY - 82, true, 1, time, false, images);
        this.renderMiniPet(ctx, { id: 'belli', x: W * 0.25, y: floorY - 88, facing: 1, attackAnim: 0 }, time, images);
        this.renderMiniPet(ctx, { id: 'bony',  x: W * 0.48, y: floorY - 40, facing: 1, guardCooldown: 0 }, time, images);
        this.renderMiniPet(ctx, { id: 'lulu',  x: W * 0.72, y: floorY - 102, facing: -1, warnTimer: 0 }, time, images);
        this._drawCutsceneParticles(ctx, W, H, time, 'golden');
      }

      const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, W * 0.65);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(4,2,8,0.68)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = '#050308';
      ctx.fillRect(0, 0, W, 22);
      ctx.fillRect(0, H - 22, W, 22);

      if (fadeIn < 1) {
        ctx.fillStyle = `rgba(5, 3, 8, ${1 - fadeIn})`;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.restore();
    }

    renderPortrait(canvas, portraitKey, images) {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      const isWarm = portraitKey === 'godo' || portraitKey === 'malakor';
      const bg = ctx.createRadialGradient(W / 2, H / 2, 8, W / 2, H / 2, W * 0.76);
      bg.addColorStop(0, isWarm ? '#4a1c1a' : '#2d1c42');
      bg.addColorStop(1, '#0d0714');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      const drawContain = (img, pad = 6) => {
        const maxW = W - pad * 2, maxH = H - pad * 2;
        const sc = Math.min(maxW / Math.max(1, img.width), maxH / Math.max(1, img.height));
        const dw = img.width * sc, dh = img.height * sc;
        ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
      };
      const drawCover = (img) => {
        const sc = Math.max(W / Math.max(1, img.width), H / Math.max(1, img.height));
        const dw = img.width * sc, dh = img.height * sc;
        ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
      };

      if (portraitKey === 'nopang' && images.nopang_idle) {
        drawContain(images.nopang_idle, 4);
      } else if (portraitKey === 'malakor' && images.boss_malakor) {
        drawContain(images.boss_malakor, 2);
      } else if ((portraitKey === 'seraphina_gentle' || portraitKey === 'seraphina_captive') && (images.princess_freed || images.princess_captive)) {
        const img = portraitKey === 'seraphina_gentle' ? images.princess_freed : images.princess_captive;
        drawContain(img, 4);
      } else if (portraitKey === 'valtor' && images.boss_valtor) {
        drawContain(images.boss_valtor, 2);
      } else if (portraitKey === 'morgoth' && images.boss_morgoth) {
        drawContain(images.boss_morgoth, 2);
      } else if (portraitKey === 'lunaris' && images.boss_lunaris) {
        drawContain(images.boss_lunaris, 2);
      } else if ((portraitKey === 'belli' || portraitKey === 'bony' || portraitKey === 'lulu') && images['pet_' + portraitKey]) {
        drawContain(images['pet_' + portraitKey], 8);
      } else {
        // Aspect-preserving center-square cover crop of forge backdrop + forged steel blade & warm glow
        if (images.bg_world4_forge) {
          ctx.save();
          ctx.globalAlpha = 0.48;
          drawCover(images.bg_world4_forge);
          ctx.restore();
        }
        if (images.item_sword) {
          drawContain(images.item_sword, 14);
        }
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const fg = ctx.createRadialGradient(W / 2, H * 0.72, 4, W / 2, H * 0.72, W * 0.5);
        fg.addColorStop(0, 'rgba(255, 190, 72, 0.55)');
        fg.addColorStop(1, 'rgba(255, 80, 20, 0)');
        ctx.fillStyle = fg; ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }

      ctx.strokeStyle = 'rgba(255, 218, 120, 0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(2, 2, W - 4, H - 4);
    }

    // === 23 DIABLO II/IV MONSTER RENDERERS (v1.2.0 — 100% NANO BANANA PNG SPRITES + LIVE FX + VECTOR FALLBACK) ===
    renderCustomEnemy(ctx, e, time, images = null) {
      const cx = e.x + e.w / 2;
      const cy = e.y + e.h / 2;
      const dir = e.facing >= 0 ? 1 : -1;
      const bob = Math.sin(time * 5 + (e.seed || 0)) * 3;
      const strideBob = e.flying ? 0 : Math.abs(Math.sin(e.animTime || (time * 6))) * 3.5;
      const jitterX = (e.hurtTimer > 0 || e.stunTimer > 0) ? (Math.sin(time * 75) * (e.hurtTimer > 0 ? 3.5 : 2.2)) : 0;
      ctx.save();
      ctx.translate(cx + jitterX, cy);
      if (e.stunTimer > 0 && !e.saw) ctx.rotate((dir > 0 ? -1 : 1) * 0.22);
      if (e.hurtTimer > 0) ctx.filter = 'brightness(2.6)';

      // 1) Nano Banana Diablo II/IV PNG Sprites with Monster-Specific Live Combat Overlays
      const sprKey = 'enemy_' + e.type;
      const spr = images && images[sprKey];
      if (spr) {
        ctx.save();
        if (e.type === 'abyss_jelly') {
          ctx.translate(0, bob * 1.6);
          if (e.shockActive) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = '#5ceeff';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, e.w * 0.68 + Math.sin(time * 32) * 4, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = 'rgba(92, 238, 255, 0.24)';
            ctx.fill();
            ctx.restore();
          }
          ctx.drawImage(spr, -e.w * 0.72, -e.h * 0.72, e.w * 1.44, e.h * 1.44);
        } else if (e.type === 'void_blinker') {
          if (e.blinkTelegraph > 0) {
            ctx.globalAlpha = 0.45 + 0.45 * Math.sin(time * 36);
            ctx.strokeStyle = '#e879f9';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.ellipse(0, 0, e.w * 0.74, e.h * 0.64, 0, 0, Math.PI * 2); ctx.stroke();
          }
          ctx.scale(dir, 1);
          ctx.drawImage(spr, -e.w * 0.74, -e.h * 0.66 + bob, e.w * 1.48, e.h * 1.36);
        } else if (e.type === 'shield_templar') {
          ctx.scale(dir, 1);
          ctx.drawImage(spr, -e.w * 0.78, -e.h * 0.68 - strideBob, e.w * 1.56, e.h * 1.36);
          // Front gold-crimson tower shield gleam (clear visual cue that frontal normal slash is blocked!)
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = 'rgba(255, 216, 107, 0.85)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(e.w * 0.44, -e.h * 0.34 - strideBob);
          ctx.lineTo(e.w * 0.50, e.h * 0.38 - strideBob);
          ctx.stroke();
          ctx.restore();
        } else if (e.type === 'storm_wyvern') {
          const flap = 1 + Math.sin(time * 11 + (e.seed || 0)) * 0.06;
          ctx.scale(dir * flap, 2 - flap);
          ctx.drawImage(spr, -e.w * 0.78, -e.h * 0.74 + bob, e.w * 1.56, e.h * 1.48);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(e.w * 0.28, -4 + bob, 10 + Math.sin(time * 22) * 3, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        } else if (e.type === 'sky_lancer') {
          ctx.scale(dir, 1);
          const tilt = e.lungeTimer > 0 ? 0.36 : Math.sin(time * 5 + (e.seed || 0)) * 0.08;
          ctx.rotate(tilt);
          ctx.drawImage(spr, -e.w * 0.78, -e.h * 0.78 + bob, e.w * 1.56, e.h * 1.56);
          if (e.telegraphTimer > 0) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 2.6;
            ctx.setLineDash([8, 5]);
            ctx.beginPath(); ctx.moveTo(e.w * 0.4, 0); ctx.lineTo(145, 58); ctx.stroke();
            ctx.restore();
          }
        } else if (e.type === 'thunder_turret') {
          ctx.translate(0, bob * 1.2);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const charged = e.chargeTimer > 1.65;
          ctx.strokeStyle = charged ? '#fef08a' : '#38bdf8';
          ctx.lineWidth = charged ? 3.2 : 2;
          ctx.beginPath();
          ctx.arc(0, -2, e.w * 0.66 + Math.sin(time * (charged ? 30 : 12)) * 3.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          ctx.drawImage(spr, -e.w * 0.76, -e.h * 0.72, e.w * 1.52, e.h * 1.44);
        } else if (e.type === 'blood_angler') {
          ctx.scale(dir, 1);
          const lean = e.lungeTimer > 0 ? 0.18 : 0;
          ctx.rotate(lean);
          ctx.drawImage(spr, -e.w * 0.76, -e.h * 0.78 + bob, e.w * 1.52, e.h * 1.56);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const lg = ctx.createRadialGradient(e.w * 0.42, -e.h * 0.36 + bob, 1, e.w * 0.42, -e.h * 0.36 + bob, 15 + Math.sin(time * 10) * 3);
          lg.addColorStop(0, 'rgba(255, 96, 128, 0.9)');
          lg.addColorStop(1, 'rgba(255, 24, 64, 0)');
          ctx.fillStyle = lg;
          ctx.beginPath(); ctx.arc(e.w * 0.42, -e.h * 0.36 + bob, 18, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        } else if (e.type === 'coral_spitter') {
          const sq = 1 + Math.sin(time * 4.5 + (e.seed || 0)) * 0.04;
          ctx.scale(dir * (2 - sq), sq);
          ctx.drawImage(spr, -e.w * 0.78, -e.h * 0.74, e.w * 1.56, e.h * 1.48);
          if (e.telegraphTimer > 0) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = 'rgba(217, 70, 239, 0.45)';
            ctx.beginPath(); ctx.arc(e.w * 0.25, -4, 14 + Math.sin(time * 28) * 3, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          }
        } else if (e.type === 'clockwork_saw') {
          // Real Spinning Hellwheel Torturer Demon!
          ctx.save();
          ctx.rotate(time * (e.reversed ? -16 : 12) * dir);
          ctx.drawImage(spr, -e.w * 0.74, -e.h * 0.74, e.w * 1.48, e.h * 1.48);
          ctx.restore();
          if (e.reversed) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 3.5;
            ctx.beginPath(); ctx.arc(0, 0, e.w * 0.72 + Math.sin(time * 32) * 3, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
          }
        } else if (e.type === 'slag_bomber') {
          const dying = e.dyingExplosionTimer > 0;
          if (dying) {
            const flash = Math.sin(time * 52) > 0;
            ctx.filter = flash ? 'brightness(3.2) saturate(1.8)' : 'brightness(1.6)';
          }
          ctx.scale(dir, 1);
          const pulse = dying ? (1 + (0.6 - e.dyingExplosionTimer) * 0.38) : 1;
          ctx.scale(pulse, pulse);
          ctx.drawImage(spr, -e.w * 0.78, -e.h * 0.70 - strideBob, e.w * 1.56, e.h * 1.40);
          if (dying) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            const prog = 1 - Math.max(0, e.dyingExplosionTimer / 0.6);
            ctx.strokeStyle = '#fb923c';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(0, 0, 26 + prog * 115, 0, Math.PI * 2); ctx.stroke();
            ctx.fillStyle = `rgba(255, 110, 24, ${0.14 + prog * 0.22})`;
            ctx.fill();
            ctx.restore();
          }
        } else if (e.type === 'forge_golem') {
          const stomp = e.attackWindup > 0 ? -8 : -strideBob;
          ctx.scale(dir, 1);
          ctx.drawImage(spr, -e.w * 0.76, -e.h * 0.68 + stomp, e.w * 1.52, e.h * 1.36);
          if (e.attackWindup > 0) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = '#ff9c3b';
            ctx.lineWidth = 3.2;
            ctx.beginPath(); ctx.arc(0, 0, e.w * 0.68 + Math.sin(time * 28) * 4, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
          }
        } else if (e.type === 'frost_wraith') {
          ctx.globalAlpha = 0.84;
          ctx.translate(0, bob * 1.3);
          ctx.scale(dir, 1);
          ctx.drawImage(spr, -e.w * 0.78, -e.h * 0.74, e.w * 1.56, e.h * 1.48);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = 'rgba(125, 211, 252, 0.35)';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(0, 0, e.w * 0.64, e.h * 0.62, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        } else if (e.type === 'ice_bomber') {
          const flap = 1 + Math.sin(time * 12 + (e.seed || 0)) * 0.06;
          ctx.translate(0, bob * 1.3);
          ctx.scale(dir * flap, 2 - flap);
          ctx.drawImage(spr, -e.w * 0.86, -e.h * 0.88, e.w * 1.72, e.h * 1.76);
        } else if (e.type === 'frost_wendigo') {
          ctx.scale(dir, 1);
          ctx.drawImage(spr, -e.w * 0.76, -e.h * 0.68 - strideBob, e.w * 1.52, e.h * 1.36);
          if (e.attackWindup > 0) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = '#7dd3fc';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(e.w * 0.36, -e.h * 0.16, 12 + Math.sin(time * 32) * 3, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
          }
          if (e.breathTimer > 0) {
            // Visible Frost Breath Cone!
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            const bx = e.w * 0.36, by = -e.h * 0.18;
            const bg = ctx.createLinearGradient(bx, by, bx + 172, by);
            bg.addColorStop(0, 'rgba(224, 242, 254, 0.85)');
            bg.addColorStop(0.55, 'rgba(56, 189, 248, 0.55)');
            bg.addColorStop(1, 'rgba(56, 189, 248, 0)');
            ctx.fillStyle = bg;
            ctx.beginPath();
            ctx.moveTo(bx, by - 8);
            ctx.lineTo(bx + 172, by - 46 + Math.sin(time * 24) * 5);
            ctx.lineTo(bx + 172, by + 44 + Math.cos(time * 24) * 5);
            ctx.lineTo(bx, by + 10);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        } else if (e.type === 'astral_orbiter') {
          ctx.translate(0, bob * 1.3);
          ctx.drawImage(spr, -e.w * 0.78, -e.h * 0.78, e.w * 1.56, e.h * 1.56);
          // 2 Live Orbiting Astral Satellite Cores
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          for (let k = 0; k < 2; k++) {
            const a = time * 3.6 + k * Math.PI;
            const ox = Math.cos(a) * (e.w * 0.66), oy = Math.sin(a) * (e.h * 0.56);
            ctx.fillStyle = '#c084fc';
            ctx.beginPath(); ctx.arc(ox, oy, 7.5, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fff5ff';
            ctx.beginPath(); ctx.arc(ox, oy, 3.2, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        } else if (e.type === 'void_archon') {
          ctx.scale(dir, 1);
          const floatY = Math.sin(time * 4 + (e.seed || 0)) * 3;
          ctx.drawImage(spr, -e.w * 0.78, -e.h * 0.72 + floatY, e.w * 1.56, e.h * 1.44);
          if (e.attackWindup > 0) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = '#c084fc';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(0, -e.h * 0.45 + floatY, 16 + Math.sin(time * 30) * 4, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = '#f59e0b';
            ctx.beginPath(); ctx.moveTo(-26, -e.h * 0.52); ctx.lineTo(26, -e.h * 0.52); ctx.stroke();
            ctx.restore();
          }
        } else if (e.type === 'cultist') {
          ctx.scale(dir, 1);
          ctx.drawImage(spr, -e.w * 0.80, -e.h * 0.70 - strideBob, e.w * 1.60, e.h * 1.40);
          if (e.telegraphTimer > 0) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = 'rgba(239, 68, 68, 0.55)';
            ctx.beginPath(); ctx.arc(e.w * 0.42, -e.h * 0.14, 12 + Math.sin(time * 28) * 3, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          }
        } else if (e.type === 'ghoul') {
          ctx.scale(dir, 1);
          const pounceTilt = e.lungeTimer > 0 ? 0.18 : 0.05;
          ctx.rotate(pounceTilt);
          ctx.drawImage(spr, -e.w * 0.76, -e.h * 0.82 - strideBob, e.w * 1.52, e.h * 1.64);
        } else if (e.type === 'blood_bat' || e.type === 'gargoyle') {
          const flap = 1 + Math.sin(time * 13 + (e.seed || 0)) * 0.05;
          ctx.scale(dir * flap, 2 - flap);
          ctx.drawImage(spr, -e.w * 0.78, -e.h * 0.78 + bob, e.w * 1.56, e.h * 1.56);
          if (e.lungeTimer > 0) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = 'rgba(239, 68, 68, 0.75)';
            ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.arc(e.w * 0.22, -e.h * 0.12, 10, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
          }
        } else if (e.type === 'w2_wisp' || e.type === 'w6_blade' || e.type === 'w3_siren' || e.type === 'w6_archer') {
          ctx.translate(0, bob * 1.45);
          ctx.scale(dir, 1);
          if (e.type === 'w6_blade') ctx.rotate(Math.sin(time * 7 + (e.seed || 0)) * 0.16);
          ctx.drawImage(spr, -e.w * 0.80, -e.h * 0.78, e.w * 1.60, e.h * 1.56);
          if (e.type === 'w2_wisp' && e.shockActive) {
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(0, 0, e.w * 0.74 + Math.sin(time * 30) * 4, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
          }
        } else if (e.type === 'w2_wyrmling' || e.type === 'w2_harpy' || e.type === 'w4_hellbat' || e.type === 'w3_puffer') {
          const flap = 1 + Math.sin(time * 12 + (e.seed || 0)) * 0.06;
          ctx.translate(0, bob * 1.25);
          ctx.scale(dir * flap, 2 - flap);
          ctx.drawImage(spr, -e.w * 0.80, -e.h * 0.78, e.w * 1.60, e.h * 1.56);
        } else {
          // imp, skeleton, brute & all 25 new W2-W6 Diablo ground/elite PNG-backed enemies!
          ctx.scale(dir, 1);
          const scaleW = e.type === 'brute' ? 1.58 : (e.type === 'skeleton' ? 1.56 : 1.56);
          const scaleH = e.type === 'brute' ? 1.42 : (e.type === 'skeleton' ? 1.44 : 1.46);
          ctx.drawImage(spr, -e.w * scaleW * 0.5, -e.h * scaleH * 0.5 - strideBob, e.w * scaleW, e.h * scaleH);
          if (e.telegraphTimer > 0) {
            ctx.save(); ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.arc(e.w * 0.25, -e.h * 0.12, 12 + Math.sin(time * 30) * 3, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
          }
        }
        ctx.restore();
        ctx.restore();
        return true;
      }

      // 2) Last-Resort Procedural Fallback (ONLY if PNG sprite failed to load)
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = '#120816';
      if (e.type === 'blood_bat') {
        const wing = Math.sin(time * 16 + (e.seed || 0)) * 16;
        ctx.fillStyle = '#581028';
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.quadraticCurveTo(-22, -26 + wing, -34, -4 + wing);
        ctx.lineTo(-14, 10); ctx.lineTo(0, 12); ctx.lineTo(14, 10);
        ctx.lineTo(34, -4 + wing); ctx.quadraticCurveTo(22, -26 + wing, 0, -6);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#240b18';
        ctx.beginPath(); ctx.ellipse(0, 0, 11, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ff2a4b';
        ctx.beginPath(); ctx.arc(-4, -3, 2.4, 0, Math.PI * 2); ctx.arc(4, -3, 2.4, 0, Math.PI * 2); ctx.fill();
      } else if (e.type === 'thunder_turret') {
        // Floating Obsidian Storm Pylon with crackling lightning core
        ctx.fillStyle = '#1f2937';
        ctx.beginPath();
        ctx.moveTo(0, -28); ctx.lineTo(18, -6); ctx.lineTo(14, 24); ctx.lineTo(-14, 24); ctx.lineTo(-18, -6);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#7ef2ff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, -2, 10 + Math.sin(time * 12) * 2, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = e.chargeTimer > 0.65 ? '#fef08a' : '#38bdf8';
        ctx.beginPath(); ctx.arc(0, -2, 6, 0, Math.PI * 2); ctx.fill();
      } else if (e.type === 'sky_lancer') {
        ctx.scale(dir, 1);
        const tilt = e.lungeTimer > 0 ? 0.45 : Math.sin(time * 6) * 0.1;
        ctx.rotate(tilt);
        // Storm Valkyrie silhouette + crackling silver lance
        ctx.fillStyle = '#334155';
        ctx.beginPath(); ctx.ellipse(0, 0, 16, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath(); ctx.moveTo(-10, -4); ctx.lineTo(-34, -22); ctx.lineTo(-22, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#7ef2ff';
        ctx.beginPath(); ctx.moveTo(8, 2); ctx.lineTo(44, -2); ctx.lineTo(8, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
        if (e.telegraphTimer > 0) {
          ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(44, 0); ctx.lineTo(110, 48); ctx.stroke();
        }
      } else if (e.type === 'blood_angler') {
        ctx.scale(dir, 1);
        ctx.fillStyle = '#3b0c1e';
        ctx.beginPath(); ctx.ellipse(-2, 2, 24, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Tail fin
        ctx.beginPath(); ctx.moveTo(-22, 2); ctx.lineTo(-38, -14); ctx.lineTo(-34, 16); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Glowing blood lure stalk
        ctx.strokeStyle = '#fda4af'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(6, -12); ctx.quadraticCurveTo(22, -32, 30, -14); ctx.stroke();
        ctx.fillStyle = '#ff3864';
        ctx.beginPath(); ctx.arc(30, -12, 5 + Math.sin(time * 10) * 1.5, 0, Math.PI * 2); ctx.fill();
        // Jagged fangs
        ctx.fillStyle = '#f8fafc';
        for (let i = 0; i < 4; i++) {
          ctx.beginPath(); ctx.moveTo(10 + i * 3, 6); ctx.lineTo(12 + i * 3, 14); ctx.lineTo(15 + i * 3, 6); ctx.fill();
        }
      } else if (e.type === 'coral_spitter') {
        ctx.fillStyle = '#4c1d3d';
        ctx.beginPath();
        ctx.moveTo(-20, 22); ctx.quadraticCurveTo(-24, -18, 0, -24); ctx.quadraticCurveTo(24, -18, 20, 22);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath(); ctx.arc(0, -14, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.arc(-6, -2, 3, 0, Math.PI * 2); ctx.arc(6, -2, 3, 0, Math.PI * 2); ctx.fill();
      } else if (e.type === 'clockwork_saw') {
        // Spinning Hellforge Buzzsaw Blade!
        ctx.rotate(time * (e.reversed ? -18 : 14) * dir);
        const teeth = 10, rOut = 26, rIn = 18;
        ctx.fillStyle = e.reversed ? '#fde047' : '#cbd5e1';
        ctx.beginPath();
        for (let i = 0; i < teeth * 2; i++) {
          const a = (i / (teeth * 2)) * Math.PI * 2;
          const r = i % 2 === 0 ? rOut : rIn;
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = e.reversed ? '#38bdf8' : '#ea580c';
        ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (e.type === 'slag_bomber') {
        ctx.scale(dir, 1);
        ctx.fillStyle = '#431407';
        ctx.beginPath(); ctx.arc(0, 4, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f97316';
        ctx.beginPath(); ctx.arc(0, -14, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.arc(6, 0, 3.5, 0, Math.PI * 2); ctx.fill();
      } else if (e.type === 'frost_wraith') {
        ctx.globalAlpha = 0.84;
        ctx.translate(0, bob);
        const wg = ctx.createLinearGradient(0, -26, 0, 26);
        wg.addColorStop(0, '#bae6fd'); wg.addColorStop(1, '#1e3a8a');
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.moveTo(0, -26); ctx.quadraticCurveTo(22, -10, 18, 22);
        ctx.lineTo(6, 14); ctx.lineTo(0, 26); ctx.lineTo(-6, 14); ctx.lineTo(-18, 22);
        ctx.quadraticCurveTo(-22, -10, 0, -26); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(-6, -6, 3.2, 0, Math.PI * 2); ctx.arc(6, -6, 3.2, 0, Math.PI * 2); ctx.fill();
      } else if (e.type === 'ice_bomber') {
        ctx.translate(0, bob);
        ctx.fillStyle = '#0c4a6e';
        ctx.beginPath(); ctx.ellipse(0, -4, 24, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Hanging icicle payload underneath
        ctx.fillStyle = '#7ef2ff';
        ctx.beginPath(); ctx.moveTo(-6, 8); ctx.lineTo(0, 28); ctx.lineTo(6, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath(); ctx.arc(dir * 8, -5, 3, 0, Math.PI * 2); ctx.fill();
      } else if (e.type === 'astral_orbiter') {
        ctx.translate(0, bob);
        ctx.fillStyle = '#3b0764';
        ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f0abfc';
        ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
        // 2 Orbiting Void Shield Orbs
        for (let k = 0; k < 2; k++) {
          const a = time * 3.8 + k * Math.PI;
          const ox = Math.cos(a) * 34, oy = Math.sin(a) * 34;
          ctx.fillStyle = '#c084fc';
          ctx.beginPath(); ctx.arc(ox, oy, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      } else {
        ctx.restore();
        return false;
      }

      ctx.restore();
      return true;
    }
  }

  window.NopangGothicArt = NopangGothicArt;
})();
