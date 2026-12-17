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
      ctx.scale((b.facing > 0 ? -1 : 1) * breath, 2 - breath);
      if (b.hurtTimer > 0) ctx.filter = 'brightness(2.8)';

      // Warm Amber-Orange Rim Light
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const rg = ctx.createRadialGradient(0, -96, 18, 0, -96, 134);
      rg.addColorStop(0, b.phase >= 2 ? 'rgba(255, 160, 40, 0.52)' : 'rgba(255, 140, 36, 0.28)');
      rg.addColorStop(1, 'rgba(255, 80, 0, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(0, -96, 134, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      if (images && images.boss_valtor) {
        ctx.drawImage(images.boss_valtor, -112, -214, 224, 220);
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
      ctx.scale((b.facing > 0 ? -1 : 1) * breath, 2 - breath);
      if (b.hurtTimer > 0) ctx.filter = 'brightness(2.8)';

      // Soul-Cyan Rim Light
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const rg = ctx.createRadialGradient(0, -104, 20, 0, -104, 142);
      rg.addColorStop(0, b.phase >= 2 ? 'rgba(56, 189, 248, 0.50)' : 'rgba(163, 230, 255, 0.28)');
      rg.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(0, -104, 142, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      if (images && images.boss_morgoth) {
        ctx.drawImage(images.boss_morgoth, -118, -228, 236, 234);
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

      // Lavender Rim-Light Halo
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const rg = ctx.createRadialGradient(0, 0, 18, 0, 0, 140);
      rg.addColorStop(0, b.phase >= 2 ? 'rgba(232, 121, 249, 0.55)' : 'rgba(216, 180, 254, 0.36)');
      rg.addColorStop(1, 'rgba(139, 92, 246, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(0, 0, 140, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      if (images && images.boss_lunaris) {
        const wingScale = 1 + Math.sin(time * (b.phase >= 2 ? 9 : 5.5)) * 0.04;
        ctx.scale((b.facing > 0 ? -1 : 1) * wingScale, 2 - wingScale);
        ctx.drawImage(images.boss_lunaris, -118, -112, 236, 224);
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

    // === CUTSCENE BACKDROP STAGE & CHARACTER PORTRAITS ===
    renderCutsceneStage(canvas, sceneKey, images, time) {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      const isEnding = sceneKey.startsWith('ending');
      const isEclipse = sceneKey === 'prologue_2';

      // Sky Backdrop
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      if (sceneKey === 'prologue_1') {
        sky.addColorStop(0, '#3b2848'); sky.addColorStop(0.5, '#7c4d3a'); sky.addColorStop(1, '#1e1424');
      } else if (isEclipse) {
        sky.addColorStop(0, '#2b050d'); sky.addColorStop(0.55, '#6b0f1e'); sky.addColorStop(1, '#11060c');
      } else if (isEnding) {
        sky.addColorStop(0, '#1e3a5f'); sky.addColorStop(0.5, '#d97706'); sky.addColorStop(1, '#fef08a');
      } else {
        sky.addColorStop(0, '#120a1c'); sky.addColorStop(0.6, '#26142e'); sky.addColorStop(1, '#09060e');
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Sun / Crimson Eclipse
      ctx.save();
      const sx = W * 0.5, sy = H * 0.34;
      if (isEclipse || sceneKey === 'prologue_4') {
        const eg = ctx.createRadialGradient(sx, sy, 36, sx, sy, 150);
        eg.addColorStop(0, 'rgba(255, 40, 56, 0.85)');
        eg.addColorStop(0.45, 'rgba(185, 28, 28, 0.35)');
        eg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = eg;
        ctx.beginPath(); ctx.arc(sx, sy, 150, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#090308';
        ctx.beginPath(); ctx.arc(sx, sy, 48, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ff3b5c'; ctx.lineWidth = 4; ctx.stroke();
      } else if (isEnding || sceneKey === 'prologue_1') {
        const sg = ctx.createRadialGradient(sx, sy, 12, sx, sy, 175);
        sg.addColorStop(0, 'rgba(255, 250, 210, 0.92)');
        sg.addColorStop(0.45, 'rgba(251, 191, 36, 0.42)');
        sg.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(sx, sy, 175, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      // Cathedral Silhouette Horizon
      ctx.fillStyle = isEnding ? 'rgba(30, 24, 48, 0.72)' : 'rgba(12, 8, 18, 0.88)';
      ctx.fillRect(0, H - 72, W, 72);
      for (let i = 0; i < 7; i++) {
        const tx = 80 + i * 165;
        const th = 70 + (i % 3) * 42;
        ctx.beginPath();
        ctx.moveTo(tx - 32, H - 70);
        ctx.lineTo(tx, H - 70 - th);
        ctx.lineTo(tx + 32, H - 70);
        ctx.closePath(); ctx.fill();
      }

      // Scene Actors Composition (using matching Nopang-style sprites!)
      if (sceneKey === 'prologue_1') {
        if (images.nopang_idle) ctx.drawImage(images.nopang_idle, W * 0.35 - 48, H - 188, 120, 120);
        this.renderPrincessAltar(ctx, W * 0.62, H - 134, true, 0, time, false, images);
      } else if (sceneKey === 'prologue_2') {
        if (images.boss_malakor) ctx.drawImage(images.boss_malakor, W * 0.57, H - 290, 240, 230);
        this.renderPrincessAltar(ctx, W * 0.47, H * 0.46, false, 0, time, false, images);
        if (images.nopang_idle) ctx.drawImage(images.nopang_idle, W * 0.23, H - 182, 114, 114);
      } else if (sceneKey === 'prologue_3' || sceneKey === 'prologue_4') {
        if (images.nopang_slash) ctx.drawImage(images.nopang_slash, W * 0.44, H - 196, 134, 130);
      } else if (sceneKey === 'ending_1' || sceneKey === 'ending_2') {
        if (images.nopang_victory || images.nopang_idle) {
          ctx.drawImage(images.nopang_victory || images.nopang_idle, W * 0.37, H - 190, 122, 122);
        }
        this.renderPrincessAltar(ctx, W * 0.59, H - 134, true, 1, time, false, images);
      } else {
        // Ending 3 & 4: Nopang + Seraphina + all 3 purified mini-pets together!
        if (images.nopang_victory || images.nopang_idle) {
          ctx.drawImage(images.nopang_victory || images.nopang_idle, W * 0.37, H - 190, 120, 120);
        }
        this.renderPrincessAltar(ctx, W * 0.57, H - 134, true, 1, time, false, images);
        this.renderMiniPet(ctx, { id: 'belli', x: W * 0.28, y: H - 150, facing: 1, attackAnim: 0 }, time, images);
        this.renderMiniPet(ctx, { id: 'bony',  x: W * 0.48, y: H - 102, facing: 1, guardCooldown: 0 }, time, images);
        this.renderMiniPet(ctx, { id: 'lulu',  x: W * 0.69, y: H - 165, facing: -1, warnTimer: 0 }, time, images);
      }
    }

    renderPortrait(canvas, portraitKey, images) {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      const bg = ctx.createRadialGradient(W / 2, H / 2, 8, W / 2, H / 2, W * 0.72);
      bg.addColorStop(0, '#2d1c42');
      bg.addColorStop(1, '#0e0817');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      if (portraitKey === 'nopang' && images.nopang_idle) {
        ctx.drawImage(images.nopang_idle, 6, 8, W - 12, H - 12);
      } else if (portraitKey === 'malakor' && images.boss_malakor) {
        ctx.drawImage(images.boss_malakor, 4, 4, W - 8, H - 8);
      } else if ((portraitKey === 'seraphina_gentle' || portraitKey === 'seraphina_captive') && (images.princess_freed || images.princess_captive)) {
        const img = portraitKey === 'seraphina_gentle' ? images.princess_freed : images.princess_captive;
        ctx.drawImage(img, 10, 4, W - 20, H - 4);
      } else if (portraitKey === 'valtor' && images.boss_valtor) {
        ctx.drawImage(images.boss_valtor, 4, 4, W - 8, H - 8);
      } else if (portraitKey === 'morgoth' && images.boss_morgoth) {
        ctx.drawImage(images.boss_morgoth, 4, 4, W - 8, H - 8);
      } else if (portraitKey === 'lunaris' && images.boss_lunaris) {
        ctx.drawImage(images.boss_lunaris, 4, 4, W - 8, H - 8);
      } else if ((portraitKey === 'belli' || portraitKey === 'bony' || portraitKey === 'lulu') && images['pet_' + portraitKey]) {
        ctx.drawImage(images['pet_' + portraitKey], 10, 10, W - 20, H - 20);
      } else {
        // Blacksmith Godo portrait
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath(); ctx.arc(W / 2, H * 0.44, 24, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#475569';
        ctx.fillRect(W / 2 - 28, H * 0.65, 56, 36);
        ctx.fillStyle = '#f59e0b';
        ctx.font = 'bold 28px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('⚒', W / 2, H * 0.56);
      }
    }
  }

  window.NopangGothicArt = NopangGothicArt;
})();
