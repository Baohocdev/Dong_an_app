(function (global) {
  'use strict';

  const LGK = (global.LGK = global.LGK || {});

  function shuffleArr(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function getPool(filter) {
    const all = (LGK.bibleTimeline && Array.isArray(LGK.bibleTimeline.EVENTS)) ? LGK.bibleTimeline.EVENTS : [];
    if (filter === 'Cựu Ước' || filter === 'Tân Ước') {
      return all.filter((ev) => ev.testament === filter);
    }
    if (filter === 'hard_kings') {
      return all.filter((ev) => ev.order >= 21 && ev.order <= 38);
    }
    if (filter === 'hard_gospels') {
      return all.filter((ev) => ev.order >= 39 && ev.order <= 60);
    }
    return all;
  }

  function getTargetCount(diff, filter, isSurvival) {
    if (isSurvival) {
      return Math.max(6, getPool(filter).length - 1);
    }
    return 4 + diff.level * 2;
  }

  function drawDeck(pool, targetCards, diffLevel, isSurvival) {
    const sorted = pool.slice().sort((a, b) => a.order - b.order);
    const need = Math.min(sorted.length, targetCards + 1);
    if (isSurvival || need >= sorted.length) {
      return shuffleArr(sorted).slice(0, need);
    }
    if (diffLevel === 1) {
      const step = sorted.length / need;
      const picked = [];
      for (let i = 0; i < need; i++) {
        const idx = Math.min(sorted.length - 1, Math.floor(i * step + Math.random() * Math.max(1, step * 0.45)));
        if (!picked.includes(sorted[idx])) picked.push(sorted[idx]);
      }
      while (picked.length < need) {
        const cand = sorted[Math.floor(Math.random() * sorted.length)];
        if (!picked.includes(cand)) picked.push(cand);
      }
      return shuffleArr(picked);
    }
    const windowSize = diffLevel === 2
      ? Math.min(sorted.length, Math.max(need + 6, 24))
      : (diffLevel === 3
        ? Math.min(sorted.length, Math.max(need + 4, 15))
        : Math.min(sorted.length, need + 2));
    const maxStart = Math.max(0, sorted.length - windowSize);
    const startIdx = Math.floor(Math.random() * (maxStart + 1));
    return shuffleArr(sorted.slice(startIdx, startIdx + windowSize)).slice(0, need);
  }

  function formatRef(ref, refMode) {
    if (!ref || refMode === 'hidden') return '';
    if (refMode === 'book') {
      return String(ref).replace(/\s+\d+.*$/, '').trim();
    }
    return ref;
  }

  function getFallbackImg(ev) {
    const fb = (LGK.bibleTimeline && LGK.bibleTimeline.ERA_FALLBACKS) || {};
    return fb[ev.era] || 'assets/illustrations/faith.jpg';
  }

  function buildQuestion(gUi, diff) {
    const curr = gUi.timelineDeck.shift() || null;
    gUi.timelineCurrent = curr;
    if (!curr) return null;
    const refMode = diff.level === 1 ? 'full' : (diff.level === 2 ? 'book' : 'hidden');
    const hideSummary = diff.level >= 4;
    let badge = `⏳ Dòng Thời Gian · ${curr.testament}`;
    if (gUi.timelineSurvival) {
      badge = `🔥 Sinh Tồn Học Giả · ${(gUi.timelinePlaced || []).length} mốc`;
    } else if (diff.level >= 4) {
      badge = `🔥 Học Giả · Ẩn sách & mô tả`;
    } else if (diff.level === 3) {
      badge = `⚡ Cao Thủ · Ẩn địa chỉ sách`;
    } else if (diff.level === 2) {
      badge = `⏳ Tinh Thông · Ẩn số chương`;
    }
    return {
      kind: 'timeline',
      badge,
      refMode,
      hideRef: refMode === 'hidden',
      hideSummary,
      event: curr
    };
  }

  function renderCardHtml(escapeHtml, ev, opts) {
    const o = opts || {};
    const imgSrc = escapeHtml(ev.image);
    const jpgFallback = escapeHtml(ev.image.replace(/\.png$/i, '.jpg'));
    const eraFallback = escapeHtml(getFallbackImg(ev));
    const cls = [
      'tl-card',
      o.isHand ? 'active-hand' : 'placed-card',
      o.isCorrect ? 'just-correct' : '',
      o.isWrong ? 'just-wrong' : ''
    ].filter(Boolean).join(' ');
    const refMode = o.refMode || (o.hideRef ? 'hidden' : 'full');
    const shownRef = formatRef(ev.ref, refMode);

    return `
      <div class="${cls}" ${o.idAttr || ''} data-tl-card="${escapeHtml(ev.id)}" title="${o.hideSummary ? escapeHtml(ev.shortTitle) : escapeHtml(ev.summary)}">
        <div class="tl-card-head">
          ${o.showYear
            ? `<span class="tl-card-year">${escapeHtml(ev.yearLabel)}</span>`
            : `<span class="tl-card-grip">⋮⋮ Kéo hoặc bấm khe</span>`}
        </div>
        <div class="tl-card-art">
          <img src="${imgSrc}" alt="${escapeHtml(ev.shortTitle)}" draggable="false" data-fb-jpg="${jpgFallback}" data-fb-era="${eraFallback}" onerror="if(!this.dataset.t1){this.dataset.t1='1';this.src=this.dataset.fbJpg;}else if(!this.dataset.t2){this.dataset.t2='1';this.src=this.dataset.fbEra;}" />
        </div>
        <div class="tl-card-foot">
          <div class="tl-card-title">${escapeHtml(ev.shortTitle)}</div>
          ${shownRef
            ? `<div class="tl-card-ref">${escapeHtml(shownRef)}</div>`
            : `<div class="tl-card-ref hidden-ref">${o.hideSummary ? 'Ẩn sách & mô tả' : 'Ẩn địa chỉ sách'}</div>`}
        </div>
      </div>
    `;
  }

  function renderStage(escapeHtml, gUi, q) {
    const placed = gUi.timelinePlaced || [];
    const curEv = q.event;
    const n = placed.length;
    const cardsPerRow = n <= 6 ? 6 : (n <= 12 ? 6 : 7);
    const densityCls = n <= 6 ? 'tl-density-lg' : (n <= 12 ? 'tl-density-md' : 'tl-density-sm');
    const totalRows = Math.max(1, Math.ceil(n / cardsPerRow));

    const makeSlotHtml = (slotIdx, labelHint) => `
      <button type="button" class="tl-drop-slot" data-tl-slot="${slotIdx}" ${gUi.locked ? 'disabled' : ''} title="${escapeHtml(labelHint)}">
        <span class="tl-slot-plus">+</span>
        <span class="tl-slot-lbl">Đặt</span>
      </button>
    `;

    let snakeRowsHtml = '';
    for (let r = 0; r < totalRows; r++) {
      const start = r * cardsPerRow;
      const end = Math.min(n, start + cardsPerRow);
      const isRev = (r % 2 === 1);
      let rowItemsHtml = '';
      for (let idx = start; idx < end; idx++) {
        const item = placed[idx];
        rowItemsHtml += makeSlotHtml(idx, `Đặt trước ${item.shortTitle}`);
        rowItemsHtml += renderCardHtml(escapeHtml, item, {
          showYear: true,
          refMode: 'full',
          isCorrect: gUi.timelineLastPlacedId === item.id,
          isWrong: gUi.timelineLastWrongId === item.id
        });
      }
      if (r === totalRows - 1) {
        rowItemsHtml += makeSlotHtml(n, 'Đặt vào cuối trục thời gian');
      }
      snakeRowsHtml += `
        <div class="tl-snake-row ${isRev ? 'is-reverse' : 'is-forward'}" data-tl-row="${r}">
          <div class="tl-row-rail" aria-hidden="true"></div>
          <span class="tl-row-dir-tag" aria-hidden="true">${isRev ? '← TIẾP THEO' : (r === 0 ? 'XƯA HƠN →' : 'TIẾP THEO →')}</span>
          <div class="tl-row-items">
            ${rowItemsHtml}
          </div>
        </div>
      `;
      if (r < totalRows - 1) {
        const turnSide = isRev ? 'turn-left' : 'turn-right';
        snakeRowsHtml += `
          <div class="tl-snake-turn ${turnSide}" aria-hidden="true">
            <div class="tl-turn-arc"><span>${isRev ? '⤶' : '⤵'}</span></div>
          </div>
        `;
      }
    }

    return `
      <div class="tl-stage ${densityCls}">
        <div class="tl-hand-zone">
          ${!gUi.locked
            ? `
              <div class="tl-hand-meta">
                <div class="tl-hand-top-row">
                  <span class="tl-hand-kicker">⏳ THẺ ĐANG CẦM · KÉO THẢ VÀO KHE HOẶC BẤM +</span>
                  <span class="tl-mode-pill">${escapeHtml(q.badge)}</span>
                </div>
                ${q.hideSummary
                  ? `<p class="tl-hand-summary tl-hardcore-note">🔥 <b>Chế độ Học Giả:</b> Đã ẩn cả địa chỉ Kinh Thánh lẫn mô tả — hãy dựa vào tranh minh họa, tên sự kiện và kiến thức lịch sử Kinh Thánh của bạn!</p>`
                  : `<p class="tl-hand-summary">${escapeHtml(curEv.summary)}</p>`}
              </div>
              <div class="tl-hand-card-wrap">
                ${renderCardHtml(escapeHtml, curEv, {
                  isHand: true,
                  idAttr: 'id="tl-active-card"',
                  showYear: false,
                  refMode: q.refMode,
                  hideSummary: q.hideSummary
                })}
              </div>
            `
            : `
              <div class="tl-feedback-banner ${gUi.feedback === 'correct' ? 'ok' : 'miss'}">
                ${escapeHtml(gUi.timelineFeedbackText)}
              </div>
            `}
        </div>

        <div class="tl-axis-labels">
          <span>← XƯA HƠN (Sáng Thế)</span>
          <span>TRỤC UỐN LƯỢN (${placed.length} mốc đã mở · ${totalRows} hàng)</span>
          <span>GẦN HƠN (Khải Huyền) →</span>
        </div>

        <div class="tl-snake-board" id="tl-track-viewport">
          ${snakeRowsHtml}
        </div>
      </div>
    `;
  }

  function wireDragAndDrop(gUi, onPlaceSlot) {
    const tlCard = document.getElementById('tl-active-card');
    const tlViewport = document.getElementById('tl-track-viewport');
    if (!tlCard || !tlViewport || gUi.locked) return;

    tlCard.addEventListener('pointerdown', (e) => {
      if (e.button && e.button !== 0) return;
      e.preventDefault();
      try { tlCard.setPointerCapture(e.pointerId); } catch (_) {}

      const startX = e.clientX;
      const startY = e.clientY;
      let lastX = startX;
      let lastY = startY;
      let dragging = false;
      let ghost = null;
      let activeSlot = null;
      let rafId = 0;

      const slotCache = Array.from(tlViewport.querySelectorAll('.tl-drop-slot')).map((el) => {
        const r = el.getBoundingClientRect();
        return { el, idx: Number(el.dataset.tlSlot), cx: (r.left + r.right) * 0.5, cy: (r.top + r.bottom) * 0.5 };
      });

      const updateDragFrame = () => {
        rafId = 0;
        if (!dragging || !ghost) return;
        ghost.style.transform = `translate3d(${lastX}px, ${lastY}px, 0) translate(-50%, -52%) rotate(-2.5deg) scale(1.03)`;
        let nearest = null;
        let minDist = 135;
        for (let i = 0; i < slotCache.length; i++) {
          const s = slotCache[i];
          const d = Math.hypot(lastX - s.cx, lastY - s.cy);
          if (d < minDist) { minDist = d; nearest = s; }
        }
        if (nearest !== activeSlot) {
          if (activeSlot) activeSlot.el.classList.remove('drop-active');
          if (nearest) nearest.el.classList.add('drop-active');
          activeSlot = nearest;
        }
      };

      const onMove = (ev) => {
        lastX = ev.clientX;
        lastY = ev.clientY;
        if (!dragging) {
          if (Math.hypot(lastX - startX, lastY - startY) <= 5) return;
          dragging = true;
          tlCard.classList.add('is-dragging-source');
          ghost = tlCard.cloneNode(true);
          ghost.id = '';
          ghost.className = 'tl-card tl-drag-ghost';
          ghost.style.left = '0px';
          ghost.style.top = '0px';
          ghost.style.transform = `translate3d(${lastX}px, ${lastY}px, 0) translate(-50%, -52%) rotate(-2.5deg) scale(1.03)`;
          document.body.appendChild(ghost);
        }
        if (!rafId) rafId = requestAnimationFrame(updateDragFrame);
      };

      const cleanupDrag = (commit) => {
        if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onCancel);
        window.removeEventListener('blur', onCancel);
        try { tlCard.releasePointerCapture(e.pointerId); } catch (_) {}
        tlCard.classList.remove('is-dragging-source');
        const pickedIdx = (commit && dragging && activeSlot) ? activeSlot.idx : null;
        if (activeSlot) { activeSlot.el.classList.remove('drop-active'); activeSlot = null; }
        if (ghost) { ghost.remove(); ghost = null; }
        if (pickedIdx !== null) onPlaceSlot(pickedIdx);
      };

      const onUp = () => cleanupDrag(true);
      const onCancel = () => cleanupDrag(false);
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onCancel);
      window.addEventListener('blur', onCancel);
    });
  }

  LGK.gameTimeline = {
    getPool,
    getTargetCount,
    drawDeck,
    formatRef,
    getFallbackImg,
    buildQuestion,
    renderCardHtml,
    renderStage,
    wireDragAndDrop
  };
})(window);
