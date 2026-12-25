// Super Nopang: Eclipse Wonderland — 7-Mode Gameplay Variety Engine (v1.0.0)
// Powers Super Mario Wonder x Diablo II multi-genre gameplay modes:
//   1. sky_platformer      — Floorless Moving Platforms (horizontal, vertical, orbit, crumble, blink, phase)
//   2. wyvern_shooter      — Obsidian Wyvern Mounted Horizontal Auto-Scroll Shoot-'Em-Up + Barrel-Roll Parry
//   3. abyss_descent       — Downward Vertical Plunge with Attack-Slowfall Hover Control (vy damped 82%)
//   4. vertical_spire      — Upward Spire Climb with Rising Hazard Tide (lava / storm / blizzard)
//   5. autoscroll_chase    — High-Speed Horizontal Auto-Scroll vs Giant Left Pursuer Wall
//   6. gravity_flip_puzzle — Gravity Switch Gates (floor <-> ceiling) & Jump-Toggled On/Off Phase Blocks
//   7. classic_action      — Gothic Action Platformer

(function () {
  'use strict';

  const STAGE_MODE_META = {
    classic_action:      { icon: '⚔', label: '고딕 액션',        color: '#ffd86b' },
    sky_platformer:      { icon: '🪜', label: '이동 발판 점프',    color: '#7ef2ff' },
    wyvern_shooter:      { icon: '🐉', label: '와이번 슈팅',       color: '#ff9c54' },
    abyss_descent:       { icon: '🪂', label: '하단 낙하·공격감속', color: '#c084fc' },
    vertical_spire:      { icon: '🗼', label: '수직 등반',         color: '#facc15' },
    autoscroll_chase:    { icon: '⚡', label: '고속 추격전',       color: '#ff5c72' },
    gravity_flip_puzzle: { icon: '🌀', label: '중력 반전',         color: '#a78bfa' },
    open_world:          { icon: '🌍', label: '오픈월드 탐험',     color: '#7ef2ff' }
  };

  class NopangStageModeController {
    constructor(game) {
      this.game = game;
      this.reset();
    }

    reset() {
      this.mode = 'classic_action';
      this.openSubMode = 'ground'; // 'ground' | 'sky' | 'water' for scrollMode === 'open'
      this.openBubbleTimer = 0;
      this.platforms = [];
      this.rings = [];
      this.gravityGates = [];
      this.phaseState = 0; // 0 = Red/Crimson solid, 1 = Cyan solid (toggles on jump!)
      this.gravityDir = 1; // 1 = normal down, -1 = inverted ceiling gravity
      this.gravityFlipCooldown = 0;
      this.attackSlowTimer = 0;
      this.shooterScrollX = 0;
      this.shooterFireCooldown = 0;
      this.barrelRollTimer = 0;
      this.barrelRollCooldown = 0;
      this.chaseWallX = -260;
      this.risingHazardY = 99999;
      this.modeBannerTimer = 0;
    }

    initStage(stage) {
      this.reset();
      if (!stage) return;
      this.mode = stage.stageMode || (stage.scrollMode === 'vertical' ? 'vertical_spire' : 'classic_action');
      const TS = window.NOPANG_DATA.TILE_SIZE;

      // Initialize dynamic moving/crumble/blink/orbit/phase platforms
      this.platforms = (stage.movingPlatforms || []).map((mp, idx) => ({
        id: idx,
        kind: mp.kind || 'horizontal', // horizontal | vertical | orbit | crumble | blink | phase
        baseX: mp.x * TS,
        baseY: mp.y * TS,
        x: mp.x * TS,
        y: mp.y * TS,
        prevX: mp.x * TS,
        prevY: mp.y * TS,
        dx: 0,
        dy: 0,
        w: (mp.w || 3) * TS,
        h: Math.round(TS * 0.36),
        rangeX: (mp.rangeX || 0) * TS,
        rangeY: (mp.rangeY || 0) * TS,
        radius: (mp.radius || 2.2) * TS,
        speed: mp.speed || 1.6,
        phase: mp.phase || 0,
        phaseGroup: mp.phaseGroup || 0, // 0 or 1 for phase blocks
        crumbleState: 'solid', // solid | shaking | gone
        crumbleTimer: 0,
        solid: true,
        color: mp.color || null
      }));

      // Wyvern Shooter speed-boost / score rings
      this.rings = (stage.shooterRings || []).map(r => ({
        x: r.x * TS,
        y: r.y * TS,
        r: 44,
        collected: false
      }));

      // Gravity Flip Gates (World 6)
      this.gravityGates = (stage.gravityGates || []).map(g => ({
        x: g.x * TS,
        y: g.y * TS,
        w: TS * 1.1,
        h: (g.h || 5) * TS,
        targetDir: g.targetDir || 0 // 0 = toggle, 1 = normal, -1 = inverted
      }));

      if (this.mode === 'wyvern_shooter') {
        this.shooterScrollX = 0;
        if (this.game.player) {
          this.game.player.x = 180;
          this.game.player.y = 320;
        }
      } else if (this.mode === 'autoscroll_chase') {
        this.chaseWallX = -180;
      } else if (this.mode === 'vertical_spire' && stage.risingHazard) {
        this.risingHazardY = stage.height * TS + 110;
      }
    }

    onPlayerJump() {
      // In gravity_flip_puzzle or sky_platformer with phase blocks, jumping toggles phase group 0 <-> 1!
      if (this.platforms.some(pl => pl.kind === 'phase')) {
        this.phaseState = this.phaseState === 0 ? 1 : 0;
        if (this.game.audio) this.game.audio.play('mapStep', 0.35);
      }
    }

    onPlayerAttack() {
      // Signature User Request: In abyss_descent, attacking arrests downward fall velocity!
      if (this.mode === 'abyss_descent') {
        this.attackSlowTimer = 0.28;
        const p = this.game.player;
        if (p && p.vy > 60) {
          p.vy = Math.min(p.vy * 0.18, 55);
          if (this.game.vfx) {
            this.game.vfx.spawnFootDust(p.x + p.w / 2, p.y + p.h, p.facing, 4, true);
          }
        }
      }
    }

    update(dt, rawDt) {
      const g = this.game;
      const p = g.player;
      const st = g.stage;
      if (!p || !st) return;

      const t = g.time;
      if (this.gravityFlipCooldown > 0) this.gravityFlipCooldown -= dt;
      if (this.attackSlowTimer > 0) this.attackSlowTimer -= dt;
      if (this.barrelRollTimer > 0) this.barrelRollTimer -= dt;
      if (this.barrelRollCooldown > 0) this.barrelRollCooldown -= dt;
      if (this.shooterFireCooldown > 0) this.shooterFireCooldown -= dt;

      // 1. Update All Dynamic Moving / Orbit / Crumble / Blink / Phase Platforms
      for (const pl of this.platforms) {
        pl.prevX = pl.x;
        pl.prevY = pl.y;
        if (pl.kind === 'horizontal') {
          pl.x = pl.baseX + Math.sin(t * pl.speed + pl.phase) * pl.rangeX;
          pl.solid = true;
        } else if (pl.kind === 'vertical') {
          pl.y = pl.baseY + Math.sin(t * pl.speed + pl.phase) * pl.rangeY;
          pl.solid = true;
        } else if (pl.kind === 'orbit') {
          pl.x = pl.baseX + Math.cos(t * pl.speed + pl.phase) * pl.radius;
          pl.y = pl.baseY + Math.sin(t * pl.speed + pl.phase) * pl.radius;
          pl.solid = true;
        } else if (pl.kind === 'crumble') {
          if (pl.crumbleState === 'shaking') {
            pl.crumbleTimer -= dt;
            if (pl.crumbleTimer <= 0) {
              pl.crumbleState = 'gone';
              pl.crumbleTimer = 2.8;
              pl.solid = false;
              g._spawnParticles(pl.x + pl.w / 2, pl.y + pl.h / 2, '#94a3b8', 10, 140);
            }
          } else if (pl.crumbleState === 'gone') {
            pl.crumbleTimer -= dt;
            if (pl.crumbleTimer <= 0) {
              pl.crumbleState = 'solid';
              pl.solid = true;
            }
          } else {
            pl.solid = true;
          }
        } else if (pl.kind === 'blink') {
          const cyc = (t * pl.speed + pl.phase) % 2.0;
          pl.solid = cyc < 1.25;
          pl.blinkWarn = cyc >= 0.92 && cyc < 1.25;
        } else if (pl.kind === 'phase') {
          pl.solid = (pl.phaseGroup === this.phaseState);
        }
        pl.dx = pl.x - pl.prevX;
        pl.dy = pl.y - pl.prevY;
      }

      // 2. Mode-Specific World Mechanics
      if (this.mode === 'open_world') {
        this._updateOpenWorld(dt, rawDt);
      } else if (this.mode === 'wyvern_shooter') {
        this._updateWyvernShooter(dt, rawDt);
      } else if (this.mode === 'autoscroll_chase') {
        this._updateAutoscrollChase(dt);
      } else if (this.mode === 'vertical_spire' && st.risingHazard && !g._stageCleared) {
        const riseSpd = g.bossActive ? 0 : (st.risingHazardSpeed || 46);
        this.risingHazardY -= riseSpd * dt;
        // Clamp so hazard stays fair right behind camera if player climbs fast
        this.risingHazardY = Math.min(this.risingHazardY, g.camY + 720 + 95);
        if (p.y + p.h > this.risingHazardY + 12) {
          g._hurtPlayer(1);
          p.vy = -640; // Emergency updraft rescue bounce!
          this.risingHazardY += 80;
        }
      } else if (this.mode === 'gravity_flip_puzzle') {
        this._updateGravityGates(dt);
      }
    }

    // Platform riding & landing resolution called right after tile Y resolution in engine.js
    resolveMovingPlatforms(p, prevBottom, prevTop) {
      if (!this.platforms.length) return;
      const inverted = this.gravityDir < 0;
      for (const pl of this.platforms) {
        if (!pl.solid) continue;
        const overlapX = (p.x + p.w - 6 > pl.x) && (p.x + 6 < pl.x + pl.w);
        if (!overlapX) continue;
        if (!inverted) {
          const curBottom = p.y + p.h;
          if (p.vy >= -40 && prevBottom <= pl.prevY + 18 && curBottom >= pl.y - 4) {
            p.y = pl.y - p.h;
            p.vy = 0;
            p.onGround = true;
            p.x += pl.dx;
            if (pl.kind === 'crumble' && pl.crumbleState === 'solid') {
              pl.crumbleState = 'shaking';
              pl.crumbleTimer = 0.65;
            }
          }
        } else {
          // Ceiling-gravity landing on underside of moving platform
          const curTop = p.y;
          if (p.vy <= 40 && prevTop >= pl.prevY + pl.h - 18 && curTop <= pl.y + pl.h + 4) {
            p.y = pl.y + pl.h;
            p.vy = 0;
            p.onGround = true;
            p.x += pl.dx;
          }
        }
      }
    }

    // === OPEN-WORLD POSITION-BASED 3-MODE AUTO-SWITCH CONTROLLER ===
    isWyvernActive() {
      return this.mode === 'wyvern_shooter' || (this.mode === 'open_world' && this.openSubMode === 'sky');
    }

    isWaterActive() {
      return this.mode === 'open_world' && this.openSubMode === 'water';
    }

    _updateOpenWorld(dt) {
      const g = this.game;
      const p = g.player;
      const st = g.stage;
      const ow = st && st.openWorld;
      if (!p || !ow) return;
      const TS = window.NOPANG_DATA.TILE_SIZE;

      const cx = p.x + p.w / 2;
      const cy = p.y + p.h / 2;
      const tx = Math.floor(cx / TS);
      const ty = Math.floor(cy / TS);
      const inWater = ow.hasWater && g._tileAt(tx, ty) === 12;

      // Hysteresis-guarded mode transition strictly isolated to this world's format!
      const prev = this.openSubMode;
      let next = prev;
      if (inWater) {
        next = 'water';
      } else if (prev === 'water') {
        next = (ow.hasSky && cy < ow.skyLineY) ? 'sky' : 'ground';
        if (p.vy < 0) p.vy = -580; // Crisp buoyant exit leap onto land!
      } else if (ow.hasSky && prev === 'ground' && cy < ow.skyLineY - TS * 0.6) {
        next = 'sky';
      } else if (prev === 'sky' && (!ow.hasSky || cy > ow.skyLineY + TS * 0.6)) {
        next = 'ground';
      }

      if (next !== prev) {
        this.openSubMode = next;
        const mMeta = window.NOPANG_OPENWORLD ? window.NOPANG_OPENWORLD.MODE_META[next] : { icon: '⚔', label: next, color: '#7ef2ff' };
        const layerDesc = (ow.layers && ow.layers[next]) ? `${ow.layers[next][0]} — ${ow.layers[next][1]}` : '';
        g._showBanner(`${mMeta.icon} ${mMeta.label} 모드 전환!`, layerDesc, 2.5);
        g._spawnParticles(cx, cy, mMeta.color, 22, 290);
        if (next === 'water') g._spawnParticles(cx, cy, '#bae6fd', 18, 180);
        if (g.audio) g.audio.play('waypoint', 0.6);
        if (next === 'sky' || next === 'water') {
          if (p.isCrouching) {
            p.y -= (p.standH - p.crouchH);
            p.h = p.standH;
            p.isCrouching = false;
          }
          p.onGround = false;
          p.isGuarding = false;
        }
      }

      if (this.openSubMode === 'sky') {
        this._updateOpenWorldSky(dt);
      } else if (this.openSubMode === 'water') {
        this._updateOpenWorldWater(dt);
      }
      // Note: 'ground' sub-mode delegates directly to engine.js full classic action physics!
    }

    _updateOpenWorldSky(dt) {
      const g = this.game;
      const p = g.player;
      const st = g.stage;
      const TS = window.NOPANG_DATA.TILE_SIZE;
      const activeRune = g.overworld ? g.overworld.equippedBadgeId : 'wind';

      const spd = activeRune === 'wind' ? 450 : 390;
      let mx = 0, my = 0;
      if (g.keys.left) mx -= 1;
      if (g.keys.right) mx += 1;
      if (g.keys.up || g.keys.jump) my -= 1;
      if (g.keys.down) my += 1;
      if (mx !== 0 && my !== 0) { mx *= 0.707; my *= 0.707; }
      if (mx !== 0) p.facing = mx > 0 ? 1 : -1;

      p.vx += (mx * spd - p.vx) * Math.min(1, dt * 10);
      p.vy += (my * spd - p.vy) * Math.min(1, dt * 10);
      p.onGround = false;

      const minX = g.bossActive ? st.bossArenaMinX + 8 : 8;
      const maxX = g.bossActive ? st.bossArenaMaxX - p.w - 8 : st.width * TS - p.w - 8;
      const minY = g.bossActive && st.bossArenaMinY != null ? st.bossArenaMinY + 8 : 24;
      const maxY = g.bossActive && st.bossArenaMaxY != null ? st.bossArenaMaxY - p.h - 8 : st.height * TS - p.h - 8;

      p.x = Math.max(minX, Math.min(maxX, p.x + p.vx * dt));
      g._resolvePlayerX(false);
      p.y = Math.max(minY, Math.min(maxY, p.y + p.vy * dt));
      // Resolve solid tiles on Y without landing on one-way clouds while flying
      const txL = Math.floor((p.x + 6) / TS);
      const txR = Math.floor((p.x + p.w - 6) / TS);
      if (p.vy > 0) {
        const tyB = Math.floor((p.y + p.h) / TS);
        for (let tx = txL; tx <= txR; tx++) {
          if (g._isSolid(g._tileAt(tx, tyB))) { p.y = tyB * TS - p.h - 0.01; p.vy = 0; break; }
        }
      } else if (p.vy < 0) {
        const tyT = Math.floor(p.y / TS);
        for (let tx = txL; tx <= txR; tx++) {
          if (g._isSolid(g._tileAt(tx, tyT))) { p.y = (tyT + 1) * TS + 0.01; p.vy = 0; break; }
        }
      }
      p.animTime += dt * 10;

      // Guard = Barrel-Roll Bullet Parry/Reflect
      if (g._justPressed('guard') && this.barrelRollCooldown <= 0) {
        this.barrelRollTimer = activeRune === 'aegis' ? 0.45 : 0.34;
        this.barrelRollCooldown = 0.72;
        p.invuln = Math.max(p.invuln, this.barrelRollTimer);
        g.audio.playCombat('guard_clang');
        g.vfx.spawnGuardBlock(p.x + p.w / 2, p.y + p.h / 2, p.facing);
      }
      if (this.barrelRollTimer > 0) {
        for (const pr of g.projectiles) {
          if (!pr.fromPlayer && Math.hypot(pr.x - (p.x + p.w / 2), pr.y - (p.y + p.h / 2)) < 98) {
            pr.fromPlayer = true;
            pr.kind = 'sword_wave';
            pr.vx = p.facing * 780;
            pr.vy = (Math.random() - 0.5) * 90;
            pr.dmg = 5;
            pr.life = 1.8;
            g.stageParryCount++;
            g.audio.playCombat('parry');
            g.vfx.spawnPopup(pr.x, pr.y - 16, '배럴롤 반사! ★', '#ffe066', 'crit');
          }
        }
      }

      // Slash (hold or tap) = Bidirectional Wyvern Dragon-Flame Shot!
      if ((g.keys.slash || g._justPressed('slash')) && this.shooterFireCooldown <= 0) {
        const tier = g.rpg.swordTier || 1;
        this.shooterFireCooldown = tier >= 3 ? 0.14 : 0.17;
        const dmg = (tier >= 3 ? 3 : 2) + (activeRune === 'hellfire' ? 1 : 0);
        const dir = p.facing || 1;
        g.audio.play('fireball', 0.32);
        g.projectiles.push({
          fromPlayer: true, kind: 'sword_wave', tier,
          x: dir > 0 ? p.x + p.w + 10 : p.x - 44,
          y: p.y + 20, w: 36, h: 16,
          vx: dir * 840, vy: 0,
          dmg, life: 1.4, bounces: 0, trail: [], breaksBrick: true
        });
        if (tier >= 2) {
          for (const svy of [-120, 120]) {
            g.projectiles.push({
              fromPlayer: true, kind: 'sword_wave', tier,
              x: dir > 0 ? p.x + p.w + 4 : p.x - 28,
              y: p.y + 24, w: 24, h: 12,
              vx: dir * 790, vy: svy,
              dmg: Math.max(1, dmg - 1), life: 1.1, bounces: 0, trail: [], breaksBrick: true
            });
          }
        }
      }

      // Magic = 5-Way Dragon Nova in facing direction
      if (g._justPressed('magic') && g.rpg.magicCount > 0 && p.magicCooldown <= 0) {
        g.rpg.magicCount--;
        p.magicCooldown = 0.65;
        const dir = p.facing || 1;
        g.audio.playCombat('thunder');
        g._shake(0.22, 8);
        for (let k = -2; k <= 2; k++) {
          g.projectiles.push({
            fromPlayer: true, kind: 'fireball',
            x: dir > 0 ? p.x + p.w + 10 : p.x - 42,
            y: p.y + 18 + k * 22, w: 34, h: 34,
            vx: dir * 760, vy: k * 75,
            dmg: activeRune === 'hellfire' ? 6 : 4,
            bounces: 0, life: 1.8, trail: [], breaksBrick: true
          });
        }
      }
    }

    _updateOpenWorldWater(dt) {
      const g = this.game;
      const p = g.player;
      const st = g.stage;
      const TS = window.NOPANG_DATA.TILE_SIZE;
      const activeRune = g.overworld ? g.overworld.equippedBadgeId : 'wind';

      const spd = activeRune === 'wind' ? 285 : 245;
      let mx = 0, my = 0;
      if (g.keys.left) mx -= 1;
      if (g.keys.right) mx += 1;
      if (g.keys.up) my -= 1;
      if (g.keys.down) my += 1;
      if (mx !== 0) p.facing = mx > 0 ? 1 : -1;

      p.vx += (mx * spd - p.vx) * Math.min(1, dt * 6.5);
      const targetVy = my !== 0 ? my * spd : 52; // Gentle natural sink when idle
      p.vy += (targetVy - p.vy) * Math.min(1, dt * 5.2);
      if (g._justPressed('jump')) {
        p.vy = -360;
        g.audio.play('jump', 0.35);
        g._spawnParticles(p.x + p.w / 2, p.y + p.h, '#bae6fd', 5, 110);
      }

      // Ambient rising underwater air bubbles
      this.openBubbleTimer -= dt;
      if (this.openBubbleTimer <= 0) {
        this.openBubbleTimer = 0.22;
        g.particles.push({
          x: p.x + p.w / 2 + (Math.random() - 0.5) * 16,
          y: p.y + 10,
          vx: (Math.random() - 0.5) * 28,
          vy: -85 - Math.random() * 45,
          r: 2.5 + Math.random() * 2.5,
          color: 'rgba(196, 240, 255, 0.75)',
          life: 0.75, maxLife: 0.75
        });
      }

      const minX = g.bossActive ? st.bossArenaMinX + 8 : 8;
      const maxX = g.bossActive ? st.bossArenaMaxX - p.w - 8 : st.width * TS - p.w - 8;
      const minY = g.bossActive && st.bossArenaMinY != null ? st.bossArenaMinY + 8 : 8;
      const maxY = g.bossActive && st.bossArenaMaxY != null ? st.bossArenaMaxY - p.h - 8 : st.height * TS - p.h - 8;

      p.x = Math.max(minX, Math.min(maxX, p.x + p.vx * dt));
      g._resolvePlayerX(false);
      const prevBottom = p.y + p.h;
      p.y = Math.max(minY, Math.min(maxY, p.y + p.vy * dt));
      p.onGround = false;
      g._resolvePlayerY(prevBottom, false, 1);
      p.animTime += dt * 6;

      // Guard in water
      if (g._justPressed('guard') && p.parryCooldown <= 0) {
        p.isGuarding = true;
        p.justGuardTimer = activeRune === 'aegis' ? 0.30 : 0.22;
        p.parryCooldown = 0.36;
        p.guardExpand = 0.35;
      } else if (g.keys.guard) {
        p.isGuarding = true;
        p.guardExpand = Math.min(1.05, p.guardExpand + dt * 12);
      } else {
        p.isGuarding = false;
        p.guardExpand = 0;
      }

      // Slash in water = Hydro-Lance Spear Thrust (pierces foes + shatters underwater cracked walls t===3!)
      if (g._justPressed('slash') && p.slashCooldown <= 0) {
        const sword = g.getSword();
        p.slashCooldown = 0.26;
        p.slashTimer = 0.20;
        const dir = p.facing || 1;
        g.audio.playCombat('slash_combo', 1);
        g.vfx.spawnSlash(p.x + p.w / 2, p.y + p.h * 0.46, dir, 1, g.rpg.swordTier, false);
        g.projectiles.push({
          fromPlayer: true, kind: 'sword_wave', tier: g.rpg.swordTier,
          x: dir > 0 ? p.x + p.w : p.x - 48,
          y: p.y + 16, w: 48, h: 28,
          vx: dir * 680, vy: 0,
          dmg: sword.atk + 1, pierce: true, hitBoss: false, life: 0.42,
          bounces: 0, trail: [], breaksBrick: true
        });
      }

      // Magic in water
      if (g._justPressed('magic') && g.rpg.magicCount > 0 && p.magicCooldown <= 0) {
        g.rpg.magicCount--;
        p.magicCooldown = 0.55;
        const dir = p.facing || 1;
        g.audio.play('fireball', 0.6);
        g.projectiles.push({
          fromPlayer: true, kind: 'fireball',
          x: dir > 0 ? p.x + p.w : p.x - 32,
          y: p.y + 18, w: 32, h: 32,
          vx: dir * 600, vy: 0,
          dmg: activeRune === 'hellfire' ? 5 : 4,
          bounces: 0, life: 1.6, trail: [], breaksBrick: true
        });
      }
    }

    // === WYVERN MOUNTED HORIZONTAL SHOOT-'EM-UP CONTROLLER ===
    _updateWyvernShooter(dt) {
      const g = this.game;
      const p = g.player;
      const st = g.stage;
      const TS = window.NOPANG_DATA.TILE_SIZE;
      const activeRune = g.overworld ? g.overworld.equippedBadgeId : 'wind';

      const scrollSpeed = g.bossActive ? 0 : (st.shooterSpeed || 195);
      if (!g.bossActive && !g._stageCleared) {
        const maxCam = Math.max(0, st.width * TS - 1280);
        g.camX = Math.min(maxCam, g.camX + scrollSpeed * dt);
        this.shooterScrollX = g.camX;
      }

      // 8-way responsive flight controls (left/right/up/down or jump=up)
      const spd = (activeRune === 'wind' ? 430 : 370);
      let mx = 0, my = 0;
      if (g.keys.left) mx -= 1;
      if (g.keys.right) mx += 1;
      if (g.keys.up || g.keys.jump) my -= 1;
      if (g.keys.down) my += 1;
      if (mx !== 0 && my !== 0) { mx *= 0.707; my *= 0.707; }

      p.vx = mx * spd + scrollSpeed;
      p.vy = my * spd;
      p.facing = 1;
      p.onGround = false;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      // Clamp neatly inside active flight screen
      const minX = g.camX + 42;
      const maxX = g.camX + 1280 - p.w - 64;
      p.x = Math.max(minX, Math.min(maxX, p.x));
      p.y = Math.max(58, Math.min(720 - p.h - 68, p.y));
      p.animTime += dt * 10;

      // Guard = Barrel-Roll Bullet Parry/Deflect (turns enemy bullets into golden homing counter-bolts!)
      if (g._justPressed('guard') && this.barrelRollCooldown <= 0) {
        this.barrelRollTimer = activeRune === 'aegis' ? 0.45 : 0.34;
        this.barrelRollCooldown = 0.75;
        p.invuln = Math.max(p.invuln, this.barrelRollTimer);
        g.audio.playCombat('guard_clang');
        g.vfx.spawnGuardBlock(p.x + p.w / 2, p.y + p.h / 2, 1);
      }
      if (this.barrelRollTimer > 0) {
        for (const pr of g.projectiles) {
          if (!pr.fromPlayer && Math.hypot(pr.x - (p.x + p.w / 2), pr.y - (p.y + p.h / 2)) < 96) {
            pr.fromPlayer = true;
            pr.kind = 'sword_wave';
            pr.vx = 780;
            pr.vy = (Math.random() - 0.5) * 90;
            pr.dmg = 5;
            pr.life = 2.0;
            g.stageParryCount++;
            g.audio.playCombat('parry');
            g.vfx.spawnPopup(pr.x, pr.y - 16, '배럴롤 반사! ★', '#ffe066', 'crit');
          }
        }
      }

      // Special Command Combo in Wyvern Shooter: ▲ -> ▼ -> 공격 = 7-Way Dragon Eclipse Barrage!
      if (g._justPressed('slash') && g._consumeCommandCombo && g._consumeCommandCombo(['up', 'down']) && (p.specialCooldown || 0) <= 0) {
        p.specialCooldown = 2.0;
        this.shooterFireCooldown = 0.25;
        g.audio.playCombat('thunder');
        g._shake(0.24, 10);
        g.hitStop = 0.045;
        g.vfx.zoomPulse = Math.max(g.vfx.zoomPulse || 0, 0.20);
        g.vfx.spawnPopup(p.x + p.w / 2, p.y - 26, '🐉 특화기: 와이번 일식 브레스! ★', '#ffe066', 'crit');
        for (let k = -3; k <= 3; k++) {
          g.projectiles.push({
            fromPlayer: true,
            kind: 'sword_wave',
            tier: 3,
            x: p.x + p.w + 16,
            y: p.y + 18 + k * 14,
            w: 44, h: 20,
            vx: 880, vy: k * 95,
            dmg: (g.rpg.swordTier >= 3 ? 5 : 4) + (activeRune === 'hellfire' ? 1 : 0),
            pierce: true,
            life: 1.6, bounces: 0, trail: []
          });
        }
      }

      // Slash (hold or tap) = Rapid Dragon-Flame / Silver Lance Shot!
      if ((g.keys.slash || g._justPressed('slash')) && this.shooterFireCooldown <= 0) {
        const tier = g.rpg.swordTier || 1;
        this.shooterFireCooldown = tier >= 3 ? 0.14 : 0.17;
        const dmg = (tier >= 3 ? 3 : 2) + (activeRune === 'hellfire' ? 1 : 0);
        g.audio.play('fireball', 0.35);
        g.projectiles.push({
          fromPlayer: true,
          kind: 'sword_wave',
          x: p.x + p.w + 14,
          y: p.y + 20,
          w: 36, h: 16,
          vx: 840, vy: 0,
          dmg, life: 1.5, bounces: 0, trail: []
        });
        if (tier >= 2) {
          // Spread wing bolts!
          for (const svy of [-125, 125]) {
            g.projectiles.push({
              fromPlayer: true,
              kind: 'sword_wave',
              x: p.x + p.w + 6,
              y: p.y + 24,
              w: 24, h: 12,
              vx: 790, vy: svy,
              dmg: Math.max(1, dmg - 1), life: 1.2, bounces: 0, trail: []
            });
          }
        }
      }

      // Magic = Dragon Nova Piercing Barrage!
      if (g._justPressed('magic') && g.rpg.magicCount > 0 && p.magicCooldown <= 0) {
        g.rpg.magicCount--;
        p.magicCooldown = 0.65;
        g.audio.playCombat('thunder');
        g._shake(0.24, 9);
        for (let k = -2; k <= 2; k++) {
          g.projectiles.push({
            fromPlayer: true,
            kind: 'fireball',
            x: p.x + p.w + 12,
            y: p.y + 18 + k * 24,
            w: 34, h: 34,
            vx: 760, vy: k * 75,
            dmg: activeRune === 'hellfire' ? 6 : 4,
            bounces: 0, life: 2.0, trail: []
          });
        }
      }

      // Check Ring Boost / Bonus Gates
      for (const rg of this.rings) {
        if (rg.collected) continue;
        if (Math.hypot((p.x + p.w / 2) - rg.x, (p.y + p.h / 2) - rg.y) < rg.r + 28) {
          rg.collected = true;
          g.rpg.score += 350;
          g.rpg.gold += 10;
          g.audio.play('coin', 0.7);
          g.vfx.spawnPopup(rg.x, rg.y - 26, '링 통과! +350', '#7ef2ff', 'crit');
          g._spawnParticles(rg.x, rg.y, '#7ef2ff', 16, 220);
        }
      }
    }

    // === AUTOSCROLL CHASE CONTROLLER (KRAKEN TENTACLE / HELLFORGE CRUSHER / AVALANCHE) ===
    _updateAutoscrollChase(dt) {
      const g = this.game;
      const p = g.player;
      const st = g.stage;
      const TS = window.NOPANG_DATA.TILE_SIZE;
      if (g.bossActive || g._stageCleared) return;

      const chaseSpd = st.chaseSpeed || 168;
      const maxCam = Math.max(0, (st.bossTriggerX || st.goalX || st.width * TS) - 420);
      if (g.camX < maxCam) {
        g.camX = Math.min(maxCam, g.camX + chaseSpd * dt);
      }
      this.chaseWallX = g.camX + 44;

      // Push player gently forward if lagging, hurt if crushed by the pursuing hazard wall
      if (p.x < this.chaseWallX + 18) {
        g._hurtPlayer(1);
        p.x = this.chaseWallX + 82;
        p.vx = Math.max(p.vx, 280);
        p.vy = -420;
      }
    }

    // === GRAVITY FLIP GATES (WORLD 6) ===
    _updateGravityGates() {
      const g = this.game;
      const p = g.player;
      if (this.gravityFlipCooldown > 0) return;
      for (const gt of this.gravityGates) {
        if (p.x + p.w > gt.x && p.x < gt.x + gt.w && p.y + p.h > gt.y && p.y < gt.y + gt.h) {
          const nextDir = gt.targetDir !== 0 ? gt.targetDir : -this.gravityDir;
          if (nextDir !== this.gravityDir) {
            this.gravityDir = nextDir;
            this.gravityFlipCooldown = 0.65;
            p.vy = nextDir * 120;
            p.onGround = false;
            g.audio.play('waypoint', 0.65);
            g._shake(0.14, 5);
            g.vfx.spawnPopup(p.x + p.w / 2, p.y, nextDir < 0 ? '🌀 천장 중력!' : '🌀 정상 중력!', '#c084fc', 'crit');
          }
        }
      }
    }

    // === WORLD-SPACE RENDERING FOR MOVING PLATFORMS, RINGS, CHASE WALL, GRAVITY GATES, RISING HAZARD ===
    renderWorldOverlay(ctx, time) {
      const g = this.game;
      const st = g.stage;
      if (!st) return;

      // 1. Dynamic Moving / Orbit / Crumble / Blink / Phase Platforms
      for (const pl of this.platforms) {
        if (pl.x + pl.w < g.camX - 120 || pl.x > g.camX + 1400) continue;
        if (pl.y + pl.h < g.camY - 120 || pl.y > g.camY + 840) continue;
        ctx.save();
        if (pl.kind === 'orbit') {
          // Draw faint clockwork chain from orbit center to platform
          ctx.strokeStyle = 'rgba(220, 155, 68, 0.36)';
          ctx.lineWidth = 3;
          ctx.setLineDash([6, 6]);
          ctx.beginPath();
          ctx.moveTo(pl.baseX + pl.w / 2, pl.baseY + pl.h / 2);
          ctx.lineTo(pl.x + pl.w / 2, pl.y + pl.h / 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = '#c98a38';
          ctx.beginPath(); ctx.arc(pl.baseX + pl.w / 2, pl.baseY + pl.h / 2, 10, 0, Math.PI * 2); ctx.fill();
        }
        const shakeX = (pl.kind === 'crumble' && pl.crumbleState === 'shaking') ? Math.sin(time * 72) * 3.5 : 0;
        const alpha = !pl.solid ? 0.22 : (pl.blinkWarn ? (0.45 + 0.5 * Math.sin(time * 28)) : 1.0);
        ctx.globalAlpha = alpha;
        const px = pl.x + shakeX, py = pl.y;

        let fillA = '#3b2b52', fillB = '#1d142c', stroke = '#e3b24e';
        if (pl.kind === 'crumble') { fillA = '#5c4b51'; fillB = '#2b2024'; stroke = '#f97316'; }
        else if (pl.kind === 'blink') { fillA = '#1a4c6e'; fillB = '#0d2238'; stroke = '#5ceeff'; }
        else if (pl.kind === 'orbit') { fillA = '#63331b'; fillB = '#2e1309'; stroke = '#fb923c'; }
        else if (pl.kind === 'phase') {
          if (pl.phaseGroup === 0) { fillA = '#7f1d1d'; fillB = '#3b0a0a'; stroke = '#ff5c72'; }
          else { fillA = '#155e75'; fillB = '#082f49'; stroke = '#38bdf8'; }
        }
        const gr = ctx.createLinearGradient(px, py, px, py + pl.h);
        gr.addColorStop(0, fillA); gr.addColorStop(1, fillB);
        ctx.fillStyle = gr;
        ctx.strokeStyle = stroke;
        ctx.lineWidth = pl.solid ? 2.4 : 1.5;
        if (!pl.solid) ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.roundRect(px, py, pl.w, pl.h, 6);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
        // Gothic rivet / rune gleam on solid platforms
        if (pl.solid) {
          ctx.fillStyle = stroke;
          ctx.fillRect(px + 8, py + 4, pl.w - 16, 2.5);
        }
        ctx.restore();
      }

      // 2. Wyvern Shooter Boost Rings
      for (const rg of this.rings) {
        if (rg.collected || rg.x < g.camX - 80 || rg.x > g.camX + 1360) continue;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = '#7ef2ff';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(rg.x, rg.y, 16, rg.r, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#ffe066';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(rg.x, rg.y, 11, rg.r - 8, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 3. Gravity Flip Gates (World 6)
      for (const gt of this.gravityGates) {
        if (gt.x < g.camX - 100 || gt.x > g.camX + 1380) continue;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const gg = ctx.createLinearGradient(gt.x, gt.y, gt.x + gt.w, gt.y);
        gg.addColorStop(0, 'rgba(167, 139, 250, 0.12)');
        gg.addColorStop(0.5, `rgba(192, 132, 252, ${0.42 + 0.18 * Math.sin(time * 5)})`);
        gg.addColorStop(1, 'rgba(167, 139, 250, 0.12)');
        ctx.fillStyle = gg;
        ctx.fillRect(gt.x, gt.y, gt.w, gt.h);
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(gt.x + 2, gt.y, gt.w - 4, gt.h);
        ctx.fillStyle = '#fae8ff';
        ctx.font = '900 18px "Malgun Gothic", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(gt.targetDir < 0 ? '▲' : (gt.targetDir > 0 ? '▼' : '⇅'), gt.x + gt.w / 2, gt.y + gt.h / 2);
        ctx.restore();
      }

      // 4. Autoscroll Giant Left Pursuer Wall (Kraken Tentacles / Hellforge Crusher / Blizzard Avalanche)
      if (this.mode === 'autoscroll_chase' && !g.bossActive) {
        const wx = this.chaseWallX;
        const theme = st.theme;
        ctx.save();
        const wg = ctx.createLinearGradient(wx - 120, 0, wx + 36, 0);
        if (theme === 'blood_sea') {
          wg.addColorStop(0, 'rgba(42, 8, 22, 0.96)'); wg.addColorStop(0.7, 'rgba(155, 22, 54, 0.85)'); wg.addColorStop(1, 'rgba(220, 48, 86, 0)');
        } else if (theme === 'frost_necropolis') {
          wg.addColorStop(0, 'rgba(18, 42, 68, 0.96)'); wg.addColorStop(0.7, 'rgba(126, 212, 255, 0.85)'); wg.addColorStop(1, 'rgba(220, 248, 255, 0)');
        } else {
          wg.addColorStop(0, 'rgba(38, 10, 6, 0.96)'); wg.addColorStop(0.7, 'rgba(234, 88, 12, 0.85)'); wg.addColorStop(1, 'rgba(255, 196, 64, 0)');
        }
        ctx.fillStyle = wg;
        ctx.fillRect(wx - 140, g.camY, 180, 720);
        // Animated jagged spikes / tentacles / saw teeth along the leading edge
        ctx.fillStyle = theme === 'frost_necropolis' ? '#bae6fd' : (theme === 'blood_sea' ? '#be123c' : '#f97316');
        for (let y = g.camY; y < g.camY + 720; y += 52) {
          const jag = Math.sin(time * 9 + y * 0.08) * 18;
          ctx.beginPath();
          ctx.moveTo(wx - 20, y);
          ctx.lineTo(wx + 24 + jag, y + 26);
          ctx.lineTo(wx - 20, y + 52);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // 5. Vertical Spire Rising Hazard Tide (Lava / Storm Cloud / Frost Fog)
      if (this.mode === 'vertical_spire' && st.risingHazard) {
        const hy = this.risingHazardY;
        ctx.save();
        const isLava = st.theme === 'hellforge';
        const isFrost = st.theme === 'frost_necropolis';
        const hg = ctx.createLinearGradient(0, hy - 26, 0, hy + 180);
        if (isLava) {
          hg.addColorStop(0, 'rgba(255, 224, 110, 0.92)'); hg.addColorStop(0.3, 'rgba(255, 78, 20, 0.92)'); hg.addColorStop(1, 'rgba(120, 14, 6, 0.98)');
        } else if (isFrost) {
          hg.addColorStop(0, 'rgba(196, 244, 255, 0.88)'); hg.addColorStop(0.35, 'rgba(56, 189, 248, 0.86)'); hg.addColorStop(1, 'rgba(15, 38, 72, 0.96)');
        } else {
          hg.addColorStop(0, 'rgba(216, 180, 254, 0.88)'); hg.addColorStop(0.35, 'rgba(109, 40, 217, 0.86)'); hg.addColorStop(1, 'rgba(24, 12, 48, 0.96)');
        }
        ctx.fillStyle = hg;
        ctx.fillRect(g.camX, hy, 1280, 260);
        ctx.restore();
      }
      // 6. Open-World Sky Zone Boundary Line (only for worlds with Sky Shooting)
      if (this.mode === 'open_world' && st.openWorld && st.openWorld.hasSky) {
        const by = st.openWorld.skyLineY;
        if (by > g.camY - 40 && by < g.camY + 760) {
          ctx.save();
          ctx.strokeStyle = 'rgba(126, 242, 255, 0.36)';
          ctx.lineWidth = 2;
          ctx.setLineDash([12, 10]);
          ctx.beginPath();
          ctx.moveTo(g.camX, by);
          ctx.lineTo(g.camX + 1280, by);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.font = 'bold 13px "Malgun Gothic", sans-serif';
          ctx.textAlign = 'left';
          ctx.fillStyle = 'rgba(180, 248, 255, 0.72)';
          const step = 640;
          const startX = Math.floor(g.camX / step) * step;
          for (let x = startX; x < g.camX + 1280 + step; x += step) {
            ctx.fillText('▲ 하늘 슈팅 구역 (와이번 탑승)', x + 20, by - 10);
            ctx.fillText('▼ 지상 액션 구역', x + 20, by + 20);
          }
          ctx.restore();
        }
      }
    }

    // Render Obsidian Storm Wyvern mount beneath Nopang during wyvern_shooter or open-world sky mode
    renderWyvernMount(ctx, p, time, images) {
      const cx = p.x + p.w / 2;
      const cy = p.y + p.h * 0.65;
      const flap = Math.sin(time * 13);
      const facing = p.facing || 1;
      ctx.save();
      ctx.translate(cx - facing * 10, cy + 12);
      ctx.scale(facing, 1);
      if (this.barrelRollTimer > 0) {
        const spin = Math.sin(this.barrelRollTimer * 28);
        ctx.scale(1, Math.max(0.25, Math.abs(spin)));
      }
      if (images && images.mount_wyvern) {
        ctx.drawImage(images.mount_wyvern, -76, -54 + flap * 4, 152, 108);
      } else {
        // High-craft dark gothic procedural obsidian Wyvern mount fallback
        // Back wing
        ctx.fillStyle = '#3b1024';
        ctx.strokeStyle = '#ff6b4a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-12, -4);
        ctx.quadraticCurveTo(-48, -56 + flap * 24, -74, -22 + flap * 32);
        ctx.lineTo(-28, 8);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Sleek dragon body & spiked tail
        ctx.fillStyle = '#1f162a';
        ctx.strokeStyle = '#d4a644';
        ctx.beginPath();
        ctx.ellipse(0, 6, 46, 18, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        // Dragon head & glowing cyan-orange eye
        ctx.beginPath();
        ctx.moveTo(32, -4); ctx.lineTo(66, -12); ctx.lineTo(58, 12); ctx.lineTo(30, 12);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#5ceeff';
        ctx.beginPath(); ctx.arc(52, -4, 3.5, 0, Math.PI * 2); ctx.fill();
        // Front wing
        ctx.fillStyle = '#581326';
        ctx.beginPath();
        ctx.moveTo(-4, 2);
        ctx.quadraticCurveTo(-24, -48 - flap * 26, -64, -12 - flap * 34);
        ctx.lineTo(-16, 16);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }
  }

  window.NOPANG_STAGE_MODES = {
    STAGE_MODE_META,
    NopangStageModeController
  };
})();
