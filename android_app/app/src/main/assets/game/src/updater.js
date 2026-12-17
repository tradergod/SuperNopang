// Super Nopang: Eclipse Wonderland ??GitHub Releases Auto-Updater UI Controller
(function () {
  const REPO_OWNER = 'tradergod';
  const REPO_NAME = 'SuperNopang';
  const LATEST_API = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/releases/latest`;
  const FALLBACK_VERSION = '0.4.0';

  function parseSemVer(v) {
    if (!v) return [0, 0, 0];
    const clean = String(v).trim().replace(/^[vV]/, '').split(/[-+]/)[0];
    const p = clean.split('.');
    return [parseInt(p[0], 10) || 0, parseInt(p[1], 10) || 0, parseInt(p[2], 10) || 0];
  }

  function compareSemVer(a, b) {
    const va = parseSemVer(a);
    const vb = parseSemVer(b);
    for (let i = 0; i < 3; i++) {
      if (va[i] !== vb[i]) return va[i] < vb[i] ? -1 : 1;
    }
    return 0;
  }

  function fmtMb(bytes) {
    if (!bytes || bytes <= 0) return '?¬ê¸° ?•ì¸ ì¤?;
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  class NopangUpdaterUI {
    constructor() {
      this.native = window.NopangUpdater || null;
      this.currentVersion = this._detectVersion();
      this.latestRelease = null;
      this.isChecking = false;
      this.isDownloading = false;
      this._initUi();
    }

    _detectVersion() {
      try {
        if (this.native && typeof this.native.getAppVersion === 'function') {
          const v = this.native.getAppVersion();
          if (v) return String(v).replace(/^[vV]/, '');
        }
      } catch (_) {}
      return FALLBACK_VERSION;
    }

    _initUi() {
      const badge = document.getElementById('app-version-badge');
      if (badge) badge.textContent = `v${this.currentVersion}`;

      // Preview hook for visual QA
      if ((window.location.hash || '').toLowerCase() === '#preview=update') {
        this._openUpdateModal({
          currentVersion: '0.1.0',
          tagName: 'v0.2.0',
          releaseName: 'Super Nopang v0.2.0 (Android APK)',
          releaseNotes: '??GitHub Releases ê¸°ë°˜ ?ë™ ???…ë°?´íŠ¸ ê¸°ëŠ¥ ì¶”ê?\n???¤íŠ¸ë¦¬ë° APK ?¤ìš´ë¡œë“œ ì§„í–‰ë¥?& ?í„°ì¹??ˆë“œë¡œì´???¤ì¹˜\n???êµ¬ ë¦´ë¦¬ì¦??œëª…?¼ë¡œ ê¸°ì¡´ ?°ì´??? ì? ??–´?°ê¸° ?…ë°?´íŠ¸ ì§€??,
          apkFileName: 'SuperNopang-v0.2.0.apk',
          apkDownloadUrl: `https://github.com/${REPO_OWNER}/${REPO_NAME}/releases/download/v0.2.0/SuperNopang-v0.2.0.apk`,
          apkSizeBytes: 1756000,
          htmlUrl: `https://github.com/${REPO_OWNER}/${REPO_NAME}/releases/tag/v0.2.0`
        });
        return;
      }

      // Silent auto-check on startup (1.2s delay so title screen renders smoothly first)
      setTimeout(() => {
        if (window.game && window.game.state === 'title') {
          this.check(true);
        }
      }, 1200);
    }

    _setToast(msg, isError = false) {
      const el = document.getElementById('update-toast');
      if (!el) return;
      el.textContent = msg;
      el.style.color = isError ? '#ff8b94' : '#8cf4ff';
      el.classList.remove('hidden');
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => el.classList.add('hidden'), 4500);
    }

    check(silent = false) {
      if (this.isChecking || this.isDownloading) return;
      this.isChecking = true;
      if (!silent) this._setToast('?”„ ìµœì‹  ë²„ì „???•ì¸?˜ëŠ” ì¤?..');

      if (this.native && typeof this.native.checkForUpdate === 'function') {
        this.native.checkForUpdate(!!silent);
        return;
      }

      // Browser fallback (PC testing)
      fetch(LATEST_API, { headers: { Accept: 'application/vnd.github+json' } })
        .then(r => {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.json();
        })
        .then(rel => {
          const assets = Array.isArray(rel.assets) ? rel.assets : [];
          const apk = assets.find(a => a && a.name && a.name.toLowerCase().endsWith('.apk'));
          const tag = rel.tag_name || '';
          const updateAvailable = !!(tag && apk && compareSemVer(this.currentVersion, tag) < 0);
          this.handleNativeEvent({
            type: 'check_result',
            silent,
            success: true,
            currentVersion: this.currentVersion,
            updateAvailable,
            tagName: tag,
            releaseName: rel.name || tag,
            releaseNotes: (rel.body || 'ìµœì‹  ë²„ì „ ?…ë°?´íŠ¸ê°€ ì¶œì‹œ?˜ì—ˆ?µë‹ˆ??').slice(0, 420),
            htmlUrl: rel.html_url || `https://github.com/${REPO_OWNER}/${REPO_NAME}/releases`,
            apkFileName: apk ? apk.name : '',
            apkDownloadUrl: apk ? apk.browser_download_url : '',
            apkSizeBytes: apk ? apk.size : 0
          });
        })
        .catch(err => {
          this.handleNativeEvent({
            type: 'check_result',
            silent,
            success: false,
            error: '?¤íŠ¸?Œí¬ ?¤ë¥˜: ' + (err.message || err)
          });
        });
    }

    handleNativeEvent(ev) {
      if (!ev || !ev.type) return;

      if (ev.type === 'check_result') {
        this.isChecking = false;
        if (!ev.success) {
          if (!ev.silent) this._setToast('? ï¸ ' + (ev.error || '?…ë°?´íŠ¸ ?•ì¸ ?¤íŒ¨'), true);
          return;
        }
        if (ev.updateAvailable) {
          this.latestRelease = ev;
          this._openUpdateModal(ev);
        } else if (!ev.silent) {
          this._setToast(`??ìµœì‹  ë²„ì „?…ë‹ˆ??(v${this.currentVersion})`);
        }
      } else if (ev.type === 'download_progress') {
        const pct = Math.round((ev.progress || 0) * 100);
        const bar = document.getElementById('update-progress-fill');
        const txt = document.getElementById('update-progress-text');
        if (bar) bar.style.width = `${pct}%`;
        if (txt) {
          const dl = fmtMb(ev.downloadedBytes);
          const tot = fmtMb(ev.totalBytes);
          txt.textContent = `?¤ìš´ë¡œë“œ ì¤?.. ${pct}% (${dl} / ${tot})`;
        }
      } else if (ev.type === 'install_status') {
        this.isDownloading = false;
        const msgEl = document.getElementById('update-status-msg');
        const dlBtn = document.getElementById('btn-update-download');
        const retryBtn = document.getElementById('btn-update-retry');
        if (msgEl) {
          msgEl.textContent = ev.message || '';
          msgEl.style.color = ev.ok ? '#8cf4ff' : '#ffd95a';
          msgEl.classList.remove('hidden');
        }
        if (ev.needPermission) {
          if (retryBtn) retryBtn.classList.remove('hidden');
          if (dlBtn) dlBtn.classList.add('hidden');
        } else if (!ev.ok) {
          if (dlBtn) { dlBtn.disabled = false; dlBtn.textContent = 'â¬??¤ì‹œ ?¤ìš´ë¡œë“œ'; }
        }
      }
    }

    _openUpdateModal(info) {
      this.latestRelease = info;
      const modal = document.getElementById('overlay-update');
      if (!modal) return;
      document.getElementById('update-ver-diff').textContent =
        `v${info.currentVersion || this.currentVersion}  ?? ${info.tagName}`;
      document.getElementById('update-rel-title').textContent =
        `${info.releaseName || info.tagName} (${fmtMb(info.apkSizeBytes)})`;
      document.getElementById('update-notes').textContent =
        info.releaseNotes || 'ìµœì‹  ë²„ì „ ?…ë°?´íŠ¸ê°€ ì¤€ë¹„ë˜?ˆìŠµ?ˆë‹¤.';

      const progWrap = document.getElementById('update-progress-wrap');
      const statusMsg = document.getElementById('update-status-msg');
      const dlBtn = document.getElementById('btn-update-download');
      const retryBtn = document.getElementById('btn-update-retry');
      if (progWrap) progWrap.classList.add('hidden');
      if (statusMsg) statusMsg.classList.add('hidden');
      if (retryBtn) retryBtn.classList.add('hidden');
      if (dlBtn) {
        dlBtn.classList.remove('hidden');
        dlBtn.disabled = false;
        dlBtn.textContent = 'â¬?ì§€ê¸??…ë°?´íŠ¸ (?ë™ ?¤ì¹˜)';
      }
      modal.classList.remove('hidden');
    }

    startDownload() {
      if (!this.latestRelease || this.isDownloading) return;
      const info = this.latestRelease;
      if (this.native && typeof this.native.downloadAndInstall === 'function') {
        this.isDownloading = true;
        const dlBtn = document.getElementById('btn-update-download');
        const progWrap = document.getElementById('update-progress-wrap');
        const bar = document.getElementById('update-progress-fill');
        const txt = document.getElementById('update-progress-text');
        if (dlBtn) { dlBtn.disabled = true; dlBtn.textContent = '?¤ìš´ë¡œë“œ ì¤?..'; }
        if (progWrap) progWrap.classList.remove('hidden');
        if (bar) bar.style.width = '0%';
        if (txt) txt.textContent = 'GitHub?ì„œ APK ?¤ìš´ë¡œë“œ ?œìž‘...';
        this.native.downloadAndInstall(info.apkDownloadUrl, info.apkFileName || 'SuperNopang-update.apk', info.apkSizeBytes || 0);
      } else {
        // PC browser direct download fallback
        window.open(info.apkDownloadUrl || info.htmlUrl, '_blank');
        this.closeModal();
      }
    }

    retryInstall() {
      if (this.native && typeof this.native.retryInstall === 'function') {
        this.native.retryInstall();
      }
    }

    openReleasePage() {
      const url = (this.latestRelease && this.latestRelease.htmlUrl)
        || `https://github.com/${REPO_OWNER}/${REPO_NAME}/releases`;
      if (this.native && typeof this.native.openExternalUrl === 'function') {
        this.native.openExternalUrl(url);
      } else {
        window.open(url, '_blank');
      }
    }

    closeModal() {
      if (this.isDownloading) return;
      const modal = document.getElementById('overlay-update');
      if (modal) modal.classList.add('hidden');
    }
  }

  window.onNopangUpdateEvent = (ev) => {
    if (window.nopangUpdaterUI) window.nopangUpdaterUI.handleNativeEvent(ev);
  };

  window.addEventListener('DOMContentLoaded', () => {
    window.nopangUpdaterUI = new NopangUpdaterUI();
  });
})();
