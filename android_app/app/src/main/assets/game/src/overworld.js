// Super Nopang: Eclipse Wonderland — Interactive 2D Overworld Map Controller (v0.8.0)
// Pure Korean UI, 4-state colorblind-safe world nodes (locked/unlocked/cleared/mastered),
// auto-preselected next stage for 1-tap deploy, Math.ceil(total * 0.8) unlock clarity,
// Easy-First Star Navigator, unlock celebration banner, and full PC keyboard navigation.

(function () {
  'use strict';
  const LINKS = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 5], [4, 5]];

  function tr(key, params) {
    return window.NOPANG_I18N ? window.NOPANG_I18N.t(key, params) : key;
  }

  class NopangOverworld {
    constructor(game) {
      this.game = game;
      this.canvas = document.getElementById('overworld-canvas');
      this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
      this.selectedWorldId = 1;
      this.selectedStageIdx = 0;
      this.hoverIdx = -1;
      this.shakeIdx = -1;
      this.shakeTimer = 0;
      this.unlockBannerText = '';
      this.unlockBannerTimer = 0;
      this.comets = [];
      this._bound = false;
      this._bindEvents();
      if (window.NOPANG_I18N) {
        window.NOPANG_I18N.onLocaleChange(() => this._renderDrawer());
      }
    }

    _worldDisplayName(w) {
      const name = tr(`overworld.worlds.w${w.id}`) || w.name;
      return tr('overworld.worldLabel', { index: w.id, name });
    }

    _worldShortName(w) {
      const name = tr(`overworld.worlds.w${w.id}`) || w.name;
      return `${w.id}세계 · ${name}`;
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
        this.hoverIdx = defs.findIndex(w => Math.hypot(pt.x - w.nx, pt.y - w.ny) < 74);
      });
      const onTap = (e) => {
        const pt = toCanvas(e);
        const defs = window.NOPANG_WORLDS.WORLD_DEFS;
        const idx = defs.findIndex(w => Math.hypot(pt.x - w.nx, pt.y - w.ny) < 74);
        if (idx < 0) return;
        this.selectWorld(defs[idx].id);
      };
      this.canvas.addEventListener('pointerup', onTap);
    }

    _autoSelectStageForWorld(worldId) {
      const wp = this.game.worldProgress;
      if (!wp) return;
      const stages = wp.getWorldStages(worldId);
      if (!stages.length) return;
      // Pick first stage with < 3 stars (preferring uncompleted stages first), else first stage
      let target = stages.find(st => wp.getStageStars(st.code).filter(Boolean).length === 0);
      if (!target) target = stages.find(st => wp.getStageStars(st.code).filter(Boolean).length < 3);
      if (!target) target = stages[0];
      const idx = window.NOPANG_DATA.STAGES.indexOf(target);
      if (idx >= 0) this.selectedStageIdx = idx;
    }

    open(focusWorldId = null, newlyUnlockedIds = null) {
      const ov = document.getElementById('overlay-overworld');
      if (!ov) return;
      if (newlyUnlockedIds && newlyUnlockedIds.length) {
        const firstNew = newlyUnlockedIds[0];
        this.selectedWorldId = firstNew;
        const defs = window.NOPANG_WORLDS.WORLD_DEFS;
        const w = defs.find(d => d.id === firstNew);
        if (w) {
          this.unlockBannerText = tr('overworld.unlockBanner', { worldLabel: this._worldDisplayName(w) });
          this.unlockBannerTimer = 4.2;
        }
      } else if (focusWorldId) {
        this.selectedWorldId = focusWorldId;
      } else if (this.game.worldProgress) {
        this.selectedWorldId = this.game.worldProgress.data.lastWorldId || 1;
      }
      this._autoSelectStageForWorld(this.selectedWorldId);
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
        for (let k = 0; k < 7; k++) {
          this.comets.push({ sx: f.nx, sy: f.ny, tx: to.nx, ty: to.ny, t: -k * 0.09, dur: 0.72 });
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
        this._autoSelectStageForWorld(worldId);
        if (this.game.audio) this.game.audio.play('coin', 0.55);
      }
      this._renderDrawer();
    }

    selectStage(stageIdx) {
      this.selectedStageIdx = stageIdx;
      if (this.game.audio) this.game.audio.play('coin', 0.38);
      this._renderDrawer();
    }

    deploySelected() {
      const wp = this.game.worldProgress;
      if (!wp || !wp.isWorldUnlocked(this.selectedWorldId)) return;
      if (this.selectedStageIdx >= 0) {
        this.game.launchFromOverworld(this.selectedStageIdx);
      }
    }

    handleKeyDown(code) {
      const defs = window.NOPANG_WORLDS.WORLD_DEFS;
      const wp = this.game.worldProgress;
      if (!wp) return false;
      if (code === 'Escape') {
        this.close();
        return true;
      }
      if (code === 'ArrowLeft' || code === 'KeyA') {
        const nextId = this.selectedWorldId > 1 ? this.selectedWorldId - 1 : defs.length;
        this.selectWorld(nextId);
        return true;
      }
      if (code === 'ArrowRight' || code === 'KeyD') {
        const nextId = this.selectedWorldId < defs.length ? this.selectedWorldId + 1 : 1;
        this.selectWorld(nextId);
        return true;
      }
      if (wp.isWorldUnlocked(this.selectedWorldId)) {
        const stages = wp.getWorldStages(this.selectedWorldId);
        const idxs = stages.map(s => window.NOPANG_DATA.STAGES.indexOf(s));
        const curPos = Math.max(0, idxs.indexOf(this.selectedStageIdx));
        if (code === 'ArrowUp' || code === 'KeyW') {
          this.selectStage(idxs[(curPos - 1 + idxs.length) % idxs.length]);
          return true;
        }
        if (code === 'ArrowDown' || code === 'KeyS') {
          this.selectStage(idxs[(curPos + 1) % idxs.length]);
          return true;
        }
        if (code === 'Enter' || code === 'Space') {
          this.deploySelected();
          return true;
        }
      }
      return false;
    }

    _renderDrawer() {
      const panel = document.getElementById('overworld-drawer');
      const totalBadge = document.getElementById('overworld-total-stars');
      const bannerEl = document.getElementById('overworld-unlock-banner');
      if (!panel || !this.game.worldProgress) return;
      const wp = this.game.worldProgress;
      const defs = window.NOPANG_WORLDS.WORLD_DEFS;
      const w = defs.find(d => d.id === this.selectedWorldId) || defs[0];

      if (totalBadge) {
        totalBadge.textContent = tr('overworld.totalStars', { current: wp.getTotalStarCount(), total: 108 });
      }
      if (bannerEl) {
        if (this.unlockBannerTimer > 0 && this.unlockBannerText) {
          bannerEl.textContent = this.unlockBannerText;
          bannerEl.classList.remove('hidden');
        } else {
          bannerEl.classList.add('hidden');
        }
      }

      const unlocked = wp.isWorldUnlocked(w.id);
      const wStars = wp.getWorldStarCount(w.id);
      const pct = Math.round((wStars / 18) * 100);
      const titleStr = this._worldDisplayName(w);

      if (!unlocked) {
        const info = wp.getUnlockInfo(w.id);
        const isFinal = w.id === 6;
        const reqStars = isFinal ? Math.ceil(90 * 0.8) : Math.ceil(18 * 0.8); // 72 or 15
        const totalPool = isFinal ? 90 : 18;
        const curStars = isFinal
          ? [1, 2, 3, 4, 5].reduce((a, id) => a + wp.getWorldStarCount(id), 0)
          : ((w.id === 2 || w.id === 3) ? wp.getWorldStarCount(1) : Math.max(wp.getWorldStarCount(2), wp.getWorldStarCount(3)));
        const missing = Math.max(0, reqStars - curStars);
        const barPct = Math.min(100, Math.round((curStars / reqStars) * 100));

        // Build Easy-First recommendations (up to 2, non-boss prioritized)
        const recs = (info.recommendations || []).slice(0, 2);
        const recHtml = recs.length
          ? recs.map((rec) => {
              const st = window.NOPANG_DATA.STAGES[rec.stageIdx];
              const [s1, s2, s3] = st ? wp.getStageStars(st.code) : [false, false, false];
              const starStr = `${s1 ? '★' : '☆'}${s2 ? '★' : '☆'}${s3 ? '★' : '☆'}`;
              const gainable = 3 - [s1, s2, s3].filter(Boolean).length;
              const isBoss = st && st.isFinalWorldBoss;
              const reason = isBoss ? tr('overworld.easyFirstReasonBoss') : tr('overworld.easyFirstReasonNormal');
              return `
                <div class="ow-rec-row">
                  <div class="ow-rec-info">
                    <div class="ow-rec-top">
                      <b>${rec.code} ${rec.name}</b>
                      <span class="ow-st-stars">${starStr}</span>
                      <span class="ow-gain-pill">${tr('overworld.gainableStars', { count: gainable })}</span>
                    </div>
                    <span class="ow-rec-sub">${reason}</span>
                  </div>
                  <button class="btn-primary ow-go-btn" onclick="window.game.launchFromOverworld(${rec.stageIdx})">${tr('overworld.quickDeploy')}</button>
                </div>`;
            }).join('')
          : `<div class="ow-rec-sub">이전 세계를 먼저 해금하고 별을 모아주세요.</div>`;

        const ruleText = missing > 0
          ? tr(isFinal ? 'overworld.lockRuleFinal' : 'overworld.lockRuleWorld', { req: reqStars, total: totalPool, missing })
          : tr('overworld.lockRuleReady');

        panel.innerHTML = `
          <div class="ow-head">
            <div class="ow-head-txt">
              <h3>🔒 ${titleStr}</h3>
              <div class="ow-sub">${w.desc}</div>
            </div>
            <span class="ow-pill locked">${tr('overworld.lockBadge')}</span>
          </div>
          <div class="ow-lock-box">
            <div class="ow-lock-title">${tr('overworld.lockTitle')}</div>
            <div class="ow-lock-rule">${ruleText}</div>
            ${info.needBoss ? `<div class="ow-lock-boss">• ${tr('overworld.lockRuleBoss', { code: `${Math.max(1, w.id - 1)}-6` })}</div>` : ''}
            <div class="ow-gauge-track"><div class="ow-gauge-fill" style="width:${barPct}%"></div></div>
            <div class="ow-gauge-label">★ ${curStars} / ${reqStars} (${barPct}%)</div>
          </div>
          <div class="ow-rec-header">${tr('overworld.easyFirstHeader')}</div>
          <div class="ow-recs">${recHtml}</div>
        `;
        return;
      }

      const stages = wp.getWorldStages(w.id);
      const selStage = window.NOPANG_DATA.STAGES[this.selectedStageIdx] || stages[0];
      const badgeClass = wStars >= 18 ? 'mastered' : (wStars >= 15 ? 'ok' : '');
      const badgePrefix = wStars >= 18 ? '👑 ' : (wStars >= 15 ? '🛡 ' : '');

      const cards = stages.map((st) => {
        const idx = window.NOPANG_DATA.STAGES.indexOf(st);
        const [s1, s2, s3] = wp.getStageStars(st.code);
        const starStr = `${s1 ? '★' : '☆'}${s2 ? '★' : '☆'}${s3 ? '★' : '☆'}`;
        const isSel = idx === this.selectedStageIdx;
        return `
          <button type="button" class="ow-stage-card ${st.isFinalWorldBoss ? 'boss-card' : ''} ${isSel ? 'selected' : ''}"
            onclick="window.game.overworld.selectStage(${idx})"
            ondblclick="window.game.launchFromOverworld(${idx})">
            <div class="ow-st-top">
              <span class="ow-st-code">${isSel ? '▶ ' : ''}${st.code}${st.isFinalWorldBoss ? ' · ' + tr('overworld.bossTag') : ''}</span>
              <span class="ow-st-stars">${starStr}</span>
            </div>
            <div class="ow-st-name">${st.name}</div>
            <div class="ow-st-hint">${st.mechanicHint || st.subtitle || ''}</div>
          </button>`;
      }).join('');

      panel.innerHTML = `
        <div class="ow-head">
          <div class="ow-head-txt">
            <h3>⚔ ${titleStr}</h3>
            <div class="ow-sub">${w.desc}</div>
          </div>
          <span class="ow-pill ${badgeClass}">${badgePrefix}★ ${wStars} / 18 (${pct}%)</span>
        </div>
        <div class="ow-stage-grid">${cards}</div>
        <div class="ow-deploy-bar">
          <div class="ow-deploy-info">
            <span class="ow-deploy-lbl">${tr('overworld.selectedPrefix')}</span>
            <b>${selStage ? `${selStage.code} ${selStage.name}` : ''}</b>
          </div>
          <button class="btn-primary ow-deploy-btn" onclick="window.game.overworld.deploySelected()">${tr('overworld.deploy')}</button>
        </div>
      `;
    }

    updateAndRender(dt, time) {
      if (!this.ctx || !this.canvas) return;
      const ctx = this.ctx, W = this.canvas.width, H = this.canvas.height;
      if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      if (this.unlockBannerTimer > 0) {
        this.unlockBannerTimer = Math.max(0, this.unlockBannerTimer - dt);
        if (this.unlockBannerTimer === 0) {
          const el = document.getElementById('overworld-unlock-banner');
          if (el) el.classList.add('hidden');
        }
      }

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
        const mastered = wp.getWorldStarCount(wa.id) >= 15 && wp.isWorldUnlocked(wb.id);
        ctx.save();
        ctx.strokeStyle = mastered ? 'rgba(255, 224, 118, 0.95)' : (open ? 'rgba(235, 226, 255, 0.65)' : 'rgba(140, 96, 115, 0.30)');
        ctx.lineWidth = mastered ? 4.2 : (open ? 3.0 : 2.0);
        if (!open) ctx.setLineDash([8, 8]);
        ctx.beginPath(); ctx.moveTo(wa.nx, wa.ny); ctx.lineTo(wb.nx, wb.ny); ctx.stroke();
        if (open) {
          const u = (time * 0.42 + a * 0.21) % 1;
          const px = wa.nx + (wb.nx - wa.nx) * u;
          const py = wa.ny + (wb.ny - wa.ny) * u;
          ctx.fillStyle = mastered ? '#fff8cc' : '#d6e9ff';
          ctx.beginPath(); ctx.arc(px, py, mastered ? 5 : 4, 0, Math.PI * 2); ctx.fill();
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
        const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 26);
        g.addColorStop(0, 'rgba(255,248,195,0.95)'); g.addColorStop(1, 'rgba(255,150,40,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 26, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        if (u >= 1) this.comets.splice(i, 1);
      }

      // 6 World Nodes (4-state colorblind-safe: locked / unlocked / cleared >=80% / mastered 100%)
      defs.forEach((w, i) => {
        const unlocked = wp.isWorldUnlocked(w.id);
        const stars = wp.getWorldStarCount(w.id);
        const mastered = unlocked && stars >= 18;
        const cleared = unlocked && stars >= 15 && !mastered;
        const selected = this.selectedWorldId === w.id;
        const hover = this.hoverIdx === i;
        const shk = (this.shakeIdx === i && this.shakeTimer > 0) ? Math.sin(time * 62) * 8 * this.shakeTimer : 0;
        const x = w.nx + shk, y = w.ny;
        const pulse = 1 + Math.sin(time * 3 + i) * 0.05;

        if (unlocked || selected) {
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          const rad = selected ? 70 : (hover ? 60 : 46);
          const g = ctx.createRadialGradient(x, y, 8, x, y, rad);
          g.addColorStop(0, mastered ? 'rgba(255,232,120,0.68)' : (unlocked ? 'rgba(255,204,96,0.52)' : 'rgba(220,60,80,0.45)'));
          g.addColorStop(1, 'rgba(255,120,40,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }

        ctx.save();
        // Outer non-color state ring: locked = dashed, unlocked = pulsing double ring
        if (!unlocked) {
          ctx.setLineDash([5, 5]);
          ctx.strokeStyle = 'rgba(180, 120, 134, 0.72)';
          ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.arc(x, y, 35, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
        } else {
          ctx.strokeStyle = mastered ? 'rgba(255, 224, 110, 0.75)' : 'rgba(140, 232, 255, 0.45)';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(x, y, 36 + Math.sin(time * 3.2 + i) * 3.5, 0, Math.PI * 2); ctx.stroke();
        }

        ctx.fillStyle = unlocked ? 'rgba(28,16,38,0.94)' : 'rgba(16,12,20,0.90)';
        ctx.strokeStyle = selected ? '#ffffff' : (mastered ? '#ffe066' : (cleared ? '#c5e8ff' : (unlocked ? '#e3b24e' : '#7a3340')));
        ctx.lineWidth = selected ? 4.5 : (hover ? 4 : 3);
        ctx.beginPath(); ctx.arc(x, y, (selected ? 31 : 27) * (unlocked ? pulse : 1), 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        // Star progress arc
        const ratio = stars / 18;
        if (ratio > 0) {
          ctx.strokeStyle = mastered ? '#ffe066' : (cleared ? '#7ef7b2' : '#ffd86b');
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(x, y, 34, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio); ctx.stroke();
        }

        // Center icon/number (Pure Korean: 1~6세계, no W1~W6)
        ctx.fillStyle = unlocked ? '#ffe69c' : '#d68894';
        ctx.font = '900 15px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(unlocked ? `${w.id}세계` : '🔒', x, y);

        // Top non-color status crest (🛡 for >=80% cleared, 👑 for 100% mastered)
        if (mastered || cleared) {
          ctx.font = '900 17px "Malgun Gothic", sans-serif';
          ctx.fillText(mastered ? '👑' : '🛡', x, y - 40);
        }

        // Node label plate (Pure Korean)
        const shortName = this._worldShortName(w);
        ctx.fillStyle = 'rgba(10,6,16,0.92)';
        ctx.strokeStyle = selected ? '#ffd86b' : (unlocked ? '#c99d42' : '#632833');
        ctx.lineWidth = selected ? 2.2 : 1.4;
        ctx.beginPath(); ctx.roundRect(x - 84, y + 36, 168, 44, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = unlocked ? '#fff4d4' : '#caa8b0';
        ctx.font = '800 12.5px "Malgun Gothic", sans-serif';
        ctx.fillText(shortName, x, y + 51);
        ctx.fillStyle = mastered ? '#ffe066' : (cleared ? '#7ef7b2' : (unlocked ? '#ffd666' : '#ff8c9a'));
        ctx.font = '700 11.5px "Malgun Gothic", sans-serif';
        let subLbl = `★ ${stars} / 18 (${Math.round(stars / 18 * 100)}%)`;
        if (!unlocked) {
          if (w.id === 6) {
            const cur5 = [1, 2, 3, 4, 5].reduce((a, id) => a + wp.getWorldStarCount(id), 0);
            subLbl = `🔒 ${cur5} / 72★ (80%)`;
          } else {
            const prevBest = (w.id === 2 || w.id === 3) ? wp.getWorldStarCount(1) : Math.max(wp.getWorldStarCount(2), wp.getWorldStarCount(3));
            subLbl = `🔒 ${prevBest} / 15★ (80%)`;
          }
        }
        ctx.fillText(subLbl, x, y + 69);
        ctx.restore();
      });
    }
  }

  window.NopangOverworld = NopangOverworld;
})();
