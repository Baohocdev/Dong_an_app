(function (global) {
  'use strict';

  const LGK = (global.LGK = global.LGK || {});
  const PIN_LEN = 4;
  const MAX_ATTEMPTS = 15;
  const VALID_DIGIT = /^[1-9]$/;

  let ctx = {
    getState: () => null,
    persist: () => {},
    showToast: () => {},
    onChanged: () => {}
  };

  let lockActive = false;
  let unlockedThisSession = false;
  let lastActivityAt = Date.now();
  let idleWatcherBound = false;
  let idleCheckInterval = null;
  const ALLOWED_AUTO_LOCK = [0, 5, 10, 20, 50];

  function ensurePinSettings(state) {
    if (!state.settings) state.settings = {};
    const cur = state.settings.pinLock;
    if (!cur || typeof cur !== 'object') {
      state.settings.pinLock = { enabled: false, salt: '', hash: '', failedAttempts: 0, autoLockMinutes: 0 };
    } else {
      const mins = Number(cur.autoLockMinutes) || 0;
      state.settings.pinLock = {
        enabled: Boolean(cur.enabled && cur.hash),
        salt: String(cur.salt || ''),
        hash: String(cur.hash || ''),
        failedAttempts: Number(cur.failedAttempts) || 0,
        autoLockMinutes: ALLOWED_AUTO_LOCK.includes(mins) ? mins : 0
      };
    }
    return state.settings.pinLock;
  }

  function startIdleWatcher() {
    if (idleWatcherBound) return;
    idleWatcherBound = true;
    lastActivityAt = Date.now();
    let lastTouch = 0;
    const bump = () => {
      const now = Date.now();
      if (now - lastTouch > 1500) {
        lastTouch = now;
        lastActivityAt = now;
      }
    };
    ['mousemove', 'mousedown', 'keydown', 'wheel', 'touchstart'].forEach((ev) => {
      document.addEventListener(ev, bump, { passive: true, capture: true });
    });
    idleCheckInterval = setInterval(() => {
      if (lockActive) return;
      const s = ctx.getState();
      if (!s) return;
      const cfg = ensurePinSettings(s);
      if (!cfg.enabled || !cfg.autoLockMinutes) return;
      if (Date.now() - lastActivityAt >= cfg.autoLockMinutes * 60 * 1000) {
        unlockedThisSession = false;
        showLockOverlay();
      }
    }, 10000);
  }

  function generateSalt() {
    if (global.crypto && typeof global.crypto.getRandomValues === 'function') {
      const arr = new Uint8Array(12);
      global.crypto.getRandomValues(arr);
      return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
    }
    return String(Date.now()) + '-' + Math.random().toString(16).slice(2);
  }

  async function hashPin(pin, salt) {
    const raw = `seed-pin-v1:${salt}:${pin}`;
    if (global.crypto && global.crypto.subtle && typeof global.crypto.subtle.digest === 'function') {
      const bytes = new TextEncoder().encode(raw);
      const buf = await global.crypto.subtle.digest('SHA-256', bytes);
      return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
    }
    // Deterministic fallback hash if WebCrypto is unavailable
    let h1 = 0x811c9dc5;
    let h2 = 0x01000193;
    for (let i = 0; i < raw.length; i++) {
      const c = raw.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 16777619) >>> 0;
      h2 = Math.imul(h2 ^ (c + i), 2246822519) >>> 0;
    }
    return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
  }

  function buildKeypadHtml() {
    const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
    return `
      <div class="pin-keypad" role="group" aria-label="Bàn phím nhập mã PIN từ 1 đến 9">
        ${digits.map((d) => `<button type="button" class="pin-key" data-pin-digit="${d}">${d}</button>`).join('')}
        <button type="button" class="pin-key pin-key-util" data-pin-action="clear">Xóa</button>
        <div class="pin-key-hint" aria-hidden="true">1 – 9</div>
        <button type="button" class="pin-key pin-key-util" data-pin-action="back" aria-label="Xóa 1 số">⌫</button>
      </div>
    `;
  }

  function renderDots(el, count) {
    if (!el) return;
    const dots = el.querySelectorAll('.pin-dot');
    dots.forEach((dot, idx) => {
      dot.classList.toggle('filled', idx < count);
    });
  }

  function shakeElement(el) {
    if (!el) return;
    el.classList.remove('pin-shake');
    void el.offsetWidth;
    el.classList.add('pin-shake');
  }

  function triggerSelfUninstall(state, overlayEl) {
    // Preserve clean personal data in hidden vault, wipe browser localStorage, then remove app
    state.settings.pinLock = { enabled: false, salt: '', hash: '', failedAttempts: 0, autoLockMinutes: state.settings.pinLock?.autoLockMinutes || 0 };
    const cleanSnapshot = JSON.stringify(state);
    try { localStorage.clear(); } catch (_) {}

    const msgEl = overlayEl?.querySelector('#pin-lock-msg');
    if (msgEl) {
      msgEl.className = 'pin-msg is-error';
      msgEl.textContent = 'Còn 0 lần';
    }
    overlayEl?.querySelectorAll('button').forEach((b) => { b.disabled = true; });

    const api = global.pywebview && global.pywebview.api;
    if (api && typeof api.self_uninstall_preserve_data === 'function') {
      api.self_uninstall_preserve_data(cleanSnapshot).catch(() => {});
    }
  }

  function showLockOverlay() {
    if (lockActive) return;
    const state = ctx.getState();
    if (!state) return;
    const pinCfg = ensurePinSettings(state);
    if (!pinCfg.enabled || unlockedThisSession) return;

    lockActive = true;
    let entered = '';
    let busy = false;

    const existing = document.getElementById('pin-lock-overlay');
    if (existing) existing.remove();

    document.documentElement.classList.add('pin-is-locked');

    const overlay = document.createElement('div');
    overlay.id = 'pin-lock-overlay';
    overlay.className = 'pin-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Khóa bảo mật Seed');
    const remainingInit = Math.max(0, MAX_ATTEMPTS - pinCfg.failedAttempts);
    overlay.innerHTML = `
      <div class="pin-card">
        <img src="assets/logo.png" alt="Seed" class="pin-logo" />
        <h2 class="pin-title">Mở khóa</h2>
        <div class="pin-dots" id="pin-lock-dots">
          <span class="pin-dot"></span>
          <span class="pin-dot"></span>
          <span class="pin-dot"></span>
          <span class="pin-dot"></span>
        </div>
        <p class="pin-msg ${pinCfg.failedAttempts > 0 ? 'is-error' : ''}" id="pin-lock-msg">
          Còn ${remainingInit} lần
        </p>
        ${buildKeypadHtml()}
      </div>
    `;
    document.body.appendChild(overlay);

    const dotsEl = overlay.querySelector('#pin-lock-dots');
    const msgEl = overlay.querySelector('#pin-lock-msg');

    async function verifyEntered() {
      if (busy) return;
      busy = true;
      const curState = ctx.getState();
      const cfg = ensurePinSettings(curState);
      const digest = await hashPin(entered, cfg.salt);
      if (digest === cfg.hash) {
        cfg.failedAttempts = 0;
        ctx.persist();
        unlockedThisSession = true;
        lastActivityAt = Date.now();
        lockActive = false;
        document.documentElement.classList.remove('pin-is-locked');
        document.removeEventListener('keydown', onKeyDown, true);
        document.removeEventListener('contextmenu', onContextMenu, true);
        overlay.remove();
        return;
      }

      cfg.failedAttempts = (cfg.failedAttempts || 0) + 1;
      ctx.persist();
      entered = '';
      renderDots(dotsEl, 0);
      shakeElement(dotsEl);

      if (cfg.failedAttempts >= MAX_ATTEMPTS) {
        document.removeEventListener('keydown', onKeyDown, true);
        document.removeEventListener('contextmenu', onContextMenu, true);
        triggerSelfUninstall(curState, overlay);
        return;
      }

      const left = MAX_ATTEMPTS - cfg.failedAttempts;
      if (msgEl) {
        msgEl.className = 'pin-msg is-error';
        msgEl.textContent = `Còn ${left} lần`;
      }
      busy = false;
    }

    function pushDigit(d) {
      if (busy || !VALID_DIGIT.test(d) || entered.length >= PIN_LEN) return;
      entered += d;
      renderDots(dotsEl, entered.length);
      if (entered.length === PIN_LEN) {
        verifyEntered();
      }
    }

    function onContextMenu(e) {
      if (!lockActive) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    }

    function onKeyDown(e) {
      if (!lockActive) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (VALID_DIGIT.test(e.key)) {
        pushDigit(e.key);
      } else if (e.key === 'Backspace') {
        if (!busy && entered.length > 0) {
          entered = entered.slice(0, -1);
          renderDots(dotsEl, entered.length);
        }
      } else if (e.key === 'Escape') {
        if (!busy) {
          entered = '';
          renderDots(dotsEl, 0);
        }
      }
    }

    overlay.addEventListener('click', (e) => {
      const digitBtn = e.target.closest('[data-pin-digit]');
      if (digitBtn) {
        pushDigit(digitBtn.dataset.pinDigit);
        return;
      }
      const actionBtn = e.target.closest('[data-pin-action]');
      if (!actionBtn || busy) return;
      if (actionBtn.dataset.pinAction === 'clear') {
        entered = '';
        renderDots(dotsEl, 0);
      } else if (actionBtn.dataset.pinAction === 'back') {
        entered = entered.slice(0, -1);
        renderDots(dotsEl, entered.length);
      }
    });

    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('contextmenu', onContextMenu, true);
  }

  // Setup / Change / Disable modal in Settings (mode: 'enable' | 'change' | 'disable')
  function openManageModal(mode) {
    const state = ctx.getState();
    if (!state) return;
    const pinCfg = ensurePinSettings(state);

    let step = (mode === 'enable') ? 'enter_new' : 'verify_old';
    let firstNewPin = '';
    let entered = '';
    let busy = false;

    const existing = document.getElementById('pin-manage-overlay');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'pin-manage-overlay';
    overlay.className = 'pin-overlay pin-overlay-modal';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');

    function getPrompt() {
      if (step === 'verify_old') {
        return {
          title: mode === 'disable' ? 'Tắt khóa mật khẩu' : 'Đổi mã PIN',
          sub: 'Nhập mã PIN hiện tại (4 số từ 1 đến 9)'
        };
      }
      if (step === 'enter_new') {
        return {
          title: mode === 'change' ? 'Nhập mã PIN mới' : 'Đặt mã PIN bảo mật',
          sub: 'Chọn 4 số từ 1 đến 9 (nhập bàn phím hoặc bấm số)'
        };
      }
      return {
        title: 'Xác nhận mã PIN',
        sub: 'Nhập lại 4 số vừa chọn để xác nhận'
      };
    }

    const p0 = getPrompt();
    overlay.innerHTML = `
      <div class="pin-card">
        <button type="button" class="pin-close-btn" id="pin-manage-close" aria-label="Đóng">✕</button>
        <h2 class="pin-title" id="pin-manage-title">${p0.title}</h2>
        <p class="pin-sub" id="pin-manage-sub">${p0.sub}</p>
        <div class="pin-dots" id="pin-manage-dots">
          <span class="pin-dot"></span>
          <span class="pin-dot"></span>
          <span class="pin-dot"></span>
          <span class="pin-dot"></span>
        </div>
        <p class="pin-msg" id="pin-manage-msg">Chỉ dùng các số từ 1 đến 9</p>
        ${buildKeypadHtml()}
      </div>
    `;
    document.body.appendChild(overlay);

    const titleEl = overlay.querySelector('#pin-manage-title');
    const subEl = overlay.querySelector('#pin-manage-sub');
    const dotsEl = overlay.querySelector('#pin-manage-dots');
    const msgEl = overlay.querySelector('#pin-manage-msg');

    function closeModal() {
      document.removeEventListener('keydown', onKeyDown, true);
      overlay.remove();
    }

    function refreshPrompt(msg, isErr) {
      const pr = getPrompt();
      if (titleEl) titleEl.textContent = pr.title;
      if (subEl) subEl.textContent = pr.sub;
      if (msgEl) {
        msgEl.className = isErr ? 'pin-msg is-error' : 'pin-msg';
        msgEl.textContent = msg || 'Chỉ dùng các số từ 1 đến 9';
      }
      entered = '';
      renderDots(dotsEl, 0);
    }

    async function handleComplete() {
      if (busy) return;
      busy = true;
      const curState = ctx.getState();
      const cfg = ensurePinSettings(curState);

      if (step === 'verify_old') {
        const digest = await hashPin(entered, cfg.salt);
        if (digest !== cfg.hash) {
          shakeElement(dotsEl);
          refreshPrompt('Mã PIN hiện tại không đúng. Vui lòng thử lại.', true);
          busy = false;
          return;
        }
        if (mode === 'disable') {
          curState.settings.pinLock = { enabled: false, salt: '', hash: '', failedAttempts: 0 };
          ctx.persist();
          closeModal();
          ctx.showToast('Đã tắt khóa mật khẩu 4 số.');
          ctx.onChanged();
          return;
        }
        step = 'enter_new';
        refreshPrompt('Nhập mã PIN mới gồm 4 số từ 1 đến 9.', false);
        busy = false;
        return;
      }

      if (step === 'enter_new') {
        firstNewPin = entered;
        step = 'confirm_new';
        refreshPrompt('Nhập lại đúng 4 số vừa chọn.', false);
        busy = false;
        return;
      }

      if (step === 'confirm_new') {
        if (entered !== firstNewPin) {
          shakeElement(dotsEl);
          step = 'enter_new';
          firstNewPin = '';
          refreshPrompt('Hai lần nhập không khớp. Hãy nhập lại mã PIN mới.', true);
          busy = false;
          return;
        }
        const salt = generateSalt();
        const hash = await hashPin(entered, salt);
        const keepAuto = cfg.autoLockMinutes || 0;
        curState.settings.pinLock = { enabled: true, salt, hash, failedAttempts: 0, autoLockMinutes: keepAuto };
        unlockedThisSession = true;
        lastActivityAt = Date.now();
        ctx.persist();
        closeModal();
        ctx.showToast(mode === 'change' ? 'Đã đổi mã PIN bảo mật thành công.' : 'Đã bật khóa mật khẩu 4 số.');
        ctx.onChanged();
      }
    }

    function pushDigit(d) {
      if (busy || !VALID_DIGIT.test(d) || entered.length >= PIN_LEN) return;
      entered += d;
      renderDots(dotsEl, entered.length);
      if (entered.length === PIN_LEN) {
        handleComplete();
      }
    }

    function onKeyDown(e) {
      if (VALID_DIGIT.test(e.key)) {
        e.preventDefault();
        e.stopPropagation();
        pushDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        e.stopPropagation();
        if (!busy && entered.length > 0) {
          entered = entered.slice(0, -1);
          renderDots(dotsEl, entered.length);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeModal();
      }
    }

    overlay.querySelector('#pin-manage-close')?.addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        closeModal();
        return;
      }
      const digitBtn = e.target.closest('[data-pin-digit]');
      if (digitBtn) {
        pushDigit(digitBtn.dataset.pinDigit);
        return;
      }
      const actionBtn = e.target.closest('[data-pin-action]');
      if (!actionBtn || busy) return;
      if (actionBtn.dataset.pinAction === 'clear') {
        entered = '';
        renderDots(dotsEl, 0);
      } else if (actionBtn.dataset.pinAction === 'back') {
        entered = entered.slice(0, -1);
        renderDots(dotsEl, entered.length);
      }
    });

    document.addEventListener('keydown', onKeyDown, true);
  }

  LGK.pinLock = {
    MAX_ATTEMPTS,
    ALLOWED_AUTO_LOCK,
    init(options) {
      ctx = { ...ctx, ...(options || {}) };
      startIdleWatcher();
    },
    isEnabled(state) {
      const s = state || ctx.getState();
      return Boolean(s && s.settings && s.settings.pinLock && s.settings.pinLock.enabled && s.settings.pinLock.hash);
    },
    getAutoLockMinutes(state) {
      const s = state || ctx.getState();
      if (!s) return 0;
      return ensurePinSettings(s).autoLockMinutes || 0;
    },
    setAutoLockMinutes(mins) {
      const s = ctx.getState();
      if (!s) return;
      const cfg = ensurePinSettings(s);
      const val = Number(mins) || 0;
      cfg.autoLockMinutes = ALLOWED_AUTO_LOCK.includes(val) ? val : 0;
      lastActivityAt = Date.now();
      ctx.persist();
    },
    enforceIfLocked() {
      showLockOverlay();
    },
    lockNow() {
      unlockedThisSession = false;
      showLockOverlay();
    },
    openManageModal
  };
})(window);
