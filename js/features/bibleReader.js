(function (global) {
  'use strict';

  const LGK = (global.LGK = global.LGK || {});

  const bibleUi = {
    bookId: 42, // Giăng (mặc định mở Giăng 3 lần đầu)
    chapter: 3,
    spreadIndex: 0,
    turnDirection: '', // 'next' | 'prev' | ''
    chapterData: null,
    selectionStart: null,
    selectionEnd: null,
    pickerOpen: false,
    pickerTab: 'NT', // 'OT' | 'NT' | 'chapters' | 'search' | 'highlights'
    pickerBookId: 42,
    searchQuery: '',
    searchResults: [],
    highlightItems: [],
    highlightsLoading: false,
    aaOpen: false,
    musicOpen: false,
    musicPlaying: false,
    musicTracks: [
      { id: 'peace-soaking-worship.mp3', title: 'Peace — Nhạc Không Lời Tĩnh Nguyện', url: 'assets/music/peace-soaking-worship.mp3' }
    ],
    musicTrackIdx: 0,
    fullscreen: false,
    isLoading: false
  };

  let ctx = null;
  let paginationCache = { key: '', spreads: null };
  let ambientAudio = null;

  function ensureAmbientAudio() {
    if (!ambientAudio) {
      ambientAudio = new Audio();
      ambientAudio.loop = true;
      const cfg = getBibleSettings();
      ambientAudio.volume = typeof cfg.musicVolume === 'number' ? cfg.musicVolume : 0.35;
      ambientAudio.addEventListener('ended', () => {
        if (!ambientAudio.loop && bibleUi.musicTracks.length > 1) {
          bibleUi.musicTrackIdx = (bibleUi.musicTrackIdx + 1) % bibleUi.musicTracks.length;
          playCurrentAmbientTrack();
        }
      });
    }
    return ambientAudio;
  }

  function playCurrentAmbientTrack() {
    const tracks = bibleUi.musicTracks || [];
    if (tracks.length === 0) return;
    const track = tracks[bibleUi.musicTrackIdx] || tracks[0];
    const audio = ensureAmbientAudio();
    const targetSrc = new URL(track.url, window.location.href).href;
    if (audio.src !== targetSrc) {
      audio.src = track.url;
    }
    audio.play().then(() => {
      bibleUi.musicPlaying = true;
      render();
    }).catch(() => {
      ctx && ctx.showToast('Không phát được tệp nhạc nền lúc này.');
    });
  }

  function toggleAmbientMusic() {
    const audio = ensureAmbientAudio();
    if (bibleUi.musicPlaying && !audio.paused) {
      audio.pause();
      bibleUi.musicPlaying = false;
      render();
    } else {
      playCurrentAmbientTrack();
    }
  }

  function setAmbientVolume(vol) {
    const clamped = Math.max(0, Math.min(1, Number(vol)));
    const cfg = getBibleSettings();
    cfg.musicVolume = clamped;
    const audio = ensureAmbientAudio();
    audio.volume = clamped;
    ctx && ctx.persist();
  }

  function loadAmbientTracks() {
    const api = global.pywebview && global.pywebview.api;
    if (api && typeof api.list_ambient_music === 'function') {
      api.list_ambient_music().then((res) => {
        if (res && Array.isArray(res.tracks) && res.tracks.length > 0) {
          bibleUi.musicTracks = res.tracks;
        }
      }).catch(() => {});
    }
  }

  function resetPaginationCache() {
    paginationCache = { key: '', spreads: null };
  }

  function clearSelection() {
    bibleUi.selectionStart = null;
    bibleUi.selectionEnd = null;
  }

  function getSelectedRange() {
    if (!bibleUi.selectionStart) return null;
    const s = bibleUi.selectionStart;
    const e = bibleUi.selectionEnd || s;
    return { start: Math.min(s, e), end: Math.max(s, e) };
  }

  function isVerseSelected(vNum) {
    const r = getSelectedRange();
    return Boolean(r && vNum >= r.start && vNum <= r.end);
  }

  function applyFullscreenClass() {
    const shell = document.getElementById('app-shell');
    if (!shell) return;
    const active = Boolean(bibleUi.fullscreen && ctx && ctx.getCurrentView() === 'bible');
    shell.classList.toggle('bible-fullscreen', active);
  }

  function setFullscreen(flag) {
    bibleUi.fullscreen = Boolean(flag);
    applyFullscreenClass();
    resetPaginationCache();
    // Bảo toàn câu đầu trang hiện tại khi phóng to/thu nhỏ để không mất mạch đọc
    const anchorVerse = getFirstVisibleVerseNum();
    if (anchorVerse && bibleUi.chapterData) {
      const spreads = getCurrentSpreads();
      const idx = findSpreadIndexForVerse(spreads, anchorVerse);
      if (idx >= 0) bibleUi.spreadIndex = idx;
    }
    render();
  }

  function init(appContext) {
    ctx = appContext;
    const saved = getBibleSettings();
    bibleUi.bookId = typeof saved.bookId === 'number' ? saved.bookId : 42;
    bibleUi.chapter = typeof saved.chapter === 'number' ? saved.chapter : 3;
    bibleUi.pickerBookId = bibleUi.bookId;
    loadAmbientTracks();

    // Keyboard shortcuts in Bible Reader
    document.addEventListener('keydown', (e) => {
      if (!ctx || ctx.getCurrentView() !== 'bible') return;
      const tag = document.activeElement && document.activeElement.tagName;

      if (e.key === 'Escape') {
        if (bibleUi.aaOpen || bibleUi.musicOpen) {
          bibleUi.aaOpen = false;
          bibleUi.musicOpen = false;
          render();
          return;
        }
        if (bibleUi.pickerOpen) {
          bibleUi.pickerOpen = false;
          render();
          return;
        }
        if (bibleUi.fullscreen) {
          setFullscreen(false);
          return;
        }
        if (bibleUi.selectionStart) {
          clearSelection();
          render();
          return;
        }
      }

      if (bibleUi.pickerOpen) return;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNextSpread();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrevSpread();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        setFullscreen(!bibleUi.fullscreen);
      }
    });

    // Close Aa / Music popover when clicking outside
    document.addEventListener('click', (e) => {
      let changed = false;
      if (bibleUi.aaOpen && !e.target.closest('#bible-aa-wrap')) {
        bibleUi.aaOpen = false;
        changed = true;
      }
      if (bibleUi.musicOpen && !e.target.closest('#bible-music-wrap')) {
        bibleUi.musicOpen = false;
        changed = true;
      }
      if (changed) render();
    });

    // Re-paginate cleanly whenever the window is resized
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      if (!ctx || ctx.getCurrentView() !== 'bible' || !bibleUi.chapterData) return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const anchorVerse = getFirstVisibleVerseNum();
        resetPaginationCache();
        if (anchorVerse) {
          const spreads = getCurrentSpreads();
          const idx = findSpreadIndexForVerse(spreads, anchorVerse);
          if (idx >= 0) bibleUi.spreadIndex = idx;
        }
        render();
      }, 120);
    });
  }

  function getBibleSettings() {
    const st = ctx ? ctx.getState() : null;
    const defaults = {
      bookId: 42,
      chapter: 3,
      fontSize: 17,
      lineHeight: 1.85,
      textAlign: 'left',
      fontStyle: 'classic',
      paperTone: 'cream',
      highlights: {},
      chaptersRead: []
    };
    if (!st) return defaults;
    if (!st.bibleReader) {
      st.bibleReader = { ...defaults };
    }
    const br = st.bibleReader;
    if (!br.highlights) br.highlights = {};
    if (!Array.isArray(br.chaptersRead)) br.chaptersRead = [];
    if (typeof br.lineHeight !== 'number') br.lineHeight = 1.85;
    if (br.textAlign !== 'left' && br.textAlign !== 'justify') br.textAlign = 'left';
    if (!['classic', 'vintage', 'modern'].includes(br.fontStyle)) br.fontStyle = 'classic';
    if (!['cream', 'sepia', 'vintage', 'dark'].includes(br.paperTone)) br.paperTone = 'cream';
    return br;
  }

  function saveReadingPosition() {
    const cfg = getBibleSettings();
    cfg.bookId = bibleUi.bookId;
    cfg.chapter = bibleUi.chapter;
    ctx.persist();
  }

  function getEffectivePaperTone(cfg) {
    const appTheme = ctx && ctx.getState && ctx.getState().settings && ctx.getState().settings.theme;
    if (cfg.paperTone === 'dark' || cfg.paperTone === 'sepia' || cfg.paperTone === 'vintage') return cfg.paperTone;
    if (appTheme === 'dark' && !cfg.paperToneExplicit) return 'dark';
    return cfg.paperTone || 'cream';
  }

  /**
   * Tính kích thước khả dụng chính xác của 1 trang nội dung (.book-page-content).
   */
  function getPageBoxDimensions() {
    const isSingleCol = window.innerWidth <= 900;
    const rightContent = document.querySelector('#book-page-right .book-page-content');
    const headingEl = document.querySelector('#book-page-left .book-chapter-heading');
    const headingH = headingEl ? headingEl.offsetHeight + 18 : 84;

    if (rightContent && rightContent.clientWidth > 180 && rightContent.clientHeight > 180) {
      return {
        width: rightContent.clientWidth,
        height: rightContent.clientHeight,
        firstPageHeight: Math.max(180, rightContent.clientHeight - headingH)
      };
    }

    const sidebarW = (window.innerWidth <= 768 || bibleUi.fullscreen) ? 0 : 226;
    const maxShell = bibleUi.fullscreen ? Math.min(1680, window.innerWidth - 36) : 1360;
    const hPad = bibleUi.fullscreen ? 36 : 72;
    const shellW = Math.min(maxShell, Math.max(320, window.innerWidth - sidebarW - hPad));
    const pageW = isSingleCol
      ? Math.max(240, shellW - 92)
      : Math.max(240, Math.floor((shellW - 34) / 2) - 92);

    const bookH = bibleUi.fullscreen
      ? Math.min(960, Math.max(520, window.innerHeight - 136))
      : Math.min(840, Math.max(540, window.innerHeight - 178));
    const contentH = Math.max(260, bookH - 130);

    return {
      width: pageW,
      height: contentH,
      firstPageHeight: Math.max(180, contentH - 86)
    };
  }

  function getOrCreateMeasurer() {
    let el = document.getElementById('bible-dom-measurer');
    if (!el) {
      el = document.createElement('div');
      el.id = 'bible-dom-measurer';
      el.setAttribute('aria-hidden', 'true');
      el.style.cssText =
        'position:fixed;left:-99999px;top:0;visibility:hidden;pointer-events:none;' +
        'box-sizing:border-box;padding-right:4px;overflow:visible;word-break:normal;';
      document.body.appendChild(el);
    }
    return el;
  }

  // 6 sách Thi Ca (Thơ) trong Kinh Thánh 1925: Gióp(17), Thi Thiên(18), Châm Ngôn(19), Truyền Đạo(20), Nhã Ca(21), Ca Thương(24)
  const POETIC_BOOK_IDS = new Set([17, 18, 19, 20, 21, 24]);

  function isPoeticBook(bookId) {
    return POETIC_BOOK_IDS.has(Number(bookId));
  }

  function splitPoeticLines(text) {
    const raw = String(text || '').trim();
    if (!raw) return [''];
    // Tách theo dấu ngắt câu (, ; : ? !) theo sau bởi chữ viết hoa đầu vế thơ (chuẩn văn bản 1925)
    const parts = raw.split(/(?<=[,;:\?!])\s+(?=[A-ZÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚĂĐĨŨƠƯẠẢẤẦẨẪẬẮẰẲẴẶẸẺẼẾỀỂỄỆỈỊỌỎỐỒỔỖỘỚỜỞỠỢỤỦỨỪỬỮỰỲÝỴỶỸ])/u);
    const lines = [];
    for (let i = 0; i < parts.length; i++) {
      const seg = parts[i].trim();
      if (!seg) continue;
      // Nếu mảnh trước quá ngắn (< 16 ký tự, ví dụ cụm hô ngữ "Hỡi Đức Giê-hô-va,") thì nối chung dòng cho đẹp
      if (lines.length > 0 && lines[lines.length - 1].length < 16) {
        lines[lines.length - 1] += ' ' + seg;
      } else {
        lines.push(seg);
      }
    }
    return lines.length > 0 ? lines : [raw];
  }

  function buildVerseInnerHtml(vObj, poetic) {
    if (!poetic) {
      return `<sup class="bible-vnum">${vObj.num}</sup>${ctx.escapeHtml(vObj.text)} `;
    }
    const lines = splitPoeticLines(vObj.text);
    return lines.map((ln, idx) => (
      idx === 0
        ? `<span class="poem-line l1"><sup class="bible-vnum">${vObj.num}</sup>${ctx.escapeHtml(ln)}</span>`
        : `<span class="poem-line l2">${ctx.escapeHtml(ln)}</span>`
    )).join('');
  }

  /**
   * Phân trang theo đo DOM thực tế (Real DOM-Measured Pagination):
   * Đảm bảo mỗi trang chứa tối đa số câu vừa khít mà không sinh thanh cuộn dọc
   * và không để khoảng trắng thừa bất thường ở mọi cỡ chữ / kích thước màn hình.
   */
  function paginateVerses(verses, cfg) {
    const fontSize = cfg.fontSize || 17;
    const lineHeight = cfg.lineHeight || 1.85;
    const textAlign = cfg.textAlign || 'left';
    const fontStyle = cfg.fontStyle || 'classic';
    const poetic = isPoeticBook(bibleUi.bookId);
    const dims = getPageBoxDimensions();

    const cacheKey = `${bibleUi.bookId}:${bibleUi.chapter}:${verses.length}:${fontSize}:${lineHeight}:${textAlign}:${fontStyle}:${poetic ? 1 : 0}:${Math.round(dims.width)}x${Math.round(dims.height)}:${bibleUi.fullscreen ? 1 : 0}`;
    if (paginationCache.key === cacheKey && paginationCache.spreads) {
      return paginationCache.spreads;
    }

    const measurer = getOrCreateMeasurer();
    const serifFont = getComputedStyle(document.documentElement).getPropertyValue('--font-serif') || "'Lora', 'Times New Roman', serif";
    const sansFont = getComputedStyle(document.documentElement).getPropertyValue('--font-sans') || "'Be Vietnam Pro', 'Segoe UI', sans-serif";
    measurer.style.width = `${dims.width}px`;
    measurer.style.fontFamily = fontStyle === 'vintage'
      ? "'Lora', 'Cambria', 'Times New Roman', serif"
      : (fontStyle === 'modern' ? sansFont : serifFont);
    measurer.style.letterSpacing = fontStyle === 'vintage' ? '0.015em' : 'normal';
    measurer.style.fontSize = `${fontSize}px`;
    measurer.style.lineHeight = String(lineHeight);
    measurer.style.textAlign = poetic ? 'left' : textAlign;
    measurer.style.hyphens = (!poetic && textAlign === 'justify') ? 'auto' : 'none';
    measurer.innerHTML = '';

    const pages = [];
    let currentPage = [];
    let maxH = dims.firstPageHeight - 6;

    for (let i = 0; i < verses.length; i++) {
      const vObj = { num: i + 1, text: verses[i] };
      const span = document.createElement('span');
      span.className = poetic ? 'bible-verse-span poetic-stanza' : 'bible-verse-span';
      span.innerHTML = buildVerseInnerHtml(vObj, poetic);
      measurer.appendChild(span);

      if (currentPage.length > 0 && measurer.scrollHeight > maxH) {
        measurer.removeChild(span);
        pages.push(currentPage);
        currentPage = [vObj];
        measurer.innerHTML = '';
        measurer.appendChild(span);
        maxH = dims.height - 6;
      } else {
        currentPage.push(vObj);
      }
    }

    if (currentPage.length > 0) pages.push(currentPage);
    if (pages.length === 0) pages.push([]);
    measurer.innerHTML = '';

    const spreads = [];
    for (let i = 0; i < pages.length; i += 2) {
      spreads.push({
        left: pages[i] || [],
        right: pages[i + 1] || [],
        leftNum: i + 1,
        rightNum: i + 2
      });
    }

    paginationCache = { key: cacheKey, spreads };
    return spreads;
  }

  function getCurrentSpreads() {
    if (!bibleUi.chapterData) return [{ left: [], right: [], leftNum: 1, rightNum: 2 }];
    return paginateVerses(bibleUi.chapterData.verses, getBibleSettings());
  }

  function findSpreadIndexForVerse(spreads, verseNum) {
    if (!spreads || !verseNum) return -1;
    for (let i = 0; i < spreads.length; i++) {
      const s = spreads[i];
      if (s.left.some((v) => v.num === verseNum) || s.right.some((v) => v.num === verseNum)) {
        return i;
      }
    }
    return -1;
  }

  function getFirstVisibleVerseNum() {
    if (!bibleUi.chapterData) return null;
    const spreads = getCurrentSpreads();
    const cur = spreads[bibleUi.spreadIndex];
    if (!cur) return null;
    if (cur.left && cur.left.length > 0) return cur.left[0].num;
    if (cur.right && cur.right.length > 0) return cur.right[0].num;
    return null;
  }

  function loadChapter(bookId, chapter, options) {
    const opts = typeof options === 'boolean'
      ? { jumpToLastSpread: options, targetVerse: null }
      : (options || {});

    bibleUi.bookId = bookId;
    bibleUi.chapter = chapter;
    bibleUi.pickerBookId = bookId;
    clearSelection();
    resetPaginationCache();
    bibleUi.isLoading = true;
    bibleUi.loadFailed = false;
    saveReadingPosition();
    render();

    const api = global.pywebview && global.pywebview.api;
    if (api && typeof api.get_bible_chapter === 'function') {
      api.get_bible_chapter(bookId, chapter).then((res) => {
        bibleUi.isLoading = false;
        if (res && res.ok) {
          bibleUi.chapterData = res;
          resetPaginationCache();
          const spreads = paginateVerses(res.verses, getBibleSettings());
          if (opts.targetVerse) {
            const targetIdx = findSpreadIndexForVerse(spreads, opts.targetVerse);
            bibleUi.spreadIndex = targetIdx >= 0 ? targetIdx : 0;
            bibleUi.selectionStart = opts.targetVerse;
            bibleUi.selectionEnd = opts.targetVerse;
            bibleUi.pendingScrollVerse = opts.targetVerse;
            bibleUi.pendingScrollTop = null;
          } else {
            bibleUi.spreadIndex = opts.jumpToLastSpread ? Math.max(0, spreads.length - 1) : 0;
            bibleUi.pendingScrollVerse = null;
            bibleUi.pendingScrollTop = 0;
          }
        } else {
          ctx.showToast((res && res.error) || 'Không tải được chương Kinh Thánh.');
        }
        render();
      }).catch(() => {
        bibleUi.isLoading = false;
        bibleUi.loadFailed = true;
        ctx.showToast('Lỗi đọc dữ liệu Kinh Thánh 1925.');
        render();
      });
    } else {
      bibleUi.isLoading = false;
      bibleUi.loadFailed = true;
      ctx.showToast('Trình đọc Kinh Thánh 1925 đầy đủ 66 sách hoạt động trên ứng dụng DongAn.exe.');
      render();
    }
  }

  function recordPageFlip() {
    if (ctx && typeof ctx.trackStat === 'function') {
      ctx.trackStat('pagesFlipped', 1);
    }
  }

  function markChapterCompleted(bookId, chapter) {
    const cfg = getBibleSettings();
    if (!Array.isArray(cfg.chaptersRead)) cfg.chaptersRead = [];
    const key = `${bookId}:${chapter}`;
    if (ctx && typeof ctx.recordDailyMetric === 'function') {
      ctx.recordDailyMetric('chapters', 1);
    }
    if (!cfg.chaptersRead.includes(key)) {
      cfg.chaptersRead.push(key);
      ctx.persist();
      if (ctx.checkAchievements) ctx.checkAchievements();
      const books = LGK.bibleIndex || [];
      const bName = books[bookId] ? books[bookId].name : 'Kinh Thánh';
      ctx.showToast(`Hoàn thành ${bName} chương ${chapter}! (+5 điểm trưởng thành)`);
    }
  }

  function isCompactScrollMode() {
    return window.innerWidth <= 1040;
  }

  function goNextSpread() {
    if (!bibleUi.chapterData) return;
    recordPageFlip();
    const spreads = getCurrentSpreads();

    if (!isCompactScrollMode() && bibleUi.spreadIndex + 1 < spreads.length) {
      bibleUi.spreadIndex++;
      bibleUi.turnDirection = 'next';
      clearSelection();
      render();
      return;
    }

    // Đã đọc hết chương hiện tại -> ghi nhận thành tích nuôi cây!
    markChapterCompleted(bibleUi.bookId, bibleUi.chapter);

    const books = LGK.bibleIndex || [];
    const curBook = books[bibleUi.bookId];
    if (curBook && bibleUi.chapter < curBook.chapterCount) {
      bibleUi.turnDirection = 'next';
      loadChapter(bibleUi.bookId, bibleUi.chapter + 1, { jumpToLastSpread: false });
    } else if (bibleUi.bookId + 1 < books.length) {
      bibleUi.turnDirection = 'next';
      loadChapter(bibleUi.bookId + 1, 1, { jumpToLastSpread: false });
    } else {
      ctx.showToast('Bạn đang ở trang cuối cùng của Kinh Thánh.');
    }
  }

  function goPrevSpread() {
    if (!bibleUi.chapterData) return;
    recordPageFlip();
    if (!isCompactScrollMode() && bibleUi.spreadIndex > 0) {
      bibleUi.spreadIndex--;
      bibleUi.turnDirection = 'prev';
      clearSelection();
      render();
      return;
    }

    const books = LGK.bibleIndex || [];
    if (bibleUi.chapter > 1) {
      bibleUi.turnDirection = 'prev';
      loadChapter(bibleUi.bookId, bibleUi.chapter - 1, { jumpToLastSpread: true });
    } else if (bibleUi.bookId > 0) {
      const prevBook = books[bibleUi.bookId - 1];
      bibleUi.turnDirection = 'prev';
      loadChapter(bibleUi.bookId - 1, prevBook ? prevBook.chapterCount : 1, { jumpToLastSpread: true });
    } else {
      ctx.showToast('Bạn đang ở trang đầu tiên của Kinh Thánh.');
    }
  }

  function getVerseKey(bookId, chapter, verseNum) {
    return `${bookId}:${chapter}:${verseNum}`;
  }

  function toggleHighlightRange(bookId, chapter, startVerse, endVerse) {
    const cfg = getBibleSettings();
    let allHighlighted = true;
    for (let v = startVerse; v <= endVerse; v++) {
      if (!cfg.highlights[getVerseKey(bookId, chapter, v)]) {
        allHighlighted = false;
        break;
      }
    }

    for (let v = startVerse; v <= endVerse; v++) {
      const key = getVerseKey(bookId, chapter, v);
      if (allHighlighted) {
        delete cfg.highlights[key];
      } else {
        cfg.highlights[key] = true;
      }
    }

    const count = endVerse - startVerse + 1;
    if (allHighlighted) {
      ctx.showToast(count > 1 ? `Đã bỏ tô sáng ${count} câu.` : 'Đã bỏ đánh dấu câu này.');
    } else {
      ctx.showToast(count > 1 ? `Đã tô sáng ${count} câu Kinh Thánh!` : 'Đã tô sáng câu Kinh Thánh!');
    }

    ctx.persist();
    if (ctx.checkAchievements) ctx.checkAchievements();
    render();
  }

  function loadHighlightsNotebook() {
    const cfg = getBibleSettings();
    const keys = Object.keys(cfg.highlights || {}).filter((k) => cfg.highlights[k]);
    if (keys.length === 0) {
      bibleUi.highlightItems = [];
      bibleUi.highlightsLoading = false;
      render();
      return;
    }

    const api = global.pywebview && global.pywebview.api;
    if (api && typeof api.get_bible_verses_by_keys === 'function') {
      bibleUi.highlightsLoading = true;
      render();
      api.get_bible_verses_by_keys(keys).then((res) => {
        bibleUi.highlightsLoading = false;
        bibleUi.highlightItems = (res && res.items) || [];
        render();
      }).catch(() => {
        bibleUi.highlightsLoading = false;
        bibleUi.highlightItems = [];
        render();
      });
    } else {
      const books = LGK.bibleIndex || [];
      bibleUi.highlightItems = keys.map((key) => {
        const [b, ch, v] = key.split(':').map(Number);
        return {
          key,
          bookId: b,
          bookName: (books[b] && books[b].name) || 'Kinh Thánh',
          chapter: ch,
          verse: v,
          text: ''
        };
      });
      render();
    }
  }

  function renderVerseSpans(pageVerses, bookId, chapter, highlights) {
    if (!pageVerses || pageVerses.length === 0) {
      return `<div style="height:100%; display:flex; align-items:center; justify-content:center; color:var(--text-muted); font-style:italic; font-size:0.9rem;">— Hết chương ${chapter} —</div>`;
    }
    const poetic = isPoeticBook(bookId);
    return pageVerses.map((v) => {
      const key = getVerseKey(bookId, chapter, v.num);
      const isHl = Boolean(highlights[key]);
      const isSel = isVerseSelected(v.num);
      return `<span class="bible-verse-span ${poetic ? 'poetic-stanza' : ''} ${isHl ? 'highlighted' : ''} ${isSel ? 'selected' : ''}" data-bverse="${v.num}">${buildVerseInnerHtml(v, poetic)}</span>`;
    }).join('');
  }

  function getSelectionDetails(curBook, data) {
    const range = getSelectedRange();
    if (!range || !data || !Array.isArray(data.verses)) return null;
    const slice = [];
    for (let v = range.start; v <= range.end; v++) {
      if (data.verses[v - 1]) slice.push(data.verses[v - 1]);
    }
    if (slice.length === 0) return null;

    const ref = range.start === range.end
      ? `${curBook.name} ${bibleUi.chapter}:${range.start}`
      : `${curBook.name} ${bibleUi.chapter}:${range.start}-${range.end}`;
    const text = slice.join(' ');
    const cfg = getBibleSettings();
    let allHighlighted = true;
    for (let v = range.start; v <= range.end; v++) {
      if (!cfg.highlights[getVerseKey(bibleUi.bookId, bibleUi.chapter, v)]) {
        allHighlighted = false;
        break;
      }
    }
    const canExtendNext = range.end < data.verses.length;
    return { range, ref, text, allHighlighted, canExtendNext };
  }

  function renderMusicPopover(cfg) {
    const tracks = bibleUi.musicTracks || [];
    const curTrack = tracks[bibleUi.musicTrackIdx] || tracks[0] || { title: 'Chưa có nhạc nền' };
    const vol = typeof cfg.musicVolume === 'number' ? cfg.musicVolume : 0.35;
    const volPct = Math.round(vol * 100);

    return `
      <div class="bible-aa-popover bible-music-popover" id="bible-music-popover">
        <div class="music-pop-head">
          <div class="music-pop-disc ${bibleUi.musicPlaying ? 'spinning' : ''}">♪</div>
          <div style="min-width:0; flex:1;">
            <div class="music-pop-kicker">Nhạc nền tĩnh nguyện</div>
            <div class="music-pop-title" title="${ctx.escapeHtml(curTrack.title)}">${ctx.escapeHtml(curTrack.title)}</div>
          </div>
        </div>

        <div class="music-pop-controls">
          <button type="button" class="btn ${bibleUi.musicPlaying ? 'btn-gold' : 'btn-primary'} btn-sm" id="bible-music-play-btn" style="flex:1;">
            ${bibleUi.musicPlaying ? '⏸ Tạm dừng' : '▶ Phát nhạc êm dịu'}
          </button>
        </div>

        <div class="bible-aa-row">
          <span class="bible-aa-label">Âm lượng</span>
          <div class="music-vol-wrap">
            <input type="range" id="bible-music-vol" min="0" max="1" step="0.05" value="${vol}" />
            <span class="music-vol-val" id="bible-music-vol-val">${volPct}%</span>
          </div>
        </div>

        ${tracks.length > 1 ? `
          <div class="music-track-list">
            ${tracks.map((tr, i) => `
              <button type="button" class="music-track-btn ${i === bibleUi.musicTrackIdx ? 'active' : ''}" data-music-idx="${i}">
                ${ctx.escapeHtml(tr.title)}
              </button>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderAaPopover(cfg) {
    const fontSize = cfg.fontSize || 17;
    const lh = cfg.lineHeight || 1.85;
    const align = cfg.textAlign || 'left';
    const fontStyle = cfg.fontStyle || 'classic';
    const tone = getEffectivePaperTone(cfg);

    return `
      <div class="bible-aa-popover" id="bible-aa-popover">
        <div class="bible-aa-row">
          <span class="bible-aa-label">Cỡ chữ</span>
          <div class="bible-aa-controls">
            <button type="button" class="aa-btn" id="bible-font-dec" title="Giảm cỡ chữ">A-</button>
            <span class="bible-aa-val">${fontSize}px</span>
            <button type="button" class="aa-btn" id="bible-font-inc" title="Tăng cỡ chữ">A+</button>
          </div>
        </div>

        <div class="bible-aa-row">
          <span class="bible-aa-label">Kiểu chữ</span>
          <div class="bible-aa-seg">
            <button type="button" class="${fontStyle === 'classic' ? 'active' : ''}" data-bible-font="classic">Sách</button>
            <button type="button" class="${fontStyle === 'vintage' ? 'active' : ''}" data-bible-font="vintage" title="Phông chữ cổ điển hoài niệm 1925">Chữ xưa</button>
            <button type="button" class="${fontStyle === 'modern' ? 'active' : ''}" data-bible-font="modern">Hiện đại</button>
          </div>
        </div>

        <div class="bible-aa-row">
          <span class="bible-aa-label">Giãn dòng</span>
          <div class="bible-aa-seg">
            <button type="button" class="${lh <= 1.7 ? 'active' : ''}" data-bible-lh="1.65">Gọn</button>
            <button type="button" class="${lh > 1.7 && lh < 1.95 ? 'active' : ''}" data-bible-lh="1.85">Vừa</button>
            <button type="button" class="${lh >= 1.95 ? 'active' : ''}" data-bible-lh="2.05">Thoáng</button>
          </div>
        </div>

        <div class="bible-aa-row">
          <span class="bible-aa-label">Căn lề</span>
          <div class="bible-aa-seg">
            <button type="button" class="${align === 'left' ? 'active' : ''}" data-bible-align="left">Căn trái</button>
            <button type="button" class="${align === 'justify' ? 'active' : ''}" data-bible-align="justify">Căn đều</button>
          </div>
        </div>

        <div class="bible-aa-row">
          <span class="bible-aa-label">Màu giấy</span>
          <div class="bible-paper-pills">
            <button type="button" class="paper-pill paper-pill-cream ${tone === 'cream' ? 'active' : ''}" data-bible-tone="cream" title="Giấy kem cổ điển">Kem</button>
            <button type="button" class="paper-pill paper-pill-sepia ${tone === 'sepia' ? 'active' : ''}" data-bible-tone="sepia" title="Giấy Sepia ấm dịu mắt">Sepia</button>
            <button type="button" class="paper-pill paper-pill-vintage ${tone === 'vintage' ? 'active' : ''}" data-bible-tone="vintage" title="Giấy sách cũ hoài niệm 1925">Sách cũ</button>
            <button type="button" class="paper-pill paper-pill-dark ${tone === 'dark' ? 'active' : ''}" data-bible-tone="dark" title="Nền tối Navy đọc đêm">Tối</button>
          </div>
        </div>
      </div>
    `;
  }

  function render() {
    const container = document.getElementById('view-bible');
    if (!container || !ctx) return;

    const prevSpreadEl = document.getElementById('book-spread');
    const savedScrollTop = (prevSpreadEl && prevSpreadEl.classList.contains('book-scroll-mode'))
      ? prevSpreadEl.scrollTop
      : null;

    applyFullscreenClass();

    if (!bibleUi.chapterData && !bibleUi.isLoading && !bibleUi.loadFailed) {
      const saved = getBibleSettings();
      loadChapter(saved.bookId ?? 42, saved.chapter ?? 3, { jumpToLastSpread: false });
      return;
    }

    const cfg = getBibleSettings();
    const fontSize = cfg.fontSize || 17;
    const lineHeight = cfg.lineHeight || 1.85;
    const textAlign = cfg.textAlign || 'left';
    const fontStyle = cfg.fontStyle || 'classic';
    const paperTone = getEffectivePaperTone(cfg);
    const hlCount = Object.keys(cfg.highlights || {}).filter((k) => cfg.highlights[k]).length;

    document.documentElement.style.setProperty('--bible-font-size', `${fontSize}px`);
    document.documentElement.style.setProperty('--bible-line-height', String(lineHeight));

    const books = LGK.bibleIndex || [];
    const curBook = books[bibleUi.bookId] || { name: 'Giăng', chapterCount: 21, testament: 'NT' };
    const data = bibleUi.chapterData;
    const spreads = data ? paginateVerses(data.verses, cfg) : [{ left: [], right: [], leftNum: 1, rightNum: 2 }];
    const safeSpreadIdx = Math.min(bibleUi.spreadIndex, spreads.length - 1);
    bibleUi.spreadIndex = Math.max(0, safeSpreadIdx);
    const currentSpread = spreads[bibleUi.spreadIndex];
    const flipDir = bibleUi.turnDirection;
    bibleUi.turnDirection = '';

    const sel = getSelectionDetails(curBook, data);

    container.innerHTML = `
      <div class="bible-shell">
        <div class="bible-topbar">
          <div class="bible-nav-selector">
            <button type="button" class="bible-book-trigger" id="bible-open-picker-btn" title="Chọn sách và chương">
              <span>${ctx.escapeHtml(curBook.name)} — Chương ${bibleUi.chapter}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="6 9 12 15 18 9"/></svg>
            </button>
            <button type="button" class="btn btn-secondary btn-sm" id="bible-search-open-btn" title="Tìm kiếm trong toàn bộ Kinh Thánh 1925">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:15px;height:15px;"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              Tìm câu
            </button>
            <button type="button" class="btn btn-secondary btn-sm" id="bible-highlights-open-btn" title="Xem sổ tay các câu đã tô sáng">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:15px;height:15px;"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
              Đã tô sáng${hlCount > 0 ? ` (${hlCount})` : ''}
            </button>
          </div>

          <div class="bible-topbar-tools">
            <span class="bible-edition-tag">Bản Truyền Thống 1925</span>

            <div class="bible-aa-wrap" id="bible-aa-wrap">
              <button type="button" class="btn btn-secondary btn-sm ${bibleUi.aaOpen ? 'active-tool' : ''}" id="bible-aa-toggle-btn" title="Tùy chỉnh cỡ chữ, kiểu chữ, giãn dòng, căn lề và màu giấy đọc sách">
                <strong>Aa</strong> Chữ &amp; Màu giấy (${fontSize}px)
              </button>
              ${bibleUi.aaOpen ? renderAaPopover(cfg) : ''}
            </div>

            <button type="button" class="btn btn-secondary btn-sm ${bibleUi.fullscreen ? 'active-tool' : ''}" id="bible-fullscreen-btn" title="${bibleUi.fullscreen ? 'Thoát toàn màn hình (F / Esc)' : 'Đọc toàn màn hình không xao nhãng (Phím F)'}">
              ${bibleUi.fullscreen
                ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:15px;height:15px;"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg> Thu nhỏ`
                : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:15px;height:15px;"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg> Toàn màn hình`}
            </button>
          </div>
        </div>

        <!-- Realistic Open Leather-Bound Bible (2-Page Spread on wide, 1-Page Scroll when narrowed) -->
        ${(() => {
          const compactScroll = isCompactScrollMode();
          if (compactScroll) {
            const allVerses = (bibleUi.chapterData && Array.isArray(bibleUi.chapterData.verses))
              ? bibleUi.chapterData.verses.map((t, idx) => ({ num: idx + 1, text: t }))
              : [];
            return `
              <div class="open-book-desk is-scroll-mode">
                <div class="book-spread book-scroll-mode paper-${paperTone} font-${fontStyle}" id="book-spread">
                  <div class="book-page book-page-scroll">
                    <div class="book-chapter-heading">
                      <h2>${ctx.escapeHtml(curBook.name)} · Chương ${bibleUi.chapter}</h2>
                    </div>
                    <div class="book-page-content align-${textAlign}">
                      ${bibleUi.isLoading
                        ? `<p style="text-align:center; color:var(--text-muted); margin-top:40px;">Đang mở chương sách...</p>`
                        : renderVerseSpans(allVerses, bibleUi.bookId, bibleUi.chapter, cfg.highlights)}
                    </div>
                    ${!bibleUi.isLoading && allVerses.length > 0 ? `<p class="book-scroll-end">— Hết chương ${bibleUi.chapter} —</p>` : ''}
                  </div>
                </div>
              </div>
            `;
          }
          return `
            <div class="open-book-desk">
              <div class="book-ribbon" aria-hidden="true"></div>
              <div class="book-spread paper-${paperTone} font-${fontStyle}" id="book-spread">
                <button type="button" class="page-turn-hotspot page-turn-hotspot-left" id="hotspot-prev" title="Nhấp để lật về trang trước">
                  <span class="page-turn-arrow">‹</span>
                  <span class="page-corner-curl"></span>
                </button>
                <button type="button" class="page-turn-hotspot page-turn-hotspot-right" id="hotspot-next" title="Nhấp để lật sang trang sau">
                  <span class="page-turn-arrow">›</span>
                  <span class="page-corner-curl"></span>
                </button>

                ${flipDir ? `<div class="book-flip-sheet ${flipDir === 'next' ? 'flip-next' : 'flip-prev'}" id="book-flip-sheet"></div>` : ''}

                <!-- Left Page -->
                <div class="book-page book-page-left" id="book-page-left" title="Nhấp vào mép hoặc khoảng trống để lật trang trước">
                  <div class="page-running-head">
                    <span>Kinh Thánh 1925</span>
                    <span>${curBook.testament === 'OT' ? 'Cựu Ước' : 'Tân Ước'}</span>
                  </div>

                  ${bibleUi.spreadIndex === 0 ? `
                    <div class="book-chapter-heading">
                      <h2>${ctx.escapeHtml(curBook.name)} · Chương ${bibleUi.chapter}</h2>
                    </div>
                  ` : ''}

                  <div class="book-page-content align-${textAlign}">
                    ${bibleUi.isLoading
                      ? `<p style="text-align:center; color:var(--text-muted); margin-top:60px;">Đang mở trang sách...</p>`
                      : renderVerseSpans(currentSpread.left, bibleUi.bookId, bibleUi.chapter, cfg.highlights)}
                  </div>

                  <div class="page-running-foot">
                    <span>${currentSpread.leftNum}</span>
                    <span>${ctx.escapeHtml(curBook.name)} ${bibleUi.chapter}</span>
                  </div>
                </div>

                <!-- Right Page -->
                <div class="book-page book-page-right" id="book-page-right" title="Nhấp vào mép hoặc khoảng trống để lật trang sau">
                  <div class="page-running-head">
                    <span>${ctx.escapeHtml(curBook.name)}</span>
                    <span>Chương ${bibleUi.chapter}</span>
                  </div>

                  <div class="book-page-content align-${textAlign}">
                    ${bibleUi.isLoading
                      ? ''
                      : renderVerseSpans(currentSpread.right, bibleUi.bookId, bibleUi.chapter, cfg.highlights)}
                  </div>

                  <div class="page-running-foot">
                    <span>Bản Truyền Thống</span>
                    <span>${currentSpread.rightNum}</span>
                  </div>
                </div>
              </div>
            </div>
          `;
        })()}

        ${sel ? `
          <div class="bible-verse-actionbar">
            <div style="flex:1; min-width:220px;">
              <span class="sel-ref">${ctx.escapeHtml(sel.ref)}</span>
              <span class="sel-preview">“${ctx.escapeHtml(sel.text.length > 105 ? sel.text.slice(0, 105) + '…' : sel.text)}”</span>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
              ${sel.canExtendNext ? `
                <button type="button" class="btn hero-btn-outline btn-sm" id="bible-extend-sel-btn" title="Mở rộng chọn thêm câu kế tiếp (hoặc giữ Shift + nhấp câu)">
                  + Câu ${sel.range.end + 1}
                </button>
              ` : ''}
              <button type="button" class="btn btn-gold btn-sm" id="bible-add-memorize-btn">+ Thêm vào học thuộc</button>
              <button type="button" class="btn hero-btn-outline btn-sm" id="bible-highlight-btn">
                ${sel.allHighlighted ? 'Bỏ tô sáng' : 'Tô sáng vàng'}
              </button>
              <button type="button" class="btn hero-btn-outline btn-sm" id="bible-speak-sel-btn">Nghe đọc</button>
              <button type="button" class="btn hero-btn-outline btn-sm" id="bible-clear-sel-btn" title="Bỏ chọn">×</button>
            </div>
          </div>
        ` : ''}

        <div class="book-footer-nav">
          <button type="button" class="btn btn-secondary btn-sm" id="bible-prev-page-btn">
            ${isCompactScrollMode() ? '‹ Chương trước' : '‹ Trang trước'}
          </button>
          <span class="book-page-indicator">
            ${isCompactScrollMode()
              ? `${ctx.escapeHtml(curBook.name)} · Chương ${bibleUi.chapter}/${curBook.chapterCount}`
              : `Trang ${currentSpread.leftNum}–${currentSpread.rightNum} / ${spreads.length * 2} · Chương ${bibleUi.chapter}/${curBook.chapterCount}
                 <span class="book-hint-text">(Phím ← → lật trang · F toàn màn hình · Shift+Nhấp để chọn nhiều câu)</span>`}
          </span>
          <button type="button" class="btn btn-primary btn-sm" id="bible-next-page-btn">
            ${isCompactScrollMode() ? 'Chương sau ›' : 'Trang sau ›'}
          </button>
        </div>
      </div>

      ${bibleUi.pickerOpen ? renderPickerModal(books, hlCount) : ''}
    `;

    wireEvents(curBook, sel, savedScrollTop);
  }

  function renderPickerModal(books, hlCount) {
    const otBooks = books.filter((b) => b.testament === 'OT');
    const ntBooks = books.filter((b) => b.testament === 'NT');
    const pickedBook = books[bibleUi.pickerBookId] || books[42];

    let bodyHtml = '';
    if (bibleUi.pickerTab === 'OT' || bibleUi.pickerTab === 'NT') {
      const list = bibleUi.pickerTab === 'OT' ? otBooks : ntBooks;
      bodyHtml = `
        <div class="bible-books-grid">
          ${list.map((b) => `
            <button type="button" class="bible-book-item ${b.id === bibleUi.bookId ? 'active' : ''}" data-pick-book="${b.id}">
              ${ctx.escapeHtml(b.name)}
            </button>
          `).join('')}
        </div>
      `;
    } else if (bibleUi.pickerTab === 'chapters') {
      const chapters = Array.from({ length: pickedBook.chapterCount }, (_, i) => i + 1);
      bodyHtml = `
        <p style="margin:0 0 12px; font-size:0.88rem; color:var(--text-secondary);">
          Chọn chương của sách <strong>${ctx.escapeHtml(pickedBook.name)}</strong> (${pickedBook.chapterCount} chương):
        </p>
        <div class="bible-chapters-grid">
          ${chapters.map((ch) => `
            <button type="button" class="bible-chapter-btn ${pickedBook.id === bibleUi.bookId && ch === bibleUi.chapter ? 'active' : ''}" data-pick-chapter="${ch}">
              ${ch}
            </button>
          `).join('')}
        </div>
      `;
    } else if (bibleUi.pickerTab === 'search') {
      bodyHtml = `
        <div style="display:flex; gap:8px; margin-bottom:14px;">
          <input type="text" id="bible-search-input" placeholder="Nhập từ khóa cần tìm trong Kinh Thánh 1925..." value="${ctx.escapeHtml(bibleUi.searchQuery)}" style="flex:1; padding:10px 12px; border-radius:10px; border:1px solid var(--border); background:var(--bg);" />
          <button type="button" class="btn btn-primary btn-sm" id="bible-search-go-btn">Tìm</button>
        </div>
        <div class="bible-search-results">
          ${bibleUi.searchResults.length === 0
            ? `<p style="text-align:center; color:var(--text-muted); font-size:0.86rem; padding:24px 0;">${bibleUi.searchQuery ? 'Không tìm thấy câu phù hợp.' : 'Nhập từ khóa (ví dụ: bình an, đức tin, chăn giữ) rồi nhấn Tìm.'}</p>`
            : bibleUi.searchResults.map((hit) => `
                <button type="button" class="bible-search-hit" data-hit-book="${hit.bookId}" data-hit-ch="${hit.chapter}" data-hit-v="${hit.verse}">
                  <strong>${ctx.escapeHtml(hit.bookName)} ${hit.chapter}:${hit.verse}</strong>
                  <span>${ctx.escapeHtml(hit.text)}</span>
                </button>
              `).join('')}
        </div>
      `;
    } else if (bibleUi.pickerTab === 'highlights') {
      if (bibleUi.highlightsLoading) {
        bodyHtml = `<p style="text-align:center; color:var(--text-muted); padding:28px 0;">Đang mở sổ tay câu đã tô sáng...</p>`;
      } else if (!bibleUi.highlightItems || bibleUi.highlightItems.length === 0) {
        bodyHtml = `<p style="text-align:center; color:var(--text-muted); font-size:0.88rem; padding:32px 12px;">Chưa có câu Kinh Thánh nào được tô sáng.<br/>Hãy nhấp vào một câu trên trang sách rồi bấm <strong>Tô sáng vàng</strong> để lưu vào sổ tay này.</p>`;
      } else {
        bodyHtml = `
          <div class="bible-search-results">
            ${bibleUi.highlightItems.map((item) => `
              <div class="bible-highlight-item">
                <button type="button" class="bible-highlight-jump" data-hit-book="${item.bookId}" data-hit-ch="${item.chapter}" data-hit-v="${item.verse}">
                  <strong>${ctx.escapeHtml(item.bookName)} ${item.chapter}:${item.verse}</strong>
                  <span>${ctx.escapeHtml(item.text || '(Mở câu trong trang sách)')}</span>
                </button>
                <button type="button" class="bible-highlight-remove" data-rm-hl="${ctx.escapeHtml(item.key)}" title="Bỏ tô sáng">×</button>
              </div>
            `).join('')}
          </div>
        `;
      }
    }

    return `
      <div class="modal-overlay" id="bible-picker-overlay">
        <div class="modal-card modal-wide">
          <div class="modal-header">
            <h2>Mục lục Kinh Thánh 1925</h2>
            <button class="icon-btn" id="bible-close-picker-btn" aria-label="Đóng">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>

          <div class="bible-picker-tabs">
            <button type="button" class="chip ${bibleUi.pickerTab === 'OT' ? 'active' : ''}" data-ptab="OT">Cựu Ước (39)</button>
            <button type="button" class="chip ${bibleUi.pickerTab === 'NT' ? 'active' : ''}" data-ptab="NT">Tân Ước (27)</button>
            <button type="button" class="chip ${bibleUi.pickerTab === 'chapters' ? 'active' : ''}" data-ptab="chapters">Chương (${ctx.escapeHtml(pickedBook.name)})</button>
            <button type="button" class="chip ${bibleUi.pickerTab === 'search' ? 'active' : ''}" data-ptab="search">Tìm kiếm</button>
            <button type="button" class="chip ${bibleUi.pickerTab === 'highlights' ? 'active' : ''}" data-ptab="highlights">Đã tô sáng (${hlCount})</button>
          </div>

          ${bodyHtml}
        </div>
      </div>
    `;
  }

  function runBibleSearch() {
    const input = document.getElementById('bible-search-input');
    const q = (input ? input.value : bibleUi.searchQuery).trim();
    bibleUi.searchQuery = q;
    if (q.length < 2) {
      ctx.showToast('Vui lòng nhập ít nhất 2 ký tự để tìm kiếm.');
      return;
    }
    const api = global.pywebview && global.pywebview.api;
    if (api && typeof api.search_bible === 'function') {
      if (ctx && typeof ctx.trackStat === 'function') ctx.trackStat('searchesCount', 1);
      api.search_bible(q, 35).then((res) => {
        bibleUi.searchResults = (res && res.results) || [];
        render();
      });
    }
  }

  let lastWheelTurnAt = 0;
  let wheelDeltaAccum = 0;

  function getWheelProfile() {
    const st = ctx ? ctx.getState() : null;
    const speed = (st && st.settings && st.settings.wheelTurnSpeed) || 'medium';
    if (speed === 'slow') return { threshold: 150, cooldown: 760 };
    if (speed === 'fast') return { threshold: 35, cooldown: 250 };
    return { threshold: 80, cooldown: 460 };
  }

  function handleBookWheel(e) {
    if (bibleUi.pickerOpen || bibleUi.aaOpen) return;
    const now = Date.now();
    const profile = getWheelProfile();

    const pageContent = e.target.closest('.book-page-content');
    if (pageContent && pageContent.scrollHeight > pageContent.clientHeight + 4) {
      const atTop = pageContent.scrollTop <= 1;
      const atBottom = pageContent.scrollTop + pageContent.clientHeight >= pageContent.scrollHeight - 2;
      if ((e.deltaY > 0 && !atBottom) || (e.deltaY < 0 && !atTop)) {
        return;
      }
    }

    e.preventDefault();
    if (now - lastWheelTurnAt < profile.cooldown) return;

    wheelDeltaAccum += e.deltaY;
    if (Math.abs(wheelDeltaAccum) >= profile.threshold) {
      const dir = wheelDeltaAccum > 0 ? 1 : -1;
      wheelDeltaAccum = 0;
      lastWheelTurnAt = now;
      if (dir > 0) goNextSpread();
      else goPrevSpread();
    }
  }

  function wireEvents(curBook, sel, savedScrollTop) {
    const spreadEl = document.getElementById('book-spread');
    if (spreadEl && !isCompactScrollMode()) {
      spreadEl.addEventListener('wheel', handleBookWheel, { passive: false });
    }
    if (spreadEl && isCompactScrollMode()) {
      if (bibleUi.pendingScrollVerse) {
        const targetNum = bibleUi.pendingScrollVerse;
        bibleUi.pendingScrollVerse = null;
        const targetSpan = spreadEl.querySelector(`[data-verse="${targetNum}"], [data-verse-num="${targetNum}"]`);
        if (targetSpan) {
          requestAnimationFrame(() => targetSpan.scrollIntoView({ behavior: 'auto', block: 'center' }));
        }
      } else if (typeof bibleUi.pendingScrollTop === 'number') {
        spreadEl.scrollTop = bibleUi.pendingScrollTop;
        bibleUi.pendingScrollTop = null;
      } else if (typeof savedScrollTop === 'number') {
        spreadEl.scrollTop = savedScrollTop;
      }
    }

    document.getElementById('bible-open-picker-btn')?.addEventListener('click', () => {
      bibleUi.aaOpen = false;
      bibleUi.pickerOpen = true;
      bibleUi.pickerBookId = bibleUi.bookId;
      bibleUi.pickerTab = curBook.testament === 'OT' ? 'OT' : 'NT';
      render();
    });

    document.getElementById('bible-search-open-btn')?.addEventListener('click', () => {
      bibleUi.aaOpen = false;
      bibleUi.pickerOpen = true;
      bibleUi.pickerTab = 'search';
      render();
      setTimeout(() => document.getElementById('bible-search-input')?.focus(), 40);
    });

    document.getElementById('bible-highlights-open-btn')?.addEventListener('click', () => {
      bibleUi.aaOpen = false;
      bibleUi.pickerOpen = true;
      bibleUi.pickerTab = 'highlights';
      loadHighlightsNotebook();
    });

    document.getElementById('bible-fullscreen-btn')?.addEventListener('click', () => {
      bibleUi.aaOpen = false;
      setFullscreen(!bibleUi.fullscreen);
    });

    // Ambient Music Popover events
    document.getElementById('bible-music-toggle-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      bibleUi.aaOpen = false;
      bibleUi.musicOpen = !bibleUi.musicOpen;
      render();
    });

    document.getElementById('bible-music-popover')?.addEventListener('click', (e) => {
      e.stopPropagation();
    });

    document.getElementById('bible-music-play-btn')?.addEventListener('click', () => {
      toggleAmbientMusic();
    });

    document.getElementById('bible-music-vol')?.addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      setAmbientVolume(v);
      const lbl = document.getElementById('bible-music-vol-val');
      if (lbl) lbl.textContent = `${Math.round(v * 100)}%`;
    });

    document.querySelectorAll('[data-music-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        bibleUi.musicTrackIdx = Number(btn.dataset.musicIdx);
        playCurrentAmbientTrack();
      });
    });

    // Aa Popover events
    document.getElementById('bible-aa-toggle-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      bibleUi.musicOpen = false;
      bibleUi.aaOpen = !bibleUi.aaOpen;
      render();
    });

    document.getElementById('bible-aa-popover')?.addEventListener('click', (e) => {
      e.stopPropagation();
    });

    document.getElementById('bible-font-dec')?.addEventListener('click', () => {
      const anchor = getFirstVisibleVerseNum();
      const cfg = getBibleSettings();
      cfg.fontSize = Math.max(14, (cfg.fontSize || 17) - 1);
      ctx.persist();
      resetPaginationCache();
      if (anchor) {
        const idx = findSpreadIndexForVerse(getCurrentSpreads(), anchor);
        if (idx >= 0) bibleUi.spreadIndex = idx;
      }
      render();
    });

    document.getElementById('bible-font-inc')?.addEventListener('click', () => {
      const anchor = getFirstVisibleVerseNum();
      const cfg = getBibleSettings();
      cfg.fontSize = Math.min(24, (cfg.fontSize || 17) + 1);
      ctx.persist();
      resetPaginationCache();
      if (anchor) {
        const idx = findSpreadIndexForVerse(getCurrentSpreads(), anchor);
        if (idx >= 0) bibleUi.spreadIndex = idx;
      }
      render();
    });

    document.querySelectorAll('[data-bible-font]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const anchor = getFirstVisibleVerseNum();
        const cfg = getBibleSettings();
        cfg.fontStyle = btn.dataset.bibleFont || 'classic';
        ctx.persist();
        resetPaginationCache();
        if (anchor) {
          const idx = findSpreadIndexForVerse(getCurrentSpreads(), anchor);
          if (idx >= 0) bibleUi.spreadIndex = idx;
        }
        render();
      });
    });

    document.querySelectorAll('[data-bible-lh]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const anchor = getFirstVisibleVerseNum();
        const cfg = getBibleSettings();
        cfg.lineHeight = parseFloat(btn.dataset.bibleLh) || 1.85;
        ctx.persist();
        resetPaginationCache();
        if (anchor) {
          const idx = findSpreadIndexForVerse(getCurrentSpreads(), anchor);
          if (idx >= 0) bibleUi.spreadIndex = idx;
        }
        render();
      });
    });

    document.querySelectorAll('[data-bible-align]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const anchor = getFirstVisibleVerseNum();
        const cfg = getBibleSettings();
        cfg.textAlign = btn.dataset.bibleAlign === 'justify' ? 'justify' : 'left';
        ctx.persist();
        resetPaginationCache();
        if (anchor) {
          const idx = findSpreadIndexForVerse(getCurrentSpreads(), anchor);
          if (idx >= 0) bibleUi.spreadIndex = idx;
        }
        render();
      });
    });

    document.querySelectorAll('[data-bible-tone]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cfg = getBibleSettings();
        cfg.paperTone = btn.dataset.bibleTone;
        cfg.paperToneExplicit = true;
        ctx.persist();
        render();
      });
    });

    document.getElementById('bible-prev-page-btn')?.addEventListener('click', goPrevSpread);
    document.getElementById('bible-next-page-btn')?.addEventListener('click', goNextSpread);

    document.getElementById('hotspot-prev')?.addEventListener('click', (e) => {
      e.stopPropagation();
      goPrevSpread();
    });
    document.getElementById('hotspot-next')?.addEventListener('click', (e) => {
      e.stopPropagation();
      goNextSpread();
    });

    // Click empty space on Left/Right page to turn backward/forward
    document.getElementById('book-page-left')?.addEventListener('click', (e) => {
      if (e.target.closest('[data-bverse]')) return;
      goPrevSpread();
    });
    document.getElementById('book-page-right')?.addEventListener('click', (e) => {
      if (e.target.closest('[data-bverse]')) return;
      goNextSpread();
    });

    // Remove 3D flip sheet cleanly after GPU animation ends
    const flipSheet = document.getElementById('book-flip-sheet');
    if (flipSheet) {
      flipSheet.addEventListener('animationend', () => flipSheet.remove(), { once: true });
      setTimeout(() => { if (flipSheet.isConnected) flipSheet.remove(); }, 360);
    }

    // Click / Shift+Click verse on book page (multi-verse range support)
    document.querySelectorAll('[data-bverse]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const vNum = Number(el.dataset.bverse);
        if (e.shiftKey && bibleUi.selectionStart) {
          bibleUi.selectionEnd = vNum;
        } else {
          const curRange = getSelectedRange();
          if (curRange && curRange.start === vNum && curRange.end === vNum) {
            clearSelection();
          } else {
            bibleUi.selectionStart = vNum;
            bibleUi.selectionEnd = vNum;
          }
        }
        render();
      });
    });

    if (sel) {
      document.getElementById('bible-extend-sel-btn')?.addEventListener('click', () => {
        bibleUi.selectionStart = sel.range.start;
        bibleUi.selectionEnd = sel.range.end + 1;
        render();
      });
      document.getElementById('bible-add-memorize-btn')?.addEventListener('click', () => {
        ctx.addVerseFromBible(sel.ref, sel.text);
      });
      document.getElementById('bible-highlight-btn')?.addEventListener('click', () => {
        toggleHighlightRange(bibleUi.bookId, bibleUi.chapter, sel.range.start, sel.range.end);
      });
      document.getElementById('bible-speak-sel-btn')?.addEventListener('click', () => {
        ctx.speakVerse({
          id: `bible-${bibleUi.bookId}-${bibleUi.chapter}-${sel.range.start}-${sel.range.end}`,
          reference: sel.ref,
          text: sel.text
        });
      });
      document.getElementById('bible-clear-sel-btn')?.addEventListener('click', () => {
        clearSelection();
        render();
      });
    }

    // Picker modal events
    document.getElementById('bible-close-picker-btn')?.addEventListener('click', () => {
      bibleUi.pickerOpen = false;
      render();
    });
    document.getElementById('bible-picker-overlay')?.addEventListener('click', (e) => {
      if (e.target.id === 'bible-picker-overlay') {
        bibleUi.pickerOpen = false;
        render();
      }
    });

    document.querySelectorAll('[data-ptab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        bibleUi.pickerTab = btn.dataset.ptab;
        if (bibleUi.pickerTab === 'highlights') {
          loadHighlightsNotebook();
        } else {
          render();
          if (bibleUi.pickerTab === 'search') {
            setTimeout(() => document.getElementById('bible-search-input')?.focus(), 40);
          }
        }
      });
    });

    document.querySelectorAll('[data-pick-book]').forEach((btn) => {
      btn.addEventListener('click', () => {
        bibleUi.pickerBookId = Number(btn.dataset.pickBook);
        bibleUi.pickerTab = 'chapters';
        render();
      });
    });

    document.querySelectorAll('[data-pick-chapter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ch = Number(btn.dataset.pickChapter);
        bibleUi.pickerOpen = false;
        loadChapter(bibleUi.pickerBookId, ch, { jumpToLastSpread: false });
      });
    });

    document.getElementById('bible-search-go-btn')?.addEventListener('click', runBibleSearch);
    document.getElementById('bible-search-input')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        runBibleSearch();
      }
    });

    // Jump straight to exact spread & verse from Search or Highlights Notebook
    document.querySelectorAll('[data-hit-book]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bId = Number(btn.dataset.hitBook);
        const ch = Number(btn.dataset.hitCh);
        const vNum = Number(btn.dataset.hitV);
        bibleUi.pickerOpen = false;
        if (bibleUi.chapterData && bibleUi.bookId === bId && bibleUi.chapter === ch) {
          const spreads = getCurrentSpreads();
          const idx = findSpreadIndexForVerse(spreads, vNum);
          if (idx >= 0) bibleUi.spreadIndex = idx;
          bibleUi.selectionStart = vNum;
          bibleUi.selectionEnd = vNum;
          render();
        } else {
          loadChapter(bId, ch, { targetVerse: vNum });
        }
      });
    });

    // Remove highlight directly from Highlights Notebook
    document.querySelectorAll('[data-rm-hl]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const key = btn.dataset.rmHl;
        const cfg = getBibleSettings();
        if (cfg.highlights && cfg.highlights[key]) {
          delete cfg.highlights[key];
          ctx.persist();
          bibleUi.highlightItems = bibleUi.highlightItems.filter((it) => it.key !== key);
          ctx.showToast('Đã bỏ tô sáng câu này.');
          render();
        }
      });
    });
  }

  function openVerse(bookId, chapter, verseNum) {
    bibleUi.pickerOpen = false;
    bibleUi.aaOpen = false;
    if (bibleUi.chapterData && bibleUi.bookId === bookId && bibleUi.chapter === chapter) {
      const spreads = getCurrentSpreads();
      const idx = findSpreadIndexForVerse(spreads, verseNum || 1);
      bibleUi.spreadIndex = idx >= 0 ? idx : 0;
      if (verseNum) {
        bibleUi.selectionStart = verseNum;
        bibleUi.selectionEnd = verseNum;
      } else {
        clearSelection();
      }
      render();
    } else {
      loadChapter(bookId, chapter, { targetVerse: verseNum || null });
    }
  }

  LGK.bibleReader = {
    init,
    render,
    openVerse,
    exitFullscreen: () => {
      if (bibleUi.fullscreen) {
        bibleUi.fullscreen = false;
        applyFullscreenClass();
        resetPaginationCache();
      }
    }
  };
})(window);
