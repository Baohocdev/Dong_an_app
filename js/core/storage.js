(function (global) {
  'use strict';

  const LGK = (global.LGK = global.LGK || {});
  const STORAGE_KEY = 'long_ghi_khac_state_v1';

  function getDefaultSettings() {
    return {
      theme: 'light',
      fontSize: 'medium',
      fontSizePx: 24,
      fontFamily: 'serif',
      textAlign: 'center',
      phraseBreak: true,
      showIllustration: true,
      dailyGoal: 5,
      speechRate: 1.0,
      voiceGender: 'female',
      wheelTurnSpeed: 'medium',
      startWithQuickSearch: false,
      recentQuickSearches: [],
      pinLock: { enabled: false, salt: '', hash: '', failedAttempts: 0, autoLockMinutes: 0 }
    };
  }

  function createInitialState() {
    return {
      version: 1,
      verses: LGK.seedData.createSeedVerses(),
      activityLog: {},
      dailyMetrics: {},
      settings: getDefaultSettings(),
      bibleReader: {
        bookId: 42,
        chapter: 3,
        fontSize: 17,
        lineHeight: 1.85,
        textAlign: 'left',
        paperTone: 'cream',
        highlights: {},
        chaptersRead: []
      },
      stats: { unlockedTitles: {}, equippedTitleId: null }
    };
  }

  function mergeSeedCatalog(stateObj) {
    if (!stateObj || !Array.isArray(stateObj.verses) || !LGK.seedData) return stateObj;
    const existingIds = new Set(stateObj.verses.map((v) => v.id));
    const existingRefs = new Set(
      stateObj.verses.map((v) => LGK.vi.normalizeVietnamese(v.reference || ''))
    );
    const catalog = LGK.seedData.createSeedVerses();
    let added = 0;

    catalog.forEach((v) => {
      const refNorm = LGK.vi.normalizeVietnamese(v.reference || '');
      if (!existingIds.has(v.id) && !existingRefs.has(refNorm)) {
        stateObj.verses.push({
          ...v,
          nextReviewDate: null // Giữ gọn hàng đợi ôn tập cho người dùng cũ
        });
        existingIds.add(v.id);
        existingRefs.add(refNorm);
        added++;
      }
    });

    if (added > 0) {
      saveState(stateObj);
    }
    return stateObj;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = createInitialState();
        saveState(fresh);
        return fresh;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.verses)) {
        const fresh = createInitialState();
        saveState(fresh);
        return fresh;
      }
      const loaded = {
        version: 1,
        verses: parsed.verses,
        activityLog: parsed.activityLog && typeof parsed.activityLog === 'object' ? parsed.activityLog : {},
        dailyMetrics: parsed.dailyMetrics && typeof parsed.dailyMetrics === 'object' ? parsed.dailyMetrics : {},
        settings: {
          ...getDefaultSettings(),
          ...(parsed.settings || {})
        },
        bibleReader: parsed.bibleReader && typeof parsed.bibleReader === 'object'
          ? parsed.bibleReader
          : { bookId: 42, chapter: 3, fontSize: 18, highlights: {}, chaptersRead: [] },
        stats: parsed.stats && typeof parsed.stats === 'object'
          ? parsed.stats
          : { unlockedTitles: {}, equippedTitleId: null }
      };
      return mergeSeedCatalog(loaded);
    } catch (err) {
      console.error('Lỗi đọc localStorage:', err);
      return createInitialState();
    }
  }

  function saveState(state) {
    const serialized = JSON.stringify(state);
    try {
      localStorage.setItem(STORAGE_KEY, serialized);
    } catch (err) {
      console.error('Lỗi lưu localStorage:', err);
    }
    if (global.pywebview && global.pywebview.api && typeof global.pywebview.api.save_data === 'function') {
      global.pywebview.api.save_data(serialized).catch((err) => {
        console.error('Lỗi lưu tệp desktop:', err);
      });
    }
    return true;
  }

  function loadDesktopState() {
    if (!(global.pywebview && global.pywebview.api && typeof global.pywebview.api.load_data === 'function')) {
      return Promise.resolve(null);
    }
    return global.pywebview.api.load_data().then((raw) => {
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.__error) return null;
      return mergeSeedCatalog(validateImportedState(parsed));
    }).catch((err) => {
      console.error('Lỗi đọc dữ liệu desktop:', err);
      return null;
    });
  }

  function exportStateJSON(state) {
    const payload = {
      app: 'Đóng Ấn',
      exportedAt: new Date().toISOString(),
      version: 1,
      verses: state.verses,
      activityLog: state.activityLog,
      dailyMetrics: state.dailyMetrics || {},
      settings: state.settings,
      bibleReader: state.bibleReader || { bookId: 42, chapter: 3, fontSize: 17, lineHeight: 1.85, textAlign: 'left', paperTone: 'cream', highlights: {}, chaptersRead: [] },
      stats: state.stats || { unlockedTitles: {}, equippedTitleId: null }
    };
    const jsonStr = JSON.stringify(payload, null, 2);
    const filename = `dong-an-backup-${LGK.srs.getLocalDateKey()}.json`;

    if (global.pywebview && global.pywebview.api && typeof global.pywebview.api.export_json === 'function') {
      return global.pywebview.api.export_json(filename, jsonStr);
    }

    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    return Promise.resolve({ saved: true });
  }

  const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

  function stripDangerousKeys(obj) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return {};
    const clean = {};
    Object.keys(obj).forEach((k) => {
      if (!DANGEROUS_KEYS.has(k)) clean[k] = obj[k];
    });
    return clean;
  }

  function sanitizeAudioUrl(raw) {
    const u = String(raw || '').trim();
    if (!u) return '';
    if (u.length > 500 || /[\r\n\x00]/.test(u)) return '';
    if (/^\/user-audio\/[a-zA-Z0-9._-]+\.(mp3|wav|m4a|ogg)$/i.test(u)) return u;
    if (/^assets\/audio\/[a-zA-Z0-9._-]+\.(mp3|wav|m4a|ogg)$/i.test(u)) return u;
    if (/^https:\/\/[^\s"'<>]+$/i.test(u)) return u;
    return '';
  }

  function validateImportedState(parsed) {
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Tệp JSON không hợp lệ.');
    }
    if (!Array.isArray(parsed.verses)) {
      throw new Error('Không tìm thấy danh sách câu gốc trong tệp sao lưu.');
    }

    const sanitizedVerses = parsed.verses
      .slice(0, 5000)
      .filter((v) => v && typeof v.reference === 'string' && typeof v.text === 'string')
      .map((v, i) => ({
        id: String(v.id || `imported-${Date.now()}-${i}`).slice(0, 80),
        reference: v.reference.trim().slice(0, 120),
        topic: String(v.topic || 'Chung').trim().slice(0, 60),
        translation: String(v.translation || 'Truyền Thống 1925').trim().slice(0, 80),
        text: v.text.trim().slice(0, 2500),
        notes: String(v.notes || '').trim().slice(0, 1500),
        audioUrl: sanitizeAudioUrl(v.audioUrl),
        stage: ['new', 'learning', 'mastered'].includes(v.stage) ? v.stage : 'new',
        easeFactor: typeof v.easeFactor === 'number' && Number.isFinite(v.easeFactor) ? Math.max(1.3, Math.min(4.0, v.easeFactor)) : 2.5,
        intervalDays: typeof v.intervalDays === 'number' && Number.isFinite(v.intervalDays) ? Math.max(0, Math.min(3650, v.intervalDays)) : 0,
        repetitions: typeof v.repetitions === 'number' && Number.isFinite(v.repetitions) ? Math.max(0, Math.min(10000, v.repetitions)) : 0,
        nextReviewDate: v.nextReviewDate === undefined ? null : (typeof v.nextReviewDate === 'string' ? v.nextReviewDate.slice(0, 20) : null),
        lastReviewedAt: typeof v.lastReviewedAt === 'string' ? v.lastReviewedAt.slice(0, 40) : null,
        createdAt: typeof v.createdAt === 'string' ? v.createdAt.slice(0, 40) : new Date().toISOString()
      }));

    if (sanitizedVerses.length === 0) {
      throw new Error('Tệp sao lưu không có câu gốc hợp lệ nào.');
    }

    const cleanBible = stripDangerousKeys(parsed.bibleReader);
    const cleanStats = stripDangerousKeys(parsed.stats);
    const cleanSettings = stripDangerousKeys(parsed.settings);

    return {
      version: 1,
      verses: sanitizedVerses,
      activityLog: stripDangerousKeys(parsed.activityLog),
      dailyMetrics: stripDangerousKeys(parsed.dailyMetrics),
      settings: {
        ...getDefaultSettings(),
        ...cleanSettings
      },
      bibleReader: Object.keys(cleanBible).length > 0
        ? {
            bookId: typeof cleanBible.bookId === 'number' ? cleanBible.bookId : 42,
            chapter: typeof cleanBible.chapter === 'number' ? cleanBible.chapter : 3,
            fontSize: typeof cleanBible.fontSize === 'number' ? Math.max(14, Math.min(24, cleanBible.fontSize)) : 17,
            lineHeight: typeof cleanBible.lineHeight === 'number' ? Math.max(1.4, Math.min(2.4, cleanBible.lineHeight)) : 1.85,
            textAlign: cleanBible.textAlign === 'justify' ? 'justify' : 'left',
            paperTone: ['cream', 'sepia', 'dark'].includes(cleanBible.paperTone) ? cleanBible.paperTone : 'cream',
            paperToneExplicit: Boolean(cleanBible.paperToneExplicit),
            highlights: stripDangerousKeys(cleanBible.highlights),
            chaptersRead: Array.isArray(cleanBible.chaptersRead) ? cleanBible.chaptersRead.filter((x) => typeof x === 'string').slice(0, 2000) : []
          }
        : { bookId: 42, chapter: 3, fontSize: 17, lineHeight: 1.85, textAlign: 'left', paperTone: 'cream', highlights: {}, chaptersRead: [] },
      stats: {
        ...cleanStats,
        unlockedTitles: stripDangerousKeys(cleanStats.unlockedTitles),
        equippedTitleId: typeof cleanStats.equippedTitleId === 'string' ? cleanStats.equippedTitleId.slice(0, 40) : null
      }
    };
  }

  LGK.storage = {
    loadState,
    loadDesktopState,
    saveState,
    createInitialState,
    exportStateJSON,
    validateImportedState,
    sanitizeAudioUrl
  };
})(window);
