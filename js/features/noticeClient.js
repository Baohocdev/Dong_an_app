(function (global) {
  'use strict';

  const LGK = (global.LGK = global.LGK || {});
  let remoteNoticeTimer = null;
  let activeNoticeIdShown = '';

  function dismiss(ctx, noticeId) {
    const state = ctx.getState();
    if (!state.settings) state.settings = {};
    if (!Array.isArray(state.settings.dismissedNoticeIds)) {
      state.settings.dismissedNoticeIds = [];
    }
    if (noticeId && !state.settings.dismissedNoticeIds.includes(noticeId)) {
      state.settings.dismissedNoticeIds.push(noticeId);
      if (state.settings.dismissedNoticeIds.length > 40) {
        state.settings.dismissedNoticeIds = state.settings.dismissedNoticeIds.slice(-40);
      }
      ctx.persist();
    }
    const overlay = document.getElementById('cute-notice-overlay');
    if (overlay) {
      overlay.classList.add('closing');
      setTimeout(() => overlay.remove(), 240);
    }
  }

  function showCuteNoticeCard(ctx, notice) {
    if (!notice || !notice.id || activeNoticeIdShown === notice.id) return;
    if (document.getElementById('cute-notice-overlay')) return;
    activeNoticeIdShown = notice.id;

    const escapeHtml = ctx.escapeHtml;
    const linesHtml = escapeHtml(notice.message || '')
      .split(/\n+/)
      .filter(Boolean)
      .map((line) => `<p>${line}</p>`)
      .join('');

    const validViews = new Set(['dashboard', 'library', 'practice', 'bible', 'game', 'music', 'titles', 'tips', 'settings', 'quicksearch']);
    const hasAction = Boolean(notice.actionLabel && notice.actionView && validViews.has(notice.actionView));

    const overlay = document.createElement('div');
    overlay.id = 'cute-notice-overlay';
    overlay.className = 'cute-notice-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', notice.title || 'Thông báo từ Seed');

    overlay.innerHTML = `
      <div class="cute-notice-card">
        <div class="cn-sparkles" aria-hidden="true">
          <span class="cn-star s1">✦</span>
          <span class="cn-star s2">✧</span>
          <span class="cn-star s3">✦</span>
        </div>
        <button type="button" class="cn-close-x" id="cn-close-x" aria-label="Đóng thông báo">✕</button>

        <div class="cn-hero-row">
          <div class="cn-avatar-wrap">
            <img src="assets/game-bgs/companion_3d.jpg" alt="Sứ giả Đóng Ấn 3D" class="cn-avatar" />
            <span class="cn-wax-seal" aria-hidden="true">💌</span>
          </div>
          <div class="cn-head-meta">
            <span class="cn-badge">${escapeHtml(notice.badge || '💌 Lời nhắn mới từ Seed')}</span>
            <h3>${escapeHtml(notice.title || 'Thông báo mới')}</h3>
            ${notice.date ? `<span class="cn-date">Gửi ngày ${escapeHtml(notice.date)}</span>` : ''}
          </div>
        </div>

        <div class="cn-letter-body">
          ${linesHtml}
        </div>

        <div class="cn-actions">
          ${hasAction ? `<button type="button" class="btn btn-gold cn-cta-btn" id="cn-action-btn">${escapeHtml(notice.actionLabel)}</button>` : ''}
          <button type="button" class="btn cn-ok-btn" id="cn-ok-btn">✓ Đã đọc, cảm ơn!</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const closeIt = () => dismiss(ctx, notice.id);
    overlay.querySelector('#cn-close-x')?.addEventListener('click', closeIt);
    overlay.querySelector('#cn-ok-btn')?.addEventListener('click', closeIt);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeIt();
    });
    overlay.querySelector('#cn-action-btn')?.addEventListener('click', () => {
      const targetView = notice.actionView;
      dismiss(ctx, notice.id);
      if (targetView === 'game' && LGK.gameMode && typeof LGK.gameMode.openShop === 'function' && /cửa hàng|quà|miễn phí|noel/i.test(`${notice.title} ${notice.message} ${notice.actionLabel}`)) {
        ctx.switchView('game');
        setTimeout(() => LGK.gameMode.openShop(), 80);
      } else if (targetView) {
        ctx.switchView(targetView);
      }
    });
  }

  async function check(ctx) {
    if (!global.pywebview || !global.pywebview.api || typeof global.pywebview.api.fetch_remote_notice !== 'function') {
      return;
    }
    try {
      const res = await global.pywebview.api.fetch_remote_notice();
      const notice = res && res.ok ? res.notice : null;
      if (!notice || !notice.id) return;
      if (notice.expiresAt) {
        const today = LGK.srs.getLocalDateKey();
        if (today > notice.expiresAt) return;
      }
      const state = ctx.getState();
      const dismissed = (state.settings && Array.isArray(state.settings.dismissedNoticeIds))
        ? state.settings.dismissedNoticeIds
        : [];
      if (dismissed.includes(notice.id)) return;
      showCuteNoticeCard(ctx, notice);
    } catch (_) {}
  }

  function startPolling(ctx) {
    setTimeout(() => check(ctx), 1200);
    if (!remoteNoticeTimer) {
      remoteNoticeTimer = setInterval(() => check(ctx), 15 * 60 * 1000);
    }
  }

  LGK.noticeClient = { check, showCuteNoticeCard, startPolling };
})(window);
