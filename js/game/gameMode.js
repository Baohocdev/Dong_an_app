(function (global) {
  'use strict';

  const LGK = (global.LGK = global.LGK || {});

  const COMPANION_IMG = 'assets/game-bgs/companion_3d.jpg';
  const WHOIS_BG = 'assets/game-bgs/whois_stage_3d.jpg';
  const WHOIS_BGM_URL = 'assets/music/whois_emotional_piano.ogg';

  let whoisBgmAudio = null;
  let whoisBgmFadeId = null;

  function clearWhoisBgmFade() {
    if (whoisBgmFadeId) {
      clearInterval(whoisBgmFadeId);
      whoisBgmFadeId = null;
    }
  }

  function startWhoisBgm() {
    if (!gUi.soundOn) return;
    try {
      if (LGK.vinylPlayer && typeof LGK.vinylPlayer.pauseForGame === 'function') {
        LGK.vinylPlayer.pauseForGame();
      }
      if (!whoisBgmAudio) {
        whoisBgmAudio = new Audio(WHOIS_BGM_URL);
        whoisBgmAudio.loop = true;
      }
      clearWhoisBgmFade();
      whoisBgmAudio.volume = 0;
      const playPromise = whoisBgmAudio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
      // Khúc vào tăng âm lượng êm dần từ 0 lên 0.55 trong 2.5 giây
      const targetVol = 0.55;
      const totalSteps = 50;
      let step = 0;
      whoisBgmFadeId = setInterval(() => {
        step++;
        if (!whoisBgmAudio || whoisBgmAudio.paused) {
          clearWhoisBgmFade();
          return;
        }
        whoisBgmAudio.volume = Math.min(targetVol, (step / totalSteps) * targetVol);
        if (step >= totalSteps) clearWhoisBgmFade();
      }, 50);
    } catch (_) {}
  }

  function stopWhoisBgm(resumeVinyl) {
    clearWhoisBgmFade();
    if (whoisBgmAudio && !whoisBgmAudio.paused) {
      const startVol = whoisBgmAudio.volume || 0;
      let step = 0;
      const steps = 12;
      whoisBgmFadeId = setInterval(() => {
        step++;
        if (!whoisBgmAudio) {
          clearWhoisBgmFade();
          return;
        }
        whoisBgmAudio.volume = Math.max(0, startVol * (1 - step / steps));
        if (step >= steps) {
          clearWhoisBgmFade();
          whoisBgmAudio.pause();
          whoisBgmAudio.currentTime = 0;
          if (resumeVinyl && LGK.vinylPlayer && typeof LGK.vinylPlayer.resumeAfterGame === 'function') {
            LGK.vinylPlayer.resumeAfterGame();
          }
        }
      }, 45);
    } else if (resumeVinyl && LGK.vinylPlayer && typeof LGK.vinylPlayer.resumeAfterGame === 'function') {
      LGK.vinylPlayer.resumeAfterGame();
    }
  }

  const SCENES = [
    { id: 0, name: 'Cánh Đồng Bình Minh', subtitle: 'Khởi đầu ngày mới cùng Lời Chúa', guide: 'Mục đồng Bình Minh', bg: 'assets/game-bgs/scene1_meadow.jpg' },
    { id: 1, name: 'Dòng Suối Bình An', subtitle: 'Lắng dịu tâm hồn bên dòng nước mát', guide: 'Lữ khách Dòng Suối', bg: 'assets/game-bgs/scene2_stream.jpg' },
    { id: 2, name: 'Ngọn Đồi Đức Tin', subtitle: 'Vững bước vượt qua mọi thử thách', guide: 'Chiến sĩ Đức Tin', bg: 'assets/game-bgs/scene3_hilltop.jpg' },
    { id: 3, name: 'Khu Vườn Trái Ngọt', subtitle: 'Thu hoạch hoa trái Lời Chúa kết đậu', guide: 'Người giữ Vườn Trái Ngọt', bg: 'assets/game-bgs/scene4_garden.jpg' }
  ];

  // 4 Bậc Độ Khó tăng tiến rõ rệt
  const DIFFICULTIES = [
    {
      level: 1,
      name: 'Bậc 1 · Tập Sự',
      short: 'Tập Sự',
      desc: '5 câu · 3 tim · Không giới hạn giờ · 4 đáp án · Nối 3 cặp',
      questions: 5,
      hearts: 3,
      perQSec: 0,
      choiceCount: 4,
      blankWords: 1,
      matchPairs: 3,
      coinMult: 1.0,
      clearBonus: 30
    },
    {
      level: 2,
      name: 'Bậc 2 · Tinh Thông',
      short: 'Tinh Thông',
      desc: '6 câu · 3 tim · 18 giây/câu · 4 đáp án · Nối 4 cặp',
      questions: 6,
      hearts: 3,
      perQSec: 18,
      choiceCount: 4,
      blankWords: 1,
      matchPairs: 4,
      coinMult: 1.5,
      clearBonus: 55
    },
    {
      level: 3,
      name: 'Bậc 3 · Cao Thủ',
      short: 'Cao Thủ',
      desc: '7 câu · 2 tim · 12 giây/câu · Điền 2 từ · 5 đáp án',
      questions: 7,
      hearts: 2,
      perQSec: 12,
      choiceCount: 5,
      blankWords: 2,
      matchPairs: 4,
      coinMult: 2.2,
      clearBonus: 95
    },
    {
      level: 4,
      name: 'Bậc 4 · Tối Thượng',
      short: 'Tối Thượng',
      desc: '8 câu · 1 tim duy nhất · 9 giây/câu · 6 đáp án · Nối 5 cặp',
      questions: 8,
      hearts: 1,
      perQSec: 9,
      choiceCount: 6,
      blankWords: 2,
      matchPairs: 5,
      coinMult: 3.5,
      clearBonus: 160
    }
  ];

  // 3 Hiệu Ứng Đặc Biệt mua bằng Xu trong game
  const SHOP_EFFECTS = [
    {
      id: 'fx_petals',
      icon: '🌸',
      name: 'Cánh Hoa Bay Ghibli',
      desc: 'Cánh hoa anh đào & lá non màu nước bay lơ lửng dịu mắt trên khung cảnh chơi.',
      price: 180
    },
    {
      id: 'fx_fireflies',
      icon: '✨',
      name: 'Đom Đóm Ánh Vàng',
      desc: 'Đàn đom đóm vàng mật ong bay lấp lánh ấm áp trong game và bay khắp toàn ứng dụng khi bật Chế độ Tối 🌙.',
      price: 320
    },
    {
      id: 'fx_stardust',
      icon: '🌟',
      name: 'Mưa Ánh Sao Huyền Diệu',
      desc: 'Mưa sao pha lê ánh kim rơi lấp lánh trong game và rơi khắp toàn màn hình ứng dụng khi bật Chế độ Tối 🌙.',
      price: 550
    },
    {
      id: 'fx_santa_sleigh',
      icon: '🎅',
      name: 'Ông Già Noel & 4 Tuần Lộc',
      desc: 'Ông Già Noel cưỡi cỗ xe kéo bởi 4 chú tuần lộc cùng tuyết rơi lấp lánh chạy vòng quanh 4 cạnh tab đang mở (hiện cả Chế độ Sáng & Tối).',
      price: 0
    }
  ];

  let ctx = null;
  let audioCtx = null;
  let speedTimerId = null;
  let perQTimerId = null;

  const gUi = {
    screen: 'lobby', // 'lobby' | 'shop' | 'playing' | 'summary'
    lobbyTab: 'home', // 'home' | 'journey' | 'whois' | 'speed' | 'timeline'
    mode: 'journey', // 'journey' | 'speed' | 'whois' | 'timeline'
    difficulty: 1,   // 1..4
    sceneId: 0,
    topicFilter: 'all',
    whoisFilter: 'all', // 'all' | 'Cựu Ước' | 'Tân Ước'
    timelineFilter: 'all', // 'all' | 'Cựu Ước' | 'Tân Ước' | 'hard_kings' | 'hard_gospels'
    timelineSurvival: false,
    soundOn: true,

    // Active run state
    score: 0,
    coinsEarned: 0,
    combo: 0,
    maxCombo: 0,
    hearts: 3,
    correctCount: 0,
    totalAnswered: 0,
    questionIndex: 0,
    totalQuestions: 5,
    timeLeft: 60,
    qTimeLeft: 0,

    currentQ: null,
    locked: false,
    feedback: '',
    pickedChoice: null,

    // Who Am I (3 Clues) state
    whoisQueue: [],
    whoisClueStep: 1, // 1 (×3 Xu) | 2 (×2 Xu) | 3 (×1 Xu)
    whoisHintShown: false,
    lastClueEarned: 0,

    // Timeline Drag & Drop state
    timelinePlaced: [],
    timelineDeck: [],
    timelineCurrent: null,
    timelineLastPlacedId: null,
    timelineLastWrongId: null,
    timelineFeedbackText: '',

    matchLeftSel: null,
    matchMatchedIds: [],
    matchWrongPair: null
  };

  function getGameStats() {
    const st = ctx ? ctx.getState() : null;
    const s = LGK.titles && st ? LGK.titles.ensureStats(st) : ((st && (st.stats = st.stats || {})) || {});
    if (typeof s.gameCoins !== 'number') s.gameCoins = 0;
    if (!Array.isArray(s.ownedEffects)) s.ownedEffects = [];
    if (!Array.isArray(s.activeEffects)) s.activeEffects = [];
    if (!Array.isArray(s.gameScenesCleared)) s.gameScenesCleared = [];
    return s;
  }

  function getCurrentDiff() {
    return DIFFICULTIES.find((d) => d.level === gUi.difficulty) || DIFFICULTIES[0];
  }

  function playSfx(kind) {
    if (!gUi.soundOn) return;
    try {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;

      const note = (freq, start, dur, vol, type) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(freq, now + start);
        gain.gain.setValueAtTime(0.001, now + start);
        gain.gain.exponentialRampToValueAtTime(vol, now + start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + start);
        osc.stop(now + start + dur + 0.02);
      };

      if (kind === 'correct') {
        note(587.33, 0, 0.15, 0.09, 'triangle');
        note(880.0, 0.07, 0.22, 0.1, 'triangle');
      } else if (kind === 'wrong') {
        note(240, 0, 0.18, 0.08, 'sine');
        note(185, 0.09, 0.22, 0.07, 'sine');
      } else if (kind === 'buy') {
        note(659.25, 0, 0.12, 0.08, 'triangle');
        note(987.77, 0.08, 0.22, 0.1, 'triangle');
      } else if (kind === 'win') {
        note(523.25, 0, 0.16, 0.09, 'triangle');
        note(659.25, 0.09, 0.16, 0.09, 'triangle');
        note(783.99, 0.18, 0.18, 0.1, 'triangle');
        note(1046.5, 0.28, 0.4, 0.11, 'triangle');
      }
    } catch (_) {}
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function getVersePool() {
    const st = ctx ? ctx.getState() : null;
    const all = (st && Array.isArray(st.verses)) ? st.verses : [];
    if (gUi.topicFilter && gUi.topicFilter !== 'all') {
      const filtered = all.filter((v) => (v.topic || 'Chung') === gUi.topicFilter);
      if (filtered.length >= 6) return filtered;
    }
    return all;
  }

  function extractCleanWords(text) {
    return (text || '')
      .split(/\s+/)
      .map((w) => w.replace(/^[^a-zA-ZÀ-ỹĐđ]+|[^a-zA-ZÀ-ỹĐđ]+$/g, ''))
      .filter((w) => w.length >= 3);
  }

  function buildBlankQuestion(pool, diff) {
    const target = pool[Math.floor(Math.random() * pool.length)];
    const rawWords = target.text.split(/\s+/);
    const candidates = [];
    rawWords.forEach((rw, idx) => {
      const clean = rw.replace(/^[^a-zA-ZÀ-ỹĐđ]+|[^a-zA-ZÀ-ỹĐđ]+$/g, '');
      if (clean.length >= 4) candidates.push({ idx, clean, raw: rw });
    });
    if (candidates.length < 2) return buildRefQuestion(pool, diff);

    // Ở Bậc 3-4: có thể che cụm 2 từ liên tiếp tăng độ khó!
    let answer = '';
    const maskedWords = rawWords.slice();
    if (diff.blankWords >= 2 && rawWords.length >= 6) {
      const startIdx = Math.max(1, Math.min(rawWords.length - 3, candidates[Math.floor(Math.random() * candidates.length)].idx));
      const w1 = rawWords[startIdx].replace(/^[^a-zA-ZÀ-ỹĐđ]+|[^a-zA-ZÀ-ỹĐđ]+$/g, '');
      const w2 = rawWords[startIdx + 1].replace(/^[^a-zA-ZÀ-ỹĐđ]+|[^a-zA-ZÀ-ỹĐđ]+$/g, '');
      if (w1.length >= 2 && w2.length >= 2) {
        answer = `${w1} ${w2}`;
        maskedWords[startIdx] = '_____';
        maskedWords[startIdx + 1] = '';
      }
    }

    if (!answer) {
      const picked = candidates[Math.floor(Math.random() * candidates.length)];
      answer = picked.clean;
      maskedWords[picked.idx] = maskedWords[picked.idx].replace(picked.clean, '_____');
    }

    const needDistractors = Math.max(3, diff.choiceCount - 1);
    const isTwoWords = answer.includes(' ');
    const distractorSet = new Set([answer.toLowerCase()]);
    const distractors = [];
    const shuffledPool = shuffle(pool);

    for (let i = 0; i < shuffledPool.length && distractors.length < needDistractors; i++) {
      const words = extractCleanWords(shuffledPool[i].text);
      if (isTwoWords) {
        for (let j = 0; j + 1 < words.length && distractors.length < needDistractors; j += 2) {
          const pair = `${words[j]} ${words[j + 1]}`;
          if (!distractorSet.has(pair.toLowerCase())) {
            distractorSet.add(pair.toLowerCase());
            distractors.push(pair);
          }
        }
      } else {
        const sw = shuffle(words);
        for (let j = 0; j < sw.length && distractors.length < needDistractors; j++) {
          if (sw[j].length >= 4 && !distractorSet.has(sw[j].toLowerCase())) {
            distractorSet.add(sw[j].toLowerCase());
            distractors.push(sw[j]);
          }
        }
      }
    }

    const fallbacks = isTwoWords
      ? ['bình an', 'đức tin', 'ân điển', 'sự sống', 'tình yêu']
      : ['bình an', 'đức tin', 'ân điển', 'sự sống', 'hy vọng'];
    while (distractors.length < needDistractors) {
      distractors.push(fallbacks[distractors.length % fallbacks.length]);
    }

    return {
      kind: 'blank',
      badge: isTwoWords ? 'Điền cụm 2 từ (Nâng cao)' : 'Điền từ còn thiếu',
      reference: target.reference,
      promptHtml: maskedWords
        .filter((w) => w !== '')
        .map((w) => (w.includes('_____') ? `<span class="game-blank-slot">_____</span>` : ctx.escapeHtml(w)))
        .join(' '),
      answer,
      choices: shuffle([answer, ...distractors]),
      fullText: target.text
    };
  }

  function buildRefQuestion(pool, diff) {
    const count = Math.min(pool.length, Math.max(4, diff.choiceCount));
    const picked = shuffle(pool).slice(0, count);
    const target = picked[0];
    return {
      kind: 'ref',
      badge: `Đoán địa chỉ câu gốc (${count} lựa chọn)`,
      reference: target.reference,
      promptHtml: `“${ctx.escapeHtml(target.text.length > 220 ? target.text.slice(0, 220) + '…' : target.text)}”`,
      answer: target.reference,
      choices: shuffle(picked.map((v) => v.reference)),
      fullText: target.text
    };
  }

  function buildMatchQuestion(pool, diff) {
    const pairs = Math.min(pool.length, diff.matchPairs || 3);
    const picked = shuffle(pool).slice(0, pairs);
    const leftItems = picked.map((v) => ({ id: v.id, label: v.reference }));
    const rightItems = shuffle(picked.map((v) => ({
      id: v.id,
      label: v.text.length > 68 ? v.text.slice(0, 68) + '…' : v.text
    })));
    return {
      kind: 'match',
      badge: `Nối cặp Lời Chúa (${pairs} cặp)`,
      leftItems,
      rightItems
    };
  }

  function stopPerQTimer() {
    if (perQTimerId) {
      clearInterval(perQTimerId);
      perQTimerId = null;
    }
  }

  function stopAllTimers() {
    if (speedTimerId) {
      clearInterval(speedTimerId);
      speedTimerId = null;
    }
    stopPerQTimer();
  }

  function getWhoisPool() {
    const all = (LGK.bibleCharacters && Array.isArray(LGK.bibleCharacters.LIST)) ? LGK.bibleCharacters.LIST : [];
    if (gUi.whoisFilter && gUi.whoisFilter !== 'all') {
      const filtered = all.filter((c) => c.testament === gUi.whoisFilter);
      if (filtered.length >= 6) return filtered;
    }
    return all;
  }

  function normalizeWhoisName(str) {
    const clean = String(str || '').replace(/\([^)]*\)/g, ' ').trim();
    const noTone = (LGK.vi && typeof LGK.vi.normalizeVietnamese === 'function')
      ? LGK.vi.normalizeVietnamese(clean)
      : clean.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
    return noTone.replace(/[^a-z0-9]/g, '');
  }

  function matchWhoisTypedAnswer(rawInput, canonicalName) {
    const u = normalizeWhoisName(rawInput);
    if (!u || u.length < 2) return false;
    const base = normalizeWhoisName(canonicalName);
    if (u === base) return true;
    // Hỗ trợ tên trong ngoặc (ví dụ "Giăng Mác" cho "Mác (Giăng Mác)")
    const paren = String(canonicalName || '').match(/\(([^)]+)\)/);
    if (paren && normalizeWhoisName(paren[1]) === u) return true;
    return false;
  }

  function buildMaskedNameHint(canonicalName) {
    const clean = String(canonicalName || '').replace(/\([^)]*\)/g, '').trim();
    return clean.split(/\s+/).map((word) => (
      word.split('-').map((syl) => {
        if (!syl) return '';
        return syl[0] + '_'.repeat(Math.max(1, syl.length - 1));
      }).join('-')
    )).join('   ');
  }

  function buildWhoisQuestion(diff) {
    const all = (LGK.bibleCharacters && Array.isArray(LGK.bibleCharacters.LIST)) ? LGK.bibleCharacters.LIST : [];
    const pool = getWhoisPool();
    if (pool.length < 4) return null;

    const target = gUi.whoisQueue[gUi.questionIndex] || pool[Math.floor(Math.random() * pool.length)];
    const isHardcore = diff.level >= 4;
    const needChoices = diff.level === 3 ? 6 : Math.min(all.length, Math.max(4, diff.choiceCount));

    // Ưu tiên chọn đáp án gây nhiễu CÙNG Giao Ước để Bậc 3 thật sự cân não
    const sameTestament = shuffle(all.filter((c) => c.id !== target.id && c.testament === target.testament));
    const otherTestament = shuffle(all.filter((c) => c.id !== target.id && c.testament !== target.testament));
    const distractors = [...sameTestament, ...otherTestament].slice(0, needChoices - 1).map((c) => c.name);

    gUi.whoisClueStep = 1;
    gUi.whoisHintShown = false;
    gUi.lastClueEarned = 0;

    return {
      kind: 'whois',
      hardcoreType: isHardcore,
      badge: isHardcore
        ? `Tối Thượng · Tự Gõ Tên (${target.testament})`
        : `Đoán Nhân Vật · 3 Gợi Ý (${target.testament})`,
      character: target,
      answer: target.name,
      choices: shuffle([target.name, ...distractors])
    };
  }

  function revealNextWhoisClue() {
    if (gUi.locked || !gUi.currentQ || gUi.currentQ.kind !== 'whois') return;
    if (gUi.whoisClueStep >= 3) return;
    gUi.whoisClueStep++;
    const diff = getCurrentDiff();
    if (diff.perQSec > 0) {
      gUi.qTimeLeft = Math.min(diff.perQSec + 6, gUi.qTimeLeft + 6);
    }
    playSfx('buy');
    render();
  }

  function getTimelinePool() {
    return LGK.gameTimeline ? LGK.gameTimeline.getPool(gUi.timelineFilter) : [];
  }

  function getTimelineTargetCount(diff) {
    return LGK.gameTimeline ? LGK.gameTimeline.getTargetCount(diff, gUi.timelineFilter, gUi.timelineSurvival) : 6;
  }

  function drawTimelineDeck(pool, targetCards, diffLevel, isSurvival) {
    return LGK.gameTimeline ? LGK.gameTimeline.drawDeck(pool, targetCards, diffLevel, isSurvival) : [];
  }

  function buildTimelineQuestion(diff) {
    return LGK.gameTimeline ? LGK.gameTimeline.buildQuestion(gUi, diff) : null;
  }

  function placeTimelineCard(slotIdx) {
    if (gUi.locked || gUi.screen !== 'playing' || gUi.mode !== 'timeline' || !gUi.timelineCurrent) return;
    stopPerQTimer();
    gUi.locked = true;
    gUi.totalAnswered++;

    const diff = getCurrentDiff();
    const curr = gUi.timelineCurrent;
    const placed = gUi.timelinePlaced;
    const idx = Math.max(0, Math.min(placed.length, Number(slotIdx)));
    const prev = idx > 0 ? placed[idx - 1] : null;
    const next = idx < placed.length ? placed[idx] : null;

    const isRight = (!prev || prev.order < curr.order) && (!next || curr.order < next.order);

    if (isRight) {
      placed.splice(idx, 0, curr);
      gUi.combo++;
      gUi.maxCombo = Math.max(gUi.maxCombo, gUi.combo);
      gUi.correctCount++;
      const mult = Math.min(3, 1 + Math.floor((gUi.combo - 1) / 2));
      const earned = Math.round(12 * diff.coinMult * mult);
      gUi.score += Math.round(25 * diff.coinMult * mult);
      gUi.coinsEarned += earned;
      gUi.feedback = 'correct';
      gUi.timelineLastPlacedId = curr.id;
      gUi.timelineLastWrongId = null;
      gUi.timelineFeedbackText = `✓ Chính xác (+${earned} Xu)! ${curr.yearLabel} · ${curr.ref}`;
      playSfx('correct');
    } else {
      // Tìm đúng vị trí lịch sử thực tế để tự động xếp vào cho người chơi học ngay
      let trueIdx = placed.findIndex((item) => item.order > curr.order);
      if (trueIdx === -1) trueIdx = placed.length;
      placed.splice(trueIdx, 0, curr);
      gUi.combo = 0;
      gUi.hearts = Math.max(0, gUi.hearts - 1);
      gUi.feedback = 'wrong';
      gUi.timelineLastPlacedId = null;
      gUi.timelineLastWrongId = curr.id;
      const leftHint = trueIdx > 0 ? placed[trueIdx - 1].shortTitle : 'ĐẦU TRỤC';
      const rightHint = trueIdx < placed.length - 1 ? placed[trueIdx + 1].shortTitle : 'CUỐI TRỤC';
      gUi.timelineFeedbackText = `✗ Chưa đúng! ${curr.shortTitle} (${curr.yearLabel}) nằm giữa ${leftHint} và ${rightHint}.`;
      playSfx('wrong');
    }

    render();

    setTimeout(() => {
      if (gUi.screen !== 'playing' || gUi.mode !== 'timeline') return;
      if (gUi.hearts <= 0) {
        finishRun(false);
        return;
      }
      gUi.questionIndex++;
      if (gUi.questionIndex >= gUi.totalQuestions || gUi.timelineDeck.length === 0) {
        finishRun(true);
        return;
      }
      gUi.currentQ = generateNextQuestion();
      startPerQTimerIfNeeded();
      render();
    }, isRight ? 1150 : 1950);
  }

  function startPerQTimerIfNeeded() {
    stopPerQTimer();
    const diff = getCurrentDiff();
    if ((gUi.mode !== 'journey' && gUi.mode !== 'whois' && gUi.mode !== 'timeline') || diff.perQSec <= 0 || !gUi.currentQ) {
      gUi.qTimeLeft = 0;
      return;
    }
    // Với game nối cặp thì cho thêm thời gian gấp đôi; game đoán nhân vật & dòng thời gian cộng thêm giây đọc
    if (gUi.currentQ.kind === 'match') gUi.qTimeLeft = diff.perQSec * 2;
    else if (gUi.currentQ.kind === 'whois') gUi.qTimeLeft = diff.perQSec + 6;
    else if (gUi.currentQ.kind === 'timeline') gUi.qTimeLeft = diff.perQSec + 3;
    else gUi.qTimeLeft = diff.perQSec;
    perQTimerId = setInterval(() => {
      if (gUi.screen !== 'playing' || gUi.locked) return;
      gUi.qTimeLeft--;
      const el = document.getElementById('game-perq-timer');
      if (el) el.textContent = `${Math.max(0, gUi.qTimeLeft)}s`;
      if (gUi.qTimeLeft <= 0) {
        stopPerQTimer();
        handleTimeOutQuestion();
      }
    }, 1000);
  }

  function handleTimeOutQuestion() {
    if (gUi.locked || gUi.screen !== 'playing') return;
    gUi.locked = true;
    gUi.combo = 0;
    gUi.totalAnswered++;
    gUi.hearts = Math.max(0, gUi.hearts - 1);
    gUi.feedback = 'wrong';
    playSfx('wrong');
    ctx.showToast('Hết giờ câu này! Mất 1 trái tim.');
    render();

    setTimeout(() => {
      if (gUi.screen !== 'playing') return;
      if (gUi.hearts <= 0) {
        finishRun(false);
        return;
      }
      gUi.questionIndex++;
      if (gUi.questionIndex >= gUi.totalQuestions) {
        finishRun(true);
        return;
      }
      gUi.currentQ = generateNextQuestion();
      startPerQTimerIfNeeded();
      render();
    }, 1100);
  }

  function generateNextQuestion() {
    const diff = getCurrentDiff();

    gUi.locked = false;
    gUi.feedback = '';
    gUi.pickedChoice = null;
    gUi.matchLeftSel = null;
    gUi.matchMatchedIds = [];
    gUi.matchWrongPair = null;

    if (gUi.mode === 'whois') {
      return buildWhoisQuestion(diff);
    }
    if (gUi.mode === 'timeline') {
      return buildTimelineQuestion(diff);
    }

    const pool = getVersePool();
    if (pool.length < 4) return null;

    if (gUi.mode === 'journey') {
      if (gUi.questionIndex === 2 || (diff.questions >= 7 && gUi.questionIndex === 5)) {
        return buildMatchQuestion(pool, diff);
      }
      return gUi.questionIndex % 2 === 0 ? buildBlankQuestion(pool, diff) : buildRefQuestion(pool, diff);
    }
    return Math.random() < 0.52 ? buildBlankQuestion(pool, diff) : buildRefQuestion(pool, diff);
  }

  function startRun(mode, sceneId) {
    stopAllTimers();
    const diff = getCurrentDiff();
    let runQuestions = diff.questions;

    if (mode === 'whois') {
      const charPool = getWhoisPool();
      if (charPool.length < 4) {
        ctx.showToast('Không đủ dữ liệu nhân vật Kinh Thánh để bắt đầu.');
        return;
      }
      gUi.whoisQueue = shuffle(charPool).slice(0, diff.questions);
    } else if (mode === 'timeline') {
      const tlPool = getTimelinePool();
      const targetCards = getTimelineTargetCount(diff);
      if (tlPool.length < 4) {
        ctx.showToast('Không đủ sự kiện lịch sử để bắt đầu.');
        return;
      }
      const picked = drawTimelineDeck(tlPool, targetCards, diff.level, gUi.timelineSurvival);
      gUi.timelinePlaced = [picked[0]];
      gUi.timelineDeck = picked.slice(1);
      gUi.timelineLastPlacedId = picked[0].id;
      gUi.timelineLastWrongId = null;
      gUi.timelineFeedbackText = '';
      runQuestions = gUi.timelineDeck.length;
    } else {
      const pool = getVersePool();
      if (pool.length < 4) {
        ctx.showToast('Cần ít nhất 4 câu gốc trong thư viện để bắt đầu trò chơi.');
        return;
      }
    }

    gUi.mode = mode;
    if (typeof sceneId === 'number') gUi.sceneId = sceneId;
    gUi.screen = 'playing';
    gUi.score = 0;
    gUi.coinsEarned = 0;
    gUi.combo = 0;
    gUi.maxCombo = 0;
    gUi.hearts = diff.hearts;
    gUi.correctCount = 0;
    gUi.totalAnswered = 0;
    gUi.questionIndex = 0;
    gUi.totalQuestions = runQuestions;
    gUi.timeLeft = 60;
    gUi.currentQ = generateNextQuestion();

    if (mode === 'speed') {
      speedTimerId = setInterval(() => {
        if (gUi.screen !== 'playing' || gUi.mode !== 'speed') {
          stopAllTimers();
          return;
        }
        gUi.timeLeft--;
        const tEl = document.getElementById('game-speed-timer');
        if (tEl) tEl.textContent = `${Math.max(0, gUi.timeLeft)}s`;
        const barEl = document.getElementById('game-speed-bar');
        if (barEl) barEl.style.width = `${Math.min(100, Math.round((Math.max(0, gUi.timeLeft) / 60) * 100))}%`;
        if (gUi.timeLeft <= 0) {
          finishRun(true);
        }
      }, 1000);
    } else {
      startPerQTimerIfNeeded();
    }

    if (mode === 'whois') {
      startWhoisBgm();
    } else {
      stopWhoisBgm(false);
    }

    render();
  }

  function finishRun(won) {
    stopAllTimers();
    gUi.screen = 'summary';
    const diff = getCurrentDiff();
    const stats = getGameStats();

    if (won && (gUi.mode === 'journey' || gUi.mode === 'whois' || gUi.mode === 'timeline')) {
      gUi.coinsEarned += diff.clearBonus;
      stats.gameLevelsCleared = (Number(stats.gameLevelsCleared) || 0) + 1;
      if (gUi.mode === 'journey' && !stats.gameScenesCleared.includes(gUi.sceneId)) {
        stats.gameScenesCleared.push(gUi.sceneId);
      }
    }

    stats.gameCoins = (Number(stats.gameCoins) || 0) + gUi.coinsEarned;
    if (gUi.score > (Number(stats.gameBestScore) || 0)) {
      stats.gameBestScore = gUi.score;
    }

    if (gUi.correctCount > 0) {
      const st = ctx.getState();
      const today = LGK.srs.getLocalDateKey();
      if (!st.activityLog) st.activityLog = {};
      st.activityLog[today] = (st.activityLog[today] || 0) + Math.min(6, gUi.correctCount);
      if (typeof ctx.recordDailyMetric === 'function') {
        ctx.recordDailyMetric('studySec', gUi.mode === 'speed' ? 60 : Math.max(45, gUi.totalAnswered * 15));
      }
    }

    ctx.persist();
    if (ctx.checkAchievements) ctx.checkAchievements();
    if (won || gUi.score >= 40) playSfx('win');
    render();
  }

  function handleChoiceAnswer(choice) {
    if (gUi.locked || !gUi.currentQ) return;
    stopPerQTimer();
    gUi.locked = true;
    gUi.pickedChoice = choice;
    gUi.totalAnswered++;

    const diff = getCurrentDiff();
    const isRight = choice === gUi.currentQ.answer;
    if (isRight) {
      gUi.combo++;
      gUi.maxCombo = Math.max(gUi.maxCombo, gUi.combo);
      gUi.correctCount++;
      if (gUi.currentQ.kind === 'whois') {
        const clueMult = gUi.whoisClueStep === 1 ? 3 : (gUi.whoisClueStep === 2 ? 2 : 1);
        const earned = Math.round(10 * clueMult * diff.coinMult);
        gUi.lastClueEarned = earned;
        gUi.score += Math.round(20 * clueMult * diff.coinMult);
        gUi.coinsEarned += earned;
      } else {
        const mult = Math.min(4, 1 + Math.floor((gUi.combo - 1) / 2));
        gUi.score += Math.round(15 * mult * diff.coinMult);
        gUi.coinsEarned += Math.round(8 * diff.coinMult * (1 + (mult - 1) * 0.35));
      }
      gUi.feedback = 'correct';
      if (gUi.mode === 'speed') {
        gUi.timeLeft = Math.min(75, gUi.timeLeft + 2);
      }
      playSfx('correct');
    } else {
      gUi.combo = 0;
      gUi.feedback = 'wrong';
      if (gUi.mode === 'journey' || gUi.mode === 'whois') gUi.hearts = Math.max(0, gUi.hearts - 1);
      playSfx('wrong');
    }

    render();

    const delay = gUi.mode === 'whois'
      ? (isRight ? 1550 : 1850)
      : (gUi.mode === 'speed' ? (isRight ? 400 : 850) : (isRight ? 750 : 1200));

    setTimeout(() => {
      if (gUi.screen !== 'playing') return;
      if (gUi.mode === 'journey' || gUi.mode === 'whois') {
        if (gUi.hearts <= 0) {
          finishRun(false);
          return;
        }
        gUi.questionIndex++;
        if (gUi.questionIndex >= gUi.totalQuestions) {
          finishRun(true);
          return;
        }
      }
      gUi.currentQ = generateNextQuestion();
      startPerQTimerIfNeeded();
      render();
    }, delay);
  }

  function handleMatchRightClick(rightId) {
    if (gUi.locked || !gUi.matchLeftSel) return;
    if (gUi.matchMatchedIds.includes(rightId)) return;
    const diff = getCurrentDiff();

    if (gUi.matchLeftSel === rightId) {
      gUi.matchMatchedIds.push(rightId);
      gUi.matchLeftSel = null;
      gUi.combo++;
      gUi.maxCombo = Math.max(gUi.maxCombo, gUi.combo);
      gUi.score += Math.round(15 * diff.coinMult);
      gUi.coinsEarned += Math.round(6 * diff.coinMult);
      playSfx('correct');

      if (gUi.matchMatchedIds.length >= gUi.currentQ.leftItems.length) {
        stopPerQTimer();
        gUi.locked = true;
        gUi.correctCount++;
        gUi.totalAnswered++;
        gUi.feedback = 'correct';
        render();
        setTimeout(() => {
          if (gUi.screen !== 'playing') return;
          gUi.questionIndex++;
          if (gUi.questionIndex >= gUi.totalQuestions) {
            finishRun(true);
            return;
          }
          gUi.currentQ = generateNextQuestion();
          startPerQTimerIfNeeded();
          render();
        }, 800);
        return;
      }
      render();
    } else {
      gUi.combo = 0;
      gUi.hearts = Math.max(0, gUi.hearts - 1);
      gUi.matchWrongPair = { left: gUi.matchLeftSel, right: rightId };
      playSfx('wrong');
      render();
      setTimeout(() => {
        gUi.matchWrongPair = null;
        gUi.matchLeftSel = null;
        if (gUi.hearts <= 0) {
          finishRun(false);
          return;
        }
        render();
      }, 650);
    }
  }

  function buyOrToggleEffect(fxId) {
    const fx = SHOP_EFFECTS.find((e) => e.id === fxId);
    if (!fx) return;
    const stats = getGameStats();
    const owned = stats.ownedEffects.includes(fxId);
    const isDarkOnlyGlobal = fxId === 'fx_fireflies' || fxId === 'fx_stardust';
    const isDarkNow = document.documentElement.getAttribute('data-theme') === 'dark';

    if (!owned) {
      if (stats.gameCoins < fx.price) {
        ctx.showToast(`Bạn cần thêm ${fx.price - stats.gameCoins} Xu để mở hiệu ứng "${fx.name}".`);
        return;
      }
      stats.gameCoins -= fx.price;
      stats.ownedEffects.push(fxId);
      if (!stats.activeEffects.includes(fxId)) stats.activeEffects.push(fxId);
      ctx.persist();
      syncGlobalDarkEffects();
      playSfx('buy');
      ctx.showToast(
        fx.price === 0
          ? `🎁 Đã nhận miễn phí & bật ${fx.icon} ${fx.name}! Xem đoàn tuần lộc chạy vòng quanh màn hình nhé.`
          : (isDarkOnlyGlobal && !isDarkNow
              ? `Đã mua & bật ${fx.icon} ${fx.name}! Chuyển sang Chế độ Tối để thấy rơi khắp bên ngoài nhé.`
              : `Đã mua & bật hiệu ứng ${fx.icon} ${fx.name}!`)
      );
      render();
      return;
    }

    if (stats.activeEffects.includes(fxId)) {
      stats.activeEffects = stats.activeEffects.filter((x) => x !== fxId);
      ctx.showToast(`Đã tắt hiệu ứng ${fx.name}.`);
    } else {
      stats.activeEffects.push(fxId);
      ctx.showToast(
        isDarkOnlyGlobal && !isDarkNow
          ? `Đã bật ${fx.icon} ${fx.name}! Chuyển sang Chế độ Tối để thấy hiệu ứng bay khắp bên ngoài nhé.`
          : `Đã bật hiệu ứng ${fx.icon} ${fx.name}!`
      );
    }
    ctx.persist();
    syncGlobalDarkEffects();
    render();
  }

  let lastGlobalFxKey = '';
  let santaRafId = null;
  let santaImg = null;
  let santaResizeHandler = null;

  function stopSantaCanvasFx() {
    if (santaRafId) {
      cancelAnimationFrame(santaRafId);
      santaRafId = null;
    }
    if (santaResizeHandler) {
      window.removeEventListener('resize', santaResizeHandler);
      santaResizeHandler = null;
    }
    const old = document.getElementById('global-santa-fx-layer');
    if (old) old.remove();
  }

  function startSantaCanvasFx() {
    if (document.getElementById('global-santa-fx-layer') && santaRafId) return;
    stopSantaCanvasFx();

    const canvas = document.createElement('canvas');
    canvas.id = 'global-santa-fx-layer';
    canvas.className = 'global-santa-fx-layer';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);

    const c = canvas.getContext('2d');
    if (!c) return;

    if (!santaImg) {
      santaImg = new Image();
      santaImg.src = 'assets/fx/santa_sleigh.png';
    }

    let W = window.innerWidth;
    let H = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    santaResizeHandler = resize;
    window.addEventListener('resize', resize);

    // 48 bông tuyết 3 tầng độ sâu (Parallax Snowfall)
    const flakes = Array.from({ length: 48 }, (_, i) => {
      const layer = i % 3; // 0: xa, 1: vừa, 2: gần
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        r: layer === 0 ? 1.4 + Math.random() * 1.1 : (layer === 1 ? 2.4 + Math.random() * 1.3 : 3.6 + Math.random() * 1.6),
        vy: layer === 0 ? 0.45 + Math.random() * 0.35 : (layer === 1 ? 0.85 + Math.random() * 0.5 : 1.35 + Math.random() * 0.65),
        vx: 0.18 + Math.random() * 0.32,
        phase: Math.random() * Math.PI * 2,
        alpha: layer === 0 ? 0.35 : (layer === 1 ? 0.58 : 0.82)
      };
    });

    // Hạt bụi sao vàng kim theo đuôi xe trượt
    const sparks = [];
    let lastTs = performance.now();
    let sparkAcc = 0;

    // Kích thước nhỏ nhắn, tinh tế
    const spriteW = 152;
    const spriteH = 45;
    const speedPx = 88; // px/giây, lướt êm dịu

    let dir = 1; // 1: Trái -> Phải, -1: Phải -> Trái
    let santaX = -spriteW * 0.6;
    let laneIndex = 0;
    const laneRatios = [0.14, 0.84, 0.24, 0.76];
    let wavePhase = 0;

    function drawStar(x, y, r, alpha) {
      c.save();
      c.translate(x, y);
      c.globalAlpha = alpha;
      c.fillStyle = '#f6dc8a';
      c.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        c.lineTo(Math.cos(a + Math.PI / 4) * (r * 0.32), Math.sin(a + Math.PI / 4) * (r * 0.32));
      }
      c.closePath();
      c.fill();
      c.restore();
    }

    function frame(now) {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      c.clearRect(0, 0, W, H);
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

      // 1. Vẽ tuyết rơi đa tầng êm dịu
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy * (dt * 60);
        f.x += (f.vx + Math.sin(now * 0.0012 + f.phase) * 0.38) * (dt * 60);
        if (f.y > H + 12) { f.y = -10; f.x = Math.random() * W; }
        if (f.x > W + 12) f.x = -10;
        if (f.x < -12) f.x = W + 10;

        c.beginPath();
        c.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        c.fillStyle = isDark
          ? `rgba(240, 248, 255, ${f.alpha})`
          : `rgba(148, 185, 226, ${f.alpha * 0.85})`;
        c.fill();
      }

      // 2. Bay xuyên qua tường & xuất hiện ở tường đối diện theo sóng gió êm dịu
      santaX += dir * speedPx * dt;
      const pad = spriteW * 0.65;
      if (dir === 1 && santaX > W + pad) {
        laneIndex = (laneIndex + 1) % laneRatios.length;
        dir = laneIndex % 2 === 0 ? 1 : -1;
        santaX = dir === 1 ? -pad : W + pad;
        wavePhase += 1.3;
      } else if (dir === -1 && santaX < -pad) {
        laneIndex = (laneIndex + 1) % laneRatios.length;
        dir = laneIndex % 2 === 0 ? 1 : -1;
        santaX = dir === 1 ? -pad : W + pad;
        wavePhase += 1.3;
      }

      const baseY = H * laneRatios[laneIndex];
      const waveY = Math.sin(santaX * 0.0055 + wavePhase) * 20;
      const dWave = Math.cos(santaX * 0.0055 + wavePhase) * 20 * 0.0055 * dir;
      const tilt = Math.max(-0.11, Math.min(0.11, Math.atan(dWave) * 0.9));
      const gallopBob = Math.sin(now * 0.0085) * 2.2;
      const santaY = baseY + waveY + gallopBob;
      const facingLeft = dir === -1;

      // 3. Thả bụi sao vàng kim nhỏ nhắn từ đuôi xe trượt
      sparkAcc += dt;
      if (sparkAcc >= 0.04) {
        sparkAcc = 0;
        const tailOffset = facingLeft ? spriteW * 0.42 : -spriteW * 0.42;
        sparks.push({
          x: santaX + tailOffset + (Math.random() - 0.5) * 10,
          y: santaY + 4 + (Math.random() - 0.5) * 10,
          vx: (facingLeft ? 1 : -1) * (0.3 + Math.random() * 0.5),
          vy: 0.2 + Math.random() * 0.45,
          r: 1.8 + Math.random() * 2.4,
          life: 1,
          decay: 1.0 + Math.random() * 0.5
        });
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx * (dt * 60);
        sp.y += sp.vy * (dt * 60);
        sp.life -= sp.decay * dt;
        if (sp.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        drawStar(sp.x, sp.y, sp.r * sp.life, sp.life * 0.85);
      }

      // 4. Vẽ Ông Già Noel & 4 Tuần Lộc khắc vàng 1924
      if (santaImg && santaImg.complete && santaImg.naturalWidth > 0) {
        c.save();
        c.translate(santaX, santaY);
        if (facingLeft) {
          c.scale(-1, 1);
          c.rotate(-tilt);
        } else {
          c.rotate(tilt);
        }
        c.drawImage(santaImg, -spriteW / 2, -spriteH / 2, spriteW, spriteH);
        c.restore();
      }

      santaRafId = requestAnimationFrame(frame);
    }

    santaRafId = requestAnimationFrame(frame);
  }

  function syncGlobalDarkEffects() {
    if (!ctx) return;
    const stats = getGameStats();
    const active = stats.activeEffects || [];
    const hasFireflies = active.includes('fx_fireflies');
    const hasStardust = active.includes('fx_stardust');
    const hasSanta = active.includes('fx_santa_sleigh');
    const key = `${hasFireflies ? '1' : '0'}-${hasStardust ? '1' : '0'}-${hasSanta ? '1' : '0'}`;

    // 1. Lớp hiệu ứng Chế độ Tối (Đom đóm & Ánh sao)
    let layer = document.getElementById('global-dark-fx-layer');
    if (!hasFireflies && !hasStardust) {
      if (layer) layer.innerHTML = '';
    } else {
      if (!layer) {
        layer = document.createElement('div');
        layer.id = 'global-dark-fx-layer';
        layer.className = 'global-dark-fx-layer';
        layer.setAttribute('aria-hidden', 'true');
        document.body.appendChild(layer);
      }
      if (key !== lastGlobalFxKey || layer.childElementCount === 0) {
        let html = '';
        if (hasFireflies) {
          for (let i = 1; i <= 16; i++) html += `<span class="gfx-firefly gf${i}"></span>`;
        }
        if (hasStardust) {
          for (let i = 1; i <= 16; i++) html += `<span class="gfx-star gs${i}">✦</span>`;
        }
        layer.innerHTML = html;
      }
    }

    // 2. Lớp hiệu ứng Ông Già Noel cưỡi 4 tuần lộc & tuyết rơi 60fps Canvas
    if (hasSanta) {
      startSantaCanvasFx();
    } else {
      stopSantaCanvasFx();
    }

    lastGlobalFxKey = key;
  }

  function buyOrEquipShopTitle(titleId) {
    const allTitles = (LGK.titles && LGK.titles.TITLES) || [];
    const title = allTitles.find((t) => t.id === titleId && t.shopOnly);
    if (!title) return;
    const stats = getGameStats();
    const owned = Boolean(stats.unlockedTitles[titleId]);

    if (!owned) {
      if (stats.gameCoins < title.price) {
        ctx.showToast(`Cần thêm ${title.price - stats.gameCoins} Xu để mua danh hiệu "${title.name}".`);
        return;
      }
      stats.gameCoins -= title.price;
      stats.unlockedTitles[titleId] = new Date().toISOString();
      stats.equippedTitleId = titleId;
      ctx.persist();
      playSfx('win');
      ctx.showToast(`Đã mua và đeo ngay danh hiệu "${title.name}"!`);
      render();
      return;
    }

    stats.equippedTitleId = titleId;
    ctx.persist();
    ctx.showToast(`Đã đeo danh hiệu "${title.name}" lên hồ sơ!`);
    render();
  }

  function renderActiveEffectsOverlay() {
    const stats = getGameStats();
    const active = stats.activeEffects || [];
    if (active.length === 0) return '';

    let html = '<div class="game-fx-layer" aria-hidden="true">';
    if (active.includes('fx_petals')) {
      for (let i = 1; i <= 10; i++) {
        html += `<span class="fx-petal p${i}">🌸</span>`;
      }
    }
    if (active.includes('fx_fireflies')) {
      for (let i = 1; i <= 12; i++) {
        html += `<span class="fx-firefly f${i}"></span>`;
      }
    }
    if (active.includes('fx_stardust')) {
      for (let i = 1; i <= 10; i++) {
        html += `<span class="fx-star s${i}">✦</span>`;
      }
    }
    html += '</div>';
    return html;
  }

  function renderLobby() {
    const st = ctx.getState();
    const stats = getGameStats();
    const bestScore = Number(stats.gameBestScore) || 0;
    const cleared = Number(stats.gameLevelsCleared) || 0;
    const coins = Number(stats.gameCoins) || 0;
    const clearedScenes = stats.gameScenesCleared || [];
    const topics = ctx.getTopics ? ctx.getTopics() : [];
    const curDiff = getCurrentDiff();

    const topicOptionsHtml = `
      <option value="all" ${gUi.topicFilter === 'all' ? 'selected' : ''}>Tất cả câu gốc (${st.verses.length})</option>
      ${topics.map((t) => `
        <option value="${ctx.escapeHtml(t.name)}" ${gUi.topicFilter === t.name ? 'selected' : ''}>Chủ đề: ${ctx.escapeHtml(t.name)} (${t.count})</option>
      `).join('')}
    `;

    let activePanelHtml = '';
    if (gUi.lobbyTab === 'journey') {
      activePanelHtml = `
        <div class="game-subscreen-panel" data-panel="journey">
          <div class="game-subscreen-bar">
            <button type="button" class="btn btn-secondary btn-sm" data-lobby-tab="home">← Quay lại 4 chế độ</button>
            <div class="game-hub-subinfo">
              <strong>🌿 Hành Trình 4 Chặng Ghibli 3D</strong>
              <span>${curDiff.questions} câu/màn · Thưởng qua màn <b>+${curDiff.clearBonus} Xu</b></span>
            </div>
            <div class="game-topic-wrap">
              <label for="game-topic-select">Bộ câu hỏi:</label>
              <select id="game-topic-select" class="practice-deck-select">${topicOptionsHtml}</select>
            </div>
          </div>
          <div class="game-scenes-grid">
            ${SCENES.map((sc) => {
              const isDone = clearedScenes.includes(sc.id);
              return `
                <article class="game-scene-card ${isDone ? 'cleared' : ''}" data-play-scene="${sc.id}">
                  <div class="scene-art" style="background-image:url('${sc.bg}');">
                    <span class="scene-badge">${isDone ? '✓ Đã chinh phục' : `Chặng ${sc.id + 1}`}</span>
                    <div class="scene-companion-chip">
                      <img src="${COMPANION_IMG}" alt="${ctx.escapeHtml(sc.guide)}" />
                      <span>${ctx.escapeHtml(sc.guide)}</span>
                    </div>
                  </div>
                  <div class="scene-body">
                    <h3>${ctx.escapeHtml(sc.name)}</h3>
                    <p>${ctx.escapeHtml(sc.subtitle)}</p>
                    <button type="button" class="btn btn-primary btn-sm" data-play-scene="${sc.id}">Chơi (${curDiff.short}) →</button>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        </div>
      `;
    } else if (gUi.lobbyTab === 'whois') {
      activePanelHtml = `
        <div class="game-subscreen-panel" data-panel="whois">
          <div class="game-subscreen-bar">
            <button type="button" class="btn btn-secondary btn-sm" data-lobby-tab="home">← Quay lại 4 chế độ</button>
            <div class="game-hub-subinfo">
              <strong>🕯️ Đoán Nhân Vật Kinh Thánh Qua 3 Gợi Ý</strong>
              <span>120 nhân vật Cựu &amp; Tân Ước · Bậc 3 (6 đáp án) · Bậc 4 (Tự gõ tên!)</span>
            </div>
          </div>
          <div class="game-whois-showcase" style="background-image: linear-gradient(115deg, rgba(16, 24, 44, 0.94) 0%, rgba(24, 34, 60, 0.86) 55%, rgba(36, 28, 54, 0.78) 100%), url('${WHOIS_BG}');">
            <div class="whois-showcase-top">
              <div class="whois-companion-orb lg">
                <img src="${COMPANION_IMG}" alt="Sứ giả Seed 3D" />
              </div>
              <div class="whois-banner-info">
                <div class="whois-banner-kicker">120 NHÂN VẬT KINH THÁNH · HOẠT CẢNH ĐÈN LỒNG 3D</div>
                <h3>🕯️ Đoán Nhân Vật Qua 3 Gợi Ý</h3>
                <p>Cùng <b>Sứ Giả Seed 3D</b> thắp đèn lồng mở dần 3 manh mối lịch sử. Ở <b>Bậc 4 Tối Thượng</b>, bạn phải <b>tự gõ tên nhân vật</b> (không hiện đáp án) để thử thách bản lĩnh thực sự!</p>
              </div>
            </div>
            <div class="whois-rules-strip">
              <div class="whois-rule-chip"><strong>Gợi ý 1 (Khó)</strong><span>Thưởng ×3 Xu</span></div>
              <div class="whois-rule-chip"><strong>Gợi ý 2 (Vừa)</strong><span>Thưởng ×2 Xu</span></div>
              <div class="whois-rule-chip"><strong>Gợi ý 3 (Dễ)</strong><span>Thưởng ×1 Xu</span></div>
            </div>
            <div class="whois-showcase-foot">
              <div class="game-topic-wrap dark">
                <label for="game-whois-filter">Bộ nhân vật:</label>
                <select id="game-whois-filter" class="practice-deck-select" aria-label="Chọn bộ nhân vật">
                  <option value="all" ${gUi.whoisFilter === 'all' ? 'selected' : ''}>Tất cả 120 nhân vật (Cựu &amp; Tân Ước)</option>
                  <option value="Cựu Ước" ${gUi.whoisFilter === 'Cựu Ước' ? 'selected' : ''}>Chỉ Cựu Ước (75 nhân vật)</option>
                  <option value="Tân Ước" ${gUi.whoisFilter === 'Tân Ước' ? 'selected' : ''}>Chỉ Tân Ước (45 nhân vật)</option>
                </select>
              </div>
              <button type="button" class="btn btn-gold" id="game-start-whois-btn">
                🕯️ Bắt Đầu Đoán Nhân Vật (${curDiff.short}) →
              </button>
            </div>
          </div>
        </div>
      `;
    } else if (gUi.lobbyTab === 'speed') {
      activePanelHtml = `
        <div class="game-subscreen-panel" data-panel="speed">
          <div class="game-subscreen-bar">
            <button type="button" class="btn btn-secondary btn-sm" data-lobby-tab="home">← Quay lại 4 chế độ</button>
            <div class="game-hub-subinfo">
              <strong>⚡ Thử Thách 60 Giây</strong>
              <span>Phản xạ tốc độ · Giữ chuỗi Combo nhân điểm &amp; Xu</span>
            </div>
          </div>
          <div class="game-speed-showcase" style="background-image: linear-gradient(115deg, rgba(22, 33, 56, 0.92) 0%, rgba(30, 44, 72, 0.82) 60%, rgba(124, 88, 22, 0.55) 100%), url('${SCENES[2].bg}');">
            <div class="speed-showcase-head">
              <div>
                <div class="whois-banner-kicker">PHẢN XẠ NHANH · ĐẾM NGƯỢC 60 GIÂY</div>
                <h3>⚡ Thử Thách 60 Giây</h3>
                <p>Trả lời liên tiếp càng nhiều câu gốc càng tốt trong 60 giây. Giữ chuỗi Combo để nhân điểm và tích lũy <b>×${curDiff.coinMult} Xu</b> ở bậc <b>${curDiff.short}</b>.</p>
              </div>
              <div class="speed-best-badge">
                <span>Kỷ lục hiện tại</span>
                <strong>🏆 ${bestScore}</strong>
              </div>
            </div>
            <div class="speed-showcase-foot">
              <div class="game-topic-wrap dark">
                <label for="game-topic-select">Bộ câu hỏi:</label>
                <select id="game-topic-select" class="practice-deck-select">${topicOptionsHtml}</select>
              </div>
              <button type="button" class="btn btn-gold" id="game-start-speed-btn">
                ⚡ Bắt Đầu 60 Giây (${curDiff.short} · ×${curDiff.coinMult} Xu) →
              </button>
            </div>
          </div>
        </div>
      `;
    } else if (gUi.lobbyTab === 'timeline') {
      const targetCards = getTimelineTargetCount(curDiff);
      activePanelHtml = `
        <div class="game-subscreen-panel" data-panel="timeline">
          <div class="game-subscreen-bar">
            <button type="button" class="btn btn-secondary btn-sm" data-lobby-tab="home">← Quay lại 4 chế độ</button>
            <div class="game-hub-subinfo">
              <strong>⏳ Dòng Thời Gian Kinh Thánh (Kéo &amp; Thả)</strong>
              <span>60 sự kiện Sáng Thế → Khải Huyền · Xếp ${targetCards} thẻ ở bậc ${curDiff.short}</span>
            </div>
          </div>
          <div class="game-speed-showcase" style="background-image: linear-gradient(115deg, rgba(16, 25, 45, 0.94) 0%, rgba(26, 39, 68, 0.86) 58%, rgba(145, 104, 34, 0.52) 100%), url('${SCENES[1].bg}');">
            <div class="speed-showcase-head">
              <div>
                <div class="whois-banner-kicker">THẺ BÀI KÉO &amp; THẢ · 60 SỰ KIỆN LỊCH SỬ 1925</div>
                <h3>⏳ Dòng Thời Gian Kinh Thánh</h3>
                <p>Xếp thẻ trên <b>trục uốn lượn hình chữ S</b> toàn màn hình (không cần cuộn!). Từ <b>Bậc 2</b> ẩn số chương, <b>Bậc 3</b> gom cụm sự kiện sát thời đại &amp; ẩn tên sách, <b>Bậc 4 Học Giả</b> ẩn cả mô tả — thử thách thực sự cho người học Kinh Thánh lâu năm!</p>
              </div>
              <div class="speed-best-badge">
                <span>${gUi.timelineSurvival ? 'Chế độ' : 'Mục tiêu màn'}</span>
                <strong>${gUi.timelineSurvival ? 'Sinh Tồn ∞' : `${targetCards} thẻ`}</strong>
              </div>
            </div>
            <div class="whois-rules-strip">
              <div class="whois-rule-chip"><strong>Trục Chữ S Toàn Màn</strong><span>Không cuộn ngang/dọc · Kéo 60fps</span></div>
              <div class="whois-rule-chip"><strong>Cụm Thời Đại Sát Nút</strong><span>Bậc 3–4 bốc sự kiện liền kề cực khó</span></div>
              <div class="whois-rule-chip"><strong>Bậc ${curDiff.level} · ${curDiff.short}</strong><span>${curDiff.level >= 4 ? 'Ẩn sách & mô tả' : (curDiff.level === 3 ? 'Ẩn địa chỉ sách' : (curDiff.level === 2 ? 'Ẩn số chương' : 'Hiện đủ gợi ý'))}</span></div>
            </div>
            <div class="speed-showcase-foot">
              <div class="game-topic-wrap dark">
                <label for="game-timeline-filter">Thời kỳ lịch sử:</label>
                <select id="game-timeline-filter" class="practice-deck-select" aria-label="Chọn thời kỳ lịch sử">
                  <option value="all" ${gUi.timelineFilter === 'all' ? 'selected' : ''}>Tất cả 60 sự kiện (Sáng Thế → Khải Huyền)</option>
                  <option value="Cựu Ước" ${gUi.timelineFilter === 'Cựu Ước' ? 'selected' : ''}>Chỉ Cựu Ước (38 sự kiện)</option>
                  <option value="Tân Ước" ${gUi.timelineFilter === 'Tân Ước' ? 'selected' : ''}>Chỉ Tân Ước (22 sự kiện)</option>
                  <option value="hard_kings" ${gUi.timelineFilter === 'hard_kings' ? 'selected' : ''}>🔥 Cụm Khó: Các Vua, Tiên Tri &amp; Lưu Đày (18 mốc sát nút)</option>
                  <option value="hard_gospels" ${gUi.timelineFilter === 'hard_gospels' ? 'selected' : ''}>🔥 Cụm Khó: Phúc Âm &amp; Hội Thánh Đầu Tiên (22 mốc sát nút)</option>
                </select>
                <label class="tl-survival-toggle" title="Xếp liên tục không giới hạn cho tới khi hết tim">
                  <input type="checkbox" id="game-timeline-survival" ${gUi.timelineSurvival ? 'checked' : ''} />
                  <span>🔥 Sinh Tồn Vô Tận</span>
                </label>
              </div>
              <button type="button" class="btn btn-gold" id="game-start-timeline-btn">
                ⏳ Bắt Đầu Xếp Dòng Thời Gian (${gUi.timelineSurvival ? 'Sinh Tồn' : curDiff.short}) →
              </button>
            </div>
          </div>
        </div>
      `;
    } else {
      // Sảnh chính: Lưới Bento 2020s bất đối xứng (7+5 / 5+7) hiện đại cho 4 trò chơi
      const tlTargetCards = getTimelineTargetCount(curDiff);
      activePanelHtml = `
        <div class="game-posters-grid bento-2020s">
          <article class="game-poster-card poster-journey bento-wide" data-lobby-tab="journey">
            <div class="gp-bg" style="background-image: url('${SCENES[0].bg}');"></div>
            <div class="gp-scrim"></div>
            <div class="gp-content">
              <div class="gp-top">
                <span class="gp-pill">${clearedScenes.length}/4 chặng</span>
                <span class="gp-reward">+${curDiff.clearBonus} Xu</span>
              </div>
              <div class="gp-bottom">
                <div class="gp-kicker">PHIÊU LƯU · 4 KHUNG CẢNH</div>
                <h3>Hành Trình 4 Chặng</h3>
                <p>Đi qua 4 khung cảnh màu nước Ghibli 3D, vượt ${curDiff.questions} câu hỏi mỗi chặng để chinh phục vườn Lời Chúa.</p>
                <span class="gp-cta">Chọn chặng chơi <span class="gp-cta-arrow" aria-hidden="true">→</span></span>
              </div>
            </div>
          </article>

          <article class="game-poster-card poster-whois bento-compact" data-lobby-tab="whois">
            <div class="gp-bg" style="background-image: url('${WHOIS_BG}');"></div>
            <div class="gp-scrim"></div>
            <div class="gp-content">
              <div class="gp-top">
                <span class="gp-pill gold">120 Nhân vật</span>
                <span class="gp-reward">Tới ×3 Xu</span>
              </div>
              <div class="gp-bottom">
                <div class="gp-kicker">SUY LUẬN · 3 GỢI Ý</div>
                <h3>Đoán Nhân Vật</h3>
                <p>Mở dần 3 manh mối để đoán 120 nhân vật Cựu &amp; Tân Ước — Bậc 4 tự gõ tên thử thách.</p>
                <span class="gp-cta">Vào phòng đoán <span class="gp-cta-arrow" aria-hidden="true">→</span></span>
              </div>
            </div>
          </article>

          <article class="game-poster-card poster-speed bento-compact" data-lobby-tab="speed">
            <div class="gp-bg" style="background-image: url('${SCENES[2].bg}');"></div>
            <div class="gp-scrim"></div>
            <div class="gp-content">
              <div class="gp-top">
                <span class="gp-pill">Kỷ lục ${bestScore}</span>
                <span class="gp-reward">×${curDiff.coinMult} Xu</span>
              </div>
              <div class="gp-bottom">
                <div class="gp-kicker">PHẢN XẠ TỐC ĐỘ</div>
                <h3>Thử Thách 60 Giây</h3>
                <p>Chạy đua với đồng hồ đếm ngược 60 giây, nối chuỗi Combo liên tiếp để phá kỷ lục.</p>
                <span class="gp-cta">Vào thử thách <span class="gp-cta-arrow" aria-hidden="true">→</span></span>
              </div>
            </div>
          </article>

          <article class="game-poster-card poster-timeline bento-wide" data-lobby-tab="timeline">
            <div class="gp-bg" style="background-image: url('${SCENES[1].bg}');"></div>
            <div class="gp-scrim"></div>
            <div class="gp-content">
              <div class="gp-top">
                <span class="gp-pill gold">60 Sự kiện</span>
                <span class="gp-reward">${tlTargetCards} thẻ · ×${curDiff.coinMult} Xu</span>
              </div>
              <div class="gp-bottom">
                <div class="gp-kicker">LỊCH SỬ · KÉO THẢ THẺ BÀI</div>
                <h3>Dòng Thời Gian Kinh Thánh</h3>
                <p>Kéo thả từng tấm thẻ sự kiện minh họa vào đúng trục thời gian từ Sáng Thế đến Khải Huyền.</p>
                <span class="gp-cta">Xếp dòng thời gian <span class="gp-cta-arrow" aria-hidden="true">→</span></span>
              </div>
            </div>
          </article>
        </div>
      `;
    }

    return `
      <div class="game-lobby-shell">
        <div class="game-hero-banner compact" style="background-image:url('${SCENES[gUi.sceneId].bg}'); position:relative;">
          ${renderActiveEffectsOverlay()}
          <div class="game-hero-overlay" style="position:relative; z-index:2;">
            <div class="game-hero-kicker">VƯỜN LỜI CHÚA · 4 CHẾ ĐỘ CHƠI · 4 BẬC ĐỘ KHÓ</div>
            <h2>Học Thuộc Qua Trò Chơi</h2>
            <p>Chinh phục câu gốc và nhân vật Kinh Thánh để kiếm <b>Xu Ấn Vàng</b>, mở khóa <b>3 hiệu ứng</b> &amp; <b>10 danh hiệu độc quyền</b>.</p>
            <div class="game-hero-stats">
              <span class="gh-pill gh-coin-pill">🪙 Xu: <b>${coins.toLocaleString('vi-VN')}</b></span>
              <span class="gh-pill">🏆 Kỷ lục: <b>${bestScore}</b></span>
              <span class="gh-pill">🌿 Đã vượt: <b>${cleared}</b></span>
              <button type="button" class="gh-pill gh-shop-btn" id="game-open-shop-btn">🛍 Cửa hàng</button>
              <button type="button" class="gh-pill gh-sound-btn" id="game-sound-toggle">
                ${gUi.soundOn ? '🔔 Tiếng: Bật' : '🔕 Tiếng: Tắt'}
              </button>
            </div>
          </div>
        </div>

        <!-- Thanh Segmented Pill chọn 4 Bậc Độ Khó với animation trượt mượt -->
        <div class="diff-slider-panel">
          <div class="diff-slider-head">
            <div class="diff-slider-title">
              <strong>Bậc Độ Khó · <span class="diff-active-name" id="diff-active-name">${ctx.escapeHtml(curDiff.name)}</span></strong>
              <span class="diff-active-desc" id="diff-active-desc">${ctx.escapeHtml(curDiff.desc)}</span>
            </div>
            <span class="diff-reward-badge" id="diff-reward-badge">Thưởng ×${curDiff.coinMult} Xu · ${curDiff.hearts} tim</span>
          </div>

          <div class="diff-seg-bar" id="game-diff-seg-bar" data-level="${gUi.difficulty}" style="--diff-idx: ${gUi.difficulty - 1};" role="radiogroup" aria-label="Chọn bậc độ khó">
            <div class="diff-seg-indicator" aria-hidden="true"></div>
            ${DIFFICULTIES.map((d) => `
              <button type="button" class="diff-seg-btn ${gUi.difficulty === d.level ? 'active' : ''}" data-set-diff="${d.level}" role="radio" aria-checked="${gUi.difficulty === d.level ? 'true' : 'false'}">
                <span class="diff-seg-label">${ctx.escapeHtml(d.short)}</span>
                <small class="diff-seg-meta">×${d.coinMult} Xu${d.perQSec ? ` · ${d.perQSec}s` : ' · Tự do'}</small>
              </button>
            `).join('')}
          </div>
        </div>

        <!-- 4 Thẻ Bento 2020s hoặc màn hình con của chế độ vừa chọn -->
        <div id="game-lobby-active-panel">${activePanelHtml}</div>
      </div>
    `;
  }

  function renderShop() {
    const stats = getGameStats();
    const coins = Number(stats.gameCoins) || 0;
    const shopTitles = ((LGK.titles && LGK.titles.TITLES) || []).filter((t) => t.shopOnly);

    return `
      <div class="game-shop-shell">
        <div class="page-header">
          <div>
            <h2 class="page-title">Cửa Hàng Vườn Lời Chúa</h2>
            <p class="page-subtitle">Dùng Xu kiếm được từ trò chơi để mở 3 hiệu ứng Ghibli sống động và 10 danh hiệu độc quyền.</p>
          </div>
          <div style="display:flex; gap:10px; align-items:center;">
            <span class="gh-pill gh-coin-pill" style="background:var(--navy); border-color:var(--gold);">🪙 Số dư: <b>${coins.toLocaleString('vi-VN')} Xu</b></span>
            <button type="button" class="btn btn-secondary btn-sm" id="game-shop-back-btn">← Quay lại Trò chơi</button>
          </div>
        </div>

        <div class="game-section-title" style="margin-bottom:10px;">1. Hiệu Ứng Đặc Biệt (Bật được nhiều hiệu ứng cùng lúc)</div>
        <div class="shop-effects-grid">
          ${SHOP_EFFECTS.map((fx) => {
            const owned = stats.ownedEffects.includes(fx.id);
            const active = stats.activeEffects.includes(fx.id);
            const canBuy = coins >= fx.price;
            return `
              <article class="shop-fx-card ${active ? 'active-fx' : ''}">
                <div class="shop-fx-icon">${fx.icon}</div>
                <h3>${ctx.escapeHtml(fx.name)}</h3>
                <p>${ctx.escapeHtml(fx.desc)}</p>
                <div class="shop-fx-foot">
                  ${owned
                    ? `<button type="button" class="btn ${active ? 'btn-gold' : 'btn-secondary'} btn-sm" data-buy-fx="${fx.id}" style="width:100%;">${active ? '✓ Đang bật (Bấm để tắt)' : 'Bật hiệu ứng này'}</button>`
                    : `<button type="button" class="btn ${fx.price === 0 ? 'btn-gold' : (canBuy ? 'btn-primary' : 'btn-secondary')} btn-sm" data-buy-fx="${fx.id}" style="width:100%;">${fx.price === 0 ? '🎁 Nhận Miễn Phí (0 Xu)' : `🪙 Mua · ${fx.price} Xu`}</button>`}
                </div>
              </article>
            `;
          }).join('')}
        </div>

        <div class="game-section-title" style="margin:22px 0 10px;">2. Mười Danh Hiệu Độc Quyền (Chỉ mở khóa bằng Xu trong Game)</div>
        <div class="shop-titles-grid">
          ${shopTitles.map((t) => {
            const owned = Boolean(stats.unlockedTitles[t.id]);
            const equipped = stats.equippedTitleId === t.id && owned;
            const canBuy = coins >= t.price;
            const tier = (LGK.titles && LGK.titles.TIER_META[t.tier]) || { label: 'Đồng', cls: 'tier-bronze' };
            return `
              <article class="title-card tier-${t.tier} ${owned ? 'unlocked' : 'locked'} ${equipped ? 'equipped' : ''}">
                <div class="title-card-top">
                  <div>
                    <h4 class="title-card-name">${ctx.escapeHtml(t.name)}</h4>
                    <span style="font-size:0.73rem; color:var(--text-muted);">Độc quyền Cửa hàng Game</span>
                  </div>
                  <span class="tier-badge ${tier.cls}">${tier.label}</span>
                </div>
                <div class="title-card-footer" style="margin-top:12px;">
                  <span class="title-progress-label">${owned ? 'Đã sở hữu!' : `Giá: 🪙 ${t.price.toLocaleString('vi-VN')} Xu`}</span>
                  ${owned
                    ? (equipped
                        ? `<span class="badge badge-new">Đang đeo</span>`
                        : `<button type="button" class="btn btn-gold btn-sm" data-buy-title="${t.id}">Đeo ngay</button>`)
                    : `<button type="button" class="btn ${canBuy ? 'btn-primary' : 'btn-secondary'} btn-sm" data-buy-title="${t.id}">Mua (${t.price} Xu)</button>`}
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function getCompanionSpeech(q) {
    if (gUi.feedback === 'correct') {
      if (q && q.kind === 'whois' && gUi.whoisClueStep === 1) return 'Xuất sắc! Đoán trúng ngay Gợi ý 1 — nhận trọn ×3 Xu!';
      if (gUi.combo >= 3) return `Combo ×${gUi.combo} rực sáng! Bạn nhớ Lời Chúa chắc quá!`;
      return 'Tuyệt vời lắm! Cùng tiến sang thử thách tiếp theo nhé!';
    }
    if (gUi.feedback === 'wrong') {
      return 'Không sao đâu, nhớ kỹ chi tiết này rồi đi tiếp cùng mình nhé!';
    }
    if (q && q.kind === 'whois') {
      if (gUi.whoisClueStep === 1) return 'Thử đoán ngay ở Gợi ý 1 để nhận gấp 3 lần Xu nhé!';
      if (gUi.whoisClueStep === 2) return 'Đèn lồng đã sáng thêm Gợi ý 2 — bạn nhận ra ai chưa?';
      return 'Gợi ý 3 đã mở trọn vẹn — chốt đáp án ngay thôi!';
    }
    if (q && q.kind === 'timeline') {
      if (gUi.feedback === 'correct') return 'Chuẩn xác! Thẻ đã được khóa đúng vị trí lịch sử!';
      if (gUi.feedback === 'wrong') return 'Chưa khớp rồi, hãy xem vị trí đúng vừa được đánh dấu nhé!';
      return 'Kéo tấm thẻ trắng bên trên xuống khe thích hợp (hoặc bấm nút + Đặt đây)!';
    }
    if (q && q.kind === 'match') return 'Nối đúng từng địa chỉ với câu gốc tương ứng nhé!';
    return 'Hít thở nhẹ nhàng, đọc kỹ Lời Chúa và chọn đáp án đúng nhất!';
  }

  function renderTimelineCardHtml(ev, opts) {
    return LGK.gameTimeline ? LGK.gameTimeline.renderCardHtml(ctx.escapeHtml, ev, opts) : '';
  }

  function renderPlaying() {
    const sc = SCENES[gUi.sceneId] || SCENES[0];
    const stageBgUrl = gUi.mode === 'whois' ? WHOIS_BG : sc.bg;
    const diff = getCurrentDiff();
    const q = gUi.currentQ;
    if (!q) return '';

    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    const heartsHtml = Array.from({ length: diff.hearts }, (_, i) =>
      `<span class="g-heart ${i < gUi.hearts ? 'full' : 'lost'}">♥</span>`
    ).join('');

    const progressDotsHtml = (gUi.mode === 'journey' || gUi.mode === 'whois' || gUi.mode === 'timeline')
      ? `<div class="hud-progress-dots" aria-label="Câu ${gUi.questionIndex + 1}/${gUi.totalQuestions}">
          ${Array.from({ length: gUi.totalQuestions }, (_, i) =>
            `<span class="hud-pdot ${i < gUi.questionIndex ? 'done' : (i === gUi.questionIndex ? 'curr' : '')}"></span>`
          ).join('')}
         </div>`
      : '';

    let bodyHtml = '';
    if (q.kind === 'match') {
      bodyHtml = `
        <div class="game-match-hint">Chạm chọn 1 địa chỉ bên trái, rồi chạm đoạn câu gốc tương ứng bên phải:</div>
        <div class="game-match-grid">
          <div class="match-col">
            ${q.leftItems.map((it) => {
              const matched = gUi.matchMatchedIds.includes(it.id);
              const sel = gUi.matchLeftSel === it.id;
              const wrong = gUi.matchWrongPair && gUi.matchWrongPair.left === it.id;
              return `
                <button type="button" class="match-tile left ${matched ? 'matched' : ''} ${sel ? 'selected' : ''} ${wrong ? 'wrong' : ''}" data-match-left="${it.id}" ${matched ? 'disabled' : ''}>
                  ${ctx.escapeHtml(it.label)}
                </button>
              `;
            }).join('')}
          </div>
          <div class="match-col">
            ${q.rightItems.map((it) => {
              const matched = gUi.matchMatchedIds.includes(it.id);
              const wrong = gUi.matchWrongPair && gUi.matchWrongPair.right === it.id;
              return `
                <button type="button" class="match-tile right ${matched ? 'matched' : ''} ${wrong ? 'wrong' : ''}" data-match-right="${it.id}" ${matched ? 'disabled' : ''}>
                  “${ctx.escapeHtml(it.label)}”
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;
    } else if (q.kind === 'whois') {
      const ch = q.character;
      const clueMult = gUi.whoisClueStep === 1 ? 3 : (gUi.whoisClueStep === 2 ? 2 : 1);
      const potentialCoins = Math.round(10 * clueMult * diff.coinMult);
      const clueMeta = [
        { step: 1, title: 'Manh mối I', level: 'Khó', mult: '×3 Xu' },
        { step: 2, title: 'Manh mối II', level: 'Vừa', mult: '×2 Xu' },
        { step: 3, title: 'Manh mối III', level: 'Dễ', mult: '×1 Xu' }
      ];

      bodyHtml = `
        <div class="whois-header-bar">
          <span class="whois-prompt-title">🕯️ Nhân vật Kinh Thánh này là ai?</span>
          <span class="whois-reward-pill">Thưởng hiện tại: <b>×${clueMult} Xu</b> (+${potentialCoins} Xu)</span>
        </div>

        <div class="whois-cards-grid">
          ${clueMeta.map((cm, idx) => {
            const isOpen = gUi.whoisClueStep >= cm.step || gUi.locked;
            const isNextUnlock = !gUi.locked && cm.step === gUi.whoisClueStep + 1;
            const isCurrent = !gUi.locked && gUi.whoisClueStep === cm.step;
            if (isOpen) {
              return `
                <div class="whois-lantern-card revealed ${isCurrent ? 'current' : ''}">
                  <div class="wlc-top">
                    <span class="wlc-title">✦ ${cm.title} · ${cm.level}</span>
                    <span class="wlc-mult">${cm.mult}</span>
                  </div>
                  <p class="wlc-text">“${ctx.escapeHtml(ch.clues[idx])}”</p>
                </div>
              `;
            }
            return `
              <button type="button" class="whois-lantern-card locked ${isNextUnlock ? 'can-unlock' : ''}" ${isNextUnlock ? 'data-reveal-clue="1"' : 'disabled'}>
                <div class="wlc-top">
                  <span class="wlc-title">${cm.title} · ${cm.level}</span>
                  <span class="wlc-mult">${cm.mult}</span>
                </div>
                <div class="wlc-seal">
                  <span class="wlc-seal-icon">${isNextUnlock ? '🕯️' : '🔒'}</span>
                  <span class="wlc-seal-cta">${isNextUnlock ? `Chạm để thắp sáng (${cm.mult})` : 'Mở Manh mối II trước'}</span>
                </div>
              </button>
            `;
          }).join('')}
        </div>

        ${gUi.locked ? `
          <div class="whois-fact-box ${gUi.feedback === 'correct' ? 'ok' : 'miss'}">
            <strong>${gUi.feedback === 'correct' ? `✓ Chính xác (+${gUi.lastClueEarned} Xu)!` : '✗ Chưa đúng!'} Đáp án: ${ctx.escapeHtml(ch.name)}</strong>
            <span>${ctx.escapeHtml(ch.role)} · 📖 Tham khảo: <b>${ctx.escapeHtml(ch.ref)}</b></span>
          </div>
        ` : ''}

        ${q.hardcoreType ? `
          <div class="whois-hardcore-box">
            <div class="whb-head">
              <span>🔥 BẬC 4 TỐI THƯỢNG · TỰ GÕ TÊN NHÂN VẬT (GÕ KHÔNG DẤU VẪN NHẬN)</span>
              ${!gUi.locked ? `<button type="button" class="whb-hint-btn" id="whois-letter-hint-btn">${gUi.whoisHintShown ? `Khung chữ: ${ctx.escapeHtml(buildMaskedNameHint(ch.name))}` : '💡 Xem khung chữ cái đầu'}</button>` : ''}
            </div>
            <form id="whois-hardcore-form" class="whb-form">
              <input type="text" id="whois-hardcore-input" class="whb-input" placeholder="Gõ tên nhân vật (VD: moi-se, davit, menchixedec)..." autocomplete="off" ${gUi.locked ? 'disabled' : ''} />
              <button type="submit" class="btn btn-gold" ${gUi.locked ? 'disabled' : ''}>✓ Chốt đáp án</button>
            </form>
          </div>
        ` : `
          <div class="game-choices-grid ${q.choices.length >= 5 ? 'many-choices' : ''}">
            ${q.choices.map((opt, idx) => {
              let cls = '';
              if (gUi.locked) {
                if (opt === q.answer) cls = 'correct';
                else if (opt === gUi.pickedChoice) cls = 'wrong';
              }
              return `
                <button type="button" class="game-choice-btn ${cls}" data-game-choice="${ctx.escapeHtml(opt)}" ${gUi.locked ? 'disabled' : ''}>
                  <span class="choice-key">${letters[idx] || (idx + 1)}</span>
                  <span class="choice-label">${ctx.escapeHtml(opt)}</span>
                </button>
              `;
            }).join('')}
          </div>
        `}
      `;
    } else if (q.kind === 'timeline') {
      bodyHtml = LGK.gameTimeline ? LGK.gameTimeline.renderStage(ctx.escapeHtml, gUi, q) : '';
    } else {
      bodyHtml = `
        <div class="game-question-prompt">
          ${q.kind === 'blank' ? `<div class="game-q-ref">📖 ${ctx.escapeHtml(q.reference)}</div>` : ''}
          <div class="game-q-text">${q.promptHtml}</div>
        </div>

        <div class="game-choices-grid ${q.choices.length >= 5 ? 'many-choices' : ''}">
          ${q.choices.map((ch, idx) => {
            let cls = '';
            if (gUi.locked) {
              if (ch === q.answer) cls = 'correct';
              else if (ch === gUi.pickedChoice) cls = 'wrong';
            }
            return `
              <button type="button" class="game-choice-btn ${cls}" data-game-choice="${ctx.escapeHtml(ch)}" ${gUi.locked ? 'disabled' : ''}>
                <span class="choice-key">${letters[idx] || (idx + 1)}</span>
                <span class="choice-label">${ctx.escapeHtml(ch)}</span>
              </button>
            `;
          }).join('')}
        </div>
      `;
    }

    const compStateCls = gUi.feedback === 'correct'
      ? 'companion-happy'
      : (gUi.feedback === 'wrong' ? 'companion-encourage' : (gUi.combo >= 3 ? 'companion-glow' : ''));

    const isTl = gUi.mode === 'timeline';
    return `
      <div class="game-stage-bg game-stage-3d ${isTl ? 'mode-timeline' : ''}" style="position:relative;">
        <div class="game-stage-bg-layer" style="background-image:url('${stageBgUrl}');"></div>
        ${renderActiveEffectsOverlay()}
        <div class="game-stage-veil" style="position:relative; z-index:2;">
          <!-- Top Translucent RPG HUD -->
          <div class="game-hud">
            <button type="button" class="hud-back-btn" id="game-back-lobby-btn">← Rời màn</button>
            <div class="game-hud-center">
              <span class="hud-pill hud-diff">${ctx.escapeHtml(diff.short)} · ×${diff.coinMult}</span>
              ${!gUi.timelineSurvival ? progressDotsHtml : `<span class="hud-pill">🔥 Mốc ${(gUi.timelinePlaced || []).length}</span>`}
              ${gUi.mode === 'journey' || gUi.mode === 'whois' || gUi.mode === 'timeline'
                ? `<span class="hud-pill hud-hearts">${heartsHtml}</span>
                   ${diff.perQSec > 0 ? `<span class="hud-pill hud-timer">⏱ <b id="game-perq-timer">${gUi.qTimeLeft}s</b></span>` : ''}`
                : `<span class="hud-pill hud-timer">⏱ <b id="game-speed-timer">${gUi.timeLeft}s</b></span>`}
            </div>
            <div class="game-hud-right">
              ${gUi.combo >= 2 ? `<span class="hud-combo">🔥 ×${gUi.combo}</span>` : ''}
              <span class="hud-score hud-coin">🪙 +${gUi.coinsEarned}</span>
              <span class="hud-score">⭐ ${gUi.score}</span>
            </div>
          </div>

          ${gUi.mode === 'speed' ? `
            <div class="game-speed-track">
              <div class="game-speed-fill" id="game-speed-bar" style="width:${Math.min(100, Math.round((gUi.timeLeft / 60) * 100))}%;"></div>
            </div>
          ` : ''}

          ${!isTl ? '<div class="game-stage-spacer"></div>' : ''}

          <!-- Bảng Điều Khiển Game Kính Mờ + Nhân Vật Đồng Hành 3D kiểu Visual Novel -->
          <div class="game-console-wrap ${isTl ? 'tl-console-wide' : ''}">
            ${!isTl ? `
              <div class="game-vn-companion ${compStateCls}">
                <div class="game-companion-avatar-3d">
                  <img src="${COMPANION_IMG}" alt="Sứ giả Seed 3D" />
                </div>
                <div class="game-vn-speech">
                  <span class="companion-name">${ctx.escapeHtml(gUi.mode === 'whois' ? 'Sứ Giả Đèn Lồng' : sc.guide)}</span>
                  <p>${ctx.escapeHtml(getCompanionSpeech(q))}</p>
                </div>
                <span class="game-q-badge">${ctx.escapeHtml(q.badge)}</span>
              </div>
            ` : ''}

            <div class="game-paper-card game-paper-3d ${isTl ? 'tl-paper-wide' : ''} ${gUi.feedback === 'correct' ? 'card-glow-ok' : ''}">
              ${bodyHtml}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderSummary() {
    const sc = SCENES[gUi.sceneId] || SCENES[0];
    const stageBgUrl = gUi.mode === 'whois' ? WHOIS_BG : sc.bg;
    const won = gUi.mode === 'speed' ? gUi.correctCount > 0 : gUi.hearts > 0;
    const stats = getGameStats();

    return `
      <div class="game-stage-bg game-stage-3d" style="position:relative;">
        <div class="game-stage-bg-layer" style="background-image:url('${stageBgUrl}');"></div>
        ${renderActiveEffectsOverlay()}
        <div class="game-stage-veil" style="justify-content:center; position:relative; z-index:2;">
          <div class="game-summary-card">
            <div class="summary-companion-3d ${won ? 'companion-happy' : ''}">
              <img src="${COMPANION_IMG}" alt="Sứ giả Đóng Ấn 3D" />
            </div>
            <div class="summary-emblem">${won ? '🏆' : '🌱'}</div>
            <h2>${gUi.mode === 'speed'
              ? 'Hết 60 Giây — Rất Ấn Tượng!'
              : (gUi.mode === 'whois'
                  ? (won ? 'Xuất Sắc — Hoàn Thành Đoán Nhân Vật!' : 'Cố Lên Nhé — Thử Lại Đoán Nhân Vật!')
                  : (gUi.mode === 'timeline'
                      ? (won ? 'Xuất Sắc — Chinh Phục Dòng Thời Gian!' : 'Cố Lên Nhé — Xếp Lại Dòng Thời Gian!')
                      : (won ? `Hoàn Thành ${ctx.escapeHtml(sc.name)}!` : 'Cố Lên Nhé — Thử Lại Nào!')))}</h2>
            <p>Bạn vừa nhận được <strong style="color:#9e7b2f;">+${gUi.coinsEarned} Xu</strong> (Tổng hiện có: <strong>${stats.gameCoins.toLocaleString('vi-VN')} Xu</strong>).</p>

            <div class="summary-stats-row">
              <div class="sum-box"><strong>🪙 +${gUi.coinsEarned}</strong><span>Xu kiếm được</span></div>
              <div class="sum-box"><strong>${gUi.score}</strong><span>Điểm đạt được</span></div>
              <div class="sum-box"><strong>${gUi.correctCount}/${Math.max(1, gUi.totalAnswered)}</strong><span>Chính xác</span></div>
              <div class="sum-box"><strong>×${Math.max(1, gUi.maxCombo)}</strong><span>Combo cao nhất</span></div>
            </div>

            <div class="summary-actions">
              <button type="button" class="btn btn-secondary" id="game-sum-lobby">Về sảnh</button>
              <button type="button" class="btn btn-secondary" id="game-sum-shop">🛍 Vào Cửa hàng</button>
              <button type="button" class="btn btn-gold" id="game-sum-replay">Chơi lại ↻</button>
              ${gUi.mode === 'journey' && won ? `
                <button type="button" class="btn btn-primary" id="game-sum-next">Chặng tiếp →</button>
              ` : ''}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function render() {
    const container = document.getElementById('view-game');
    if (!container || !ctx) return;

    if (gUi.screen === 'playing') container.innerHTML = renderPlaying();
    else if (gUi.screen === 'summary') container.innerHTML = renderSummary();
    else if (gUi.screen === 'shop') container.innerHTML = renderShop();
    else container.innerHTML = renderLobby();

    wireEvents(container);
  }

  function wireEvents(container) {
    document.getElementById('game-sound-toggle')?.addEventListener('click', () => {
      gUi.soundOn = !gUi.soundOn;
      if (gUi.soundOn) playSfx('correct');
      render();
    });

    document.getElementById('game-open-shop-btn')?.addEventListener('click', () => {
      gUi.screen = 'shop';
      render();
    });

    document.getElementById('game-shop-back-btn')?.addEventListener('click', () => {
      gUi.screen = 'lobby';
      render();
    });

    container.querySelectorAll('[data-set-diff]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextLv = Number(btn.dataset.setDiff) || 1;
        if (nextLv === gUi.difficulty) return;
        gUi.difficulty = nextLv;
        const curDiff = getCurrentDiff();
        const segBar = document.getElementById('game-diff-seg-bar');
        if (segBar) {
          // Cập nhật in-place để pill indicator trượt mượt bằng CSS transition
          segBar.style.setProperty('--diff-idx', String(nextLv - 1));
          segBar.setAttribute('data-level', String(nextLv));
          segBar.querySelectorAll('[data-set-diff]').forEach((b) => {
            const isAct = Number(b.dataset.setDiff) === nextLv;
            b.classList.toggle('active', isAct);
            b.setAttribute('aria-checked', isAct ? 'true' : 'false');
          });
          const nameEl = document.getElementById('diff-active-name');
          const descEl = document.getElementById('diff-active-desc');
          const badgeEl = document.getElementById('diff-reward-badge');
          if (nameEl) nameEl.textContent = curDiff.name;
          if (descEl) descEl.textContent = curDiff.desc;
          if (badgeEl) badgeEl.textContent = `Thưởng ×${curDiff.coinMult} Xu · ${curDiff.hearts} tim`;

          // Nếu đang ở sảnh chính thì cập nhật số Xu/câu trên 4 thẻ Bento mà không phá DOM
          if (gUi.lobbyTab === 'home') {
            const jRew = container.querySelector('.poster-journey .gp-reward');
            const jDesc = container.querySelector('.poster-journey .gp-bottom p');
            const sRew = container.querySelector('.poster-speed .gp-reward');
            const tRew = container.querySelector('.poster-timeline .gp-reward');
            if (jRew) jRew.textContent = `+${curDiff.clearBonus} Xu`;
            if (jDesc) jDesc.textContent = `Đi qua 4 khung cảnh màu nước Ghibli 3D, vượt ${curDiff.questions} câu hỏi mỗi chặng để chinh phục vườn Lời Chúa.`;
            if (sRew) sRew.textContent = `×${curDiff.coinMult} Xu`;
            if (tRew) tRew.textContent = `${getTimelineTargetCount(curDiff)} thẻ · ×${curDiff.coinMult} Xu`;
            return;
          }
          // Nếu đang ở màn hình con, đợi 220ms cho pill trượt xong rồi mới cập nhật panel con
          setTimeout(() => render(), 240);
          return;
        }
        render();
      });
    });

    container.querySelectorAll('[data-buy-fx]').forEach((btn) => {
      btn.addEventListener('click', () => buyOrToggleEffect(btn.dataset.buyFx));
    });

    container.querySelectorAll('[data-buy-title]').forEach((btn) => {
      btn.addEventListener('click', () => buyOrEquipShopTitle(btn.dataset.buyTitle));
    });

    container.querySelectorAll('[data-lobby-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextTab = btn.dataset.lobbyTab;
        if (nextTab && nextTab !== gUi.lobbyTab) {
          gUi.lobbyTab = nextTab;
          render();
        }
      });
    });

    document.getElementById('game-topic-select')?.addEventListener('change', (e) => {
      gUi.topicFilter = e.target.value;
    });

    document.getElementById('game-start-speed-btn')?.addEventListener('click', () => {
      startRun('speed', gUi.sceneId);
    });

    document.getElementById('game-whois-filter')?.addEventListener('change', (e) => {
      gUi.whoisFilter = e.target.value;
    });

    document.getElementById('game-start-whois-btn')?.addEventListener('click', () => {
      startRun('whois', 2);
    });

    document.getElementById('game-timeline-filter')?.addEventListener('change', (e) => {
      gUi.timelineFilter = e.target.value;
    });

    document.getElementById('game-timeline-survival')?.addEventListener('change', (e) => {
      gUi.timelineSurvival = !!e.target.checked;
      render();
    });

    document.getElementById('game-start-timeline-btn')?.addEventListener('click', () => {
      startRun('timeline', 1);
    });

    container.querySelectorAll('[data-tl-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!gUi.locked) placeTimelineCard(Number(btn.dataset.tlSlot));
      });
    });

    if (LGK.gameTimeline && typeof LGK.gameTimeline.wireDragAndDrop === 'function') {
      LGK.gameTimeline.wireDragAndDrop(gUi, placeTimelineCard);
    }

    container.querySelectorAll('[data-reveal-clue]').forEach((btn) => {
      btn.addEventListener('click', () => revealNextWhoisClue());
    });

    container.querySelectorAll('[data-play-scene]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        startRun('journey', Number(el.dataset.playScene));
      });
    });

    document.getElementById('game-back-lobby-btn')?.addEventListener('click', () => {
      stopAllTimers();
      stopWhoisBgm(true);
      gUi.screen = 'lobby';
      render();
    });

    container.querySelectorAll('[data-game-choice]').forEach((btn) => {
      btn.addEventListener('click', () => handleChoiceAnswer(btn.dataset.gameChoice));
    });

    const hcForm = document.getElementById('whois-hardcore-form');
    const hcInput = document.getElementById('whois-hardcore-input');
    if (hcInput && !gUi.locked) {
      setTimeout(() => hcInput.focus(), 30);
    }
    hcForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (gUi.locked || !gUi.currentQ) return;
      const raw = (hcInput ? hcInput.value : '').trim();
      if (!raw) return;
      const isOk = matchWhoisTypedAnswer(raw, gUi.currentQ.answer);
      handleChoiceAnswer(isOk ? gUi.currentQ.answer : raw);
    });
    document.getElementById('whois-letter-hint-btn')?.addEventListener('click', () => {
      if (gUi.locked || gUi.whoisHintShown) return;
      gUi.whoisHintShown = true;
      render();
    });

    container.querySelectorAll('[data-match-left]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (gUi.locked) return;
        gUi.matchLeftSel = btn.dataset.matchLeft;
        render();
      });
    });

    container.querySelectorAll('[data-match-right]').forEach((btn) => {
      btn.addEventListener('click', () => handleMatchRightClick(btn.dataset.matchRight));
    });

    document.getElementById('game-sum-lobby')?.addEventListener('click', () => {
      stopWhoisBgm(true);
      gUi.screen = 'lobby';
      render();
    });
    document.getElementById('game-sum-shop')?.addEventListener('click', () => {
      stopWhoisBgm(true);
      gUi.screen = 'shop';
      render();
    });
    document.getElementById('game-sum-replay')?.addEventListener('click', () => {
      startRun(gUi.mode, gUi.sceneId);
    });
    document.getElementById('game-sum-next')?.addEventListener('click', () => {
      startRun('journey', (gUi.sceneId + 1) % SCENES.length);
    });
  }

  function trySecretCommand(rawInput) {
    if (!ctx) return false;
    const text = String(rawInput || '').trim();
    if (!text.startsWith('\\')) return false;

    const stats = getGameStats();

    // \coin10000 hoặc \coin 10000 -> cộng thêm Xu
    const addMatch = text.match(/^\\coin\s*(\d+)$/i);
    if (addMatch) {
      const amount = Math.min(999999999, Math.max(1, parseInt(addMatch[1], 10) || 0));
      stats.gameCoins = Math.min(999999999, (Number(stats.gameCoins) || 0) + amount);
      ctx.persist();
      playSfx('buy');
      ctx.showToast(`🪙 Đã cộng +${amount.toLocaleString('vi-VN')} Xu! (Tổng: ${stats.gameCoins.toLocaleString('vi-VN')} Xu)`);
      return true;
    }

    // \setcoin50000 -> đặt số dư Xu chính xác
    const setMatch = text.match(/^\\setcoin\s*(\d+)$/i);
    if (setMatch) {
      const val = Math.min(999999999, Math.max(0, parseInt(setMatch[1], 10) || 0));
      stats.gameCoins = val;
      ctx.persist();
      playSfx('buy');
      ctx.showToast(`🪙 Đã đặt số dư Xu thành ${val.toLocaleString('vi-VN')} Xu!`);
      return true;
    }

    // \resetcoin -> đặt Xu về 0
    if (/^\\resetcoin$/i.test(text)) {
      stats.gameCoins = 0;
      ctx.persist();
      ctx.showToast('🪙 Đã đặt lại số dư Xu về 0.');
      return true;
    }

    // \unlockfx -> mở khóa & bật cả 3 hiệu ứng Ghibli
    if (/^\\unlockfx$/i.test(text)) {
      SHOP_EFFECTS.forEach((fx) => {
        if (!stats.ownedEffects.includes(fx.id)) stats.ownedEffects.push(fx.id);
        if (!stats.activeEffects.includes(fx.id)) stats.activeEffects.push(fx.id);
      });
      ctx.persist();
      syncGlobalDarkEffects();
      playSfx('win');
      ctx.showToast('✨ Đã mở khóa & bật cả 3 hiệu ứng Ghibli!');
      return true;
    }

    // \unlocktitles -> mở khóa toàn bộ danh hiệu (gồm cả 10 danh hiệu Cửa hàng)
    if (/^\\unlocktitles$/i.test(text)) {
      const all = (LGK.titles && LGK.titles.TITLES) || [];
      const now = new Date().toISOString();
      all.forEach((t) => {
        if (!stats.unlockedTitles[t.id]) stats.unlockedTitles[t.id] = now;
      });
      ctx.persist();
      playSfx('win');
      ctx.showToast(`🏆 Đã mở khóa toàn bộ ${all.length} danh hiệu!`);
      return true;
    }

    return false;
  }

  function init(appContext) {
    ctx = appContext;
    syncGlobalDarkEffects();
  }

  LGK.gameMode = {
    init,
    render,
    syncGlobalDarkEffects,
    trySecretCommand,
    openShop: () => {
      stopAllTimers();
      gUi.screen = 'shop';
      render();
    },
    stop: () => {
      stopAllTimers();
      stopWhoisBgm(false);
      if (gUi.screen === 'playing') gUi.screen = 'lobby';
    }
  };
})(window);
