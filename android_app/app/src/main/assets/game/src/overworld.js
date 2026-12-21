// Super Nopang: Eclipse Wonderland — Interactive 2D Overworld Map Controller (v0.7.0)
// Renders the 6-world Diablo-style dark gothic atlas with animated golden star-paths,
// >=80% star unlock logic, non-linear branching selection, Easy-First Star Navigator,
// and 6-stage launcher drawer.

(function () {
  'use strict';
  const LINKS = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 5], [4, 5]];

  class NopangOverworld {
    constructor(game) {
      this.game = game;
      this.canvas = document.getElementById('overworld-canvas');
      this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
      this.selectedWorldId = 1;
      this.hoverIdx = -1;
      this.shakeIdx = -1;
      this.shakeTimer = 0;
      this.comets = [];
      this._bound = false;
      this._bindEvents();
    }

    _bindEvents() {
      if (this._bound || !this.canvas) return;
      this._bound = true;
      const toCanvas = (e) => {
        const r = this.canvas.getBoundingClientRect();
        return {
          x: (e.clientX - r.left) * (this.canvas.width / r.width),
          y: (e.clientY - r.top) * (this.canvas.height / r.height)
        };
      };
      this.canvas.addEventListener('mousemove', (e) => {
        const pt = toCanvas(e);
        const defs = window.NOPANG_WORLDS.WORLD_DEFS;
        this.hoverIdx = defs.findIndex(w => Math.hypot(pt.x - w.nx, pt.y - w.ny) < 72);
      });
      const onTap = (e) => {
        const pt = toCanvas(e);
        const defs = window.NOPANG_WORLDS.WORLD_DEFS;
        const idx = defs.findIndex(w => Math.hypot(pt.x - w.nx, pt.y - w.ny) < 72);
        if (idx < 0) return;
        this.selectWorld(defs[idx].id);
      };
      this.canvas.addEventListener('pointerup', onTap);
    }

    open(focusWorldId = null) {
      const ov = document.getElementById('overlay-overworld');
      if (!ov) return;
      if (focusWorldId) this.selectedWorldId = focusWorldId;
      else if (this.game.worldProgress) this.selectedWorldId = this.game.worldProgress.data.lastWorldId || 1;
      this.game.state = 'overworld';
      this.game._hideAllOverlays();
      ov.classList.remove('hidden');
      this._renderDrawer();
    }

    close() {
      const ov = document.getElementById('overlay-overworld');
      if (ov) ov.classList.add('hidden');
      this.game.returnToTitle();
    }

    triggerUnlockEffect(fromWorldId, toWorldIds) {
      const defs = window.NOPANG_WORLDS.WORLD_DEFS;
      const f = defs.find(w => w.id === fromWorldId);
      if (!f) return;
      toWorldIds.forEach((tid) => {
        const to = defs.find(w => w.id === tid);
        if (!to) return;
        for (let k = 0; k < 6; k++) {
          this.comets.push({ sx: f.nx, sy: f.ny, tx: to.nx, ty: to.ny, t: -k * 0.1, dur: 0.72 });
        }
      });
    }

    selectWorld(worldId) {
      const wp = this.game.worldProgress;
      this.selectedWorldId = worldId;
      if (!wp.isWorldUnlocked(worldId)) {
        this.shakeIdx = worldId - 1;
        this.shakeTimer = 0.45;
        if (this.game.audio) this.game.audio.play('block', 0.6);
      } else {
        if (this.game.audio) this.game.audio.play('coin', 0.55);
      }
      this._renderDrawer();
    }

    _renderDrawer() {
      const panel = document.getElementById('overworld-drawer');
      const totalBadge = document.getElementById('overworld-total-stars');
      if (!panel || !this.game.worldProgress) return;
      const wp = this.game.worldProgress;
      const defs = window.NOPANG_WORLDS.WORLD_DEFS;
      const w = defs.find(d => d.id === this.selectedWorldId) || defs[0];
      if (totalBadge) {
        totalBadge.textContent = `⭐ 총 수집 별: ${wp.getTotalStarCount()} / 108 ★  (80% 이상 수집 시 다음 월드 해금)`;
      }

      const unlocked = wp.isWorldUnlocked(w.id);
      const wStars = wp.getWorldStarCount(w.id);
      const pct = Math.round((wStars / 18) * 100);

      if (!unlocked) {
        const info = wp.getUnlockInfo(w.id);
        const recHtml = info.recommendations.length
          ? info.recommendations.map((rec, i) => `
              <div class="ow-rec-row">
                <div>
                  <b>${i + 1}순위 · ${rec.code} ${rec.name}</b>
                  <span class="ow-rec-sub">${rec.hint}</span>
                </div>
                <button class="btn-primary ow-go-btn" onclick="window.game.launchFromOverworld(${rec.stageIdx})">출격 ▶</button>
              </div>`).join('')
          : '<div class="ow-rec-sub">이전 월드를 먼저 해금하고 별을 모아주세요!</div>';
        panel.innerHTML = `
          <div class="ow-head">
            <div>
              <h3>🔒 ${w.fullName}</h3>
              <div class="ow-sub">${w.desc}</div>
            </div>
            <span class="ow-pill locked">잠김</span>
          </div>
          <div class="ow-lock-box">
            <b>봉인 해제 조건 (별 80% 이상):</b>
            ${info.needBoss ? '• 이전 월드 진 보스(X-6) 격파 필요<br/>' : ''}
            ${info.missingStars > 0 ? `• 별 <b style="color:#ffd86b;">${info.missingStars}개</b> 추가 수집 필요 (Easy-First 추천 스테이지)` : '• 이전 월드 보스를 클리어하면 즉시 개방됩니다!'}
          </div>
          <div class="ow-recs">${recHtml}</div>
        `;
        return;
      }

      const stages = wp.getWorldStages(w.id);
      const cards = stages.map((st) => {
        const idx = window.NOPANG_DATA.STAGES.indexOf(st);
        const [s1, s2, s3] = wp.getStageStars(st.code);
        const starStr = `${s1 ? '★' : '☆'}${s2 ? '★' : '☆'}${s3 ? '★' : '☆'}`;
        return `
          <div class="ow-stage-card ${st.isFinalWorldBoss ? 'boss-card' : ''}" onclick="window.game.launchFromOverworld(${idx})">
            <div class="ow-st-top">
              <span class="ow-st-code">${st.code}</span>
              <span class="ow-st-stars">${starStr}</span>
            </div>
            <div class="ow-st-name">${st.name}</div>
            <div class="ow-st-hint">${st.mechanicHint || st.subtitle || ''}</div>
          </div>`;
      }).join('');

      panel.innerHTML = `
        <div class="ow-head">
          <div>
            <h3>⚔️ ${w.fullName}</h3>
            <div class="ow-sub">${w.desc}</div>
          </div>
          <span class="ow-pill ${wStars >= 15 ? 'ok' : ''}">★ ${wStars} / 18 (${pct}%)</span>
        </div>
        <div class="ow-stage-grid">${cards}</div>
      `;
    }

    updateAndRender(dt, time) {
      if (!this.ctx || !this.canvas) return;
      const ctx = this.ctx, W = this.canvas.width, H = this.canvas.height;
      if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

      ctx.clearRect(0, 0, W, H);
      const mapImg = this.game.images && this.game.images.overworld_2d_map;
      if (mapImg) {
        ctx.drawImage(mapImg, 0, 0, W, H);
      } else {
        ctx.fillStyle = '#0c0812';
        ctx.fillRect(0, 0, W, H);
      }

      const wp = this.game.worldProgress;
      const defs = window.NOPANG_WORLDS.WORLD_DEFS;

      // Animated golden star-paths
      for (const [a, b] of LINKS) {
        const wa = defs[a], wb = defs[b];
        const open = wp.isWorldUnlocked(wa.id) && wp.isWorldUnlocked(wb.id);
        ctx.save();
        ctx.strokeStyle = open ? 'rgba(255, 214, 110, 0.85)' : 'rgba(140, 96, 115, 0.28)';
        ctx.lineWidth = open ? 3.5 : 2;
        if (!open) ctx.setLineDash([8, 8]);
        ctx.beginPath(); ctx.moveTo(wa.nx, wa.ny); ctx.lineTo(wb.nx, wb.ny); ctx.stroke();
        if (open) {
          const u = (time * 0.42 + a * 0.21) % 1;
          const px = wa.nx + (wb.nx - wa.nx) * u;
          const py = wa.ny + (wb.ny - wa.ny) * u;
          ctx.fillStyle = '#fff5cc';
          ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      // Golden unlock comets
      for (let i = this.comets.length - 1; i >= 0; i--) {
        const c = this.comets[i];
        c.t += dt;
        if (c.t < 0) continue;
        const u = Math.min(1, c.t / c.dur);
        const cx = c.sx + (c.tx - c.sx) * u;
        const cy = c.sy + (c.ty - c.sy) * u - Math.sin(u * Math.PI) * 90;
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 24);
        g.addColorStop(0, 'rgba(255,248,195,0.95)'); g.addColorStop(1, 'rgba(255,150,40,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        if (u >= 1) this.comets.splice(i, 1);
      }

      // 6 World Nodes
      defs.forEach((w, i) => {
        const unlocked = wp.isWorldUnlocked(w.id);
        const stars = wp.getWorldStarCount(w.id);
        const selected = this.selectedWorldId === w.id;
        const hover = this.hoverIdx === i;
        const shk = (this.shakeIdx === i && this.shakeTimer > 0) ? Math.sin(time * 62) * 8 * this.shakeTimer : 0;
        const x = w.nx + shk, y = w.ny;
        const pulse = 1 + Math.sin(time * 3 + i) * 0.05;

        if (unlocked || selected) {
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          const rad = selected ? 68 : (hover ? 58 : 44);
          const g = ctx.createRadialGradient(x, y, 8, x, y, rad);
          g.addColorStop(0, unlocked ? 'rgba(255,216,108,0.58)' : 'rgba(220,60,80,0.45)');
          g.addColorStop(1, 'rgba(255,120,40,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }

        ctx.save();
        ctx.fillStyle = unlocked ? 'rgba(28,16,38,0.92)' : 'rgba(14,9,18,0.88)';
        ctx.strokeStyle = selected ? '#ffffff' : (unlocked ? '#e3b24e' : '#7a3340');
        ctx.lineWidth = selected ? 4.5 : (hover ? 4 : 3);
        ctx.beginPath(); ctx.arc(x, y, (selected ? 31 : 27) * (unlocked ? pulse : 1), 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        const ratio = stars / 18;
        if (ratio > 0) {
          ctx.strokeStyle = stars >= 15 ? '#7ef7b2' : '#ffd86b';
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(x, y, 34, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio); ctx.stroke();
        }

        ctx.fillStyle = unlocked ? '#ffe69c' : '#d68894';
        ctx.font = '900 16px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(unlocked ? w.code : '🔒', x, y);

        // Node label
        ctx.fillStyle = 'rgba(10,6,16,0.90)';
        ctx.strokeStyle = selected ? '#ffd86b' : (unlocked ? '#c99d42' : '#632833');
        ctx.lineWidth = selected ? 2 : 1.4;
        ctx.beginPath(); ctx.roundRect(x - 74, y + 36, 148, 42, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = unlocked ? '#fff4d4' : '#caa8b0';
        ctx.font = '800 13px "Malgun Gothic", sans-serif';
        ctx.fillText(`${w.code} ${w.name}`, x, y + 51);
        ctx.fillStyle = stars >= 15 ? '#7ef7b2' : (unlocked ? '#ffd666' : '#ff8c9a');
        ctx.font = '700 11.5px "Malgun Gothic", sans-serif';
        let subLbl = `★ ${stars} / 18 (${Math.round(stars / 18 * 100)}%)`;
        if (!unlocked) {
          if (w.id === 6) {
            const cur5 = [1, 2, 3, 4, 5].reduce((a, id) => a + wp.getWorldStarCount(id), 0);
            subLbl = `🔒 ${cur5} / 72★ (80%)`;
          } else {
            const prevBest = (w.id === 2 || w.id === 3) ? wp.getWorldStarCount(1) : Math.max(wp.getWorldStarCount(2), wp.getWorldStarCount(3));
            subLbl = `🔒 ${prevBest} / 15★ (83%)`;
          }
        }
        ctx.fillText(subLbl, x, y + 68);
        ctx.restore();
      });
    }
  }

  window.NopangOverworld = NopangOverworld;
})();
