(function (global) {
  'use strict';

  const LGK = global.LGK;

  // ==========================================================================
  // Topic Illustration Mapping
  // ==========================================================================
  const TOPIC_ILLUSTRATIONS = {
    'Bình an': ['assets/illustrations/peace.jpg', 'assets/illustrations/peace_2.jpg', 'assets/illustrations/peace_3.jpg'],
    'Tình yêu thương': ['assets/illustrations/love.jpg', 'assets/illustrations/love_2.jpg', 'assets/illustrations/love_3.jpg'],
    'Đức tin': ['assets/illustrations/faith.jpg', 'assets/illustrations/faith_2.jpg', 'assets/illustrations/faith_3.jpg'],
    'Khích lệ': ['assets/illustrations/courage.jpg', 'assets/illustrations/courage_2.jpg', 'assets/illustrations/courage_3.jpg'],
    'Khôn ngoan': ['assets/illustrations/wisdom.jpg', 'assets/illustrations/wisdom_2.jpg', 'assets/illustrations/wisdom_3.jpg'],
    'Lời Chúa': ['assets/illustrations/word_1.jpg', 'assets/illustrations/word_2.jpg', 'assets/illustrations/word_3.jpg'],
    'Biết ơn': ['assets/illustrations/gratitude.jpg', 'assets/illustrations/gratitude_2.jpg', 'assets/illustrations/gratitude_3.jpg']
  };

  function pickIllustrationFromPool(pool, seedKey) {
    if (!Array.isArray(pool) || pool.length === 0) return 'assets/illustrations/word_1.jpg';
    if (!seedKey) return pool[0];
    let h = 0;
    const str = String(seedKey);
    for (let i = 0; i < str.length; i++) {
      h = ((h << 5) - h + str.charCodeAt(i)) | 0;
    }
    return pool[Math.abs(h) % pool.length];
  }

  function getTopicIllustration(topic, seedKey) {
    if (!topic) return pickIllustrationFromPool(TOPIC_ILLUSTRATIONS['Lời Chúa'], seedKey);
    if (TOPIC_ILLUSTRATIONS[topic]) return pickIllustrationFromPool(TOPIC_ILLUSTRATIONS[topic], seedKey);
    const norm = LGK.vi.normalizeVietnamese(topic);
    if (norm.includes('binh an') || norm.includes('an nghi')) return pickIllustrationFromPool(TOPIC_ILLUSTRATIONS['Bình an'], seedKey);
    if (norm.includes('yeu') || norm.includes('thuong')) return pickIllustrationFromPool(TOPIC_ILLUSTRATIONS['Tình yêu thương'], seedKey);
    if (norm.includes('tin') || norm.includes('hy vong')) return pickIllustrationFromPool(TOPIC_ILLUSTRATIONS['Đức tin'], seedKey);
    if (norm.includes('khich') || norm.includes('suc') || norm.includes('can dam')) return pickIllustrationFromPool(TOPIC_ILLUSTRATIONS['Khích lệ'], seedKey);
    if (norm.includes('on') || norm.includes('vui')) return pickIllustrationFromPool(TOPIC_ILLUSTRATIONS['Biết ơn'], seedKey);
    if (norm.includes('loi')) return pickIllustrationFromPool(TOPIC_ILLUSTRATIONS['Lời Chúa'], seedKey);
    return pickIllustrationFromPool(TOPIC_ILLUSTRATIONS['Khôn ngoan'], seedKey);
  }

  // ==========================================================================
  // Application State
  // ==========================================================================
  let state = LGK.storage.loadState();

  const ui = {
    currentView: 'dashboard',
    searchQuery: '',
    topicFilter: 'all',
    statusFilter: 'all',
    focusMode: false,

    // Practice Studio state (Vocab-app style)
    queue: [],
    queueIndex: 0,
    activeVerseId: null,
    practiceMode: 'flashcard', // 'flashcard' | 'cloze' | 'scramble' | 'typing'
    cardFlipped: false,
    aaOpen: false,
    sessionCompleted: false,

    // Cloze state
    clozeRatio: 0.25,
    clozeHiddenSet: new Set(),
    clozeRevealedSet: new Set(),

    // Scramble state
    scrambleChunks: [],
    scramblePool: [],
    scramblePlacedIds: [],
    scrambleWrongId: null,

    // Typing state
    typingTokens: [],
    typingCursor: 0,
    typingHintedSet: new Set(),
    typingWrongStreak: 0,
    typingErrorFlash: false,
    typingCorrectHits: 0,
    typingTotalAttempts: 0,

    isSpeaking: false,
    cardVerseId: null,
    cardOptions: {
      bgType: 'photo',
      photoId: 'photo-01',
      themeId: 'navy-gold',
      fontFamily: 'Lora',
      fontSize: 44,
      align: 'center',
      icon: 'cross',
      textColor: '#FFFFFF',
      overlayOpacity: 0.42
    },
    titlesFilter: 'all',
    scrambleHadMistake: false,
    libraryLimit: 40
  };

  // ==========================================================================
  // Helpers
  // ==========================================================================
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 2400);
  }

  function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 11) return 'Chào buổi sáng bình an';
    if (hour < 14) return 'Chào buổi trưa tươi mới';
    if (hour < 18) return 'Chào buổi chiều an lành';
    return 'Chào buổi tối tĩnh lặng';
  }

  function getDueVerses() {
    const today = LGK.srs.getLocalDateKey();
    return state.verses.filter((v) => LGK.srs.isDue(v, today));
  }

  function getVerseById(id) {
    return state.verses.find((v) => v.id === id) || null;
  }

  function getTopics() {
    const counts = new Map();
    state.verses.forEach((v) => {
      const t = v.topic || 'Chung';
      counts.set(t, (counts.get(t) || 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count, image: getTopicIllustration(name) }))
      .sort((a, b) => a.name.localeCompare(b.name, 'vi'));
  }

  function getStageMeta(verse) {
    const today = LGK.srs.getLocalDateKey();
    if (verse.stage === 'mastered') return { label: 'Đã thuộc', cls: 'badge-mastered' };
    if (verse.stage === 'learning') {
      return LGK.srs.isDue(verse, today)
        ? { label: 'Cần ôn', cls: 'badge-due' }
        : { label: 'Đang học', cls: 'badge-learning' };
    }
    return { label: 'Mới', cls: 'badge-new' };
  }

  function getTierEmblemSvg(tier) {
    if (tier === 'legend') {
      return `<svg class="prestige-emblem" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2.5 18.5h19v2h-19v-2zm.5-2L1.5 7l5.5 4 5-7 5 7 5.5-4-1.5 9.5H3z"/></svg>`;
    }
    if (tier === 'gold') {
      return `<svg class="prestige-emblem" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 17h14l1.5-9-4.5 3.5L12 5l-4 6.5L3.5 8 5 17zm-1 2h16v2H4v-2z"/></svg>`;
    }
    if (tier === 'silver') {
      return `<svg class="prestige-emblem" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.6 6.4L21 11l-6.4 2.6L12 20l-2.6-6.4L3 11l6.4-2.6L12 2z"/></svg>`;
    }
    return `<svg class="prestige-emblem" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2L4 5v6.1c0 5 3.4 9.7 8 10.9 4.6-1.2 8-5.9 8-10.9V5l-8-3z"/></svg>`;
  }

  function renderPrestigeBadge(titleObj, compact) {
    if (!titleObj) return '';
    const tier = titleObj.tier || 'bronze';
    const meta = (LGK.titles && LGK.titles.TIER_META && LGK.titles.TIER_META[tier]) || { label: 'Đồng' };
    if (compact) {
      return `<span class="sidebar-title-pill tier-${tier}">${getTierEmblemSvg(tier)}<span class="prestige-name">${escapeHtml(titleObj.name)}</span></span>`;
    }
    return `
      <button type="button" class="prestige-badge tier-${tier}" data-open-titles-badge="1" title="Bấm để xem và đổi danh hiệu">
        <span class="prestige-shine" aria-hidden="true"></span>
        ${getTierEmblemSvg(tier)}
        <span class="prestige-name">${escapeHtml(titleObj.name)}</span>
        <span class="prestige-tier-tag">${escapeHtml(meta.label)}</span>
      </button>
    `;
  }

  function updateEquippedTitleBadge() {
    const el = document.getElementById('sidebar-equipped-title');
    if (!el || !LGK.titles) return;
    const eq = LGK.titles.getEquippedTitle(state);
    if (eq) {
      el.innerHTML = renderPrestigeBadge(eq, true);
      el.classList.add('equipped-badge');
    } else {
      el.textContent = 'Học thuộc câu gốc';
      el.classList.remove('equipped-badge');
    }
  }

  function checkAchievements() {
    if (!LGK.titles) return;
    const newly = LGK.titles.evaluateUnlocks(state);
    if (newly.length > 0) {
      persist();
      newly.forEach((t) => {
        showToast(`Mở khóa danh hiệu mới: "${t.name}"!`);
      });
    }
    updateEquippedTitleBadge();
  }

  function trackStat(key, delta) {
    if (!LGK.titles) return;
    const s = LGK.titles.ensureStats(state);
    s[key] = (Number(s[key]) || 0) + (delta || 1);
    persist();
    checkAchievements();
  }

  function recordDailyMetric(field, delta) {
    if (!state.dailyMetrics || typeof state.dailyMetrics !== 'object') {
      state.dailyMetrics = {};
    }
    const today = LGK.srs.getLocalDateKey();
    if (!state.dailyMetrics[today] || typeof state.dailyMetrics[today] !== 'object') {
      state.dailyMetrics[today] = { chapters: 0, readSec: 0, studySec: 0 };
    }
    const row = state.dailyMetrics[today];
    row[field] = (Number(row[field]) || 0) + (delta || 1);
    persist();
  }

  function persist() {
    LGK.storage.saveState(state);
    updateDueBadges();
    updateEquippedTitleBadge();
  }

  function applyThemeAndTypography() {
    const root = document.documentElement;
    const s = state.settings;
    const nextTheme = s.theme || 'light';
    if (root.getAttribute('data-theme') !== nextTheme) {
      root.classList.add('theme-switching');
      root.setAttribute('data-theme', nextTheme);
      requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-switching')));
    }
    root.setAttribute('data-font-family', s.fontFamily || 'serif');
    root.setAttribute('data-align', s.textAlign || 'center');

    const px = Number(s.fontSizePx) || 24;
    root.style.setProperty('--verse-size', `${px}px`);
    root.style.setProperty('--verse-line-height', px >= 28 ? '1.85' : '1.94');

    const shell = document.getElementById('app-shell');
    if (shell) {
      shell.classList.toggle('focus-mode', Boolean(ui.focusMode && ui.currentView === 'practice'));
      shell.classList.toggle('bible-wide', ui.currentView === 'bible');
      if (ui.currentView !== 'bible') {
        shell.classList.remove('bible-fullscreen');
        if (LGK.bibleReader && typeof LGK.bibleReader.exitFullscreen === 'function') {
          LGK.bibleReader.exitFullscreen();
        }
      }
    }
    if (LGK.gameMode && typeof LGK.gameMode.syncGlobalDarkEffects === 'function') {
      LGK.gameMode.syncGlobalDarkEffects();
    }

    const isDark = s.theme === 'dark';
    const sunSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;
    const moonSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;

    const quickIcon = document.getElementById('quick-theme-icon');
    const quickLabel = document.getElementById('quick-theme-label');
    const mobileBtn = document.getElementById('mobile-theme-toggle');

    if (quickIcon) quickIcon.innerHTML = isDark ? sunSvg : moonSvg;
    if (quickLabel) quickLabel.textContent = isDark ? 'Chế độ sáng' : 'Chế độ tối';
    if (mobileBtn) mobileBtn.innerHTML = isDark ? sunSvg : moonSvg;
  }

  function updateDueBadges() {
    const dueCount = getDueVerses().length;
    const badge = document.getElementById('sidebar-due-badge');
    if (badge) {
      badge.textContent = String(dueCount);
      badge.classList.toggle('hidden', dueCount === 0);
    }
  }

  // ==========================================================================
  // High-Quality Audio Engine (Custom Bible MP3 -> Bundled VN MP3 -> Neural TTS)
  // ==========================================================================
  const BUNDLED_SEED_AUDIO_IDS = new Set([
    'seed-john-3-16',
    'seed-phil-4-13',
    'seed-phil-4-6-7',
    'seed-psalm-23-1-2',
    'seed-rom-8-28',
    'seed-prov-3-5-6',
    'seed-josh-1-9',
    'seed-isa-41-10',
    'seed-jer-29-11',
    'seed-matt-11-28',
    'seed-1cor-13-4-5',
    'seed-psalm-119-11',
    'seed-james-1-5',
    'seed-heb-11-1',
    'seed-1thess-5-16-18'
  ]);

  let activeAudioEl = null;

  function stopSpeech() {
    if (activeAudioEl) {
      try {
        activeAudioEl.pause();
        activeAudioEl.currentTime = 0;
      } catch (_) {}
      activeAudioEl = null;
    }
    if ('speechSynthesis' in global) {
      global.speechSynthesis.cancel();
    }
    ui.isSpeaking = false;
  }

  function playAudioUrl(url, onEndCallback) {
    return new Promise((resolve, reject) => {
      stopSpeech();
      const audio = new Audio(url);
      audio.playbackRate = Number(state.settings.speechRate) || 1.0;
      activeAudioEl = audio;
      ui.isSpeaking = true;

      audio.onended = () => {
        ui.isSpeaking = false;
        activeAudioEl = null;
        if (typeof onEndCallback === 'function') onEndCallback();
      };
      audio.onerror = () => {
        ui.isSpeaking = false;
        activeAudioEl = null;
        if (typeof onEndCallback === 'function') onEndCallback();
        reject(new Error('Không phát được tệp âm thanh.'));
      };

      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(resolve).catch((err) => {
          ui.isSpeaking = false;
          activeAudioEl = null;
          if (typeof onEndCallback === 'function') onEndCallback();
          reject(err);
        });
      } else {
        resolve();
      }
    });
  }

  function speakFallbackBrowserTTS(verse, onEndCallback) {
    if (!('speechSynthesis' in global)) {
      showToast('Không có nguồn âm thanh khả dụng cho câu này.');
      if (typeof onEndCallback === 'function') onEndCallback();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(`${verse.reference}. ${verse.text}`);
    utterance.lang = 'vi-VN';
    utterance.rate = Number(state.settings.speechRate) || 0.95;
    const voices = global.speechSynthesis.getVoices();
    const viVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('vi'));
    if (viVoice) utterance.voice = viVoice;

    ui.isSpeaking = true;
    utterance.onend = () => {
      ui.isSpeaking = false;
      if (typeof onEndCallback === 'function') onEndCallback();
    };
    utterance.onerror = () => {
      ui.isSpeaking = false;
      if (typeof onEndCallback === 'function') onEndCallback();
    };
    global.speechSynthesis.speak(utterance);
  }

  function speakVerse(verse, onEndCallback) {
    stopSpeech();
    trackStat('audioPlayedCount', 1);
    const voiceGender = state.settings.voiceGender || 'female';

    // 1. Ưu tiên âm thanh riêng người dùng gắn (chỉ chấp nhận https hoặc tệp âm thanh cục bộ hợp lệ)
    const safeCustomUrl = LGK.storage && LGK.storage.sanitizeAudioUrl
      ? LGK.storage.sanitizeAudioUrl(verse.audioUrl)
      : '';
    if (safeCustomUrl) {
      playAudioUrl(safeCustomUrl, onEndCallback).catch(() => {
        showToast('Không phát được link/tệp âm thanh riêng. Đang chuyển sang giọng đọc mặc định...');
        speakVerse({ ...verse, audioUrl: '' }, onEndCallback);
      });
      return;
    }

    // 2. Nếu là 15 câu gốc mẫu & đang dùng giọng Nữ mặc định -> phát ngay file MP3 offline
    if (voiceGender === 'female' && BUNDLED_SEED_AUDIO_IDS.has(verse.id)) {
      playAudioUrl(`assets/audio/${verse.id}.mp3`, onEndCallback).catch(() => {
        speakFallbackBrowserTTS(verse, onEndCallback);
      });
      return;
    }

    // 3. Nếu đang chạy trên Desktop App -> tự động tạo & lưu cache MP3 giọng Việt chuẩn (edge-tts)
    if (global.pywebview && global.pywebview.api && typeof global.pywebview.api.synthesize_verse_audio === 'function') {
      ui.isSpeaking = true;
      showToast('Đang chuẩn bị giọng đọc tiếng Việt...');
      global.pywebview.api
        .synthesize_verse_audio(verse.id, verse.reference, verse.text, voiceGender)
        .then((res) => {
          if (res && res.ok && res.url) {
            return playAudioUrl(res.url, onEndCallback);
          }
          throw new Error((res && res.error) || 'TTS error');
        })
        .catch(() => {
          ui.isSpeaking = false;
          if (BUNDLED_SEED_AUDIO_IDS.has(verse.id)) {
            playAudioUrl(`assets/audio/${verse.id}.mp3`, onEndCallback).catch(() => {
              speakFallbackBrowserTTS(verse, onEndCallback);
            });
          } else {
            showToast('Cần kết nối mạng lần đầu để tạo giọng đọc cho câu mới này.');
            if (typeof onEndCallback === 'function') onEndCallback();
          }
        });
      return;
    }

    // 4. Dự phòng cuối trên trình duyệt web thuần
    if (BUNDLED_SEED_AUDIO_IDS.has(verse.id)) {
      playAudioUrl(`assets/audio/${verse.id}.mp3`, onEndCallback).catch(() => {
        speakFallbackBrowserTTS(verse, onEndCallback);
      });
    } else {
      speakFallbackBrowserTTS(verse, onEndCallback);
    }
  }

  // ==========================================================================
  // Navigation
  // ==========================================================================
  function switchView(viewName) {
    stopSpeech();
    ui.currentView = viewName;
    ui.aaOpen = false;
    if (viewName !== 'practice') ui.focusMode = false;
    if (viewName !== 'game' && LGK.gameMode && typeof LGK.gameMode.stop === 'function') {
      LGK.gameMode.stop();
    }
    applyThemeAndTypography();

    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    const target = document.getElementById(`view-${viewName}`);
    if (target) target.classList.add('active');

    document.querySelectorAll('.nav-item, .bottom-nav-item, .sidebar-qs-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });
    const qsBar = document.getElementById('sidebar-quicksearch-bar');
    if (qsBar) qsBar.classList.toggle('active', viewName === 'quicksearch');

    renderCurrentView();
    observeScrollReveals();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  let revealObserver = null;
  function observeScrollReveals() {
    const activeView = document.querySelector('.view.active');
    if (!activeView) return;
    const targets = activeView.querySelectorAll('.reveal-on-scroll, .verse-row, .char-story-card, .game-scene-card, .title-card');
    if (targets.length === 0) return;

    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      targets.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    if (revealObserver) {
      revealObserver.disconnect();
    }

    revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -24px 0px' });

    targets.forEach((el, idx) => {
      el.classList.add('reveal-ready');
      el.style.setProperty('--reveal-delay', `${Math.min(idx % 6, 5) * 45}ms`);
      revealObserver.observe(el);
    });
  }

  function renderCurrentView() {
    if (ui.currentView === 'dashboard') renderDashboard();
    else if (ui.currentView === 'library') renderLibrary();
    else if (ui.currentView === 'practice') renderPractice();
    else if (ui.currentView === 'bible' && LGK.bibleReader) LGK.bibleReader.render();
    else if (ui.currentView === 'titles') renderTitles();
    else if (ui.currentView === 'settings') renderSettings();
    else if (ui.currentView === 'quicksearch' && LGK.quickSearch) LGK.quickSearch.render();
    else if (ui.currentView === 'tips' && LGK.memoryTips) LGK.memoryTips.render();
    else if (ui.currentView === 'game' && LGK.gameMode) LGK.gameMode.render();
    else if (ui.currentView === 'music' && LGK.vinylPlayer) LGK.vinylPlayer.render();
    else if (ui.currentView === 'admin' && LGK.adminPanel) LGK.adminPanel.render();
  }

  function syncQuickSearchToggleUI() {
    const enabled = Boolean(state && state.settings && state.settings.startWithQuickSearch);
    const sideToggle = document.getElementById('sidebar-qs-startup-toggle');
    if (sideToggle) sideToggle.checked = enabled;
    const pageToggle = document.getElementById('qs-page-startup-toggle');
    if (pageToggle) pageToggle.checked = enabled;
    const qsBar = document.getElementById('sidebar-quicksearch-bar');
    if (qsBar) qsBar.classList.toggle('startup-on', enabled);
  }

  function setStartWithQuickSearch(enabled) {
    state.settings.startWithQuickSearch = Boolean(enabled);
    persist();
    syncQuickSearchToggleUI();
    showToast(
      enabled
        ? 'Đã bật: Lần sau mở ứng dụng sẽ hiện Tìm nhanh trước tiên!'
        : 'Đã tắt chế độ mở Tìm nhanh khi khởi động.'
    );
  }

  function openBibleAt(bookId, chapter, verseNum) {
    switchView('bible');
    if (LGK.bibleReader && typeof LGK.bibleReader.openVerse === 'function') {
      LGK.bibleReader.openVerse(bookId, chapter, verseNum);
    }
  }

  function addVerseFromBible(reference, text) {
    const exists = state.verses.find(
      (v) => LGK.vi.normalizeVietnamese(v.reference) === LGK.vi.normalizeVietnamese(reference)
    );
    if (exists) {
      showToast(`"${reference}" đã có sẵn trong Thư viện học thuộc.`);
      return;
    }
    state.verses.unshift({
      id: `verse-${Date.now()}`,
      reference,
      topic: 'Lời Chúa',
      translation: 'Truyền Thống 1925',
      text: text.trim(),
      notes: '',
      audioUrl: '',
      stage: 'new',
      easeFactor: 2.5,
      intervalDays: 0,
      repetitions: 0,
      nextReviewDate: LGK.srs.getLocalDateKey(),
      lastReviewedAt: null,
      createdAt: new Date().toISOString()
    });
    trackStat('customVersesAdded', 1);
    showToast(`Đã thêm "${reference}" vào Thư viện học thuộc!`);
  }

  // ==========================================================================
  // Practice Initializers
  // ==========================================================================
  function startReviewSession() {
    const due = getDueVerses();
    if (due.length === 0) {
      if (state.verses.length === 0) {
        showToast('Thư viện đang trống. Hãy thêm một câu gốc trước nhé!');
        openVerseModal();
        return;
      }
      ui.practiceDeck = 'all';
      ui.queue = state.verses.map((v) => v.id);
    } else {
      ui.practiceDeck = 'due';
      ui.queue = due.map((v) => v.id);
    }
    ui.queueIndex = 0;
    ui.sessionCompleted = false;
    loadPracticeVerse(ui.queue[0], 'flashcard');
    switchView('practice');
  }

  function startSinglePractice(verseId, initialMode) {
    const picked = getVerseById(verseId);
    const topic = picked ? (picked.topic || 'Chung') : null;
    const sameTopic = topic
      ? state.verses.filter((v) => v.id !== verseId && (v.topic || 'Chung') === topic).map((v) => v.id)
      : [];
    const others = sameTopic.length > 0
      ? sameTopic
      : state.verses.filter((v) => v.id !== verseId).map((v) => v.id);

    ui.practiceDeck = sameTopic.length > 0 && topic ? `topic:${topic}` : 'all';
    ui.queue = [verseId, ...others];
    ui.queueIndex = 0;
    ui.sessionCompleted = false;
    loadPracticeVerse(verseId, initialMode || 'flashcard');
    switchView('practice');
  }

  function loadPracticeDeck(deckKey) {
    let list = [];
    if (deckKey === 'due') {
      list = getDueVerses();
      if (list.length === 0) {
        showToast('Hôm nay bạn không có câu nào cần ôn — chuyển sang Tất cả câu gốc.');
        deckKey = 'all';
        list = state.verses;
      }
    } else if (deckKey && deckKey.startsWith('topic:')) {
      const tName = deckKey.slice('topic:'.length);
      list = state.verses.filter((v) => (v.topic || 'Chung') === tName);
    } else {
      deckKey = 'all';
      list = state.verses;
    }

    if (list.length === 0) {
      showToast('Chủ đề này chưa có câu gốc nào.');
      return;
    }

    ui.practiceDeck = deckKey;
    ui.queue = list.map((v) => v.id);
    ui.queueIndex = 0;
    ui.sessionCompleted = false;
    loadPracticeVerse(ui.queue[0], ui.practiceMode || 'flashcard');
    renderPractice();
  }

  function goPracticeStep(delta) {
    if (!ui.queue || ui.queue.length <= 1) return;
    const nextIdx = (ui.queueIndex + delta + ui.queue.length) % ui.queue.length;
    ui.queueIndex = nextIdx;
    ui.sessionCompleted = false;
    loadPracticeVerse(ui.queue[nextIdx], ui.practiceMode || 'flashcard');
    renderPractice();
  }

  function jumpToPracticeIndex(targetIdx) {
    if (!ui.queue || targetIdx < 0 || targetIdx >= ui.queue.length) return;
    ui.queueIndex = targetIdx;
    ui.sessionCompleted = false;
    loadPracticeVerse(ui.queue[targetIdx], ui.practiceMode || 'flashcard');
    renderPractice();
  }

  function shufflePracticeQueue() {
    if (!ui.queue || ui.queue.length <= 2) return;
    const curId = ui.queue[ui.queueIndex];
    const rest = ui.queue.filter((_, idx) => idx !== ui.queueIndex);
    for (let i = rest.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [rest[i], rest[j]] = [rest[j], rest[i]];
    }
    ui.queue = [curId, ...rest];
    ui.queueIndex = 0;
    showToast('Đã xáo trộn thứ tự các câu tiếp theo!');
    renderPractice();
  }

  function loadPracticeVerse(verseId, mode) {
    stopSpeech();
    ui.activeVerseId = verseId;
    ui.practiceMode = mode || 'flashcard';
    ui.cardFlipped = false;
    ui.aaOpen = false;
    const verse = getVerseById(verseId);
    if (!verse) return;

    initClozeForVerse(verse, ui.clozeRatio);
    initScrambleForVerse(verse);
    initTypingForVerse(verse);
  }

  function initClozeForVerse(verse, ratio) {
    ui.clozeRatio = ratio;
    const tokens = LGK.vi.tokenizeVerse(verse.text);
    ui.clozeHiddenSet = LGK.vi.pickHiddenIndices(tokens, ratio);
    ui.clozeRevealedSet = new Set();
  }

  function initScrambleForVerse(verse) {
    const chunks = LGK.vi.createScrambleChunks(verse.text);
    ui.scrambleChunks = chunks;
    ui.scramblePool = LGK.vi.shuffleArray(chunks);
    ui.scramblePlacedIds = [];
    ui.scrambleWrongId = null;
    ui.scrambleHadMistake = false;
  }

  function initTypingForVerse(verse) {
    const tokens = LGK.vi.tokenizeVerse(verse.text);
    ui.typingTokens = tokens;
    ui.typingCursor = 0;
    while (ui.typingCursor < tokens.length && !tokens[ui.typingCursor].isTypable) {
      ui.typingCursor++;
    }
    ui.typingHintedSet = new Set();
    ui.typingWrongStreak = 0;
    ui.typingErrorFlash = false;
    ui.typingCorrectHits = 0;
    ui.typingTotalAttempts = 0;
  }

  // ==========================================================================
  // SEASONAL CHRISTMAS DECOR (Tự động ẩn sau 26/12 — dễ xóa trong 1 khối)
  // ==========================================================================
  function isChristmasSeason() {
    const now = new Date();
    const month = now.getMonth() + 1; // 1-12
    const day = now.getDate();
    return month === 12 && day >= 1 && day <= 26;
  }

  function renderChristmasDecor() {
    if (!isChristmasSeason()) return '';
    const flakes = [
      { l: '6%',  d: '9s',  dl: '0s',    s: '4px', g: false },
      { l: '16%', d: '12s', dl: '-3s',   s: '5px', g: true  },
      { l: '28%', d: '10s', dl: '-6s',   s: '3px', g: false },
      { l: '41%', d: '13s', dl: '-2s',   s: '5px', g: true  },
      { l: '52%', d: '9.5s',dl: '-5s',   s: '4px', g: false },
      { l: '63%', d: '11s', dl: '-1.5s', s: '4px', g: true  },
      { l: '74%', d: '12.5s',dl: '-7s',  s: '3px', g: false },
      { l: '85%', d: '10.5s',dl: '-4s',  s: '5px', g: true  },
      { l: '93%', d: '11.5s',dl: '-8s',  s: '4px', g: false },
    ];
    return `
      <div class="xmas-decor-layer" aria-hidden="true">
        <div class="xmas-snow-field">
          ${flakes.map((f) => `<span class="xmas-flake ${f.g ? 'is-gold' : ''}" style="left:${f.l};width:${f.s};height:${f.s};animation-duration:${f.d};animation-delay:${f.dl};"></span>`).join('')}
        </div>
        <svg class="xmas-garland-top" viewBox="0 0 180 96" fill="none" xmlns="http://www.w3.org/2000/svg">
          <g class="xmas-hang xmas-hang-1">
            <line x1="28" y1="0" x2="28" y2="44" stroke="currentColor" stroke-width="1.2" opacity="0.65"/>
            <polygon points="28,42 30.5,48 37,48.5 32,52.5 33.5,59 28,55.5 22.5,59 24,52.5 19,48.5 25.5,48" fill="currentColor"/>
          </g>
          <g class="xmas-hang xmas-hang-2">
            <line x1="66" y1="0" x2="66" y2="62" stroke="currentColor" stroke-width="1.2" opacity="0.65"/>
            <circle cx="66" cy="69" r="7" fill="currentColor" opacity="0.9"/>
            <circle cx="63.5" cy="66.5" r="2" fill="#fff" opacity="0.55"/>
          </g>
          <g class="xmas-hang xmas-hang-3">
            <line x1="108" y1="0" x2="108" y2="38" stroke="currentColor" stroke-width="1.2" opacity="0.65"/>
            <path d="M108 38 L116 54 L100 54 Z" fill="currentColor" opacity="0.88"/>
            <rect x="106.5" y="54" width="3" height="5" fill="currentColor" opacity="0.75"/>
          </g>
          <g class="xmas-hang xmas-hang-4">
            <line x1="146" y1="0" x2="146" y2="54" stroke="currentColor" stroke-width="1.2" opacity="0.65"/>
            <polygon points="146,52 148,57 153,57.5 149,61 150.2,66 146,63 141.8,66 143,61 139,57.5 144,57" fill="currentColor"/>
          </g>
        </svg>
        <div class="xmas-santa-peek">
          <img src="assets/christmas/xmas_santa.png" alt="" draggable="false" />
        </div>
        <div class="xmas-tree-hero">
          <span class="xmas-star-glow"></span>
          <img src="assets/christmas/xmas_tree.png" alt="" draggable="false" />
        </div>
      </div>
    `;
  }

  // ==========================================================================
  // VIEW 1: DASHBOARD (Royal Navy & Warm Beige Luxury Calm)
  // ==========================================================================
  function renderDashboard() {
    const container = document.getElementById('view-dashboard');
    const today = LGK.srs.getLocalDateKey();
    const dueVerses = getDueVerses();
    const reviewedToday = state.activityLog[today] || 0;
    const dailyGoal = state.settings.dailyGoal || 5;
    const streak = LGK.srs.calculateStreak(state.activityLog);
    const masteredCount = state.verses.filter((v) => v.stage === 'mastered').length;
    const heatmap = LGK.srs.getLast30DaysHeatmap(state.activityLog);
    const totalReviews = Object.values(state.activityLog).reduce((a, b) => a + b, 0);

    const daySeed = Number(today.replace(/-/g, '')) || 1;
    const spotlightVerse = state.verses.length > 0
      ? state.verses[daySeed % state.verses.length]
      : null;

    const heroArt = dueVerses.length > 0
      ? getTopicIllustration(dueVerses[0].topic)
      : 'assets/illustrations/peace.jpg';

    const equippedTitle = LGK.titles ? LGK.titles.getEquippedTitle(state) : null;
    const duePreview = dueVerses.slice(0, 8);

    const headlineTop = state.verses.length === 0
      ? 'Bắt đầu thư viện câu gốc.'
      : (dueVerses.length > 0
          ? `Hôm nay có ${dueVerses.length} câu gốc`
          : 'Hoàn thành lịch ôn hôm nay.');
    const headlineGold = state.verses.length === 0
      ? 'Gieo hạt Lời Chúa mỗi ngày.'
      : (dueVerses.length > 0
          ? 'chờ bạn đóng ấn vào lòng.'
          : 'Tâm hồn an nghỉ trong Lời Ngài.');

    container.innerHTML = `
      <!-- FULL-BLEED EDITORIAL HERO (Xanh Đêm Sâu + Vàng Đồng, không khung lồng khung) -->
      <section class="dash-hero-bleed ${isChristmasSeason() ? 'has-xmas-decor' : ''}">
        ${renderChristmasDecor()}
        <div class="dash-hero-inner">
          <div class="dash-hero-topbar">
            <div class="dash-greet-cluster">
              <span class="dash-greet-text">${getGreeting()}</span>
              ${equippedTitle ? renderPrestigeBadge(equippedTitle, false) : ''}
            </div>
            <button class="dash-ghost-add" id="dash-add-verse-btn" type="button">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Thêm câu gốc
            </button>
          </div>

          <div class="dash-hero-grid">
            <div class="dash-hero-copy">
              <h2 class="dash-hero-headline">
                <span class="hl-white">${headlineTop}</span>
                <span class="hl-gold">${headlineGold}</span>
              </h2>
              <p class="dash-hero-sub">
                ${state.verses.length === 0
                  ? 'Thêm câu gốc đầu tiên để hệ thống nhắc ôn ngắt quãng giúp bạn ghi nhớ sâu lâu dài.'
                  : (dueVerses.length > 0
                      ? 'Dành vài phút tĩnh lặng mỗi ngày để ghi khắc từng câu Kinh Thánh vào trí nhớ dài hạn.'
                      : 'Bạn đã hoàn tất toàn bộ câu đến hạn hôm nay. Hãy mở thư viện học thêm câu mới hoặc đọc Kinh Thánh.')}
              </p>

              <div class="dash-hero-cta">
                ${state.verses.length === 0
                  ? `<button class="btn btn-gold dash-cta-primary" id="dash-empty-add-btn">Thêm câu gốc đầu tiên</button>`
                  : `<button class="btn btn-gold dash-cta-primary" id="dash-start-review">
                       <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                       ${dueVerses.length > 0 ? `Bắt đầu học (${dueVerses.length} câu)` : 'Ôn tập tự do'}
                     </button>
                     <button class="btn dash-cta-outline" id="dash-open-library">Mở thư viện</button>`}
              </div>

              <div class="dash-hero-metrics">
                <div class="dhm-item">
                  <span class="dhm-label">Hôm nay</span>
                  <strong class="dhm-val">${reviewedToday}<span>/${dailyGoal}</span></strong>
                </div>
                <div class="dhm-sep" aria-hidden="true"></div>
                <div class="dhm-item">
                  <span class="dhm-label">Chuỗi bền bỉ</span>
                  <strong class="dhm-val">${streak} <span>ngày</span></strong>
                </div>
                <div class="dhm-sep" aria-hidden="true"></div>
                <div class="dhm-item">
                  <span class="dhm-label">Đã thuộc lòng</span>
                  <strong class="dhm-val">${masteredCount}<span>/${state.verses.length}</span></strong>
                </div>
              </div>
            </div>

            ${spotlightVerse ? `
              <aside class="dash-hero-stage" aria-label="Câu gốc suy ngẫm hôm nay">
                <div class="stage-paper-head">
                  <span class="stage-kicker">CÂU GỐC SUY NGẪM HÔM NAY</span>
                  <span class="stage-topic-tag">${escapeHtml(spotlightVerse.topic)}</span>
                </div>
                <div class="stage-ref">${escapeHtml(spotlightVerse.reference)}</div>
                <blockquote class="stage-quote">“${escapeHtml(spotlightVerse.text)}”</blockquote>
                <div class="stage-actions">
                  <button class="btn btn-gold btn-sm" id="spotlight-practice-btn">Học thẻ này</button>
                  <button class="btn dash-stage-ghost btn-sm" id="spotlight-listen-btn">${ui.isSpeaking ? '⏹ Dừng đọc' : 'Nghe đọc'}</button>
                  <button class="btn dash-stage-ghost btn-sm" id="spotlight-card-btn">Tạo ảnh</button>
                </div>
              </aside>
            ` : ''}
          </div>
        </div>
      </section>

      <!-- LOWER FLAT CANVAS (Thoáng, chỉ dùng đường kẻ mảnh — KHÔNG khung lồng khung) -->
      <div class="dash-lower-canvas">
        ${duePreview.length > 0 ? `
          <section class="dash-flat-section reveal-on-scroll">
            <div class="dash-flat-head">
              <div>
                <h3>Danh sách câu cần ôn hôm nay</h3>
                <p>Bấm trực tiếp vào bất kỳ câu nào bên dưới để vào học ngay, hoặc bấm “Bắt đầu học” để ôn theo thứ tự.</p>
              </div>
              <span class="dash-flat-count">${dueVerses.length} câu đến hạn</span>
            </div>
            <div class="dash-due-chips">
              ${duePreview.map((v, idx) => `
                <button type="button" class="dash-due-chip" data-dash-verse="${escapeHtml(v.id)}" title="${escapeHtml(v.text.slice(0, 120))}">
                  <span class="ddc-idx">${idx + 1}</span>
                  <span class="ddc-ref">${escapeHtml(v.reference)}</span>
                  <span class="ddc-topic">${escapeHtml(v.topic || 'Chung')}</span>
                </button>
              `).join('')}
              ${dueVerses.length > 8 ? `<button type="button" class="dash-due-chip more" id="dash-due-more">+${dueVerses.length - 8} câu nữa →</button>` : ''}
            </div>
          </section>
        ` : ''}

        ${LGK.growthTree ? `
          <section class="dash-flat-section dash-tree-flat reveal-on-scroll">
            ${LGK.growthTree.renderCardHtml(state)}
          </section>
        ` : ''}
      </div>
    `;

    document.getElementById('dash-start-review')?.addEventListener('click', startReviewSession);
    document.getElementById('dash-empty-add-btn')?.addEventListener('click', () => openVerseModal());
    document.getElementById('dash-open-library')?.addEventListener('click', () => switchView('library'));
    document.getElementById('dash-add-verse-btn')?.addEventListener('click', () => openVerseModal());
    document.getElementById('dash-due-more')?.addEventListener('click', startReviewSession);
    container.querySelector('[data-open-titles-badge]')?.addEventListener('click', () => switchView('titles'));
    container.querySelectorAll('[data-dash-verse]').forEach((btn) => {
      btn.addEventListener('click', () => startSinglePractice(btn.dataset.dashVerse, 'flashcard'));
    });

    if (spotlightVerse) {
      document.getElementById('spotlight-practice-btn')?.addEventListener('click', () => {
        startSinglePractice(spotlightVerse.id, 'flashcard');
      });
      document.getElementById('spotlight-card-btn')?.addEventListener('click', () => {
        openCardModal(spotlightVerse.id);
      });
      const listenBtn = document.getElementById('spotlight-listen-btn');
      listenBtn?.addEventListener('click', () => {
        if (ui.isSpeaking) {
          stopSpeech();
          listenBtn.textContent = 'Nghe đọc';
          return;
        }
        listenBtn.textContent = '⏹ Dừng đọc';
        speakVerse(spotlightVerse, () => {
          const btn = document.getElementById('spotlight-listen-btn');
          if (btn) btn.textContent = 'Nghe đọc';
        });
      });
    }
  }

  // ==========================================================================
  // VIEW 2: LIBRARY (Visual Topic Gallery + Clean List)
  // ==========================================================================
  function renderLibraryResults() {
    const mount = document.getElementById('lib-results-region');
    if (!mount) return;

    const today = LGK.srs.getLocalDateKey();
    const q = LGK.vi.normalizeVietnamese(ui.searchQuery.trim());

    const filtered = state.verses.filter((v) => {
      if (ui.topicFilter !== 'all' && v.topic !== ui.topicFilter) return false;
      if (ui.statusFilter === 'due' && !LGK.srs.isDue(v, today)) return false;
      if (ui.statusFilter === 'new' && v.stage !== 'new') return false;
      if (ui.statusFilter === 'learning' && v.stage !== 'learning') return false;
      if (ui.statusFilter === 'mastered' && v.stage !== 'mastered') return false;
      if (q) {
        const hay = LGK.vi.normalizeVietnamese(`${v.reference} ${v.text} ${v.topic} ${v.notes}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      mount.innerHTML = `
        <div class="empty-state">
          <h3>Không tìm thấy câu gốc phù hợp</h3>
          <p>Thử đổi chủ đề, xóa từ khóa tìm kiếm hoặc thêm câu gốc mới.</p>
          <button class="btn btn-primary btn-sm" id="lib-empty-add-btn">Thêm câu gốc mới</button>
        </div>
      `;
      document.getElementById('lib-empty-add-btn')?.addEventListener('click', () => openVerseModal());
      return;
    }

    const visibleList = filtered.slice(0, ui.libraryLimit);
    const remainingCount = filtered.length - visibleList.length;

    mount.innerHTML = `
      <div class="verse-list">
        ${visibleList.map((v) => {
          const st = getStageMeta(v);
          const nextLabel = LGK.srs.formatVietnameseDate(v.nextReviewDate);
          return `
            <article class="verse-row" data-id="${escapeHtml(v.id)}">
              <img class="verse-row-thumb" src="${getTopicIllustration(v.topic, v.id)}" alt="${escapeHtml(v.topic)}" />
              <div class="verse-row-main">
                <div class="verse-row-top">
                  <span class="verse-ref">${escapeHtml(v.reference)}</span>
                  <span class="badge badge-topic">${escapeHtml(v.topic || 'Chung')}</span>
                  <span class="badge ${st.cls}">${st.label}</span>
                  <span style="font-size:0.75rem; color:var(--text-muted);">· ${nextLabel}</span>
                </div>
                <p class="verse-row-text">“${escapeHtml(v.text)}”</p>
              </div>
              <div class="verse-row-actions">
                <button class="btn btn-primary btn-sm" data-action="practice" data-id="${escapeHtml(v.id)}">Học</button>
                <button class="icon-btn" title="Nghe đọc" data-action="speak" data-id="${escapeHtml(v.id)}">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
                </button>
                <button class="icon-btn" title="Tạo ảnh trích dẫn" data-action="card" data-id="${escapeHtml(v.id)}">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                </button>
                <button class="icon-btn" title="Chỉnh sửa" data-action="edit" data-id="${escapeHtml(v.id)}">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                </button>
                <button class="icon-btn danger" title="Xóa" data-action="delete" data-id="${escapeHtml(v.id)}">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                </button>
              </div>
            </article>
          `;
        }).join('')}
      </div>
      ${remainingCount > 0 ? `
        <div style="text-align:center; margin-top:18px;">
          <button type="button" class="btn btn-secondary" id="lib-load-more-btn">
            Xem thêm câu gốc (còn ${remainingCount} câu)
          </button>
        </div>
      ` : ''}
    `;

    document.getElementById('lib-load-more-btn')?.addEventListener('click', () => {
      ui.libraryLimit += 50;
      renderLibraryResults();
    });

    mount.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        const id = btn.dataset.id;
        const verse = getVerseById(id);
        if (!verse) return;

        if (action === 'practice') startSinglePractice(id, 'flashcard');
        else if (action === 'speak') speakVerse(verse);
        else if (action === 'card') openCardModal(id);
        else if (action === 'edit') openVerseModal(verse);
        else if (action === 'delete') deleteVerse(id);
      });
    });
  }

  function renderLibrary() {
    const container = document.getElementById('view-library');
    const topics = getTopics();

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h2 class="page-title">Thư viện câu gốc</h2>
          <p class="page-subtitle">Chọn bộ sưu tập theo chủ đề hoặc tìm nhanh trong ${state.verses.length} câu gốc.</p>
        </div>
        <button class="btn btn-primary btn-sm" id="lib-add-verse-btn">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Thêm câu gốc
        </button>
      </div>

      <div class="topic-gallery" aria-label="Chủ đề câu gốc">
        <button type="button" class="topic-card-btn ${ui.topicFilter === 'all' ? 'active' : ''}" data-topic="all">
          <img class="topic-thumb" src="assets/illustrations/wisdom.jpg" alt="Tất cả" />
          <div class="topic-card-label">
            <span>Tất cả</span>
            <span>${state.verses.length}</span>
          </div>
        </button>
        ${topics.map((t) => `
          <button type="button" class="topic-card-btn ${ui.topicFilter === t.name ? 'active' : ''}" data-topic="${escapeHtml(t.name)}">
            <img class="topic-thumb" src="${t.image}" alt="${escapeHtml(t.name)}" />
            <div class="topic-card-label">
              <span>${escapeHtml(t.name)}</span>
              <span>${t.count}</span>
            </div>
          </button>
        `).join('')}
      </div>

      <div class="library-toolbar">
        <div class="search-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" id="lib-search-input" placeholder="Tìm địa chỉ hoặc từ khóa..." value="${escapeHtml(ui.searchQuery)}" />
        </div>
        <div class="filter-chips">
          ${[
            { id: 'all', label: 'Tất cả' },
            { id: 'due', label: `Cần ôn (${getDueVerses().length})` },
            { id: 'learning', label: 'Đang học' },
            { id: 'mastered', label: 'Đã thuộc' }
          ].map((c) => `
            <button type="button" class="chip ${ui.statusFilter === c.id ? 'active' : ''}" data-status="${c.id}">${c.label}</button>
          `).join('')}
        </div>
      </div>

      <div id="lib-results-region"></div>
    `;

    document.getElementById('lib-add-verse-btn')?.addEventListener('click', () => openVerseModal());

    container.querySelectorAll('.topic-card-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.topicFilter = btn.getAttribute('data-topic') || 'all';
        ui.libraryLimit = 50;
        container.querySelectorAll('.topic-card-btn').forEach((b) => {
          b.classList.toggle('active', b.getAttribute('data-topic') === ui.topicFilter);
        });
        renderLibraryResults();
      });
    });

    const searchInput = document.getElementById('lib-search-input');
    if (searchInput) {
      let libSearchTimer = null;
      searchInput.addEventListener('input', (e) => {
        ui.searchQuery = e.target.value;
        if (libSearchTimer) clearTimeout(libSearchTimer);
        if (ui.searchQuery.trim().startsWith('\\')) return;
        libSearchTimer = setTimeout(() => {
          renderLibraryResults();
        }, 110);
      });
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && LGK.gameMode && typeof LGK.gameMode.trySecretCommand === 'function') {
          if (LGK.gameMode.trySecretCommand(searchInput.value)) {
            e.preventDefault();
            searchInput.value = '';
            ui.searchQuery = '';
            renderLibraryResults();
          }
        }
      });
    }

    container.querySelectorAll('.chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        ui.statusFilter = chip.dataset.status;
        container.querySelectorAll('.chip').forEach((c) => {
          c.classList.toggle('active', c.dataset.status === ui.statusFilter);
        });
        renderLibraryResults();
      });
    });

    renderLibraryResults();
  }

  function deleteVerse(id) {
    const verse = getVerseById(id);
    if (!verse) return;
    if (!window.confirm(`Bạn có chắc muốn xóa câu gốc "${verse.reference}" không?`)) return;

    state.verses = state.verses.filter((v) => v.id !== id);
    if (ui.activeVerseId === id) {
      ui.activeVerseId = null;
      ui.queue = ui.queue.filter((qid) => qid !== id);
    }
    persist();
    showToast(`Đã xóa ${verse.reference}`);
    renderCurrentView();
  }

  // ==========================================================================
  // VIEW 3: PRACTICE STUDIO (Vocab-App Style: Single Focus + Flashcard + Aa Popover)
  // ==========================================================================
  function renderPractice() {
    const container = document.getElementById('view-practice');
    applyThemeAndTypography();

    if (ui.sessionCompleted) {
      container.innerHTML = `
        <div class="study-shell">
          <div class="spotlight-card" style="text-align:center;">
            <div class="spotlight-banner" style="height:200px;">
              <img src="assets/illustrations/gratitude.jpg" alt="Hoàn thành" />
            </div>
            <div class="spotlight-body">
              <h2 class="page-title" style="margin-bottom:8px;">Hoàn thành phiên học!</h2>
              <p class="page-subtitle" style="max-width:440px; margin:0 auto 24px;">
                Rất tuyệt vời! Hệ thống đã tự động lên lịch ôn tối ưu cho những ngày tiếp theo.
              </p>
              <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
                <button class="btn btn-primary" id="done-back-dash">Về trang Hôm nay</button>
                <button class="btn btn-secondary" id="done-open-lib">Mở Thư viện</button>
              </div>
            </div>
          </div>
        </div>
      `;
      document.getElementById('done-back-dash')?.addEventListener('click', () => switchView('dashboard'));
      document.getElementById('done-open-lib')?.addEventListener('click', () => switchView('library'));
      return;
    }

    if (!ui.activeVerseId || !getVerseById(ui.activeVerseId)) {
      const due = getDueVerses();
      const first = due[0] || state.verses[0];
      if (!first) {
        container.innerHTML = `
          <div class="empty-state">
            <h3>Chưa có câu gốc để học</h3>
            <p>Hãy thêm câu gốc vào thư viện để bắt đầu.</p>
            <button class="btn btn-primary" id="prac-empty-add">Thêm câu gốc</button>
          </div>
        `;
        document.getElementById('prac-empty-add')?.addEventListener('click', () => openVerseModal());
        return;
      }
      ui.queue = [first.id];
      ui.queueIndex = 0;
      loadPracticeVerse(first.id, 'flashcard');
    }

    const verse = getVerseById(ui.activeVerseId);
    const s = state.settings;
    const totalInQueue = Math.max(1, ui.queue.length);
    const currentPos = Math.min(totalInQueue, ui.queueIndex + 1);
    const progressPct = Math.round((currentPos / totalInQueue) * 100);

    const previewAgain = LGK.srs.calculateNextSRS(verse, 'again');
    const previewHard = LGK.srs.calculateNextSRS(verse, 'hard');
    const previewGood = LGK.srs.calculateNextSRS(verse, 'good');
    const previewEasy = LGK.srs.calculateNextSRS(verse, 'easy');

    const showSRSDock =
      (ui.practiceMode === 'flashcard' && ui.cardFlipped) ||
      ui.practiceMode !== 'flashcard';

    container.innerHTML = `
      <div class="study-shell">
        <!-- Unified Top Bar: Back · Progress · Deck Controls · Aa Popover -->
        <div class="study-topbar">
          <div class="study-header">
            <button class="icon-btn" id="practice-exit-btn" title="Quay lại trang Hôm nay" aria-label="Quay lại trang Hôm nay">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
            </button>

            <div class="study-progress-wrap">
              <div class="study-progress-meta">
                <span>Tiến độ phiên học</span>
                <span>Thẻ <strong>${currentPos} / ${totalInQueue}</strong></span>
              </div>
              <div class="study-progress-track">
                <div class="study-progress-fill" style="width:${progressPct}%"></div>
              </div>
            </div>

            <button class="aa-trigger-btn ${ui.aaOpen ? 'active' : ''}" id="aa-toggle-btn" title="Tùy chỉnh hiển thị chữ" aria-label="Tùy chỉnh hiển thị chữ">
              Aa
            </button>

            ${ui.aaOpen ? `
              <div class="aa-popover" id="aa-popover">
                <div class="aa-row">
                  <span>Cỡ chữ</span>
                  <div class="aa-controls">
                    <button class="aa-btn" id="font-dec-btn">A-</button>
                    <span style="min-width:36px; text-align:center; font-size:0.8rem;">${s.fontSizePx || 24}px</span>
                    <button class="aa-btn" id="font-inc-btn">A+</button>
                  </div>
                </div>
                <div class="aa-row">
                  <span>Kiểu chữ</span>
                  <div class="aa-controls">
                    <button class="aa-btn ${s.fontFamily !== 'sans' ? 'active' : ''}" data-aa-font="serif">Sách</button>
                    <button class="aa-btn ${s.fontFamily === 'sans' ? 'active' : ''}" data-aa-font="sans">Hiện đại</button>
                  </div>
                </div>
                <div class="aa-row">
                  <span>Căn lề</span>
                  <div class="aa-controls">
                    <button class="aa-btn ${s.textAlign === 'left' ? 'active' : ''}" data-aa-align="left">Trái</button>
                    <button class="aa-btn ${s.textAlign !== 'left' ? 'active' : ''}" data-aa-align="center">Giữa</button>
                  </div>
                </div>
                <div class="aa-row">
                  <span>Chia nhịp câu</span>
                  <button class="aa-btn ${s.phraseBreak ? 'active' : ''}" id="toggle-phrase-btn">${s.phraseBreak ? 'Đang bật' : 'Đang tắt'}</button>
                </div>
                <div class="aa-row">
                  <span>Tranh minh họa</span>
                  <button class="aa-btn ${s.showIllustration ? 'active' : ''}" id="toggle-art-btn">${s.showIllustration ? 'Hiện' : 'Ẩn'}</button>
                </div>
                <div class="aa-row">
                  <span>Chế độ tập trung</span>
                  <button class="aa-btn ${ui.focusMode ? 'active' : ''}" id="toggle-focus-btn">${ui.focusMode ? 'Đang bật' : 'Tắt'}</button>
                </div>
              </div>
            ` : ''}
          </div>

          <div class="practice-deck-bar">
            <div class="practice-deck-left">
              <select id="practice-deck-select" class="practice-deck-select" aria-label="Chọn bộ câu gốc muốn học">
                <option value="due" ${ui.practiceDeck === 'due' ? 'selected' : ''}>Cần ôn hôm nay (${getDueVerses().length})</option>
                <option value="all" ${!ui.practiceDeck || ui.practiceDeck === 'all' ? 'selected' : ''}>Tất cả câu gốc (${state.verses.length})</option>
                ${getTopics().map((t) => `
                  <option value="topic:${escapeHtml(t.name)}" ${ui.practiceDeck === `topic:${t.name}` ? 'selected' : ''}>Chủ đề: ${escapeHtml(t.name)} (${t.count})</option>
                `).join('')}
              </select>
              <button type="button" class="btn btn-secondary btn-sm" id="practice-shuffle-btn" title="Xáo trộn thứ tự các câu học tiếp theo">
                Xáo trộn
              </button>
            </div>
            <div class="practice-deck-nav">
              <button type="button" class="btn btn-secondary btn-sm" id="practice-prev-btn" ${totalInQueue <= 1 ? 'disabled' : ''}>‹ Câu trước</button>
              <button type="button" class="btn btn-primary btn-sm" id="practice-next-btn" ${totalInQueue <= 1 ? 'disabled' : ''}>Câu tiếp ›</button>
            </div>
          </div>

          ${totalInQueue > 0 ? (() => {
            const maxVisible = 14;
            const winStart = totalInQueue <= maxVisible ? 0 : Math.max(0, Math.min(totalInQueue - maxVisible, ui.queueIndex - 3));
            const winEnd = Math.min(totalInQueue, winStart + maxVisible);
            const items = [];
            for (let i = winStart; i < winEnd; i++) {
              const qv = getVerseById(ui.queue[i]);
              if (qv) items.push({ idx: i, verse: qv, isCurrent: i === ui.queueIndex, isDone: i < ui.queueIndex });
            }
            return `
              <div class="practice-roadmap-strip" aria-label="Danh sách các câu trong phiên học">
                <div class="roadmap-head">
                  <span class="roadmap-title">Lộ trình phiên học (${totalInQueue} câu):</span>
                  <span class="roadmap-hint">Bấm vào từng câu để nhảy thẳng tới học</span>
                </div>
                <div class="roadmap-list">
                  ${items.map((it) => `
                    <button type="button" class="roadmap-chip ${it.isCurrent ? 'current' : ''} ${it.isDone ? 'done' : ''}" data-jump-idx="${it.idx}" title="${escapeHtml(it.verse.text.slice(0, 110))}">
                      <span class="rm-step">${it.isDone ? '✓' : (it.idx + 1)}</span>
                      <span class="rm-ref">${escapeHtml(it.verse.reference)}</span>
                    </button>
                  `).join('')}
                  ${winEnd < totalInQueue ? `<span class="roadmap-more">+${totalInQueue - winEnd} câu nữa</span>` : ''}
                </div>
              </div>
            `;
          })() : ''}
        </div>

        <!-- Single-Focus Study Card -->
        <div class="study-card">
          ${s.showIllustration ? `
            <div class="study-card-art">
              <img src="${getTopicIllustration(verse.topic, verse.id)}" alt="${escapeHtml(verse.topic)}" />
              <div class="study-card-art-overlay">
                <span class="badge spotlight-topic-badge">${escapeHtml(verse.topic)}</span>
                <button class="icon-btn study-art-action" id="practice-card-btn" title="Tạo ảnh trích dẫn" aria-label="Tạo ảnh trích dẫn">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                </button>
              </div>
            </div>
          ` : ''}

          <div class="study-card-body" id="practice-mode-body"></div>
        </div>

        <!-- Clean Pill Step Switcher -->
        <div class="study-mode-dock" role="tablist">
          <button class="mode-pill ${ui.practiceMode === 'flashcard' ? 'active' : ''}" data-mode="flashcard">1. Thẻ lật</button>
          <button class="mode-pill ${ui.practiceMode === 'cloze' ? 'active' : ''}" data-mode="cloze">2. Ẩn từ</button>
          <button class="mode-pill ${ui.practiceMode === 'scramble' ? 'active' : ''}" data-mode="scramble">3. Ghép cụm</button>
          <button class="mode-pill ${ui.practiceMode === 'typing' ? 'active' : ''}" data-mode="typing">4. Gõ chữ đầu</button>
        </div>

        <!-- Anki / Mochi Style Clean SRS Action Dock -->
        ${showSRSDock ? `
          <div class="srs-dock">
            <div class="srs-dock-header">
              <span>Bạn nhớ câu này mức nào?</span>
              <span style="font-size:0.76rem; color:var(--text-muted);">Phím tắt <span class="kbd-hint">1</span>–<span class="kbd-hint">4</span></span>
            </div>
            <div class="srs-buttons">
              <button class="srs-btn again" data-rate="again">
                <span class="srs-key">1</span>
                <strong>Quên</strong>
                <span>${LGK.srs.formatIntervalLabel(previewAgain.intervalDays)}</span>
              </button>
              <button class="srs-btn hard" data-rate="hard">
                <span class="srs-key">2</span>
                <strong>Khó</strong>
                <span>${LGK.srs.formatIntervalLabel(previewHard.intervalDays)}</span>
              </button>
              <button class="srs-btn good" data-rate="good">
                <span class="srs-key">3</span>
                <strong>Tốt</strong>
                <span>${LGK.srs.formatIntervalLabel(previewGood.intervalDays)}</span>
              </button>
              <button class="srs-btn easy" data-rate="easy">
                <span class="srs-key">4</span>
                <strong>Rất thuộc</strong>
                <span>${LGK.srs.formatIntervalLabel(previewEasy.intervalDays)}</span>
              </button>
            </div>
          </div>
        ` : ''}

        <!-- Up Next Queue Strip -->
        ${totalInQueue > 1 ? (() => {
          const upcoming = [];
          for (let offset = 1; offset <= Math.min(4, totalInQueue - 1); offset++) {
            const idx = (ui.queueIndex + offset) % totalInQueue;
            const uv = getVerseById(ui.queue[idx]);
            if (uv) upcoming.push({ idx, verse: uv });
          }
          if (upcoming.length === 0) return '';
          return `
            <div class="practice-upnext-strip">
              <span class="upnext-label">Câu học tiếp theo:</span>
              <div class="upnext-pills">
                ${upcoming.map((u) => `
                  <button type="button" class="upnext-pill" data-jump-idx="${u.idx}" title="${escapeHtml(u.verse.text.slice(0, 90))}">
                    <strong>${escapeHtml(u.verse.reference)}</strong>
                    <span>${escapeHtml(u.verse.topic)}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          `;
        })() : ''}
      </div>
    `;

    // Wire header, deck selector, prev/next & Aa Popover
    document.getElementById('practice-exit-btn')?.addEventListener('click', () => switchView('dashboard'));
    document.getElementById('practice-card-btn')?.addEventListener('click', () => openCardModal(verse.id));
    document.getElementById('practice-deck-select')?.addEventListener('change', (e) => loadPracticeDeck(e.target.value));
    document.getElementById('practice-shuffle-btn')?.addEventListener('click', shufflePracticeQueue);
    document.getElementById('practice-prev-btn')?.addEventListener('click', () => goPracticeStep(-1));
    document.getElementById('practice-next-btn')?.addEventListener('click', () => goPracticeStep(1));
    container.querySelectorAll('[data-jump-idx]').forEach((btn) => {
      btn.addEventListener('click', () => jumpToPracticeIndex(Number(btn.dataset.jumpIdx)));
    });

    document.getElementById('aa-toggle-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      ui.aaOpen = !ui.aaOpen;
      renderPractice();
    });

    document.getElementById('aa-popover')?.addEventListener('click', (e) => e.stopPropagation());

    document.getElementById('font-dec-btn')?.addEventListener('click', () => {
      state.settings.fontSizePx = Math.max(18, (Number(state.settings.fontSizePx) || 24) - 2);
      persist();
      renderPractice();
    });

    document.getElementById('font-inc-btn')?.addEventListener('click', () => {
      state.settings.fontSizePx = Math.min(34, (Number(state.settings.fontSizePx) || 24) + 2);
      persist();
      renderPractice();
    });

    container.querySelectorAll('[data-aa-font]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.settings.fontFamily = btn.dataset.aaFont;
        persist();
        renderPractice();
      });
    });

    container.querySelectorAll('[data-aa-align]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.settings.textAlign = btn.dataset.aaAlign;
        persist();
        renderPractice();
      });
    });

    document.getElementById('toggle-phrase-btn')?.addEventListener('click', () => {
      state.settings.phraseBreak = !state.settings.phraseBreak;
      persist();
      renderPractice();
    });

    document.getElementById('toggle-art-btn')?.addEventListener('click', () => {
      state.settings.showIllustration = !state.settings.showIllustration;
      persist();
      renderPractice();
    });

    document.getElementById('toggle-focus-btn')?.addEventListener('click', () => {
      ui.focusMode = !ui.focusMode;
      renderPractice();
    });

    container.querySelectorAll('[data-mode]').forEach((tab) => {
      tab.addEventListener('click', () => {
        stopSpeech();
        ui.practiceMode = tab.dataset.mode;
        ui.aaOpen = false;
        if (ui.practiceMode === 'cloze') initClozeForVerse(verse, ui.clozeRatio);
        if (ui.practiceMode === 'scramble') initScrambleForVerse(verse);
        if (ui.practiceMode === 'typing') initTypingForVerse(verse);
        renderPractice();
      });
    });

    container.querySelectorAll('[data-rate]').forEach((btn) => {
      btn.addEventListener('click', () => handleSRSRating(verse.id, btn.dataset.rate));
    });

    const modeBody = document.getElementById('practice-mode-body');
    if (ui.practiceMode === 'flashcard') renderFlashcardMode(modeBody, verse);
    else if (ui.practiceMode === 'cloze') renderClozeMode(modeBody, verse);
    else if (ui.practiceMode === 'scramble') renderScrambleMode(modeBody, verse);
    else if (ui.practiceMode === 'typing') renderTypingMode(modeBody, verse);
  }

  // --- Mode 1: Vocab-App Flashcard Flip ---
  function renderFlashcardMode(mount, verse) {
    if (!ui.cardFlipped) {
      mount.innerHTML = `
        <div class="flashcard-front" id="flashcard-flip-trigger">
          <h2 class="flashcard-ref-big">${escapeHtml(verse.reference)}</h2>
          <p class="flashcard-hint-text">Hãy thử đọc nhẩm trọn vẹn câu gốc trong lòng trước khi lật thẻ xem đáp án.</p>
          <button type="button" class="btn btn-primary">
            Lật xem câu gốc
          </button>
          <div class="flashcard-kbd-note">
            Hoặc nhấn phím <span class="kbd-hint">Space</span>
          </div>
        </div>
      `;
      document.getElementById('flashcard-flip-trigger')?.addEventListener('click', () => {
        ui.cardFlipped = true;
        renderPractice();
      });
      return;
    }

    const usePhraseBreak = Boolean(state.settings.phraseBreak);
    const verseHtml = usePhraseBreak
      ? LGK.vi.splitIntoPhrases(verse.text)
          .map((line) => `<span class="phrase-line">${escapeHtml(line)}</span>`)
          .join('')
      : `“${escapeHtml(verse.text)}”`;

    mount.innerHTML = `
      <div class="practice-verse-head">
        <h2 class="practice-verse-ref">${escapeHtml(verse.reference)}</h2>
      </div>
      <div class="practice-verse-display">${verseHtml}</div>

      <div class="study-inline-actions">
        <button class="btn btn-secondary btn-sm" id="tts-play-btn">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
          ${ui.isSpeaking ? '⏹ Dừng đọc' : 'Nghe đọc'}
        </button>
        <button class="btn btn-ghost btn-sm" id="flip-back-btn">Úp thẻ lại</button>
        <button class="btn btn-gold btn-sm" id="goto-cloze-btn">Luyện ẩn từ →</button>
      </div>

      ${verse.notes ? `<div class="practice-note-box">${escapeHtml(verse.notes)}</div>` : ''}
    `;

    document.getElementById('tts-play-btn')?.addEventListener('click', () => {
      if (ui.isSpeaking) {
        stopSpeech();
        renderFlashcardMode(mount, verse);
      } else {
        speakVerse(verse, () => {
          if (ui.currentView === 'practice' && ui.practiceMode === 'flashcard') {
            renderFlashcardMode(mount, verse);
          }
        });
        renderFlashcardMode(mount, verse);
      }
    });

    document.getElementById('flip-back-btn')?.addEventListener('click', () => {
      stopSpeech();
      ui.cardFlipped = false;
      renderPractice();
    });

    document.getElementById('goto-cloze-btn')?.addEventListener('click', () => {
      stopSpeech();
      ui.practiceMode = 'cloze';
      initClozeForVerse(verse, 0.25);
      renderPractice();
    });
  }

  // --- Mode 2: Progressive Cloze ---
  function renderClozeMode(mount, verse) {
    const tokens = LGK.vi.tokenizeVerse(verse.text);
    const usePhraseBreak = Boolean(state.settings.phraseBreak);
    const levels = [
      { ratio: 0.25, label: 'Ẩn 25%' },
      { ratio: 0.5, label: 'Ẩn 50%' },
      { ratio: 0.75, label: 'Ẩn 75%' },
      { ratio: 1.0, label: 'Ẩn 100%' }
    ];

    const renderToken = (t) => {
      const isHidden = ui.clozeHiddenSet.has(t.index);
      const isRevealed = ui.clozeRevealedSet.has(t.index);
      const piece = !isHidden
        ? `<span>${escapeHtml(t.raw)}</span>`
        : `${escapeHtml(t.leading)}<span class="cloze-word ${isRevealed ? 'revealed-word' : 'hidden-word'}" data-token-idx="${t.index}" title="Bấm để xem/ẩn">${escapeHtml(t.core)}</span>${escapeHtml(t.trailing)}`;
      const lineBreak = usePhraseBreak && /[,;:.!?]$/.test(t.raw) ? '<br />' : ' ';
      return piece + lineBreak;
    };

    mount.innerHTML = `
      <div class="cloze-controls">
        <div class="cloze-level-group">
          ${levels.map((lv) => `
            <button class="chip ${ui.clozeRatio === lv.ratio ? 'active' : ''}" data-ratio="${lv.ratio}">${lv.label}</button>
          `).join('')}
        </div>
        <button class="btn btn-ghost btn-sm" id="cloze-reshuffle-btn">Đổi từ ẩn</button>
      </div>

      <div class="practice-verse-display">${tokens.map(renderToken).join('')}</div>

      <div class="study-inline-actions">
        <span style="font-size:0.82rem; color:var(--text-muted);">Bấm vào ô bị che để kiểm tra gợi ý</span>
        <button class="btn btn-gold btn-sm" id="goto-scramble-btn">Tiếp: Ghép cụm →</button>
      </div>
    `;

    mount.querySelectorAll('[data-ratio]').forEach((btn) => {
      btn.addEventListener('click', () => {
        initClozeForVerse(verse, parseFloat(btn.dataset.ratio));
        renderClozeMode(mount, verse);
      });
    });

    document.getElementById('cloze-reshuffle-btn')?.addEventListener('click', () => {
      initClozeForVerse(verse, ui.clozeRatio);
      renderClozeMode(mount, verse);
    });

    document.getElementById('goto-scramble-btn')?.addEventListener('click', () => {
      ui.practiceMode = 'scramble';
      initScrambleForVerse(verse);
      renderPractice();
    });

    mount.querySelectorAll('[data-token-idx]').forEach((el) => {
      el.addEventListener('click', () => {
        const idx = Number(el.dataset.tokenIdx);
        if (ui.clozeRevealedSet.has(idx)) ui.clozeRevealedSet.delete(idx);
        else ui.clozeRevealedSet.add(idx);
        renderClozeMode(mount, verse);
      });
    });
  }

  // --- Mode 3: Word Scramble ---
  function renderScrambleMode(mount, verse) {
    const isComplete = ui.scramblePlacedIds.length === ui.scrambleChunks.length;
    const placedSet = new Set(ui.scramblePlacedIds);

    mount.innerHTML = `
      <div class="typing-status-bar">
        <span>Ghép đúng thứ tự (${ui.scramblePlacedIds.length}/${ui.scrambleChunks.length})</span>
        <div style="display:flex; gap:8px;">
          <button class="btn btn-secondary btn-sm" id="scramble-hint-btn" ${isComplete ? 'disabled' : ''}>Gợi ý 1 cụm</button>
          <button class="btn btn-ghost btn-sm" id="scramble-reset-btn">Làm lại</button>
        </div>
      </div>

      <div class="scramble-answer-zone ${isComplete ? 'completed' : ''}">
        ${ui.scramblePlacedIds.length === 0
          ? `<span style="color:var(--text-muted); font-size:0.9rem;">Chọn cụm từ đầu tiên bên dưới...</span>`
          : ui.scramblePlacedIds.map((id) => {
              const ch = ui.scrambleChunks.find((c) => c.id === id);
              return `<span class="chunk-btn placed">${escapeHtml(ch ? ch.text : '')}</span>`;
            }).join('')}
      </div>

      <div class="scramble-pool">
        ${ui.scramblePool.map((ch) => {
          const used = placedSet.has(ch.id);
          const wrong = ui.scrambleWrongId === ch.id;
          return `
            <button type="button" class="chunk-btn ${used ? 'used' : ''} ${wrong ? 'wrong-shake' : ''}" data-chunk-id="${ch.id}" ${used ? 'disabled' : ''}>
              ${escapeHtml(ch.text)}
            </button>
          `;
        }).join('')}
      </div>

      ${isComplete ? `
        <div class="completion-banner">
          <span>Chính xác hoàn toàn!</span>
          <button class="btn btn-gold btn-sm" id="goto-typing-btn">Thử thách: Gõ chữ đầu →</button>
        </div>
      ` : ''}
    `;

    mount.querySelectorAll('[data-chunk-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pickedId = Number(btn.dataset.chunkId);
        const expectedIndex = ui.scramblePlacedIds.length;
        const expectedChunk = ui.scrambleChunks[expectedIndex];
        const pickedChunk = ui.scrambleChunks.find((c) => c.id === pickedId);

        if (expectedChunk && pickedChunk && (pickedId === expectedChunk.id || pickedChunk.text === expectedChunk.text)) {
          ui.scramblePlacedIds.push(pickedId);
          ui.scrambleWrongId = null;
          if (ui.scramblePlacedIds.length === ui.scrambleChunks.length && !ui.scrambleHadMistake) {
            trackStat('scramblePerfectCount', 1);
          }
        } else {
          ui.scrambleHadMistake = true;
          ui.scrambleWrongId = pickedId;
          setTimeout(() => { ui.scrambleWrongId = null; }, 360);
        }
        renderScrambleMode(mount, verse);
      });
    });

    document.getElementById('scramble-hint-btn')?.addEventListener('click', () => {
      if (ui.scramblePlacedIds.length < ui.scrambleChunks.length) {
        const nextExpected = ui.scrambleChunks[ui.scramblePlacedIds.length];
        if (!ui.scramblePlacedIds.includes(nextExpected.id)) {
          ui.scramblePlacedIds.push(nextExpected.id);
        } else {
          const alt = ui.scrambleChunks.find(
            (c) => c.text === nextExpected.text && !ui.scramblePlacedIds.includes(c.id)
          );
          if (alt) ui.scramblePlacedIds.push(alt.id);
        }
        renderScrambleMode(mount, verse);
      }
    });

    document.getElementById('scramble-reset-btn')?.addEventListener('click', () => {
      initScrambleForVerse(verse);
      renderScrambleMode(mount, verse);
    });

    document.getElementById('goto-typing-btn')?.addEventListener('click', () => {
      ui.practiceMode = 'typing';
      initTypingForVerse(verse);
      renderPractice();
    });
  }

  // --- Mode 4: First-Letter Typing ---
  function renderTypingMode(mount, verse) {
    const tokens = ui.typingTokens;
    const totalTypable = tokens.filter((t) => t.isTypable).length;
    const completedCount = tokens.slice(0, ui.typingCursor).filter((t) => t.isTypable).length;
    const isFinished = ui.typingCursor >= tokens.length;
    const accuracy = ui.typingTotalAttempts > 0
      ? Math.round((ui.typingCorrectHits / ui.typingTotalAttempts) * 100)
      : 100;

    mount.innerHTML = `
      <div class="typing-status-bar">
        <span>Gõ <strong>chữ cái đầu của mỗi từ</strong> (hỗ trợ gõ không dấu).</span>
        <div class="typing-stats-pills">
          <span class="badge badge-topic">${completedCount}/${totalTypable}</span>
          <span class="badge badge-mastered">${accuracy}%</span>
        </div>
      </div>

      <div class="typing-board" id="typing-board" title="Nhấp vào đây và gõ chữ cái đầu">
        ${tokens.map((t, idx) => {
          if (idx < ui.typingCursor) {
            const hintedCls = ui.typingHintedSet.has(idx) ? 'hinted' : 'typed';
            return `<span class="typing-token ${hintedCls}">${escapeHtml(t.raw)}</span>`;
          }
          if (idx === ui.typingCursor) {
            const showHintLetter = ui.typingWrongStreak >= 2;
            const placeholder = showHintLetter ? escapeHtml(t.initialRaw) : '•';
            return `<span class="typing-token current ${ui.typingErrorFlash ? 'error' : ''}">${placeholder}</span>`;
          }
          const mask = '_'.repeat(Math.min(5, Math.max(2, t.core.length)));
          return `<span class="typing-token pending">${mask}</span>`;
        }).join('')}
      </div>

      ${!isFinished ? `
        <div class="typing-input-bar">
          <input
            type="text"
            id="typing-mobile-input"
            class="mobile-key-input"
            placeholder="Gõ chữ cái đầu tại đây..."
            autocomplete="off"
            autocorrect="off"
            autocapitalize="off"
            spellcheck="false"
          />
          <button class="btn btn-secondary btn-sm" id="typing-hint-btn">Gợi ý 1 từ</button>
          <button class="btn btn-ghost btn-sm" id="typing-reset-btn">Làm lại</button>
        </div>
      ` : `
        <div class="completion-banner">
          <span>Tuyệt vời! Độ chính xác ${accuracy}%. Chọn mức đánh giá bên dưới để lưu lịch ôn.</span>
          <button class="btn btn-secondary btn-sm" id="typing-reset-btn">Gõ lại</button>
        </div>
      `}
    `;

    const inputEl = document.getElementById('typing-mobile-input');
    const boardEl = document.getElementById('typing-board');

    if (boardEl && inputEl) {
      boardEl.addEventListener('click', () => inputEl.focus());
    }

    if (inputEl) {
      inputEl.focus();
      inputEl.addEventListener('input', (e) => {
        const val = e.target.value;
        if (!val) return;
        const lastChar = val.trim().slice(-1);
        e.target.value = '';
        if (lastChar) processTypingCharacter(lastChar, verse);
      });
    }

    document.getElementById('typing-hint-btn')?.addEventListener('click', () => revealOneTypingToken(verse));
    document.getElementById('typing-reset-btn')?.addEventListener('click', () => {
      initTypingForVerse(verse);
      renderTypingMode(mount, verse);
    });
  }

  function advanceTypingCursor() {
    ui.typingCursor++;
    while (ui.typingCursor < ui.typingTokens.length && !ui.typingTokens[ui.typingCursor].isTypable) {
      ui.typingCursor++;
    }
  }

  function processTypingCharacter(char, verse) {
    if (ui.typingCursor >= ui.typingTokens.length) return;
    const token = ui.typingTokens[ui.typingCursor];
    ui.typingTotalAttempts++;

    if (LGK.vi.matchesInitial(char, token)) {
      ui.typingCorrectHits++;
      ui.typingWrongStreak = 0;
      ui.typingErrorFlash = false;
      advanceTypingCursor();
      if (ui.typingCursor >= ui.typingTokens.length && ui.typingHintedSet.size === 0 && ui.typingCorrectHits === ui.typingTotalAttempts) {
        trackStat('perfectTypingCount', 1);
      }
    } else {
      ui.typingWrongStreak++;
      ui.typingErrorFlash = true;
      setTimeout(() => { ui.typingErrorFlash = false; }, 320);
    }

    const mount = document.getElementById('practice-mode-body');
    if (mount) renderTypingMode(mount, verse);
  }

  function revealOneTypingToken(verse) {
    if (ui.typingCursor >= ui.typingTokens.length) return;
    ui.typingHintedSet.add(ui.typingCursor);
    ui.typingWrongStreak = 0;
    ui.typingErrorFlash = false;
    advanceTypingCursor();

    const mount = document.getElementById('practice-mode-body');
    if (mount) renderTypingMode(mount, verse);
  }

  // Global Escape to close open modals cleanly
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const verseModal = document.getElementById('verse-modal');
    const cardModal = document.getElementById('card-modal');
    if (verseModal && !verseModal.classList.contains('hidden')) {
      e.preventDefault();
      closeVerseModal();
    } else if (cardModal && !cardModal.classList.contains('hidden')) {
      e.preventDefault();
      closeCardModal();
    }
  });

  // Global keyboard shortcuts (Vocab-App Style: Space to flip, 1-4 to rate SRS, letters for Typing)
  document.addEventListener('keydown', (e) => {
    if (ui.currentView !== 'practice' || ui.sessionCompleted) return;
    if (!document.getElementById('verse-modal').classList.contains('hidden')) return;
    if (!document.getElementById('card-modal').classList.contains('hidden')) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const activeEl = document.activeElement;
    const isInputFocused = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.tagName === 'SELECT');

    // Space to flip flashcard
    if (ui.practiceMode === 'flashcard' && e.code === 'Space' && !isInputFocused) {
      e.preventDefault();
      ui.cardFlipped = !ui.cardFlipped;
      renderPractice();
      return;
    }

    // 1-4 to rate SRS when not in typing mode
    if (!isInputFocused && ui.practiceMode !== 'typing') {
      const canRate = ui.practiceMode !== 'flashcard' || ui.cardFlipped;
      if (canRate && ['1', '2', '3', '4'].includes(e.key)) {
        const map = { '1': 'again', '2': 'hard', '3': 'good', '4': 'easy' };
        if (ui.activeVerseId) {
          e.preventDefault();
          handleSRSRating(ui.activeVerseId, map[e.key]);
        }
        return;
      }
    }

    // First-letter typing when input is not focused
    if (ui.practiceMode === 'typing' && !isInputFocused && e.key && e.key.length === 1 && /[A-Za-zÀ-ỹ0-9]/.test(e.key)) {
      const verse = getVerseById(ui.activeVerseId);
      if (verse) {
        e.preventDefault();
        processTypingCharacter(e.key, verse);
      }
    }
  });

  // Close Aa popover on outside click
  document.addEventListener('click', () => {
    if (ui.aaOpen) {
      ui.aaOpen = false;
      if (ui.currentView === 'practice') renderPractice();
    }
  });

  // --- Handle SRS Rating ---
  function handleSRSRating(verseId, rating) {
    const idx = state.verses.findIndex((v) => v.id === verseId);
    if (idx === -1) return;

    const updatedSrs = LGK.srs.calculateNextSRS(state.verses[idx], rating);
    state.verses[idx] = { ...state.verses[idx], ...updatedSrs };

    const today = LGK.srs.getLocalDateKey();
    state.activityLog[today] = (state.activityLog[today] || 0) + 1;
    if (LGK.titles) LGK.titles.recordTimeOfDay(state);
    persist();
    checkAchievements();

    const intervalText = LGK.srs.formatIntervalLabel(updatedSrs.intervalDays);
    showToast(`Đã lưu! Lần ôn tiếp theo sau ${intervalText}.`);

    if (ui.queueIndex + 1 < ui.queue.length) {
      ui.queueIndex++;
      loadPracticeVerse(ui.queue[ui.queueIndex], 'flashcard');
      renderPractice();
    } else {
      ui.sessionCompleted = true;
      renderPractice();
    }
  }

  // ==========================================================================
  // VIEW 5: 50 ACHIEVEMENT TITLES HALL OF FAME + COMPACT PROGRESS COMPARISON
  // ==========================================================================
  function getDateKeyOffset(daysAgo) {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function formatDeltaBadge(curr, prev) {
    if (curr === 0 && prev === 0) return { text: 'Chưa có', cls: 'delta-flat' };
    if (prev === 0 && curr > 0) return { text: 'Mới ↑', cls: 'delta-up' };
    const diff = Math.round(((curr - prev) / prev) * 100);
    if (diff > 0) return { text: `+${diff}% ↑`, cls: 'delta-up' };
    if (diff < 0) return { text: `${diff}% ↓`, cls: 'delta-down' };
    return { text: '0% =', cls: 'delta-flat' };
  }

  function getProgressComparison(periodMode) {
    const dm = (state && state.dailyMetrics) || {};
    const days = periodMode === '30d' ? 30 : (periodMode === '7d' ? 7 : 1);
    const dayLabels = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

    const readDay = (daysAgo) => {
      const key = getDateKeyOffset(daysAgo);
      const r = dm[key] || {};
      return {
        key,
        chapters: Number(r.chapters) || 0,
        readMin: Math.round((Number(r.readSec) || 0) / 60),
        studyMin: Math.round((Number(r.studySec) || 0) / 60)
      };
    };

    const curr = { chapters: 0, readMin: 0, studyMin: 0 };
    const prev = { chapters: 0, readMin: 0, studyMin: 0 };
    const series = [];

    for (let i = days - 1; i >= 0; i--) {
      const c = readDay(i);
      const p = readDay(i + days);
      curr.chapters += c.chapters;
      curr.readMin += c.readMin;
      curr.studyMin += c.studyMin;
      prev.chapters += p.chapters;
      prev.readMin += p.readMin;
      prev.studyMin += p.studyMin;

      const d = new Date();
      d.setDate(d.getDate() - i);
      series.push({
        label: i === 0 ? 'Nay' : (days === 7 ? dayLabels[d.getDay()] : `${d.getDate()}/${d.getMonth() + 1}`),
        shortDate: `${d.getDate()}/${d.getMonth() + 1}`,
        isToday: i === 0,
        curr: c,
        prev: p
      });
    }

    // Mục tiêu nhẹ nhàng hợp lý: 1 chương/ngày, 10 phút đọc/ngày, 5 phút ôn/ngày
    const goals = {
      chapters: 1 * days,
      readMin: 10 * days,
      studyMin: 5 * days
    };

    return {
      days,
      periodLabel: days === 1 ? 'Hôm nay' : (days === 7 ? '7 ngày này' : '30 ngày này'),
      prevLabel: days === 1 ? 'Hôm qua' : (days === 7 ? '7 ngày trước' : '30 ngày trước'),
      curr,
      prev,
      goals,
      pcts: {
        chapters: Math.min(100, Math.round((curr.chapters / goals.chapters) * 100)),
        readMin: Math.min(100, Math.round((curr.readMin / goals.readMin) * 100)),
        studyMin: Math.min(100, Math.round((curr.studyMin / goals.studyMin) * 100))
      },
      deltas: {
        chapters: formatDeltaBadge(curr.chapters, prev.chapters),
        readMin: formatDeltaBadge(curr.readMin, prev.readMin),
        studyMin: formatDeltaBadge(curr.studyMin, prev.studyMin)
      },
      series
    };
  }

  function renderDonutRing(pct, color, label, subtext, delta) {
    const r = 32;
    const circ = 2 * Math.PI * r;
    const offset = circ * (1 - Math.max(0, Math.min(100, pct)) / 100);
    return `
      <div class="donut-stat-card">
        <div class="donut-svg-wrap">
          <svg viewBox="0 0 80 80" class="donut-svg" aria-hidden="true">
            <circle class="donut-track" cx="40" cy="40" r="${r}" />
            <circle class="donut-fill" cx="40" cy="40" r="${r}"
              style="stroke:${color}; stroke-dasharray:${circ.toFixed(1)}; stroke-dashoffset:${offset.toFixed(1)};" />
          </svg>
          <span class="donut-pct">${pct}%</span>
        </div>
        <strong class="donut-label">${label}</strong>
        <span class="donut-sub">${subtext}</span>
        ${delta ? `<span class="delta-pill ${delta.cls}">${delta.text}</span>` : ''}
      </div>
    `;
  }

  function renderTitles() {
    const container = document.getElementById('view-titles');
    if (!container || !LGK.titles) return;

    const statsObj = LGK.titles.ensureStats(state);
    const snap = LGK.titles.getStatsSnapshot(state);
    const allTitles = LGK.titles.TITLES;
    const unlockedMap = statsObj.unlockedTitles || {};
    const unlockedTotal = Object.keys(unlockedMap).length;
    const equipped = LGK.titles.getEquippedTitle(state);
    const periodMode = ['1d', '7d', '30d'].includes(ui.titlesChartRange) ? ui.titlesChartRange : '7d';
    const metricKey = ['chapters', 'readMin', 'studyMin'].includes(ui.titlesMetric) ? ui.titlesMetric : 'chapters';
    const cmp = getProgressComparison(periodMode);
    const titlesPct = Math.round((unlockedTotal / Math.max(1, allTitles.length)) * 100);

    const metricMeta = {
      chapters: { label: 'Số chương đọc', unit: 'chương', color: '#C6A75E' },
      readMin: { label: 'Thời gian đọc KT', unit: 'phút', color: '#2E6F5E' },
      studyMin: { label: 'Thời gian ôn tập', unit: 'phút', color: '#4C6EF5' }
    }[metricKey];

    const filtered = allTitles.filter((t) => {
      const isUnlocked = Boolean(unlockedMap[t.id]);
      if (ui.titlesFilter === 'unlocked') return isUnlocked;
      if (ui.titlesFilter === 'locked') return !isUnlocked;
      if (['bronze', 'silver', 'gold', 'legend'].includes(ui.titlesFilter)) {
        return t.tier === ui.titlesFilter;
      }
      return true;
    });

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h2 class="page-title">50 Danh Hiệu Cao Quý</h2>
          <p class="page-subtitle">Những cột mốc thực thụ — không đụng hàng và đòi hỏi sự bền bỉ nghiêm túc.</p>
        </div>
      </div>

      <div class="titles-summary-bar">
        <div>
          <h3>Đã mở khóa ${unlockedTotal} / ${allTitles.length} danh hiệu</h3>
          <div style="margin-top:8px;">
            ${equipped ? renderPrestigeBadge(equipped, false) : '<p style="margin:0;">Mở khóa một danh hiệu bất kỳ để đeo lên hồ sơ của bạn.</p>'}
          </div>
        </div>
        ${equipped ? `<button class="btn hero-btn-outline btn-sm" id="unequip-title-btn">Gỡ danh hiệu</button>` : ''}
      </div>

      <!-- Khối Thống kê & So sánh quá khứ tinh gọn -->
      <div class="titles-analytics-panel">
        <div class="analytics-top-bar">
          <div style="font-size:0.86rem; color:var(--text-secondary);">
            So sánh <strong>${cmp.periodLabel}</strong> với <strong>${cmp.prevLabel}</strong>
          </div>
          <div class="segmented">
            <button type="button" class="${periodMode === '1d' ? 'active' : ''}" data-chart-range="1d">1 ngày</button>
            <button type="button" class="${periodMode === '7d' ? 'active' : ''}" data-chart-range="7d">1 tuần</button>
            <button type="button" class="${periodMode === '30d' ? 'active' : ''}" data-chart-range="30d">1 tháng</button>
          </div>
        </div>

        <div class="donut-stats-grid">
          ${renderDonutRing(cmp.pcts.chapters, '#C6A75E', 'Số chương đọc', `${cmp.curr.chapters} / ${cmp.goals.chapters} chương`, cmp.deltas.chapters)}
          ${renderDonutRing(cmp.pcts.readMin, '#2E6F5E', 'Thời gian đọc KT', `${cmp.curr.readMin} / ${cmp.goals.readMin} phút`, cmp.deltas.readMin)}
          ${renderDonutRing(cmp.pcts.studyMin, '#4C6EF5', 'Thời gian ôn tập', `${cmp.curr.studyMin} / ${cmp.goals.studyMin} phút`, cmp.deltas.studyMin)}
          ${renderDonutRing(titlesPct, '#B3741E', '50 Danh hiệu', `${unlockedTotal} / ${allTitles.length} đã mở`, null)}
        </div>

        <div class="analytics-card">
          <div class="analytics-card-head">
            <div>
              <h4>Biểu đồ so sánh: ${metricMeta.label}</h4>
              <p>
                ${cmp.periodLabel}: <strong>${cmp.curr[metricKey]} ${metricMeta.unit}</strong> ·
                ${cmp.prevLabel}: <strong>${cmp.prev[metricKey]} ${metricMeta.unit}</strong>
                <span class="delta-pill ${cmp.deltas[metricKey].cls}" style="margin-left:6px;">${cmp.deltas[metricKey].text}</span>
              </p>
            </div>
            <div class="segmented">
              <button type="button" class="${metricKey === 'chapters' ? 'active' : ''}" data-chart-metric="chapters">Số chương</button>
              <button type="button" class="${metricKey === 'readMin' ? 'active' : ''}" data-chart-metric="readMin">Đọc KT</button>
              <button type="button" class="${metricKey === 'studyMin' ? 'active' : ''}" data-chart-metric="studyMin">Ôn tập</button>
            </div>
          </div>

          ${periodMode === '1d' ? (() => {
            const items = [
              { label: 'Số chương đọc', c: cmp.curr.chapters, p: cmp.prev.chapters, unit: 'chương' },
              { label: 'Thời gian đọc KT', c: cmp.curr.readMin, p: cmp.prev.readMin, unit: 'phút' },
              { label: 'Thời gian ôn tập', c: cmp.curr.studyMin, p: cmp.prev.studyMin, unit: 'phút' }
            ];
            return `
              <div class="day-compare-list">
                ${items.map((it) => {
                  const mx = Math.max(it.c, it.p, 1);
                  return `
                    <div class="day-compare-row">
                      <span class="day-compare-label">${it.label}</span>
                      <div class="day-compare-bars">
                        <div class="cmp-line"><div class="cmp-fill curr" style="width:${Math.max(4, Math.round((it.c / mx) * 100))}%;"></div><span>Hôm nay: <b>${it.c}</b> ${it.unit}</span></div>
                        <div class="cmp-line"><div class="cmp-fill prev" style="width:${Math.max(4, Math.round((it.p / mx) * 100))}%;"></div><span>Hôm qua: <b>${it.p}</b> ${it.unit}</span></div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            `;
          })() : (() => {
            const maxBar = Math.max(1, ...cmp.series.map((s) => Math.max(s.curr[metricKey], s.prev[metricKey])));
            return `
              <div class="activity-bar-chart ${periodMode === '30d' ? 'compact-30' : ''}">
                ${cmp.series.map((s, idx) => {
                  const cv = s.curr[metricKey];
                  const pv = s.prev[metricKey];
                  const cH = cv > 0 ? Math.max(8, Math.round((cv / maxBar) * 100)) : 2;
                  const pH = pv > 0 ? Math.max(8, Math.round((pv / maxBar) * 100)) : 2;
                  const showLbl = periodMode === '7d' || idx % 5 === 0 || s.isToday;
                  return `
                    <div class="chart-col ${s.isToday ? 'is-today' : ''}" title="${s.shortDate}: ${cv} ${metricMeta.unit} (Kỳ trước: ${pv})">
                      <div class="chart-pair-wrap">
                        <div class="chart-bar prev-bar ${pv === 0 ? 'empty' : ''}" style="height:${pH}%;"></div>
                        <div class="chart-bar hit-goal ${cv === 0 ? 'empty' : ''}" style="height:${cH}%; background:${cv > 0 ? metricMeta.color : ''};"></div>
                      </div>
                      <span class="chart-lbl">${showLbl ? s.label : ''}</span>
                    </div>
                  `;
                }).join('')}
              </div>
              <div class="chart-legend-row">
                <span><i class="legend-dot" style="background:${metricMeta.color};"></i> ${cmp.periodLabel}</span>
                <span><i class="legend-dot prev"></i> ${cmp.prevLabel}</span>
              </div>
            `;
          })()}
        </div>
      </div>

      <div class="filter-chips" style="margin-bottom:18px;">
        ${[
          { id: 'all', label: `Tất cả (${allTitles.length})` },
          { id: 'unlocked', label: `Đã mở (${unlockedTotal})` },
          { id: 'locked', label: `Chưa mở (${allTitles.length - unlockedTotal})` },
          { id: 'legend', label: 'Huyền Thoại' },
          { id: 'gold', label: 'Vàng Kim' },
          { id: 'silver', label: 'Bạc' },
          { id: 'bronze', label: 'Đồng' }
        ].map((f) => `
          <button type="button" class="chip ${ui.titlesFilter === f.id ? 'active' : ''}" data-tfilter="${f.id}">${f.label}</button>
        `).join('')}
      </div>

      <div class="titles-grid">
        ${filtered.map((t) => {
          const isUnlocked = Boolean(unlockedMap[t.id]);
          const isEquipped = statsObj.equippedTitleId === t.id && isUnlocked;
          const current = Math.min(t.target, t.val(snap));
          const pct = Math.min(100, Math.round((current / t.target) * 100));
          const tier = LGK.titles.TIER_META[t.tier] || LGK.titles.TIER_META.bronze;

          return `
            <article class="title-card tier-${t.tier} ${isUnlocked ? 'unlocked' : 'locked'} ${isEquipped ? 'equipped' : ''}">
              <div class="title-card-top">
                <div>
                  <h4 class="title-card-name">${isUnlocked ? getTierEmblemSvg(t.tier) : ''}${escapeHtml(t.name)}</h4>
                  <span style="font-size:0.73rem; color:var(--text-muted);">${escapeHtml(t.category)}</span>
                </div>
                <span class="tier-badge ${tier.cls}">${tier.label}</span>
              </div>
              <p class="title-card-desc">${escapeHtml(t.desc)}</p>
              <div class="study-progress-track" style="height:6px;">
                <div class="study-progress-fill" style="width:${isUnlocked ? 100 : pct}%"></div>
              </div>
              <div class="title-card-footer">
                <span class="title-progress-label">${isUnlocked ? 'Đã hoàn thành!' : (t.shopOnly ? `🪙 Cửa hàng Game · ${(t.price || 0).toLocaleString('vi-VN')} Xu` : `Tiến độ: ${current} / ${t.target}`)}</span>
                ${isUnlocked
                  ? (isEquipped
                      ? `<span class="badge badge-new">Đang đeo</span>`
                      : `<button type="button" class="btn btn-gold btn-sm" data-equip-title="${t.id}">Đeo danh hiệu</button>`)
                  : (t.shopOnly
                      ? `<button type="button" class="btn btn-secondary btn-sm" data-open-game-shop="1">Mua bằng Xu</button>`
                      : `<span style="font-size:0.74rem; color:var(--text-muted);">${pct}%</span>`)}
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;

    container.querySelectorAll('[data-tfilter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.titlesFilter = btn.dataset.tfilter;
        renderTitles();
      });
    });

    container.querySelectorAll('[data-chart-range]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.titlesChartRange = btn.dataset.chartRange;
        renderTitles();
      });
    });

    container.querySelectorAll('[data-chart-metric]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.titlesMetric = btn.dataset.chartMetric;
        renderTitles();
      });
    });

    container.querySelectorAll('[data-equip-title]').forEach((btn) => {
      btn.addEventListener('click', () => {
        statsObj.equippedTitleId = btn.dataset.equipTitle;
        persist();
        const found = allTitles.find((x) => x.id === statsObj.equippedTitleId);
        if (found) showToast(`Đang đeo danh hiệu "${found.name}"!`);
        renderTitles();
      });
    });

    container.querySelectorAll('[data-open-game-shop]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchView('game');
        if (LGK.gameMode && typeof LGK.gameMode.openShop === 'function') {
          LGK.gameMode.openShop();
        }
      });
    });

    document.getElementById('unequip-title-btn')?.addEventListener('click', () => {
      statsObj.equippedTitleId = null;
      persist();
      renderTitles();
    });
  }

  // ==========================================================================
  // VIEW 6: SETTINGS
  // ==========================================================================
  function renderSettings() {
    const container = document.getElementById('view-settings');
    const s = state.settings;

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h2 class="page-title">Cài đặt &amp; Sao lưu</h2>
          <p class="page-subtitle">Tùy chỉnh giao diện hiển thị và sao lưu tiến độ học thuộc.</p>
        </div>
      </div>

      <div class="settings-stack">
        <div class="card">
          <div class="setting-row">
            <div class="setting-info">
              <h4>Giao diện hiển thị</h4>
              <p>Tông Beige sáng thanh lịch hoặc Navy sâu dịu mắt ban đêm.</p>
            </div>
            <div class="segmented">
              <button type="button" data-set-theme="light" class="${s.theme === 'light' ? 'active' : ''}">Sáng</button>
              <button type="button" data-set-theme="dark" class="${s.theme === 'dark' ? 'active' : ''}">Tối</button>
            </div>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <h4>Kiểu chữ câu gốc</h4>
              <p>Chữ sách có chân (Lora) hoặc chữ hiện đại không chân.</p>
            </div>
            <div class="segmented">
              <button type="button" data-set-family="serif" class="${s.fontFamily !== 'sans' ? 'active' : ''}">Chữ sách</button>
              <button type="button" data-set-family="sans" class="${s.fontFamily === 'sans' ? 'active' : ''}">Hiện đại</button>
            </div>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <h4>Giọng đọc tiếng Việt</h4>
              <p>Giọng phát thanh viên tiếng Việt tự nhiên (có thể đổi giữa giọng Nữ và Nam).</p>
            </div>
            <div class="segmented">
              <button type="button" data-set-voice="female" class="${s.voiceGender !== 'male' ? 'active' : ''}">Nữ (Hoài My)</button>
              <button type="button" data-set-voice="male" class="${s.voiceGender === 'male' ? 'active' : ''}">Nam (Nam Minh)</button>
            </div>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <h4>Tốc độ nghe đọc</h4>
              <p>Điều chỉnh tốc độ phát âm thanh khi luyện thuộc lòng.</p>
            </div>
            <div class="segmented">
              <button type="button" data-set-rate="0.82" class="${(s.speechRate || 1) < 0.9 ? 'active' : ''}">Chậm</button>
              <button type="button" data-set-rate="1.0" class="${(s.speechRate || 1) >= 0.9 && (s.speechRate || 1) <= 1.08 ? 'active' : ''}">Vừa</button>
              <button type="button" data-set-rate="1.15" class="${(s.speechRate || 1) > 1.08 ? 'active' : ''}">Nhanh</button>
            </div>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <h4>Tốc độ lăn chuột lật trang Kinh Thánh</h4>
              <p>Chỉnh độ nhạy khi dùng con lăn chuột để lật trang trong sách Kinh Thánh 1925.</p>
            </div>
            <div class="segmented">
              <button type="button" data-set-wheel="slow" class="${s.wheelTurnSpeed === 'slow' ? 'active' : ''}">Chậm</button>
              <button type="button" data-set-wheel="medium" class="${!s.wheelTurnSpeed || s.wheelTurnSpeed === 'medium' ? 'active' : ''}">Vừa</button>
              <button type="button" data-set-wheel="fast" class="${s.wheelTurnSpeed === 'fast' ? 'active' : ''}">Nhanh</button>
            </div>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <h4>Mục tiêu hàng ngày</h4>
              <p>Số lượt ôn câu gốc bạn muốn hoàn thành mỗi ngày.</p>
            </div>
            <div class="segmented">
              ${[3, 5, 10, 15].map((n) => `
                <button type="button" data-set-goal="${n}" class="${s.dailyGoal === n ? 'active' : ''}">${n} câu</button>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="card">
          <div class="setting-row">
            <div class="setting-info">
              <h4>Xuất dữ liệu sao lưu (JSON)</h4>
              <p>Lưu toàn bộ câu gốc, ghi chú và lịch sử SRS về máy.</p>
            </div>
            <button class="btn btn-secondary btn-sm" id="settings-export-btn">Xuất tệp JSON</button>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <h4>Khôi phục dữ liệu từ tệp JSON</h4>
              <p>Nhập lại bản sao lưu trước đó.</p>
            </div>
            <div>
              <input type="file" id="settings-import-input" accept=".json,application/json" class="hidden" />
              <button class="btn btn-secondary btn-sm" id="settings-import-btn">Chọn tệp JSON</button>
            </div>
          </div>

          <div class="setting-row">
            <div class="setting-info">
              <h4>Khôi phục 15 câu gốc mặc định</h4>
              <p>Đặt lại ứng dụng về bộ 15 câu Kinh Thánh mẫu ban đầu.</p>
            </div>
            <button class="btn btn-danger-soft btn-sm" id="settings-reset-btn">Đặt lại mặc định</button>
          </div>
        </div>

        <div class="card">
          <div class="setting-row">
            <div class="setting-info">
              <h4>Khóa mật khẩu (Mã PIN 4 số) ${LGK.pinLock && LGK.pinLock.isEnabled(state) ? '<span class="badge badge-mastered" style="margin-left:6px;">Đang bật</span>' : '<span class="badge" style="margin-left:6px;">Đang tắt</span>'}</h4>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              ${LGK.pinLock && LGK.pinLock.isEnabled(state)
                ? `<button class="btn btn-secondary btn-sm" id="settings-pin-change-btn" type="button">Đổi mã PIN</button>
                   <button class="btn btn-secondary btn-sm" id="settings-pin-locknow-btn" type="button">Khóa ngay</button>
                   <button class="btn btn-danger-soft btn-sm" id="settings-pin-disable-btn" type="button">Tắt khóa</button>`
                : `<button class="btn btn-primary btn-sm" id="settings-pin-enable-btn" type="button">Đặt mã PIN</button>`}
            </div>
          </div>
          ${LGK.pinLock && LGK.pinLock.isEnabled(state) ? `
            <div class="setting-row" style="margin-top:14px; padding-top:14px; border-top:1px solid var(--border);">
              <div class="setting-info">
                <h4>Tự động khóa khi không sử dụng</h4>
              </div>
              <div class="segmented" role="group" aria-label="Thời gian tự động khóa">
                ${[0, 5, 10, 20, 50].map((m) => `
                  <button type="button" class="${(LGK.pinLock.getAutoLockMinutes(state) === m) ? 'active' : ''}" data-set-autolock="${m}">${m === 0 ? 'Tắt' : `${m} phút`}</button>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>

        <div class="card">
          <div class="setting-row">
            <div class="setting-info">
              <h4>Phiên bản &amp; Cập nhật ứng dụng <span id="settings-app-version" class="badge badge-learning" style="margin-left:6px;">v1.0.0</span></h4>
              <p id="settings-update-status">Mọi câu gốc, lịch sử học và câu đã tô sáng được lưu riêng nên không bao giờ bị mất khi cập nhật bản mới.</p>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;" id="settings-update-actions">
              <button class="btn btn-primary btn-sm" id="settings-check-update-btn">Kiểm tra cập nhật</button>
            </div>
          </div>
        </div>

        <div class="card settings-about-card">
          <div class="setting-row">
            <div class="setting-info">
              <h4>Thông tin ứng dụng &amp; Bản quyền</h4>
              <p><strong>Seed</strong> là ứng dụng dành cho người đọc và ôn tập Ngôi Lời, hoạt động hoàn toàn <strong>phi lợi nhuận</strong>.</p>
              <p style="margin-top:6px;">Mọi vấn đề về bản quyền hoặc góp ý vui lòng liên hệ: <a href="mailto:hunryo159@gmail.com" class="settings-contact-link">hunryo159@gmail.com</a></p>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button class="btn btn-secondary btn-sm" id="settings-copy-email-btn" type="button">Sao chép email</button>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-set-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.settings.theme = btn.dataset.setTheme;
        applyThemeAndTypography();
        persist();
        renderSettings();
      });
    });

    container.querySelectorAll('[data-set-family]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.settings.fontFamily = btn.dataset.setFamily;
        applyThemeAndTypography();
        persist();
        renderSettings();
      });
    });

    container.querySelectorAll('[data-set-voice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.settings.voiceGender = btn.dataset.setVoice;
        persist();
        renderSettings();
        showToast(state.settings.voiceGender === 'male' ? 'Đã chọn giọng Nam (Nam Minh).' : 'Đã chọn giọng Nữ (Hoài My).');
      });
    });

    container.querySelectorAll('[data-set-rate]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.settings.speechRate = parseFloat(btn.dataset.setRate);
        persist();
        renderSettings();
      });
    });

    container.querySelectorAll('[data-set-wheel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.settings.wheelTurnSpeed = btn.dataset.setWheel;
        persist();
        renderSettings();
        const labelMap = { slow: 'Chậm', medium: 'Vừa', fast: 'Nhanh' };
        showToast(`Đã chỉnh tốc độ lăn chuột lật trang: ${labelMap[state.settings.wheelTurnSpeed]}.`);
      });
    });

    container.querySelectorAll('[data-set-goal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.settings.dailyGoal = Number(btn.dataset.setGoal);
        persist();
        renderSettings();
        showToast(`Đã đặt mục tiêu ${state.settings.dailyGoal} câu mỗi ngày.`);
      });
    });

    document.getElementById('settings-export-btn')?.addEventListener('click', () => {
      Promise.resolve(LGK.storage.exportStateJSON(state)).then((res) => {
        if (res && res.cancelled) return;
        showToast('Đã lưu tệp sao lưu JSON thành công.');
      });
    });

    const importInput = document.getElementById('settings-import-input');
    document.getElementById('settings-import-btn')?.addEventListener('click', () => importInput?.click());

    document.getElementById('settings-pin-enable-btn')?.addEventListener('click', () => {
      LGK.pinLock?.openManageModal('enable');
    });
    document.getElementById('settings-pin-change-btn')?.addEventListener('click', () => {
      LGK.pinLock?.openManageModal('change');
    });
    document.getElementById('settings-pin-disable-btn')?.addEventListener('click', () => {
      LGK.pinLock?.openManageModal('disable');
    });
    document.getElementById('settings-pin-locknow-btn')?.addEventListener('click', () => {
      LGK.pinLock?.lockNow();
    });
    container.querySelectorAll('[data-set-autolock]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mins = Number(btn.dataset.setAutolock) || 0;
        LGK.pinLock?.setAutoLockMinutes(mins);
        renderSettings();
        showToast(mins === 0 ? 'Đã tắt tự động khóa.' : `Sẽ tự động khóa sau ${mins} phút không sử dụng.`);
      });
    });

    document.getElementById('settings-copy-email-btn')?.addEventListener('click', () => {
      const email = 'hunryo159@gmail.com';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(() => {
          showToast('Đã sao chép email: ' + email);
        }).catch(() => {
          showToast('Email liên hệ: ' + email);
        });
      } else {
        showToast('Email liên hệ: ' + email);
      }
    });

    const api = global.pywebview && global.pywebview.api;
    if (api && typeof api.get_app_info === 'function') {
      api.get_app_info().then((info) => {
        const vEl = document.getElementById('settings-app-version');
        if (vEl && info && info.version) vEl.textContent = `v${info.version}`;
      }).catch(() => {});
    }

    document.getElementById('settings-check-update-btn')?.addEventListener('click', () => {
      const statusEl = document.getElementById('settings-update-status');
      const actionsEl = document.getElementById('settings-update-actions');
      if (!(api && typeof api.check_for_updates === 'function')) {
        showToast('Tính năng kiểm tra cập nhật hoạt động trên bản ứng dụng cài đặt DongAn.exe.');
        return;
      }
      if (statusEl) statusEl.textContent = 'Đang kiểm tra phiên bản mới...';
      api.check_for_updates('').then((res) => {
        if (!res) return;
        if (res.ok && res.hasUpdate) {
          if (statusEl) {
            statusEl.innerHTML = `<strong>Đã có bản mới v${escapeHtml(res.latestVersion)}!</strong> ${escapeHtml(res.notes || 'Bấm Cập nhật ngay để nâng cấp tự động, giữ nguyên toàn bộ dữ liệu.')}`;
          }
          if (actionsEl) {
            actionsEl.innerHTML = `
              <div class="update-btn-row">
                <button class="btn btn-gold btn-sm" id="settings-run-update-btn">Cập nhật ngay (v${escapeHtml(res.latestVersion)})</button>
                <button class="btn btn-secondary btn-sm" id="settings-browser-update-btn" title="Mở trình duyệt để tải thẳng tệp cài đặt nếu bị Windows SmartScreen chặn">🌐 Tải qua trình duyệt</button>
              </div>
              <div class="update-progress-wrap hidden" id="settings-update-progress-wrap">
                <div class="update-progress-bar"><div class="update-progress-fill" id="settings-update-progress-fill" style="width:0%;"></div></div>
                <span class="update-progress-label" id="settings-update-progress-label">0%</span>
              </div>
            `;

            document.getElementById('settings-browser-update-btn')?.addEventListener('click', () => {
              if (api && typeof api.open_update_in_browser === 'function') {
                api.open_update_in_browser().then((bRes) => {
                  if (bRes && bRes.ok) showToast('Đã mở trình duyệt để tải tệp cài đặt mới.');
                  else showToast((bRes && bRes.error) || 'Không mở được trình duyệt.');
                });
              }
            });

            document.getElementById('settings-run-update-btn')?.addEventListener('click', () => {
              const runBtn = document.getElementById('settings-run-update-btn');
              const pWrap = document.getElementById('settings-update-progress-wrap');
              const pFill = document.getElementById('settings-update-progress-fill');
              const pLbl = document.getElementById('settings-update-progress-label');
              if (runBtn) runBtn.disabled = true;
              if (pWrap) pWrap.classList.remove('hidden');
              if (statusEl) statusEl.textContent = `Đang tải Seed v${res.latestVersion}...`;

              api.download_and_install_update(res.downloadUrl, res.sha256 || '').then((uRes) => {
                if (uRes && !uRes.ok) {
                  if (runBtn) runBtn.disabled = false;
                  if (statusEl) statusEl.textContent = uRes.error || 'Cập nhật thất bại.';
                  showToast(uRes.error || 'Không thể chạy cập nhật.');
                  return;
                }
                if (api && typeof api.get_update_progress === 'function') {
                  const pollId = setInterval(() => {
                    api.get_update_progress().then((pg) => {
                      if (!pg) return;
                      const pct = Math.max(0, Math.min(100, Number(pg.percent) || 0));
                      if (pFill) pFill.style.width = `${pct}%`;
                      if (pg.phase === 'downloading') {
                        const dlMb = ((pg.downloaded || 0) / (1024 * 1024)).toFixed(1);
                        const totMb = pg.total > 0 ? ((pg.total) / (1024 * 1024)).toFixed(1) : '?';
                        if (pLbl) pLbl.textContent = `${pct}% (${dlMb}/${totMb} MB)`;
                        if (statusEl) statusEl.textContent = `Đang tải v${res.latestVersion}: ${pct}% (${dlMb} / ${totMb} MB)...`;
                      } else if (pg.phase === 'verifying') {
                        if (pLbl) pLbl.textContent = '100%';
                        if (statusEl) statusEl.textContent = 'Đang xác thực toàn vẹn SHA-256...';
                      } else if (pg.phase === 'installing') {
                        clearInterval(pollId);
                        if (pLbl) pLbl.textContent = '100%';
                        if (statusEl) statusEl.textContent = 'Đã tải xong! Đang khởi chạy bộ cài tự động...';
                      } else if (pg.phase === 'error') {
                        clearInterval(pollId);
                        if (runBtn) runBtn.disabled = false;
                        if (statusEl) statusEl.textContent = pg.error || 'Tải thất bại — hãy bấm Tải qua trình duyệt.';
                        showToast(pg.error || 'Không tải được bản cập nhật.');
                      }
                    }).catch(() => {});
                  }, 250);
                }
              });
            });
          }
        } else if (res.ok && !res.hasUpdate) {
          if (statusEl) statusEl.textContent = `Bạn đang dùng phiên bản mới nhất (v${res.currentVersion}).`;
          showToast('Ứng dụng đã ở phiên bản mới nhất!');
        } else {
          if (statusEl) statusEl.textContent = res.message || 'Chưa có bản cập nhật mới.';
          showToast(res.notConfigured ? 'Để cập nhật thủ công: chỉ cần mở file CaiDat_DongAn mới.' : (res.message || 'Không kiểm tra được cập nhật.'));
        }
      }).catch(() => {
        if (statusEl) statusEl.textContent = 'Không kết nối được máy chủ cập nhật lúc này.';
      });
    });

    importInput?.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          state = LGK.storage.validateImportedState(parsed);
          applyThemeAndTypography();
          persist();
          showToast(`Đã khôi phục thành công ${state.verses.length} câu gốc!`);
          renderSettings();
        } catch (err) {
          showToast(`Lỗi nhập tệp: ${err.message}`);
        }
      };
      reader.readAsText(file);
    });

    document.getElementById('settings-reset-btn')?.addEventListener('click', () => {
      if (!window.confirm('Thao tác này sẽ xóa toàn bộ tiến độ hiện tại và khôi phục 15 câu gốc mặc định. Bạn chắc chắn chứ?')) return;
      state = LGK.storage.createInitialState();
      ui.activeVerseId = null;
      ui.queue = [];
      applyThemeAndTypography();
      persist();
      showToast('Đã khôi phục dữ liệu mặc định.');
      renderSettings();
    });
  }

  // ==========================================================================
  // MODAL 1 & MODAL 2
  // ==========================================================================
  function openVerseModal(verseToEdit) {
    const modal = document.getElementById('verse-modal');
    const title = document.getElementById('verse-modal-title');
    document.getElementById('verse-id').value = verseToEdit ? verseToEdit.id : '';
    document.getElementById('verse-reference').value = verseToEdit ? verseToEdit.reference : '';
    document.getElementById('verse-topic').value = verseToEdit ? (verseToEdit.topic || '') : '';
    document.getElementById('verse-translation').value = verseToEdit ? (verseToEdit.translation || 'Truyền Thống 1925') : 'Truyền Thống 1925';
    const textEl = document.getElementById('verse-text');
    textEl.value = verseToEdit ? verseToEdit.text : '';
    textEl.readOnly = false;
    const badgeEl = document.getElementById('verse-autofill-badge');
    const unlockBtn = document.getElementById('verse-unlock-text-btn');
    if (badgeEl) badgeEl.textContent = '';
    if (unlockBtn) unlockBtn.classList.add('hidden');
    document.getElementById('verse-notes').value = verseToEdit ? (verseToEdit.notes || '') : '';
    const audioInput = document.getElementById('verse-audio-url');
    if (audioInput) audioInput.value = verseToEdit ? (verseToEdit.audioUrl || '') : '';

    title.textContent = verseToEdit ? 'Chỉnh sửa câu gốc' : 'Thêm câu gốc mới';
    modal.classList.remove('hidden');
    document.getElementById('verse-reference').focus();
  }

  function closeVerseModal() {
    document.getElementById('verse-modal').classList.add('hidden');
  }

  function handleVerseFormSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('verse-id').value.trim();
    const reference = document.getElementById('verse-reference').value.trim();
    const topic = document.getElementById('verse-topic').value.trim() || 'Chung';
    const translation = document.getElementById('verse-translation').value.trim() || 'Truyền Thống 1925';
    const text = document.getElementById('verse-text').value.trim().replace(/\s+/g, ' ');
    const notes = document.getElementById('verse-notes').value.trim();
    const rawAudioUrl = (document.getElementById('verse-audio-url')?.value || '').trim();
    const audioUrl = LGK.storage && LGK.storage.sanitizeAudioUrl
      ? LGK.storage.sanitizeAudioUrl(rawAudioUrl)
      : '';
    if (rawAudioUrl && !audioUrl) {
      showToast('Đường dẫn âm thanh chỉ chấp nhận liên kết https:// hoặc tệp âm thanh cục bộ hợp lệ.');
      return;
    }

    if (!reference || !text) {
      showToast('Vui lòng nhập đầy đủ địa chỉ và nội dung câu gốc.');
      return;
    }

    if (id) {
      const idx = state.verses.findIndex((v) => v.id === id);
      if (idx !== -1) {
        state.verses[idx] = { ...state.verses[idx], reference, topic, translation, text, notes, audioUrl };
        showToast(`Đã cập nhật ${reference}.`);
      }
    } else {
      state.verses.unshift({
        id: `verse-${Date.now()}`,
        reference,
        topic,
        translation,
        text,
        notes,
        audioUrl,
        stage: 'new',
        easeFactor: 2.5,
        intervalDays: 0,
        repetitions: 0,
        nextReviewDate: LGK.srs.getLocalDateKey(),
        lastReviewedAt: null,
        createdAt: new Date().toISOString()
      });
      trackStat('customVersesAdded', 1);
      showToast(`Đã thêm "${reference}" vào thư viện!`);
    }

    persist();
    closeVerseModal();
    renderCurrentView();
  }

  function openCardModal(verseId) {
    const verse = getVerseById(verseId);
    if (!verse) return;
    ui.cardVerseId = verseId;
    // Tự chọn cỡ chữ ban đầu hợp lý theo độ dài câu
    const len = verse.text.length;
    ui.cardOptions.fontSize = len > 200 ? 34 : len > 130 ? 40 : 46;
    document.getElementById('card-modal').classList.remove('hidden');
    renderCardThemePicker();
    drawCurrentVerseCard();
  }

  function closeCardModal() {
    document.getElementById('card-modal').classList.add('hidden');
  }

  function renderCardThemePicker() {
    const picker = document.getElementById('card-style-picker');
    if (!picker) return;
    const o = ui.cardOptions;
    const vc = LGK.verseCard;

    picker.innerHTML = `
      <div>
        <div class="studio-group-label">
          <span>20 Ảnh nền của bạn</span>
          <span style="font-weight:500;">${o.bgType === 'photo' ? o.photoId.replace('photo-', 'Ảnh ') : 'Đang dùng nền màu'}</span>
        </div>
        <div class="photo-bg-grid">
          ${vc.PHOTO_BACKGROUNDS.map((p) => `
            <button type="button" class="photo-bg-thumb ${o.bgType === 'photo' && o.photoId === p.id ? 'active' : ''}" data-photo-bg="${p.id}" title="${p.name}">
              <img src="${p.src}" alt="${p.name}" loading="lazy" />
            </button>
          `).join('')}
        </div>
      </div>

      <div>
        <div class="studio-group-label"><span>Hoặc nền màu tối giản</span></div>
        <div class="studio-chip-row">
          ${vc.CARD_THEMES.map((t) => `
            <button type="button" class="style-swatch ${o.bgType === 'theme' && o.themeId === t.id ? 'active' : ''}" data-card-theme="${t.id}">
              <span class="swatch-dot" style="background:${t.bg1}; border-color:${t.accent};"></span>
              ${escapeHtml(t.name)}
            </button>
          `).join('')}
        </div>
      </div>

      <div>
        <div class="studio-group-label"><span>Kiểu chữ tiếng Việt</span></div>
        <select id="card-font-select" class="filter-select" style="width:100%;">
          ${vc.FONT_OPTIONS.map((f) => `
            <option value="${f.id}" ${o.fontFamily === f.id ? 'selected' : ''}>${escapeHtml(f.label)}</option>
          `).join('')}
        </select>
      </div>

      <div>
        <div class="studio-group-label">
          <span>Kích thước chữ</span>
          <span>${o.fontSize}px</span>
        </div>
        <div class="studio-range-row">
          <button type="button" class="aa-btn" id="card-size-dec">A-</button>
          <input type="range" id="card-size-range" min="26" max="66" step="2" value="${o.fontSize}" />
          <button type="button" class="aa-btn" id="card-size-inc">A+</button>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
        <div>
          <div class="studio-group-label"><span>Căn lề chữ</span></div>
          <div class="segmented">
            <button type="button" data-card-align="left" class="${o.align === 'left' ? 'active' : ''}">Trái</button>
            <button type="button" data-card-align="center" class="${o.align === 'center' ? 'active' : ''}">Giữa</button>
            <button type="button" data-card-align="right" class="${o.align === 'right' ? 'active' : ''}">Phải</button>
          </div>
        </div>
        <div>
          <div class="studio-group-label"><span>Màu chữ</span></div>
          <div style="display:flex; gap:8px; align-items:center; padding-top:4px;">
            ${vc.TEXT_COLORS.map((c) => `
              <button type="button" class="color-dot-btn ${o.textColor === c.id ? 'active' : ''}" data-card-color="${c.id}" style="background:${c.id};" title="${c.label}"></button>
            `).join('')}
          </div>
        </div>
      </div>

      <div>
        <div class="studio-group-label"><span>Biểu tượng trang trí (Icon)</span></div>
        <div class="studio-chip-row">
          ${vc.ICON_OPTIONS.map((ic) => `
            <button type="button" class="chip ${o.icon === ic.id ? 'active' : ''}" data-card-icon="${ic.id}">${escapeHtml(ic.label)}</button>
          `).join('')}
        </div>
      </div>

      ${o.bgType === 'photo' ? `
        <div>
          <div class="studio-group-label">
            <span>Độ phủ làm nổi chữ</span>
            <span>${Math.round(o.overlayOpacity * 100)}%</span>
          </div>
          <div class="studio-range-row">
            <input type="range" id="card-overlay-range" min="0" max="0.78" step="0.04" value="${o.overlayOpacity}" />
          </div>
        </div>
      ` : ''}
    `;

    picker.querySelectorAll('[data-photo-bg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.cardOptions.bgType = 'photo';
        ui.cardOptions.photoId = btn.dataset.photoBg;
        renderCardThemePicker();
        drawCurrentVerseCard();
      });
    });

    picker.querySelectorAll('[data-card-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.cardOptions.bgType = 'theme';
        ui.cardOptions.themeId = btn.dataset.cardTheme;
        renderCardThemePicker();
        drawCurrentVerseCard();
      });
    });

    document.getElementById('card-font-select')?.addEventListener('change', (e) => {
      ui.cardOptions.fontFamily = e.target.value;
      drawCurrentVerseCard();
    });

    document.getElementById('card-size-range')?.addEventListener('input', (e) => {
      ui.cardOptions.fontSize = Number(e.target.value);
      drawCurrentVerseCard();
    });
    document.getElementById('card-size-dec')?.addEventListener('click', () => {
      ui.cardOptions.fontSize = Math.max(26, ui.cardOptions.fontSize - 2);
      renderCardThemePicker();
      drawCurrentVerseCard();
    });
    document.getElementById('card-size-inc')?.addEventListener('click', () => {
      ui.cardOptions.fontSize = Math.min(66, ui.cardOptions.fontSize + 2);
      renderCardThemePicker();
      drawCurrentVerseCard();
    });

    picker.querySelectorAll('[data-card-align]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.cardOptions.align = btn.dataset.cardAlign;
        renderCardThemePicker();
        drawCurrentVerseCard();
      });
    });

    picker.querySelectorAll('[data-card-color]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.cardOptions.textColor = btn.dataset.cardColor;
        renderCardThemePicker();
        drawCurrentVerseCard();
      });
    });

    picker.querySelectorAll('[data-card-icon]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ui.cardOptions.icon = btn.dataset.cardIcon;
        renderCardThemePicker();
        drawCurrentVerseCard();
      });
    });

    document.getElementById('card-overlay-range')?.addEventListener('input', (e) => {
      ui.cardOptions.overlayOpacity = parseFloat(e.target.value);
      drawCurrentVerseCard();
    });
  }

  function drawCurrentVerseCard() {
    const verse = getVerseById(ui.cardVerseId);
    const canvas = document.getElementById('verse-card-canvas');
    if (verse && canvas) LGK.verseCard.renderVerseCard(canvas, verse, ui.cardOptions);
  }

  function downloadCurrentVerseCard() {
    const verse = getVerseById(ui.cardVerseId);
    const canvas = document.getElementById('verse-card-canvas');
    if (!verse || !canvas) return;
    const slug = LGK.vi.normalizeVietnamese(verse.reference).replace(/[^a-z0-9]+/g, '-');
    const filename = `cau-goc-${slug}.png`;
    const dataUrl = canvas.toDataURL('image/png');

    if (global.pywebview && global.pywebview.api && typeof global.pywebview.api.save_png_data_url === 'function') {
      global.pywebview.api.save_png_data_url(filename, dataUrl).then((res) => {
        if (res && res.saved) {
          trackStat('cardsExported', 1);
          showToast('Đã lưu ảnh trích dẫn PNG!');
        }
      });
      return;
    }

    const link = document.createElement('a');
    link.download = filename;
    link.href = dataUrl;
    link.click();
    trackStat('cardsExported', 1);
    showToast('Đã tải xuống ảnh trích dẫn PNG!');
  }

  let userNavigatedManually = false;

  let adminLoaded = false;

  function maybeLoadAdminPanel() {
    if (adminLoaded) return;
    const api = global.pywebview && global.pywebview.api;
    if (!(api && typeof api.get_app_info === 'function')) return;
    api.get_app_info().then((info) => {
      if (!info || !info.isAdmin || adminLoaded) return;
      adminLoaded = true;
      const script = document.createElement('script');
      script.src = 'admin_tools/adminPanel.js';
      script.onload = () => {
        if (LGK.adminPanel && typeof LGK.adminPanel.mountSidebarAndView === 'function') {
          LGK.adminPanel.mountSidebarAndView({
            getState: () => state,
            replaceState: (newState) => {
              state = newState;
              persist();
              applyThemeAndTypography();
              updateDueBadges();
              syncQuickSearchToggleUI();
              renderCurrentView();
            },
            persist,
            showToast,
            checkAchievements,
            switchView
          });
        }
      };
      document.body.appendChild(script);
    }).catch(() => {});
  }

  function hydrateFromDesktopFile() {
    maybeLoadAdminPanel();
    LGK.storage.loadDesktopState().then((diskState) => {
      if (diskState) {
        state = diskState;
        applyThemeAndTypography();
        updateDueBadges();
        updateEquippedTitleBadge();
        syncQuickSearchToggleUI();
        if (LGK.gameMode && typeof LGK.gameMode.syncGlobalDarkEffects === 'function') {
          LGK.gameMode.syncGlobalDarkEffects();
        }
        if (state.settings && state.settings.startWithQuickSearch && !userNavigatedManually && ui.currentView !== 'quicksearch') {
          switchView('quicksearch');
        } else {
          renderCurrentView();
          observeScrollReveals();
        }
        if (LGK.pinLock) {
          LGK.pinLock.enforceIfLocked();
        }
      } else {
        LGK.storage.saveState(state);
      }
      document.documentElement.classList.remove('pin-boot-pending');
      if (LGK.noticeClient && typeof LGK.noticeClient.startPolling === 'function') {
        LGK.noticeClient.startPolling({ getState: () => state, persist, escapeHtml, switchView });
      }
    });
  }

  // ==========================================================================
  // Bootstrapping
  // ==========================================================================
  function init() {
    // Block direct file:// bypass (e.g. opening _internal/index.html directly in browser)
    if (window.location.protocol === 'file:') {
      document.body.innerHTML = '<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;font-family:sans-serif;background:#0e131f;color:#e8dcc8;text-align:center;padding:24px;"><div><h2 style="margin:0 0 8px;">Seed</h2><p style="opacity:0.75;margin:0;">Vui lòng mở bằng ứng dụng Seed.</p></div></div>';
      return;
    }

    // Fail-closed: hide app-shell until desktop hydration confirms PIN lock status
    if (window.location.hostname === '127.0.0.1') {
      document.documentElement.classList.add('pin-boot-pending');
      setTimeout(() => {
        if (!(global.pywebview && global.pywebview.api && typeof global.pywebview.api.load_data === 'function')) {
          document.documentElement.classList.remove('pin-boot-pending');
        }
      }, 900);
    }

    applyThemeAndTypography();
    updateDueBadges();
    syncQuickSearchToggleUI();

    document.querySelectorAll('.nav-item, .bottom-nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        userNavigatedManually = true;
        switchView(btn.dataset.view);
      });
    });

    document.getElementById('sidebar-qs-open-btn')?.addEventListener('click', () => {
      userNavigatedManually = true;
      switchView('quicksearch');
    });

    document.getElementById('sidebar-qs-startup-toggle')?.addEventListener('change', (e) => {
      setStartWithQuickSearch(e.target.checked);
    });

    const toggleTheme = () => {
      state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
      applyThemeAndTypography();
      persist();
      if (ui.currentView === 'settings') renderSettings();
    };
    document.getElementById('quick-theme-toggle')?.addEventListener('click', toggleTheme);
    document.getElementById('mobile-theme-toggle')?.addEventListener('click', toggleTheme);

    document.getElementById('verse-form')?.addEventListener('submit', handleVerseFormSubmit);

    // Tự động điền nguyên văn Kinh Thánh 1925 khi gõ địa chỉ câu gốc (tránh thêm bớt Lời Chúa)
    let refLookupTimer = null;
    let refLookupSeq = 0;
    const refInput = document.getElementById('verse-reference');
    const textArea = document.getElementById('verse-text');
    const autoBadge = document.getElementById('verse-autofill-badge');
    const unlockTextBtn = document.getElementById('verse-unlock-text-btn');

    unlockTextBtn?.addEventListener('click', () => {
      if (textArea) {
        textArea.readOnly = false;
        textArea.focus();
      }
      if (autoBadge) autoBadge.textContent = 'Đã mở khóa chỉnh sửa';
      unlockTextBtn.classList.add('hidden');
    });

    refInput?.addEventListener('input', () => {
      clearTimeout(refLookupTimer);
      const raw = (refInput.value || '').trim();
      if (!raw || !LGK.quickSearch || typeof LGK.quickSearch.parseReferenceInput !== 'function') {
        if (autoBadge) autoBadge.textContent = '';
        if (unlockTextBtn) unlockTextBtn.classList.add('hidden');
        if (textArea) textArea.readOnly = false;
        return;
      }

      refLookupTimer = setTimeout(() => {
        const parsed = LGK.quickSearch.parseReferenceInput(raw);
        const top = parsed && parsed.matches && parsed.matches[0];
        if (!top || !parsed.chapter || !parsed.verseStart) {
          if (autoBadge) autoBadge.textContent = '';
          return;
        }
        const api = global.pywebview && global.pywebview.api;
        if (!(api && typeof api.quick_lookup_verses === 'function')) return;

        const seq = ++refLookupSeq;
        api.quick_lookup_verses([{
          bookId: top.book.id,
          chapter: parsed.chapter,
          verseStart: parsed.verseStart,
          verseEnd: parsed.verseEnd
        }]).then((res) => {
          if (seq !== refLookupSeq) return;
          const item = res && Array.isArray(res.items) && res.items[0];
          if (item && item.text && textArea) {
            textArea.value = item.text;
            textArea.readOnly = true;
            const transInput = document.getElementById('verse-translation');
            if (transInput && !transInput.value.trim()) transInput.value = 'Truyền Thống 1925';
            if (autoBadge) autoBadge.textContent = `🔒 Nguyên văn 1925 (${item.reference})`;
            if (unlockTextBtn) unlockTextBtn.classList.remove('hidden');
          }
        }).catch(() => {});
      }, 180);
    });
    document.getElementById('pick-audio-file-btn')?.addEventListener('click', () => {
      if (global.pywebview && global.pywebview.api && typeof global.pywebview.api.pick_audio_file === 'function') {
        global.pywebview.api.pick_audio_file().then((res) => {
          if (res && res.ok && res.url) {
            const input = document.getElementById('verse-audio-url');
            if (input) input.value = res.url;
            showToast(`Đã gắn tệp âm thanh: ${res.name}`);
          } else if (res && res.error) {
            showToast(res.error);
          }
        });
      } else {
        showToast('Trên trình duyệt web, bạn hãy dán trực tiếp link .mp3 từ web Bible vào ô bên cạnh (chọn tệp máy tính hỗ trợ trên bản App .exe).');
      }
    });
    document.getElementById('close-verse-modal')?.addEventListener('click', closeVerseModal);
    document.getElementById('cancel-verse-modal')?.addEventListener('click', closeVerseModal);
    document.getElementById('verse-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'verse-modal') closeVerseModal();
    });

    document.getElementById('close-card-modal')?.addEventListener('click', closeCardModal);
    document.getElementById('cancel-card-modal')?.addEventListener('click', closeCardModal);
    document.getElementById('download-card-btn')?.addEventListener('click', downloadCurrentVerseCard);
    document.getElementById('card-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'card-modal') closeCardModal();
    });

    if (LGK.bibleReader) {
      LGK.bibleReader.init({
        getState: () => state,
        getCurrentView: () => ui.currentView,
        persist,
        showToast,
        addVerseFromBible,
        speakVerse,
        escapeHtml,
        trackStat,
        recordDailyMetric,
        checkAchievements
      });
    }

    // Tự động ghi nhận thời gian đọc Kinh Thánh và thời gian ôn tập (mỗi 10 giây khi đang mở màn hình đó)
    setInterval(() => {
      if (document.hidden) return;
      if (ui.currentView === 'bible') recordDailyMetric('readSec', 10);
      else if (ui.currentView === 'practice') recordDailyMetric('studySec', 10);
    }, 10000);

    if (LGK.vinylPlayer) {
      LGK.vinylPlayer.init({
        getState: () => state,
        persist,
        showToast,
        escapeHtml
      });
    }

    if (LGK.gameMode) {
      LGK.gameMode.init({
        getState: () => state,
        getTopics,
        persist,
        showToast,
        escapeHtml,
        checkAchievements,
        recordDailyMetric
      });
    }

    if (LGK.memoryTips) {
      LGK.memoryTips.init({
        escapeHtml,
        switchView,
        startReviewSession,
        startPracticeWithMode: (mode) => {
          const due = getDueVerses();
          const first = due[0] || state.verses[0];
          if (first) startSinglePractice(first.id, mode);
          else switchView('practice');
        }
      });
    }

    if (LGK.quickSearch) {
      LGK.quickSearch.init({
        getState: () => state,
        persist,
        showToast,
        addVerseFromBible,
        speakVerse,
        escapeHtml,
        switchView,
        openBibleAt,
        openPracticeForVerse: (verseId) => {
          const v = getVerseById(verseId);
          if (v) startSinglePractice(v.id, 'flashcard');
        },
        setStartWithQuickSearch
      });
    }

    if (LGK.pinLock) {
      LGK.pinLock.init({
        getState: () => state,
        persist,
        showToast,
        onChanged: () => {
          if (ui.currentView === 'settings') renderSettings();
        }
      });
      LGK.pinLock.enforceIfLocked();
    }

    document.getElementById('sidebar-quick-lock-btn')?.addEventListener('click', () => {
      if (!LGK.pinLock) return;
      if (LGK.pinLock.isEnabled(state)) {
        LGK.pinLock.lockNow();
      } else {
        LGK.pinLock.openManageModal('enable');
      }
    });

    updateEquippedTitleBadge();
    const urlView = new URLSearchParams(window.location.search).get('view');
    const validViews = new Set(['dashboard', 'library', 'practice', 'bible', 'game', 'music', 'titles', 'tips', 'settings', 'quicksearch']);
    if (urlView && validViews.has(urlView)) {
      switchView(urlView);
    } else if (state.settings && state.settings.startWithQuickSearch) {
      switchView('quicksearch');
    } else {
      renderDashboard();
      observeScrollReveals();
    }

    let hydrated = false;
    const tryHydrate = () => {
      if (hydrated) return;
      if (global.pywebview && global.pywebview.api && typeof global.pywebview.api.load_data === 'function') {
        hydrated = true;
        hydrateFromDesktopFile();
      }
    };
    tryHydrate();
    window.addEventListener('pywebviewready', tryHydrate);
    setTimeout(tryHydrate, 400);
    setTimeout(tryHydrate, 1200);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
