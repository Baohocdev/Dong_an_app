(function (global) {
  'use strict';

  const LGK = (global.LGK = global.LGK || {});

  // Bảng viết tắt & bí danh thông minh cho toàn bộ 66 sách Kinh Thánh (tiếng Việt + tiếng Anh)
  const BOOK_ALIASES = {
    0: ['sangtheky', 'sangthe', 'sang', 'stk', 'st', 'gen', 'ge', 'genesis'],
    1: ['xuatediptoky', 'xuatedipto', 'xuat', 'xe', 'xu', 'ex', 'exo', 'exod', 'exodus'],
    2: ['leviky', 'levi', 'lv', 'le', 'lev', 'leviticus'],
    3: ['dansoky', 'danso', 'ds', 'dan', 'num', 'nu', 'numbers'],
    4: ['phuctruyenluatleky', 'phuctruyen', 'ptl', 'pt', 'phuc', 'deut', 'dt', 'deu'],
    5: ['giosue', 'gs', 'gio', 'jos', 'josh', 'joshua'],
    6: ['cacquanxet', 'quanxet', 'qx', 'cqx', 'judg', 'jdg', 'judges'],
    7: ['ruto', 'rt', 'ru', 'rut', 'ruth'],
    8: ['1samuen', '1sam', '1sm', '1sa', '1s', 'isam'],
    9: ['2samuen', '2sam', '2sm', '2sa', '2s', 'iisam'],
    10: ['1cacvua', '1vua', '1cv', '1v', '1ki', '1kgs', '1kings'],
    11: ['2cacvua', '2vua', '2cv', '2v', '2ki', '2kgs', '2kings'],
    12: ['1suky', '1sk', '1su', '1ch', '1chr', '1chron'],
    13: ['2suky', '2sk', '2su', '2ch', '2chr', '2chron'],
    14: ['exora', 'exr', 'ezr', 'ezra'],
    15: ['nehemi', 'nhm', 'ne', 'neh', 'nehemiah'],
    16: ['exote', 'ext', 'est', 'esth', 'esther'],
    17: ['giop', 'gp', 'job', 'jb'],
    18: ['thithien', 'thi', 'tt', 'tv', 'th', 'thanhvinh', 'ps', 'psa', 'psalm', 'psalms'],
    19: ['chamngon', 'cham', 'cn', 'ch', 'pr', 'pro', 'prov', 'proverbs'],
    20: ['truyendao', 'td', 'truyen', 'ec', 'ecc', 'eccl'],
    21: ['nhaca', 'nc', 'nha', 'song', 'sos', 'ss', 'cant'],
    22: ['esai', 'es', 'is', 'isa', 'isaiah'],
    23: ['gieremi', 'gr', 'gie', 'jer', 'je', 'jeremiah'],
    24: ['cathuong', 'ct', 'ca', 'lam', 'la'],
    25: ['exechien', 'exc', 'ez', 'eze', 'ezek', 'ezekiel'],
    26: ['danien', 'dn', 'da', 'dan', 'daniel'],
    27: ['ose', 'os', 'ho', 'hos', 'hosea'],
    28: ['gioen', 'ge', 'jl', 'joe', 'joel'],
    29: ['amot', 'am', 'amo', 'amos'],
    30: ['apdia', 'ad', 'ap', 'ob', 'oba', 'obad'],
    31: ['giona', 'gna', 'jon', 'jnh', 'jonah'],
    32: ['miche', 'mc', 'mi', 'mic', 'micah'],
    33: ['nahum', 'nh', 'na', 'nah', 'nam'],
    34: ['habacuc', 'hbc', 'hab', 'hb'],
    35: ['sophoni', 'sp', 'so', 'zep', 'zeph'],
    36: ['aghe', 'ag', 'hg', 'hag'],
    37: ['xachari', 'xc', 'xa', 'zec', 'zech'],
    38: ['malachi', 'ml', 'mal'],
    39: ['mathio', 'math', 'mat', 'mt', 'mth', 'matt', 'matthew'],
    40: ['mac', 'mc', 'mk', 'mr', 'mar', 'mark'],
    41: ['luca', 'lc', 'lu', 'lk', 'luk', 'luke'],
    42: ['giang', 'gn', 'gi', 'g', 'jn', 'joh', 'john'],
    43: ['congvucacsudo', 'congvu', 'cv', 'cong', 'ac', 'act', 'acts'],
    44: ['roma', 'rm', 'ro', 'rom', 'romans'],
    45: ['1corinhto', '1cor', '1co', '1cr', '1c', 'ico', '1corinthians'],
    46: ['2corinhto', '2cor', '2co', '2cr', '2c', 'iico', '2corinthians'],
    47: ['galati', 'gl', 'ga', 'gal', 'galatians'],
    48: ['epheso', 'ep', 'eph', 'ephesians'],
    49: ['philip', 'pl', 'ph', 'php', 'phil', 'philippians'],
    50: ['colose', 'cl', 'co', 'col', 'colossians'],
    51: ['1tesalonica', '1tes', '1te', '1ts', '1th', '1thess'],
    52: ['2tesalonica', '2tes', '2te', '2ts', '2th', '2thess'],
    53: ['1timothe', '1tim', '1ti', '1tm', '1t'],
    54: ['2timothe', '2tim', '2ti', '2tm', '2t'],
    55: ['tit', 'tt', 'ti', 'titus'],
    56: ['philemon', 'plm', 'phm', 'phlm'],
    57: ['heboro', 'hb', 'he', 'heb', 'hebrews'],
    58: ['giaco', 'gc', 'gia', 'ja', 'jas', 'jam', 'james'],
    59: ['1phiero', '1phi', '1pr', '1ph', '1pe', '1pet', '1p'],
    60: ['2phiero', '2phi', '2pr', '2ph', '2pe', '2pet', '2p'],
    61: ['1giang', '1gn', '1gi', '1g', '1jn', '1jo', '1john'],
    62: ['2giang', '2gn', '2gi', '2g', '2jn', '2jo', '2john'],
    63: ['3giang', '3gn', '3gi', '3g', '3jn', '3jo', '3john'],
    64: ['giude', 'gd', 'ju', 'jud', 'jude'],
    65: ['khaihuyen', 'khai', 'kh', 'rev', 're', 'apoc']
  };

  const QUICK_EXAMPLES = [
    { query: 'math5,10', label: 'math5,10' },
    { query: 'gn3,16', label: 'gn3,16' },
    { query: 'pl4,6-7', label: 'pl4,6-7' },
    { query: 'tv23,1', label: 'tv23,1' },
    { query: '1cor13,4', label: '1cor13,4' },
    { query: 'rm8,28', label: 'rm8,28' }
  ];

  let ctx = null;
  let reqSeq = 0;
  let searchDebounce = null;

  const qsUi = {
    query: '',
    refItems: [],
    textItems: [],
    activeIndex: 0,
    isSearching: false
  };

  function stripToCompact(str) {
    if (!str) return '';
    let s = str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    s = s.replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase();
    return s.replace(/[^a-z0-9]/g, '');
  }

  function normalizeSpaces(str) {
    if (!str) return '';
    let s = str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    s = s.replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase();
    return s.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function scoreBookMatch(bookQuery, book) {
    const compactQ = stripToCompact(bookQuery);
    if (!compactQ) return 0;

    const aliases = BOOK_ALIASES[book.id] || [];
    const nameCompact = stripToCompact(book.name);
    const nameSpaced = normalizeSpaces(book.name);
    const initials = nameSpaced
      .split(' ')
      .map((w) => w[0] || '')
      .join('');

    let best = 0;

    // 1. Khớp chính xác alias hoặc tên sách
    if (nameCompact === compactQ) best = Math.max(best, 120);
    if (aliases.includes(compactQ)) best = Math.max(best, 115);

    // 2. Khớp tiền tố tên sách hoặc alias (ví dụ: 'math' -> 'mathio')
    if (nameCompact.startsWith(compactQ)) {
      best = Math.max(best, 100 - Math.min(20, nameCompact.length - compactQ.length));
    }
    for (let i = 0; i < aliases.length; i++) {
      const al = aliases[i];
      if (al.startsWith(compactQ)) {
        best = Math.max(best, 96 - Math.min(18, al.length - compactQ.length));
      } else if (compactQ.startsWith(al) && al.length >= 2) {
        // Trường hợp gõ dài hơn alias ngắn (ít gặp)
        best = Math.max(best, 60);
      }
    }

    // 3. Khớp chữ cái đầu của từng từ
    if (initials && initials.startsWith(compactQ)) {
      best = Math.max(best, 84);
    }

    // 4. Khớp chuỗi con (ví dụ 'rinh' -> '1corinhto')
    if (best === 0 && compactQ.length >= 2 && nameCompact.includes(compactQ)) {
      best = Math.max(best, 55);
    }

    // 5. Khớp subsequence mờ (ví dụ 'mto' -> 'mathio')
    if (best === 0 && compactQ.length >= 2) {
      let qi = 0;
      for (let i = 0; i < nameCompact.length && qi < compactQ.length; i++) {
        if (nameCompact[i] === compactQ[qi]) qi++;
      }
      if (qi === compactQ.length) {
        best = Math.max(best, 42 - Math.min(15, nameCompact.length - compactQ.length));
      }
    }

    return best;
  }

  /**
   * Phân tích chuỗi gõ nhanh thành (phần tên sách, chương, câu đầu, câu cuối).
   * Hỗ trợ: "math5,10", "math 5:10", "math5.10-12", "1cor13,4", "gn3 16", "tv23", "math"
   */
  function parseReferenceInput(rawInput) {
    const trimmed = (rawInput || '').trim();
    if (!trimmed) return null;

    // Tách phần đầu là tên sách (có thể bắt đầu bằng 1/2/3), theo sau tùy chọn là số chương và câu
    const m = trimmed.match(
      /^([123]?\s*[a-zA-ZÀ-ỹĐđ][a-zA-ZÀ-ỹĐđ\s\-]*?)(?:\s*(\d+)(?:\s*[,:.\s]\s*(\d+)(?:\s*[-–]\s*(\d+))?)?)?$/
    );
    if (!m) return null;

    const bookPart = (m[1] || '').trim();
    if (!bookPart) return null;

    const chapter = m[2] ? parseInt(m[2], 10) : null;
    const verseStart = m[3] ? parseInt(m[3], 10) : null;
    const verseEnd = m[4] ? parseInt(m[4], 10) : null;

    const books = LGK.bibleIndex || [];
    const scored = [];
    for (let i = 0; i < books.length; i++) {
      const b = books[i];
      const sc = scoreBookMatch(bookPart, b);
      if (sc > 0) {
        // Ưu tiên sách có số chương hợp lệ với số người dùng gõ
        let bonus = 0;
        if (chapter !== null) {
          if (chapter >= 1 && chapter <= b.chapterCount) bonus = 18;
          else bonus = -50;
        }
        if (sc + bonus > 15) {
          scored.push({ book: b, score: sc + bonus });
        }
      }
    }

    scored.sort((a, b) => b.score - a.score || a.book.id - b.book.id);
    return {
      bookPart,
      chapter,
      verseStart,
      verseEnd,
      matches: scored.slice(0, 6)
    };
  }

  function getRecentSearches() {
    const st = ctx ? ctx.getState() : null;
    if (!st || !st.settings) return [];
    return Array.isArray(st.settings.recentQuickSearches) ? st.settings.recentQuickSearches : [];
  }

  function saveRecentSearch(item) {
    if (!ctx || !item || !item.reference) return;
    const st = ctx.getState();
    if (!st.settings) return;
    const list = Array.isArray(st.settings.recentQuickSearches) ? st.settings.recentQuickSearches : [];
    const filtered = list.filter((x) => x.reference !== item.reference);
    filtered.unshift({
      bookId: item.bookId,
      chapter: item.chapter,
      verseStart: item.verseStart || 1,
      verseEnd: item.verseEnd || item.verseStart || 1,
      reference: item.reference,
      text: (item.text || '').slice(0, 140)
    });
    st.settings.recentQuickSearches = filtered.slice(0, 8);
    ctx.persist();
  }

  function getAllVisibleItems() {
    return [...qsUi.refItems, ...qsUi.textItems];
  }

  function runQuickQuery(rawQuery) {
    qsUi.query = rawQuery;
    qsUi.activeIndex = 0;
    const trimmed = rawQuery.trim();
    const mySeq = ++reqSeq;

    clearTimeout(searchDebounce);

    if (!trimmed) {
      qsUi.refItems = [];
      qsUi.textItems = [];
      qsUi.isSearching = false;
      renderResultsOnly();
      return;
    }

    const parsed = parseReferenceInput(trimmed);
    const api = global.pywebview && global.pywebview.api;

    // 1. Tra cứu tham chiếu tức thì (ví dụ math5,10 -> Ma-thi-ơ 5:10)
    if (parsed && parsed.matches.length > 0) {
      const requests = parsed.matches.map((m) => ({
        bookId: m.book.id,
        chapter: parsed.chapter ? Math.max(1, Math.min(m.book.chapterCount, parsed.chapter)) : 1,
        verseStart: parsed.verseStart,
        verseEnd: parsed.verseEnd
      }));

      // Hiển thị gợi ý tức thì ngay cả trước khi backend trả nguyên văn (0ms)
      qsUi.refItems = parsed.matches.map((m, idx) => {
        const ch = requests[idx].chapter;
        const vs = requests[idx].verseStart;
        const ve = requests[idx].verseEnd;
        const ref = vs
          ? (ve && ve > vs ? `${m.book.name} ${ch}:${vs}-${ve}` : `${m.book.name} ${ch}:${vs}`)
          : (parsed.chapter ? `${m.book.name} ${ch}` : `${m.book.name} (${m.book.chapterCount} chương)`);
        return {
          kind: 'ref',
          bookId: m.book.id,
          bookName: m.book.name,
          chapter: ch,
          verseStart: vs || 1,
          verseEnd: ve || vs || 1,
          isChapterOnly: !vs,
          reference: ref,
          text: ''
        };
      });
      renderResultsOnly();

      if (api && typeof api.quick_lookup_verses === 'function') {
        api.quick_lookup_verses(requests).then((res) => {
          if (mySeq !== reqSeq) return;
          if (res && Array.isArray(res.items)) {
            qsUi.refItems = res.items.map((it) => ({ ...it, kind: 'ref' }));
            renderResultsOnly();
          }
        }).catch(() => {});
      }
    } else {
      qsUi.refItems = [];
    }

    // 2. Nếu người dùng gõ từ khóa nội dung (không có số địa chỉ) hoặc không khớp sách nào -> tìm toàn văn 1925
    const hasDigits = /\d/.test(trimmed);
    const shouldFullText = (!hasDigits && trimmed.length >= 2) || (qsUi.refItems.length === 0 && trimmed.length >= 2);

    if (shouldFullText) {
      // Tìm trước trong Thư viện câu gốc cá nhân (0ms)
      const st = ctx ? ctx.getState() : null;
      const qNorm = LGK.vi.normalizeVietnamese(trimmed);
      const localHits = [];
      if (st && Array.isArray(st.verses)) {
        for (let i = 0; i < st.verses.length && localHits.length < 5; i++) {
          const v = st.verses[i];
          if (
            LGK.vi.normalizeVietnamese(v.text).includes(qNorm) ||
            LGK.vi.normalizeVietnamese(v.reference).includes(qNorm)
          ) {
            localHits.push({
              kind: 'library',
              verseId: v.id,
              reference: v.reference,
              text: v.text,
              topic: v.topic
            });
          }
        }
      }
      qsUi.textItems = localHits;
      qsUi.isSearching = Boolean(api && typeof api.search_bible === 'function');
      renderResultsOnly();

      if (api && typeof api.search_bible === 'function') {
        searchDebounce = setTimeout(() => {
          api.search_bible(trimmed, 18).then((res) => {
            if (mySeq !== reqSeq) return;
            qsUi.isSearching = false;
            const hits = (res && res.results) || [];
            const mapped = hits.map((h) => ({
              kind: 'bible-text',
              bookId: h.bookId,
              bookName: h.bookName,
              chapter: h.chapter,
              verseStart: h.verse,
              verseEnd: h.verse,
              reference: `${h.bookName} ${h.chapter}:${h.verse}`,
              text: h.text
            }));
            qsUi.textItems = mapped.length > 0 ? mapped : localHits;
            renderResultsOnly();
          }).catch(() => {
            if (mySeq !== reqSeq) return;
            qsUi.isSearching = false;
            renderResultsOnly();
          });
        }, 120);
      }
    } else {
      qsUi.textItems = [];
      qsUi.isSearching = false;
      renderResultsOnly();
    }
  }

  function openItemInBible(item) {
    if (!item || !ctx) return;
    if (typeof item.bookId === 'number') {
      saveRecentSearch(item);
      runQuickQuery('');
      ctx.openBibleAt(item.bookId, item.chapter || 1, item.verseStart || 1);
    } else if (item.verseId) {
      runQuickQuery('');
      ctx.openPracticeForVerse(item.verseId);
    }
  }

  function copyVerseItem(item) {
    if (!item) return;
    const payload = item.text ? `${item.reference} — “${item.text}”` : item.reference;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(payload).then(() => {
        ctx.showToast(`Đã sao chép ${item.reference}`);
      }).catch(() => {});
    }
  }

  function renderResultCard(item, globalIdx) {
    const isActive = globalIdx === qsUi.activeIndex;
    const badge = item.kind === 'ref'
      ? (item.isChapterOnly ? `Chương · ${item.verseCount || ''} câu` : 'Gợi ý chính xác')
      : (item.kind === 'library' ? 'Thư viện của bạn' : 'Kinh Thánh 1925');

    return `
      <div class="qs-result-card ${isActive ? 'active' : ''}" data-qs-idx="${globalIdx}">
        <div class="qs-result-main">
          <div class="qs-result-head">
            <strong class="qs-result-ref">${ctx.escapeHtml(item.reference)}</strong>
            <span class="qs-result-badge ${item.kind === 'ref' ? 'badge-ref' : ''}">${ctx.escapeHtml(badge)}</span>
          </div>
          <p class="qs-result-text">
            ${item.text
              ? `“${ctx.escapeHtml(item.text)}”`
              : `<span style="color:var(--text-muted); font-style:italic;">Nhấn Enter để mở ngay trong sách Kinh Thánh 1925...</span>`}
          </p>
        </div>
        <div class="qs-result-actions">
          ${typeof item.bookId === 'number' ? `
            <button type="button" class="btn btn-primary btn-sm" data-qs-open="${globalIdx}" title="Mở đúng trang trong Kinh Thánh (Enter)">Mở sách</button>
          ` : `
            <button type="button" class="btn btn-primary btn-sm" data-qs-open="${globalIdx}">Luyện tập</button>
          `}
          ${item.text && !item.isChapterOnly && item.kind !== 'library' ? `
            <button type="button" class="btn btn-gold btn-sm" data-qs-add="${globalIdx}" title="Thêm vào Thư viện học thuộc">+ Học thuộc</button>
          ` : ''}
          ${item.text ? `
            <button type="button" class="btn btn-secondary btn-sm" data-qs-speak="${globalIdx}" title="Nghe đọc câu này">Nghe</button>
            <button type="button" class="btn btn-secondary btn-sm" data-qs-copy="${globalIdx}" title="Sao chép câu gốc">Chép</button>
          ` : ''}
        </div>
      </div>
    `;
  }

  function buildResultsHtml() {
    const trimmed = qsUi.query.trim();
    const allItems = getAllVisibleItems();

    if (!trimmed) {
      const recents = getRecentSearches();
      return `
        <div class="qs-empty-panel">
          <div class="qs-examples-block">
            <div class="qs-section-label">Thử gõ siêu nhanh (không cần dấu, không cần dấu hai chấm)</div>
            <div class="qs-example-chips">
              ${QUICK_EXAMPLES.map((ex) => `
                <button type="button" class="qs-example-chip" data-qs-example="${ex.query}">
                  <code>${ex.label}</code>
                </button>
              `).join('')}
            </div>
            <p class="qs-tip-line">
              Mẹo: Gõ <strong>math5,10</strong> → Ma-thi-ơ 5:10 · <strong>pl4,6-7</strong> → Phi-líp 4:6-7 · <strong>1cor13,4</strong> → 1 Cô-rinh-tô 13:4 · hoặc gõ từ khóa như <strong>chăn giữ</strong>, <strong>bình an</strong>.
            </p>
          </div>

          ${recents.length > 0 ? `
            <div class="qs-recents-block">
              <div class="qs-section-label">Tra cứu gần đây</div>
              <div class="qs-recents-grid">
                ${recents.map((r, i) => `
                  <button type="button" class="qs-recent-card" data-qs-recent="${i}">
                    <strong>${ctx.escapeHtml(r.reference)}</strong>
                    <span>${ctx.escapeHtml(r.text || '')}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      `;
    }

    if (allItems.length === 0) {
      return `
        <div class="qs-no-result">
          ${qsUi.isSearching
            ? 'Đang tìm trong 31.102 câu Kinh Thánh 1925...'
            : `Chưa thấy kết quả cho “<strong>${ctx.escapeHtml(trimmed)}</strong>”. Hãy thử gõ dạng <code>math5,10</code>, <code>gn3 16</code> hoặc từ khóa ngắn hơn.`}
        </div>
      `;
    }

    let idx = 0;
    let html = '';
    if (qsUi.refItems.length > 0) {
      html += `<div class="qs-section-label">Gợi ý địa chỉ câu gốc (${qsUi.refItems.length})</div>`;
      html += `<div class="qs-results-list">`;
      qsUi.refItems.forEach((item) => {
        html += renderResultCard(item, idx++);
      });
      html += `</div>`;
    }

    if (qsUi.textItems.length > 0) {
      html += `<div class="qs-section-label" style="margin-top:16px;">Khớp theo nội dung (${qsUi.textItems.length})</div>`;
      html += `<div class="qs-results-list">`;
      qsUi.textItems.forEach((item) => {
        html += renderResultCard(item, idx++);
      });
      html += `</div>`;
    }

    return html;
  }

  function renderResultsOnly() {
    const slot = document.getElementById('qs-results-slot');
    if (!slot) return;
    slot.innerHTML = buildResultsHtml();
    wireResultEvents();
  }

  function wireResultEvents() {
    const allItems = getAllVisibleItems();

    document.querySelectorAll('[data-qs-example]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const q = btn.dataset.qsExample;
        const input = document.getElementById('qs-main-input');
        if (input) {
          input.value = q;
          input.focus();
        }
        runQuickQuery(q);
      });
    });

    document.querySelectorAll('[data-qs-recent]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const recents = getRecentSearches();
        const item = recents[Number(btn.dataset.qsRecent)];
        if (item) openItemInBible(item);
      });
    });

    document.querySelectorAll('[data-qs-idx]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        const i = Number(card.dataset.qsIdx);
        qsUi.activeIndex = i;
        if (allItems[i]) openItemInBible(allItems[i]);
      });
    });

    document.querySelectorAll('[data-qs-open]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = allItems[Number(btn.dataset.qsOpen)];
        if (item) openItemInBible(item);
      });
    });

    document.querySelectorAll('[data-qs-add]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = allItems[Number(btn.dataset.qsAdd)];
        if (item && item.text) {
          ctx.addVerseFromBible(item.reference, item.text);
        }
      });
    });

    document.querySelectorAll('[data-qs-speak]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = allItems[Number(btn.dataset.qsSpeak)];
        if (item && item.text) {
          ctx.speakVerse({
            id: `qs-${item.bookId ?? 'lib'}-${item.chapter ?? 0}-${item.verseStart ?? 0}`,
            reference: item.reference,
            text: item.text
          });
        }
      });
    });

    document.querySelectorAll('[data-qs-copy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = allItems[Number(btn.dataset.qsCopy)];
        if (item) copyVerseItem(item);
      });
    });
  }

  function render() {
    const container = document.getElementById('view-quicksearch');
    if (!container || !ctx) return;

    const st = ctx.getState();
    const startEnabled = Boolean(st && st.settings && st.settings.startWithQuickSearch);

    container.innerHTML = `
      <div class="qs-shell">
        <div class="qs-hero">
          <div class="qs-hero-top">
            <div>
              <h2 class="page-title">Tìm nhanh câu gốc</h2>
              <p class="page-subtitle">Gõ vài ký tự viết tắt như <strong>math5,10</strong>, <strong>gn3,16</strong>, <strong>pl4,6-7</strong> hoặc gõ từ khóa để tra tức thì trong 31.102 câu Kinh Thánh 1925.</p>
            </div>
            <label class="qs-startup-pill" title="Khi bật, mỗi lần mở Seed sẽ vào thẳng tab Tìm nhanh này trước tiên">
              <input type="checkbox" id="qs-page-startup-toggle" ${startEnabled ? 'checked' : ''} />
              <span>Mở trước khi vào app</span>
            </label>
          </div>

          <div class="qs-input-box">
            <svg class="qs-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
            <input
              type="text"
              id="qs-main-input"
              class="qs-main-input"
              placeholder="Gõ nhanh: math5,10 · gn3 16 · tv23,1 · hoặc từ khóa..."
              value="${ctx.escapeHtml(qsUi.query)}"
              autocomplete="off"
              spellcheck="false"
            />
            <button type="button" class="qs-clear-btn ${qsUi.query ? '' : 'hidden'}" id="qs-clear-btn" title="Xóa ô tìm kiếm">×</button>
            <span class="qs-kbd-hint">Enter mở sách</span>
          </div>
        </div>

        <div id="qs-results-slot" class="qs-results-slot">
          ${buildResultsHtml()}
        </div>
      </div>
    `;

    const input = document.getElementById('qs-main-input');
    const clearBtn = document.getElementById('qs-clear-btn');
    let inputDebounceId = null;

    if (input) {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);

      input.addEventListener('input', (e) => {
        const val = e.target.value;
        if (clearBtn) clearBtn.classList.toggle('hidden', !val);
        if (inputDebounceId) clearTimeout(inputDebounceId);
        if (!val.trim()) {
          runQuickQuery('');
          return;
        }
        if (val.trim().startsWith('\\')) return;
        inputDebounceId = setTimeout(() => {
          runQuickQuery(val);
        }, 150);
      });

      input.addEventListener('keydown', (e) => {
        const allItems = getAllVisibleItems();
        if (e.key === 'ArrowDown') {
          if (allItems.length > 0) {
            e.preventDefault();
            qsUi.activeIndex = (qsUi.activeIndex + 1) % allItems.length;
            renderResultsOnly();
          }
        } else if (e.key === 'ArrowUp') {
          if (allItems.length > 0) {
            e.preventDefault();
            qsUi.activeIndex = (qsUi.activeIndex - 1 + allItems.length) % allItems.length;
            renderResultsOnly();
          }
        } else if (e.key === 'Enter') {
          if (LGK.gameMode && typeof LGK.gameMode.trySecretCommand === 'function' && LGK.gameMode.trySecretCommand(input.value)) {
            e.preventDefault();
            input.value = '';
            runQuickQuery('');
            document.getElementById('qs-clear-btn')?.remove();
            return;
          }
          if (allItems.length > 0) {
            e.preventDefault();
            const target = allItems[qsUi.activeIndex] || allItems[0];
            openItemInBible(target);
          }
        } else if (e.key === 'Escape') {
          if (qsUi.query) {
            e.preventDefault();
            input.value = '';
            runQuickQuery('');
            document.getElementById('qs-clear-btn')?.remove();
          }
        }
      });
    }

    document.getElementById('qs-clear-btn')?.addEventListener('click', () => {
      if (inputDebounceId) clearTimeout(inputDebounceId);
      if (input) {
        input.value = '';
        input.focus();
      }
      if (clearBtn) clearBtn.classList.add('hidden');
      runQuickQuery('');
    });

    document.getElementById('qs-page-startup-toggle')?.addEventListener('change', (e) => {
      ctx.setStartWithQuickSearch(e.target.checked);
    });

    wireResultEvents();
  }

  function init(appContext) {
    ctx = appContext;

    // Phím tắt Ctrl+K ở bất kỳ đâu để nhảy thẳng vào Tìm nhanh
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        ctx.switchView('quicksearch');
      }
    });
  }

  LGK.quickSearch = {
    init,
    render,
    parseReferenceInput
  };
})(window);
