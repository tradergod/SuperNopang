// Super Nopang: Eclipse Wonderland — Pure Korean i18n Dictionary & Localization Helper (v0.8.0)
// Structured for effortless future localization (add `en`, `ja`, etc. under UI_STRINGS).

(function () {
  'use strict';

  const UI_STRINGS = {
    ko: {
      game: {
        title: '슈퍼 노팡',
        subtitle: '이클립스 원더랜드 — 세라피나 공주 구출기',
        loading: '에셋 불러오는 중...',
        ready: '준비 완료'
      },
      titleScreen: {
        startAdventure: '⚔ 모험 시작',
        replayPrologue: '이야기',
        replayPrologueFull: '이야기 다시 보기',
        soundOn: '🔊 소리',
        soundOff: '🔇 음소거',
        updateAvailable: '새 버전',
        continueHint: '이어하기 · {worldIndex}세계 · {worldName}',
        firstHint: '세라피나 공주를 구출할 6세계 대장정',
        controlsHint: '이동(←→/AD) · 점프(Space) · 대검(X/J) · 가드(Shift) · 마법(C/K) · 시작(Enter)'
      },
      prologue: {
        skip: '건너뛰기 (ESC)',
        next: '클릭 / Space / Enter ➔ 다음'
      },
      overworld: {
        headerTitle: '모험 지도',
        backToTitle: '← 처음으로',
        totalStars: '★ {current} / {total}',
        worldLabel: '{index}세계 · {name}',
        worldShort: '{index}세계',
        worldProgress: '진행도 ★ {current} / {total} ({percent}%)',
        deploy: '⚔ 출격하기',
        quickDeploy: '바로 출격',
        bossTag: '👑 우두머리',
        selectedPrefix: '선택됨',
        lockBadge: '봉인됨',
        clearedBadge: '정복',
        masteredBadge: '완벽 정복',
        lockTitle: '봉인 해제 조건',
        lockRuleWorld: '이전 세계 별 {req} / {total}개 달성 시 해금 (80% · ★ {missing}개 더 필요)',
        lockRuleFinal: '1~5세계 누적 별 {req} / {total}개 달성 시 해금 (80% · ★ {missing}개 더 필요)',
        lockRuleBoss: '이전 세계 우두머리({code}) 격파 필요',
        lockRuleReady: '이전 세계 우두머리를 격파하면 즉시 봉인이 해제됩니다!',
        easyFirstHeader: '💡 별을 빠르게 모을 수 있는 추천 스테이지',
        easyFirstReasonNormal: '가장 쉬운 미획득 · 우두머리 제외 우선',
        easyFirstReasonBoss: '우두머리 스테이지 미획득 별 보충',
        gainableStars: '+{count}★ 획득 가능',
        unlockBanner: '✨ 새 세계 봉인 해제! {worldLabel}',
        keyboardHint: '←→ 세계 · ↑↓ 스테이지 · Enter 출격 · ESC 처음으로',
        worlds: {
          w1: '악마성',
          w2: '공중 용의 창공',
          w3: '심연의 혈해',
          w4: '태엽 지옥의 대장간',
          w5: '서리빛 망자의 설원',
          w6: '공허의 성좌 성채'
        }
      },
      hud: {
        seed: '☆ 씨앗',
        star: '✧ 별',
        hit: '연타',
        pauseTitle: '⏸ 일시정지',
        pauseDesc: '이클립스 원더랜드의 여정을 잠시 멈췄습니다.',
        resume: '계속하기',
        worldMap: '🗺 모험 지도',
        retryStage: '스테이지 재시작',
        toTitle: '처음으로',
        stageClear: '⚔ 스테이지 정화 완료!',
        nextStage: '다음 스테이지 ➔',
        gameOver: '💀 전사했습니다',
        retryCheckpoint: '⚑ 중층 체크포인트에서 재도전',
        retryFromStart: '스테이지 처음부터 도전',
        victoryTitle: '👑 세라피나 공주 구출 — 새벽이 돌아왔다!'
      }
    }
  };

  let currentLocale = 'ko';
  const listeners = new Set();

  function lookup(dict, key) {
    if (!dict || !key) return undefined;
    return key.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), dict);
  }

  function t(key, params = {}, locale = currentLocale) {
    let raw = lookup(UI_STRINGS[locale], key);
    if (raw === undefined && locale !== 'ko') raw = lookup(UI_STRINGS.ko, key);
    if (raw === undefined) raw = key;
    if (typeof raw !== 'string') return String(raw);
    return raw.replace(/\{(\w+)\}/g, (_, k) => (params[k] !== undefined && params[k] !== null ? String(params[k]) : ''));
  }

  function applyDOM(root = document) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });
    root.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      if (key) el.setAttribute('title', t(key));
    });
  }

  function setLocale(lang) {
    if (!UI_STRINGS[lang]) return false;
    currentLocale = lang;
    applyDOM(document);
    listeners.forEach((cb) => {
      try { cb(currentLocale); } catch (_) {}
    });
    return true;
  }

  function onLocaleChange(cb) {
    if (typeof cb === 'function') listeners.add(cb);
    return () => listeners.delete(cb);
  }

  window.NOPANG_I18N = {
    UI_STRINGS,
    t,
    applyDOM,
    setLocale,
    getLocale: () => currentLocale,
    onLocaleChange
  };
})();
