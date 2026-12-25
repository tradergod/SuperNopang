// Super Nopang: Eclipse Wonderland — Super Mario Wonder x Diablo II Interactive 2D World Map (v0.9.0)
// Two-Tier Playable Atlas:
//   1) 'realm' mode: Playable Free-Roam Diablo Stage Map where Nopang physically walks along cobblestone rune paths
//      between 6 non-linear branching stage nodes + the Ancient Rune Shrine (Mario Wonder Badges in Diablo style!).
//   2) 'continent' mode: 6-Realm Dark Gothic Continent Atlas with >=80% star unlock & Easy-First Navigator.

(function () {
  'use strict';

  const CONTINENT_LINKS = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 5], [4, 5]];

  // Branching Mario-Wonder / Mario-World stage graph inside each Realm (6 stages + 1 Forge/Rune Shrine)
  // Node indices: 0=X-1, 1=X-2(lower), 2=X-3(upper), 3=X-4(crossroads), 4=X-5(spire), 5=X-6(boss), 6=Shrine
  const REALM_LINKS = [
    [0, 6], [0, 1], [6, 2], [6, 1], [1, 3], [2, 3], [3, 4], [3, 5], [4, 5]
  ];

  // Exact painted landmark coordinates on diablo_worldmap_w1..w6.jpg (1280x720)
  const REALM_LAYOUTS = {
    1: [
      { x: 255, y: 512, diff: 1, tag: '성문 입구' },
      { x: 715, y: 545, diff: 2, tag: '하단 분기 · 지하묘지' },
      { x: 585, y: 228, diff: 2, tag: '상단 분기 · 대성당' },
      { x: 745, y: 355, diff: 3, tag: '중앙 교차로' },
      { x: 918, y: 224, diff: 4, tag: '통곡의 종탑' },
      { x: 1115, y: 425, diff: 5, tag: '우두머리 성채', isBoss: true },
      { x: 448, y: 398, diff: 0, tag: '고대 룬 성소', isShrine: true }
    ],
    2: [
      { x: 204, y: 512, diff: 2, tag: '하늘 성문' },
      { x: 562, y: 540, diff: 3, tag: '하단 분기 · 벼락 첨탑' },
      { x: 618, y: 250, diff: 3, tag: '상단 분기 · 비룡 둥지' },
      { x: 780, y: 366, diff: 4, tag: '구름 교차로' },
      { x: 895, y: 224, diff: 4, tag: '폭풍 감시탑' },
      { x: 1085, y: 425, diff: 5, tag: '용왕 성채', isBoss: true },
      { x: 405, y: 336, diff: 0, tag: '고대 룬 성소', isShrine: true }
    ],
    3: [
      { x: 210, y: 380, diff: 2, tag: '침몰 항구 문' },
      { x: 530, y: 502, diff: 3, tag: '하단 분기 · 혈산호 해구' },
      { x: 540, y: 224, diff: 3, tag: '상단 분기 · 수몰 수도원' },
      { x: 756, y: 376, diff: 4, tag: '심해 광장 교차로' },
      { x: 904, y: 212, diff: 4, tag: '유령 등대' },
      { x: 1118, y: 392, diff: 5, tag: '크라켄 신전', isBoss: true },
      { x: 380, y: 392, diff: 0, tag: '고대 룬 성소', isShrine: true }
    ],
    4: [
      { x: 208, y: 578, diff: 3, tag: '강철 주조소 문' },
      { x: 695, y: 575, diff: 4, tag: '하단 분기 · 용암 용광로' },
      { x: 552, y: 232, diff: 4, tag: '상단 분기 · 거대 태엽관' },
      { x: 764, y: 344, diff: 4, tag: '태엽 중앙 광장' },
      { x: 894, y: 214, diff: 5, tag: '증기 화로 탑' },
      { x: 1104, y: 418, diff: 5, tag: '기계 지옥 성채', isBoss: true },
      { x: 438, y: 412, diff: 0, tag: '고대 룬 성소', isShrine: true }
    ],
    5: [
      { x: 255, y: 502, diff: 3, tag: '설원 성채 입구' },
      { x: 636, y: 630, diff: 4, tag: '하단 분기 · 빙하 납골당' },
      { x: 518, y: 226, diff: 4, tag: '상단 분기 · 얼음 대성당' },
      { x: 702, y: 368, diff: 4, tag: '서리 십자로' },
      { x: 894, y: 248, diff: 5, tag: '수정 서리 첨탑' },
      { x: 1115, y: 446, diff: 5, tag: '리치 군주 성채', isBoss: true },
      { x: 374, y: 405, diff: 0, tag: '고대 룬 성소', isShrine: true }
    ],
    6: [
      { x: 202, y: 520, diff: 4, tag: '성좌 차원문' },
      { x: 562, y: 590, diff: 4, tag: '하단 분기 · 중력 균열' },
      { x: 528, y: 222, diff: 4, tag: '상단 분기 · 부서진 천문대' },
      { x: 735, y: 384, diff: 5, tag: '천구 교차로' },
      { x: 858, y: 216, diff: 5, tag: '쌍둥이 일식 첨탑' },
      { x: 1088, y: 368, diff: 5, tag: '공허의 일식 성채', isBoss: true },
      { x: 386, y: 376, diff: 0, tag: '고대 룬 성소', isShrine: true }
    ]
  };

  // Mario Wonder Badges re-imagined as Diablo Ancient Rune Badges!
  const RUNE_BADGES = [
    {
      id: 'wind',
      icon: '⚡',
      name: '질풍의 룬',
      type: '기동 룬',
      color: '#5ceeff',
      desc: '이동속도 +18% · 점프력 +8% (스피드런·공중 돌파)'
    },
    {
      id: 'aegis',
      icon: '🛡',
      name: '철벽의 룬',
      type: '수호 룬',
      color: '#ffd86b',
      desc: '저스트 패리 판정 +50% · 시작 시 실버 보호막 부여'
    },
    {
      id: 'blood',
      icon: '🩸',
      name: '흡혈의 룬',
      type: '생존 룬',
      color: '#ff5c72',
      desc: '적 4마리 처치마다 생명력 +1 회복 (장기전·탐색)'
    },
    {
      id: 'hellfire',
      icon: '🔥',
      name: '지옥불의 룬',
      type: '비술 룬',
      color: '#ff9642',
      desc: '시작 마법 +3회 충전 · 화염/번개 피해 +35% 강화'
    }
  ];

  const BADGE_STORAGE_KEY = 'super_nopang_rune_badge_v1';

  function tr(key, params) {
    return window.NOPANG_I18N ? window.NOPANG_I18N.t(key, params) : key;
  }

  class NopangOverworld {
    constructor(game) {
      this.game = game;
      this.canvas = document.getElementById('overworld-canvas');
      this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
      this.mode = 'realm'; // 'realm' (Free-roam Mario Wonder map) | 'continent' (6-world Atlas)
      this.selectedWorldId = 1;
      this.activeNodeIdx = 0; // 0..5 stage, 6 shrine
      this.selectedStageIdx = 0;
      this.hoverIdx = -1;
      this.shakeIdx = -1;
      this.shakeTimer = 0;
      this.unlockBannerText = '';
      this.unlockBannerTimer = 0;
      this.comets = [];
      this.realmComets = [];
      this.mapDust = [];
      this.equippedBadgeId = this._loadBadge();

      // Live walking Nopang avatar state on the Realm Map
      this.avatar = { x: 255, y: 512, tx: 255, ty: 512, facing: 1, walking: false, stepTimer: 0 };

      this._bound = false;
      this._bindEvents();
      if (window.NOPANG_I18N) {
        window.NOPANG_I18N.onLocaleChange(() => this._renderDrawer());
      }
    }

    _loadBadge() {
      try {
        const saved = localStorage.getItem(BADGE_STORAGE_KEY);
        if (saved && RUNE_BADGES.some(b => b.id === saved)) return saved;
      } catch (_) {}
      return 'wind';
    }

    getEquippedBadge() {
      return RUNE_BADGES.find(b => b.id === this.equippedBadgeId) || RUNE_BADGES[0];
    }

    equipBadge(badgeId) {
      if (!RUNE_BADGES.some(b => b.id === badgeId)) return;
      this.equippedBadgeId = badgeId;
      try { localStorage.setItem(BADGE_STORAGE_KEY, badgeId); } catch (_) {}
      if (this.game.audio) this.game.audio.play('runeEquip', 0.72);
      this._renderDrawer();
    }

    _getRealmLayout(worldId) {
      return REALM_LAYOUTS[worldId] || REALM_LAYOUTS[1];
    }

    _worldDisplayName(w) {
      const name = tr(`overworld.worlds.w${w.id}`) || w.name;
      return tr('overworld.worldLabel', { index: w.id, name });
    }

    _worldShortName(w) {
      const name = tr(`overworld.worlds.w${w.id}`) || w.name;
      return `${w.id}세계 · ${name}`;
    }

    _snapAvatarToNode(nodeIdx) {
      const layout = this._getRealmLayout(this.selectedWorldId);
      const nd = layout[nodeIdx] || layout[0];
      this.avatar.x = nd.x;
      this.avatar.y = nd.y;
      this.avatar.tx = nd.x;
      this.avatar.ty = nd.y;
      this.avatar.walking = false;
    }

    _isRealmNodeUnlocked(nodeIdx) {
      if (nodeIdx === 6) return true; // Ancient Rune Shrine is always accessible!
      const wp = this.game.worldProgress;
      if (!wp) return true;
      const stages = wp.getWorldStages(this.selectedWorldId);
      const st = stages[nodeIdx];
      return st ? wp.isStageUnlocked(st) : false;
    }

    _stageUnlockHint(nodeIdx) {
      const w = this.selectedWorldId;
      if (nodeIdx === 1 || nodeIdx === 2) return `${w}-1 클리어 시 상단·하단 분기(${w}-2 · ${w}-3) 동시 개방`;
      if (nodeIdx === 3) return `${w}-2 또는 ${w}-3 중 1곳 클리어 시 개방`;
      if (nodeIdx === 4 || nodeIdx === 5) return `${w}-4 클리어 시 ${w}-5 · ${w}-6 동시 개방`;
      return '';
    }

    walkToNode(nodeIdx, deployIfAlreadyThere = false) {
      const layout = this._getRealmLayout(this.selectedWorldId);
      const nd = layout[nodeIdx];
      if (!nd) return;
      if (!this._isRealmNodeUnlocked(nodeIdx)) {
        this.shakeIdx = nodeIdx;
        this.shakeTimer = 0.42;
        this.lockedPreviewIdx = nodeIdx;
        if (this.game.audio) this.game.audio.play('block', 0.65);
        this._renderDrawer();
        return;
      }
      this.lockedPreviewIdx = -1;
      if (deployIfAlreadyThere && this.activeNodeIdx === nodeIdx && !this.avatar.walking) {
        if (nd.isShrine) {
          if (this.game.audio) this.game.audio.play('runeEquip', 0.5);
        } else {
          this.deploySelected();
        }
        return;
      }
      this.activeNodeIdx = nodeIdx;
      if (!nd.isShrine) {
        const stages = this.game.worldProgress.getWorldStages(this.selectedWorldId);
        const st = stages[nodeIdx];
        if (st) this.selectedStageIdx = window.NOPANG_DATA.STAGES.indexOf(st);
      }
      this.avatar.tx = nd.x;
      this.avatar.ty = nd.y;
      if (Math.hypot(this.avatar.tx - this.avatar.x, this.avatar.ty - this.avatar.y) > 4) {
        this.avatar.facing = this.avatar.tx >= this.avatar.x ? 1 : -1;
        this.avatar.walking = true;
      } else {
        this.avatar.walking = false;
      }
      if (this.game.audio) this.game.audio.play(nd.isShrine ? 'runeEquip' : 'mapStep', 0.65);
      this._renderDrawer();
    }

    setMode(mode, worldId = null) {
      if (worldId !== null) this.selectedWorldId = worldId;
      const wp = this.game.worldProgress;
      if (mode === 'realm' && wp && !wp.isWorldUnlocked(this.selectedWorldId)) {
        this.mode = 'continent';
      } else {
        this.mode = mode;
      }
      if (this.mode === 'realm') {
        this._autoSelectStageForWorld(this.selectedWorldId);
        this._snapAvatarToNode(this.activeNodeIdx);
        if (this.game.audio) this.game.audio.play('waypoint', 0.6);
      } else {
        if (this.game.audio) this.game.audio.play('coin', 0.45);
      }
      this._syncTopBar();
      this._renderDrawer();
    }

    _syncTopBar() {
      const modeBtn = document.getElementById('btn-overworld-mode');
      const titleEl = document.getElementById('overworld-header-title');
      const defs = window.NOPANG_WORLDS.WORLD_DEFS;
      const w = defs.find(d => d.id === this.selectedWorldId) || defs[0];
      if (modeBtn) {
        modeBtn.textContent = this.mode === 'realm' ? '🗺 대륙 아틀라스 (6세계)' : `🧭 ${w.id}세계 지도 입장`;
      }
      if (titleEl) {
        titleEl.textContent = this.mode === 'realm'
          ? `${this._worldDisplayName(w)} · 자유이동 맵`
          : tr('overworld.headerTitle');
      }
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
        if (this.mode === 'continent') {
          const defs = window.NOPANG_WORLDS.WORLD_DEFS;
          this.hoverIdx = defs.findIndex(w => Math.hypot(pt.x - w.nx, pt.y - w.ny) < 74);
        } else {
          const layout = this._getRealmLayout(this.selectedWorldId);
          this.hoverIdx = layout.findIndex(n => Math.hypot(pt.x - n.x, pt.y - n.y) < 58);
        }
      });
      this.canvas.addEventListener('pointerup', (e) => {
        const pt = toCanvas(e);
        if (this.mode === 'continent') {
          const defs = window.NOPANG_WORLDS.WORLD_DEFS;
          const idx = defs.findIndex(w => Math.hypot(pt.x - w.nx, pt.y - w.ny) < 74);
          if (idx < 0) return;
          const clickedId = defs[idx].id;
          if (this.selectedWorldId === clickedId && this.game.worldProgress.isWorldUnlocked(clickedId)) {
            this.setMode('realm', clickedId);
          } else {
            this.selectWorld(clickedId);
          }
        } else {
          const layout = this._getRealmLayout(this.selectedWorldId);
          const idx = layout.findIndex(n => Math.hypot(pt.x - n.x, pt.y - n.y) < 58);
          if (idx < 0) return;
          this.walkToNode(idx, true);
        }
      });
    }

    _autoSelectStageForWorld(worldId) {
      const wp = this.game.worldProgress;
      if (!wp) return;
      const stages = wp.getWorldStages(worldId);
      if (!stages.length) return;
      let localIdx = stages.findIndex(st => wp.isStageUnlocked(st) && wp.getStageStars(st.code).filter(Boolean).length === 0);
      if (localIdx < 0) localIdx = stages.findIndex(st => wp.isStageUnlocked(st) && wp.getStageStars(st.code).filter(Boolean).length < 3);
      if (localIdx < 0) localIdx = 0;
      this.activeNodeIdx = localIdx;
      this.lockedPreviewIdx = -1;
      const idx = window.NOPANG_DATA.STAGES.indexOf(stages[localIdx]);
      if (idx >= 0) this.selectedStageIdx = idx;
    }

    open(focusWorldId = null, newlyUnlockedIds = null, realmClearInfo = null) {
      const ov = document.getElementById('overlay-overworld');
      if (!ov) return;
      if (this._autoWalkTimer) { clearTimeout(this._autoWalkTimer); this._autoWalkTimer = null; }
      if (newlyUnlockedIds && newlyUnlockedIds.length) {
        const firstNew = newlyUnlockedIds[0];
        this.selectedWorldId = firstNew;
        this.mode = 'continent';
        const defs = window.NOPANG_WORLDS.WORLD_DEFS;
        const w = defs.find(d => d.id === firstNew);
        if (w) {
          this.unlockBannerText = tr('overworld.unlockBanner', { worldLabel: this._worldDisplayName(w) });
          this.unlockBannerTimer = 4.5;
        }
        if (this.game.audio) this.game.audio.play('legendaryDrop', 0.8);
      } else if (realmClearInfo) {
        this.selectedWorldId = realmClearInfo.worldId || 1;
        this.mode = 'realm';
        this.activeNodeIdx = realmClearInfo.clearedLocalIdx || 0;
        this.lockedPreviewIdx = -1;
        this._snapAvatarToNode(this.activeNodeIdx);
        const layout = this._getRealmLayout(this.selectedWorldId);
        const fromNd = layout[this.activeNodeIdx] || layout[0];
        const nextList = realmClearInfo.newlyUnlockedLocalIdxs || [];
        if (nextList.length) {
          nextList.forEach((nIdx) => {
            const toNd = layout[nIdx];
            if (!toNd) return;
            for (let k = 0; k < 6; k++) {
              this.realmComets.push({ sx: fromNd.x, sy: fromNd.y, tx: toNd.x, ty: toNd.y, t: -k * 0.08, dur: 0.65 });
            }
          });
          this.unlockBannerText = '✨ 새 스테이지 경로가 개방되었습니다! 다음 스테이지를 선택하세요!';
          this.unlockBannerTimer = 4.2;
          if (this.game.audio) this.game.audio.play('legendaryDrop', 0.78);
          // Smoothly auto-walk Nopang along the newly lit golden road to the first newly unlocked stage!
          const firstNext = nextList[0];
          this._autoWalkTimer = setTimeout(() => {
            this._autoWalkTimer = null;
            if (this.game.state === 'overworld' && this.mode === 'realm') {
              this.walkToNode(firstNext, false);
            }
          }, 680);
        } else {
          this._autoSelectStageForWorld(this.selectedWorldId);
          this._snapAvatarToNode(this.activeNodeIdx);
        }
      } else {
        if (focusWorldId) this.selectedWorldId = focusWorldId;
        else if (this.game.worldProgress) this.selectedWorldId = this.game.worldProgress.data.lastWorldId || 1;
        this.mode = this.game.worldProgress.isWorldUnlocked(this.selectedWorldId) ? 'realm' : 'continent';
        this._autoSelectStageForWorld(this.selectedWorldId);
        this._snapAvatarToNode(this.activeNodeIdx);
      }
      this.game.state = 'overworld';
      this.game._hideAllOverlays();
      ov.classList.remove('hidden');
      this._syncTopBar();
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
      this._syncTopBar();
      this._renderDrawer();
    }

    selectStage(stageIdx) {
      this.selectedStageIdx = stageIdx;
      const stages = this.game.worldProgress.getWorldStages(this.selectedWorldId);
      const localIdx = stages.findIndex(st => window.NOPANG_DATA.STAGES.indexOf(st) === stageIdx);
      if (localIdx >= 0 && this.mode === 'realm') {
        this.walkToNode(localIdx, false);
        return;
      }
      if (this.game.audio) this.game.audio.play('coin', 0.38);
      this._renderDrawer();
    }

    deploySelected() {
      const wp = this.game.worldProgress;
      if (!wp || !wp.isWorldUnlocked(this.selectedWorldId)) return;
      const st = window.NOPANG_DATA.STAGES[this.selectedStageIdx];
      if (!st || !wp.isStageUnlocked(st)) {
        if (this.game.audio) this.game.audio.play('block', 0.6);
        return;
      }
      if (this.game.audio) this.game.audio.play('waypoint', 0.75);
      this.game.launchFromOverworld(this.selectedStageIdx);
    }

    _moveRealmByDirection(dx, dy) {
      const layout = this._getRealmLayout(this.selectedWorldId);
      const cur = layout[this.activeNodeIdx] || layout[0];
      let bestIdx = -1, bestScore = Infinity;
      for (let i = 0; i < layout.length; i++) {
        if (i === this.activeNodeIdx) continue;
        const n = layout[i];
        const vx = n.x - cur.x, vy = n.y - cur.y;
        const dot = vx * dx + vy * dy;
        if (dot <= 35) continue;
        const dist = Math.hypot(vx, vy);
        const align = dot / dist;
        if (align < 0.38) continue;
        const score = dist / align;
        if (score < bestScore) { bestScore = score; bestIdx = i; }
      }
      if (bestIdx >= 0) this.walkToNode(bestIdx, false);
    }

    handleKeyDown(code) {
      const defs = window.NOPANG_WORLDS.WORLD_DEFS;
      const wp = this.game.worldProgress;
      if (!wp) return false;
      if (code === 'Escape') {
        if (this.mode === 'realm') this.setMode('continent');
        else this.close();
        return true;
      }
      if (code === 'KeyM' || code === 'Tab') {
        this.setMode(this.mode === 'realm' ? 'continent' : 'realm');
        return true;
      }
      if (this.mode === 'realm') {
        if (code === 'ArrowLeft' || code === 'KeyA') { this._moveRealmByDirection(-1, 0); return true; }
        if (code === 'ArrowRight' || code === 'KeyD') { this._moveRealmByDirection(1, 0); return true; }
        if (code === 'ArrowUp' || code === 'KeyW') { this._moveRealmByDirection(0, -1); return true; }
        if (code === 'ArrowDown' || code === 'KeyS') { this._moveRealmByDirection(0, 1); return true; }
        if (code === 'KeyB') {
          const curI = RUNE_BADGES.findIndex(b => b.id === this.equippedBadgeId);
          this.equipBadge(RUNE_BADGES[(curI + 1) % RUNE_BADGES.length].id);
          return true;
        }
        if (code === 'Enter' || code === 'Space') {
          const layout = this._getRealmLayout(this.selectedWorldId);
          if (layout[this.activeNodeIdx] && layout[this.activeNodeIdx].isShrine) {
            const curI = RUNE_BADGES.findIndex(b => b.id === this.equippedBadgeId);
            this.equipBadge(RUNE_BADGES[(curI + 1) % RUNE_BADGES.length].id);
          } else {
            this.deploySelected();
          }
          return true;
        }
        return false;
      }

      // Continent mode keyboard navigation
      if (code === 'ArrowLeft' || code === 'KeyA') {
        this.selectWorld(this.selectedWorldId > 1 ? this.selectedWorldId - 1 : defs.length);
        return true;
      }
      if (code === 'ArrowRight' || code === 'KeyD') {
        this.selectWorld(this.selectedWorldId < defs.length ? this.selectedWorldId + 1 : 1);
        return true;
      }
      if ((code === 'Enter' || code === 'Space') && wp.isWorldUnlocked(this.selectedWorldId)) {
        this.setMode('realm', this.selectedWorldId);
        return true;
      }
      return false;
    }

    _renderOpenWorldCard(worldId) {
      if (!window.NOPANG_OPENWORLD) return '';
      const spec = window.NOPANG_OPENWORLD.SPECS.find(s => s.worldId === worldId);
      if (!spec) return '';
      const fm = window.NOPANG_OPENWORLD.FORMAT_META[spec.format];
      const rec = this.game.openWorldStore ? this.game.openWorldStore.getWorld(worldId) : { exploredPct: 0, chestsOpened: 0, chestsTotal: 15, secretsFound: 0, secretsTotal: 4, bossDefeated: false, cleared: false };
      const tagNew = worldId === 3 ? ' <span class="ow-mode-pill sm" style="border-color:#fcd34d;color:#fcd34d;">NEW 대체 월드</span>' : '';
      const statusTxt = rec.cleared ? '👑 정화 완료' : (rec.bossDefeated ? '🚪 출구 개방됨' : `🧭 탐험 ${rec.exploredPct || 0}%`);
      return `
        <div class="ow-openworld-card">
          <div class="ow-openworld-top">
            <span class="ow-openworld-title">🌍 ${spec.code} · ${spec.name}${tagNew}</span>
            <span class="ow-mode-pill sm" style="border-color:${fm.color};color:${fm.color};">${fm.short} ${fm.label}</span>
          </div>
          <div class="ow-openworld-sub">${fm.desc}</div>
          <div class="ow-openworld-foot">
            <span class="ow-openworld-stats">${statusTxt} · 💰 ${rec.chestsOpened || 0}/${rec.chestsTotal || 15} · ❓ ${rec.secretsFound || 0}/${rec.secretsTotal || 4}</span>
            <button type="button" class="ow-openworld-btn" onclick="window.game && window.game.launchOpenWorld(${worldId})">🌍 오픈월드 입장</button>
          </div>
        </div>`;
    }

    _renderRuneBadgeSection() {
      const cards = RUNE_BADGES.map(b => {
        const active = b.id === this.equippedBadgeId;
        return `
          <button type="button" class="ow-rune-card ${active ? 'active' : ''}" onclick="window.game.overworld.equipBadge('${b.id}')">
            <div class="ow-rune-top">
              <span class="ow-rune-ico">${b.icon}</span>
              <span class="ow-rune-name">${b.name}</span>
              <span class="ow-rune-type">${active ? '장착 중' : b.type}</span>
            </div>
            <div class="ow-rune-desc">${b.desc}</div>
          </button>`;
      }).join('');
      return `
        <div class="ow-rune-panel">
          <div class="ow-rune-hdr">⚒ 고대 디아블로 룬 각인 (마리오 원더 배지 · B키 교체)</div>
          <div class="ow-rune-grid">${cards}</div>
        </div>`;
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

      // Locked World View (Continent Mode)
      if (!unlocked) {
        const info = wp.getUnlockInfo(w.id);
        const isFinal = w.id === 6;
        const reqStars = isFinal ? Math.ceil(90 * 0.8) : Math.ceil(18 * 0.8);
        const totalPool = isFinal ? 90 : 18;
        const curStars = isFinal
          ? [1, 2, 3, 4, 5].reduce((a, id) => a + wp.getWorldStarCount(id), 0)
          : ((w.id === 2 || w.id === 3) ? wp.getWorldStarCount(1) : Math.max(wp.getWorldStarCount(2), wp.getWorldStarCount(3)));
        const missing = Math.max(0, reqStars - curStars);
        const barPct = Math.min(100, Math.round((curStars / reqStars) * 100));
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
          ${this._renderOpenWorldCard(w.id)}
        `;
        return;
      }

      const stages = wp.getWorldStages(w.id);
      const badgeClass = wStars >= 18 ? 'mastered' : (wStars >= 15 ? 'ok' : '');
      const badgePrefix = wStars >= 18 ? '👑 ' : (wStars >= 15 ? '🛡 ' : '');
      const layout = this._getRealmLayout(w.id);
      const activeNode = layout[this.activeNodeIdx] || layout[0];

      // REALM FREE-ROAM MODE: Mario Wonder Floating Course Preview Card + Quick Node Chips + Diablo Rune Badges
      if (this.mode === 'realm') {
        const chips = stages.map((st, localI) => {
          const stUnlocked = wp.isStageUnlocked(st);
          const [s1, s2, s3] = wp.getStageStars(st.code);
          const count = [s1, s2, s3].filter(Boolean).length;
          const isSel = this.activeNodeIdx === localI;
          return `<button type="button" class="ow-node-chip ${isSel ? 'active' : ''} ${st.isFinalWorldBoss ? 'boss' : ''} ${stUnlocked ? '' : 'locked'}" onclick="window.game.overworld.walkToNode(${localI}, false)">${stUnlocked ? st.code : '🔒 ' + st.code} <span>${stUnlocked ? '★' + count : ''}</span></button>`;
        }).join('') + `<button type="button" class="ow-node-chip shrine ${this.activeNodeIdx === 6 ? 'active' : ''}" onclick="window.game.overworld.walkToNode(6, false)">⚒ 룬 성소</button>`;

        const lockBanner = (this.lockedPreviewIdx >= 0 && this.lockedPreviewIdx < 6)
          ? `<div class="ow-lock-box" style="margin:0; padding:7px 10px; font-size:12px;">🔒 <b>${stages[this.lockedPreviewIdx].code} ${stages[this.lockedPreviewIdx].name}</b> 봉인됨 — ${this._stageUnlockHint(this.lockedPreviewIdx)}</div>`
          : '';

        if (activeNode.isShrine) {
          panel.innerHTML = `
            <div class="ow-head">
              <div class="ow-head-txt">
                <h3>⚒ 고대 룬 성소 — ${titleStr}</h3>
                <div class="ow-sub">원하는 디아블로 룬을 각인하면 인게임 전투와 이동 스타일이 즉시 바뀝니다.</div>
              </div>
              <span class="ow-pill ${badgeClass}">${badgePrefix}★ ${wStars}/18</span>
            </div>
            <div class="ow-chip-row">${chips}</div>
            ${this._renderRuneBadgeSection()}
            <div class="ow-deploy-bar">
              <div class="ow-deploy-info">
                <span class="ow-deploy-lbl">지도 조작</span>
                <b>노드 클릭/방향키로 자유 이동 · 노드 재클릭 즉시 입장</b>
              </div>
              <button class="btn-secondary" onclick="window.game.overworld.setMode('continent')">🗺 6세계 아틀라스</button>
            </div>
          `;
          return;
        }

        const selStage = stages[this.activeNodeIdx] || stages[0];
        const [s1, s2, s3] = wp.getStageStars(selStage.code);
        const starStr = `${s1 ? '★' : '☆'}${s2 ? '★' : '☆'}${s3 ? '★' : '☆'}`;
        const skulls = '☠'.repeat(activeNode.diff || 2);
        const eqBadge = this.getEquippedBadge();
        const modeMeta = (window.NOPANG_STAGE_MODES && selStage.stageMode)
          ? window.NOPANG_STAGE_MODES.STAGE_MODE_META[selStage.stageMode]
          : null;
        const modePillHtml = modeMeta
          ? `<span class="ow-mode-pill" style="border-color:${modeMeta.color};color:${modeMeta.color};">${modeMeta.icon} ${modeMeta.label}</span>`
          : '';

        panel.innerHTML = `
          <div class="ow-head">
            <div class="ow-head-txt">
              <h3>⚔ ${titleStr}</h3>
              <div class="ow-sub">지도의 분기 노드를 클릭하거나 방향키로 노팡이를 직접 이동시켜 스테이지를 선택하세요.</div>
            </div>
            <span class="ow-pill ${badgeClass}">${badgePrefix}★ ${wStars}/18 (${pct}%)</span>
          </div>
          <div class="ow-chip-row">${chips}</div>
          ${this._renderOpenWorldCard(w.id)}
          ${lockBanner}
          <div class="ow-course-preview ${selStage.isFinalWorldBoss ? 'boss-card' : ''}">
            <div class="ow-cp-top">
              <span class="ow-cp-code">${selStage.code} · ${activeNode.tag} ${modePillHtml}</span>
              <span class="ow-cp-diff" title="난이도">${skulls}</span>
            </div>
            <div class="ow-cp-name">${selStage.isFinalWorldBoss ? '👑 ' : ''}${selStage.name}</div>
            <div class="ow-cp-hint">${selStage.mechanicHint || selStage.subtitle || ''}</div>
            <div class="ow-cp-collect">
              <span class="ow-cp-stars">수집 별: <b>${starStr}</b></span>
              <span class="ow-cp-rune" onclick="window.game.overworld.walkToNode(6, false)">장착 룬: <b>${eqBadge.icon} ${eqBadge.name}</b></span>
            </div>
          </div>
          ${this._renderRuneBadgeSection()}
          <div class="ow-deploy-bar">
            <button class="btn-secondary" onclick="window.game.overworld.setMode('continent')">🗺 6세계 아틀라스</button>
            <button class="btn-primary ow-deploy-btn" onclick="window.game.overworld.deploySelected()">⚔ ${selStage.code} 스테이지 입장</button>
          </div>
        `;
        return;
      }

      // CONTINENT ATLAS MODE (6 Worlds Overview)
      const cards = stages.map((st, localI) => {
        const idx = window.NOPANG_DATA.STAGES.indexOf(st);
        const [s1, s2, s3] = wp.getStageStars(st.code);
        const starStr = `${s1 ? '★' : '☆'}${s2 ? '★' : '☆'}${s3 ? '★' : '☆'}`;
        const isSel = idx === this.selectedStageIdx;
        const mMeta = (window.NOPANG_STAGE_MODES && st.stageMode)
          ? window.NOPANG_STAGE_MODES.STAGE_MODE_META[st.stageMode]
          : null;
        const mPill = mMeta ? `<span class="ow-mode-pill sm" style="border-color:${mMeta.color};color:${mMeta.color};">${mMeta.icon} ${mMeta.label}</span>` : '';
        return `
          <button type="button" class="ow-stage-card ${st.isFinalWorldBoss ? 'boss-card' : ''} ${isSel ? 'selected' : ''}"
            onclick="window.game.overworld.selectStage(${idx})"
            ondblclick="window.game.launchFromOverworld(${idx})">
            <div class="ow-st-top">
              <span class="ow-st-code">${isSel ? '▶ ' : ''}${st.code}${st.isFinalWorldBoss ? ' · ' + tr('overworld.bossTag') : ''}</span>
              <span class="ow-st-stars">${starStr}</span>
            </div>
            <div class="ow-st-name">${st.name} ${mPill}</div>
            <div class="ow-st-hint">${st.mechanicHint || st.subtitle || ''}</div>
          </button>`;
      }).join('');

      panel.innerHTML = `
        <div class="ow-head">
          <div class="ow-head-txt">
            <h3>🗺 ${titleStr}</h3>
            <div class="ow-sub">${w.desc}</div>
          </div>
          <span class="ow-pill ${badgeClass}">${badgePrefix}★ ${wStars} / 18 (${pct}%)</span>
        </div>
        ${this._renderOpenWorldCard(w.id)}
        <div class="ow-stage-grid">${cards}</div>
        <div class="ow-deploy-bar">
          <button class="btn-secondary" onclick="window.game.overworld.setMode('realm', ${w.id})">🧭 자유이동 맵 열기</button>
          <button class="btn-primary ow-deploy-btn" onclick="window.game.overworld.deploySelected()">${tr('overworld.deploy')}</button>
        </div>
      `;
    }

    _renderRealmMap(ctx, W, H, dt, time) {
      const wp = this.game.worldProgress;
      const defs = window.NOPANG_WORLDS.WORLD_DEFS;
      const w = defs.find(d => d.id === this.selectedWorldId) || defs[0];
      const stages = wp.getWorldStages(w.id);
      const layout = this._getRealmLayout(w.id);

      // Update walking avatar along path
      if (this.avatar.walking) {
        const dx = this.avatar.tx - this.avatar.x;
        const dy = this.avatar.ty - this.avatar.y;
        const dist = Math.hypot(dx, dy);
        const spd = 430;
        if (dist <= spd * dt + 2) {
          this.avatar.x = this.avatar.tx;
          this.avatar.y = this.avatar.ty;
          this.avatar.walking = false;
        } else {
          this.avatar.x += (dx / dist) * spd * dt;
          this.avatar.y += (dy / dist) * spd * dt;
          this.avatar.stepTimer -= dt;
          if (this.avatar.stepTimer <= 0) {
            this.avatar.stepTimer = 0.14;
            if (this.game.audio) this.game.audio.play('mapStep', 0.42);
            this.mapDust.push({
              x: this.avatar.x + (Math.random() - 0.5) * 14,
              y: this.avatar.y + 8,
              r: 4 + Math.random() * 5,
              life: 0
            });
          }
        }
      }

      // 1. Dedicated Painted Diablo Isometric Realm Map Background (Worlds 1~6)
      const bgKeys = {
        1: 'diablo_worldmap_w1',
        2: 'diablo_worldmap_w2',
        3: 'diablo_worldmap_w3',
        4: 'diablo_worldmap_w4',
        5: 'diablo_worldmap_w5',
        6: 'diablo_worldmap_w6'
      };
      const bgImg = this.game.images && (this.game.images[bgKeys[w.id]] || this.game.images.overworld_2d_map);
      if (bgImg) {
        ctx.drawImage(bgImg, 0, 0, W, H);
      } else {
        ctx.fillStyle = '#0c0812';
        ctx.fillRect(0, 0, W, H);
      }

      // 2. Branching Cobblestone / Golden Rune Paths (Super Mario World dynamic lit paths!)
      for (const [a, b] of REALM_LINKS) {
        const na = layout[a], nb = layout[b];
        if (!na || !nb) continue;
        const openA = this._isRealmNodeUnlocked(a);
        const openB = this._isRealmNodeUnlocked(b);
        const lit = openA && openB;

        ctx.save();
        ctx.strokeStyle = 'rgba(12, 7, 16, 0.72)';
        ctx.lineWidth = lit ? 9 : 6;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(na.x, na.y); ctx.lineTo(nb.x, nb.y); ctx.stroke();

        ctx.strokeStyle = lit ? 'rgba(255, 206, 98, 0.85)' : 'rgba(140, 96, 115, 0.34)';
        ctx.lineWidth = lit ? 3.6 : 2.0;
        if (!lit) ctx.setLineDash([8, 8]);
        ctx.beginPath(); ctx.moveTo(na.x, na.y); ctx.lineTo(nb.x, nb.y); ctx.stroke();

        if (lit) {
          const u = (time * 0.38 + (a + b) * 0.17) % 1;
          const px = na.x + (nb.x - na.x) * u;
          const py = na.y + (nb.y - na.y) * u;
          ctx.fillStyle = '#fff5cc';
          ctx.beginPath(); ctx.arc(px, py, 3.8, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      // 2b. Newly unlocked stage golden road-lighting comets
      for (let i = this.realmComets.length - 1; i >= 0; i--) {
        const c = this.realmComets[i];
        c.t += dt;
        if (c.t < 0) continue;
        const u = Math.min(1, c.t / c.dur);
        const cx = c.sx + (c.tx - c.sx) * u;
        const cy = c.sy + (c.ty - c.sy) * u - Math.sin(u * Math.PI) * 38;
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 24);
        g.addColorStop(0, 'rgba(255, 252, 200, 0.96)');
        g.addColorStop(0.5, 'rgba(255, 196, 64, 0.65)');
        g.addColorStop(1, 'rgba(255, 120, 32, 0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        if (u >= 1) this.realmComets.splice(i, 1);
      }

      // 3. Draw 7 Realm Nodes (6 Branching Stages + 1 Ancient Rune Shrine)
      layout.forEach((nd, i) => {
        const nodeUnlocked = this._isRealmNodeUnlocked(i);
        const isSel = this.activeNodeIdx === i;
        const isHover = this.hoverIdx === i;
        const st = i < 6 ? stages[i] : null;
        const stars = st ? wp.getStageStars(st.code).filter(Boolean).length : 0;
        const cleared = stars > 0;
        const mastered = stars >= 3;
        const pulse = 1 + Math.sin(time * 3.4 + i) * 0.06;
        const shk = (this.shakeIdx === i && this.shakeTimer > 0) ? Math.sin(time * 62) * 7 * this.shakeTimer : 0;
        const nx = nd.x + shk, ny = nd.y;

        if (nodeUnlocked || isHover) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const rad = isSel ? 64 : (isHover ? 54 : 40);
          const g = ctx.createRadialGradient(nx, ny, 6, nx, ny, rad);
          if (!nodeUnlocked) {
            g.addColorStop(0, 'rgba(210, 56, 72, 0.42)'); g.addColorStop(1, 'rgba(140, 20, 30, 0)');
          } else if (nd.isShrine) {
            g.addColorStop(0, 'rgba(92, 238, 255, 0.62)'); g.addColorStop(1, 'rgba(56, 160, 255, 0)');
          } else if (nd.isBoss) {
            g.addColorStop(0, 'rgba(255, 78, 48, 0.68)'); g.addColorStop(1, 'rgba(180, 20, 24, 0)');
          } else {
            g.addColorStop(0, mastered ? 'rgba(255, 224, 102, 0.62)' : 'rgba(255, 178, 72, 0.45)');
            g.addColorStop(1, 'rgba(255, 120, 32, 0)');
          }
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(nx, ny, rad, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }

        // Gothic Waypoint Pedestal Disc
        ctx.save();
        const r = (nd.isBoss ? 30 : (nd.isShrine ? 26 : 24)) * (isSel ? pulse : 1);
        ctx.fillStyle = !nodeUnlocked ? 'rgba(14, 10, 18, 0.88)' : (nd.isBoss ? 'rgba(46, 12, 18, 0.94)' : (nd.isShrine ? 'rgba(14, 34, 48, 0.94)' : 'rgba(24, 15, 34, 0.92)'));
        ctx.strokeStyle = !nodeUnlocked ? '#6e303c' : (isSel ? '#ffffff' : (nd.isShrine ? '#5ceeff' : (nd.isBoss ? '#ff5c5c' : (mastered ? '#ffe066' : '#d9a441'))));
        ctx.lineWidth = isSel ? 4.2 : 2.6;
        if (!nodeUnlocked) ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.ellipse(nx, ny, r, r * 0.72, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.setLineDash([]);

        if (st && stars > 0) {
          ctx.strokeStyle = mastered ? '#ffe066' : '#7ef7b2';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.ellipse(nx, ny, r + 6, (r + 6) * 0.72, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (stars / 3));
          ctx.stroke();
        }

        ctx.fillStyle = !nodeUnlocked ? '#c97a88' : (nd.isShrine ? '#9ef6ff' : (nd.isBoss ? '#ffd2b8' : '#fff0c8'));
        ctx.font = '900 14px "Malgun Gothic", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(!nodeUnlocked ? '🔒' : (nd.isShrine ? '⚒' : (nd.isBoss ? '👑' : st.code)), nx, ny);

        const label = nd.isShrine ? '고대 룬 성소' : `${st.code} ${st.name}`;
        ctx.font = '800 11.5px "Malgun Gothic", sans-serif';
        const tw = Math.min(170, Math.max(94, ctx.measureText(label).width + 20));
        ctx.fillStyle = nodeUnlocked ? 'rgba(10, 6, 16, 0.90)' : 'rgba(10, 6, 14, 0.78)';
        ctx.strokeStyle = !nodeUnlocked ? '#5c2832' : (isSel ? '#ffe066' : (nd.isShrine ? '#4cc9f0' : '#9c7838'));
        ctx.lineWidth = isSel ? 2 : 1.2;
        ctx.beginPath(); ctx.roundRect(nx - tw / 2, ny + 24, tw, st ? 34 : 22, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = nodeUnlocked ? '#fff5dc' : '#a88c96';
        ctx.fillText(label.length > 13 ? label.slice(0, 12) + '…' : label, nx, ny + 35);
        if (st) {
          const starTxt = nodeUnlocked
            ? `${stars >= 1 ? '★' : '☆'}${stars >= 2 ? '★' : '☆'}${stars >= 3 ? '★' : '☆'}`
            : '🔒 봉인됨';
          ctx.fillStyle = !nodeUnlocked ? '#d98290' : (mastered ? '#ffe066' : (cleared ? '#7ef7b2' : '#cfc2e0'));
          ctx.font = '800 11px "Malgun Gothic", sans-serif';
          ctx.fillText(starTxt, nx, ny + 50);
        }
        ctx.restore();
      });

      // 4. Footstep dust puffs
      for (let i = this.mapDust.length - 1; i >= 0; i--) {
        const d = this.mapDust[i];
        d.life += dt * 2.2;
        if (d.life >= 1) { this.mapDust.splice(i, 1); continue; }
        ctx.save();
        ctx.fillStyle = `rgba(255, 224, 152, ${(1 - d.life) * 0.55})`;
        ctx.beginPath(); ctx.arc(d.x, d.y - d.life * 8, d.r * (1 + d.life * 0.6), 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // 5. LIVE ANIMATED NOPANG AVATAR WALKING ON THE WORLD MAP (Super Mario Wonder style!)
      const imgs = this.game.images || {};
      const walkFrame = this.avatar.walking
        ? (Math.floor(time * 10) % 2 === 0 ? (imgs.nopang_run1 || imgs.nopang_idle) : (imgs.nopang_run2 || imgs.nopang_idle))
        : imgs.nopang_idle;
      if (walkFrame) {
        const bob = this.avatar.walking ? Math.abs(Math.sin(time * 16)) * 7 : Math.sin(time * 3.2) * 2.5;
        const h = 76;
        const wImg = h * (walkFrame.width / Math.max(1, walkFrame.height));
        ctx.save();
        // Contact shadow + active blue-gold waypoint halo
        ctx.fillStyle = 'rgba(6, 3, 12, 0.65)';
        ctx.beginPath(); ctx.ellipse(this.avatar.x, this.avatar.y + 4, 24, 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(110, 240, 255, 0.85)';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(this.avatar.x, this.avatar.y + 4, 28 + Math.sin(time * 4) * 3, 10, 0, 0, Math.PI * 2); ctx.stroke();

        ctx.translate(this.avatar.x, this.avatar.y + 2 - bob);
        ctx.scale(this.avatar.facing, 1);
        ctx.drawImage(walkFrame, -wImg / 2, -h, wImg, h);
        ctx.restore();
      }

      // 6. Floating Diablo Rune Badge indicator in top-left corner of the map canvas
      const eq = this.getEquippedBadge();
      ctx.save();
      ctx.fillStyle = 'rgba(12, 8, 20, 0.86)';
      ctx.strokeStyle = eq.color;
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(14, 14, 196, 36, 9); ctx.fill(); ctx.stroke();
      ctx.fillStyle = eq.color;
      ctx.font = '900 13px "Malgun Gothic", sans-serif';
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(`${eq.icon} 장착 룬: ${eq.name}`, 24, 32);
      ctx.restore();
    }

    _renderContinentMap(ctx, W, H, dt, time) {
      const mapImg = this.game.images && this.game.images.overworld_2d_map;
      if (mapImg) ctx.drawImage(mapImg, 0, 0, W, H);
      else { ctx.fillStyle = '#0c0812'; ctx.fillRect(0, 0, W, H); }

      const wp = this.game.worldProgress;
      const defs = window.NOPANG_WORLDS.WORLD_DEFS;

      for (const [a, b] of CONTINENT_LINKS) {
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
          ctx.fillStyle = mastered ? '#fff8cc' : '#d6e9ff';
          ctx.beginPath(); ctx.arc(wa.nx + (wb.nx - wa.nx) * u, wa.ny + (wb.ny - wa.ny) * u, mastered ? 5 : 4, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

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

        const ratio = stars / 18;
        if (ratio > 0) {
          ctx.strokeStyle = mastered ? '#ffe066' : (cleared ? '#7ef7b2' : '#ffd86b');
          ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(x, y, 34, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio); ctx.stroke();
        }

        ctx.fillStyle = unlocked ? '#ffe69c' : '#d68894';
        ctx.font = '900 15px "Malgun Gothic", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(unlocked ? `${w.id}세계` : '🔒', x, y);

        if (mastered || cleared) {
          ctx.font = '900 17px "Malgun Gothic", sans-serif';
          ctx.fillText(mastered ? '👑' : '🛡', x, y - 40);
        }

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
      if (this.mode === 'realm') this._renderRealmMap(ctx, W, H, dt, time);
      else this._renderContinentMap(ctx, W, H, dt, time);
    }
  }

  window.NOPANG_RUNE_BADGES = RUNE_BADGES;
  window.NopangOverworld = NopangOverworld;
})();
