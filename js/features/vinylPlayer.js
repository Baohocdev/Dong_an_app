(function (global) {
  'use strict';

  const LGK = (global.LGK = global.LGK || {});

  const DEFAULT_TRACKS = [
    {
      id: 'def_whois_piano',
      title: "World's Most Emotional Piano",
      artist: 'Giovanni Puocci · Đêm Sao',
      url: 'assets/music/whois_emotional_piano.ogg',
      labelColor: '#d9a441',
      sleeveAccent: 'linear-gradient(135deg, #1b2847, #3d2f1c)',
      isDefault: true
    },
    {
      id: 'def_ascensus',
      title: 'Ascensus Christi',
      artist: 'Paul Cardall · Piano Rhapsody',
      url: 'assets/music/ascensus_christi.ogg',
      labelColor: '#c98842',
      sleeveAccent: 'linear-gradient(135deg, #2b211a, #5c3f24)',
      isDefault: true
    },
    {
      id: 'def_butterfly',
      title: 'The Last Butterfly',
      artist: 'Piano & Violin · Dịu Êm',
      url: 'assets/music/the_last_butterfly.ogg',
      labelColor: '#b95c4b',
      sleeveAccent: 'linear-gradient(135deg, #351d24, #1e2840)',
      isDefault: true
    },
    {
      id: 'def_peace',
      title: 'PEACE — Soaking Worship',
      artist: 'Nhạc Không Lời Tĩnh Nguyện',
      url: 'assets/music/peace_soaking_worship.ogg',
      labelColor: '#4e8a74',
      sleeveAccent: 'linear-gradient(135deg, #17302a, #1d283f)',
      isDefault: true
    }
  ];

  let ctx = null;
  let audioEl = null;
  let fadeInterval = null;
  let sfxCtx = null;

  const vUi = {
    currentTrackId: DEFAULT_TRACKS[0].id,
    isPlaying: false,
    armOnDisc: false,
    dropping: false,
    volume: 1.0,
    loopOne: true,
    currentTime: 0,
    duration: 0,
    isSeeking: false,
    pausedByGame: false
  };

  function getAllTracks() {
    const st = ctx ? ctx.getState() : null;
    const custom = (st && Array.isArray(st.vinylTracks)) ? st.vinylTracks : [];
    return [...DEFAULT_TRACKS, ...custom];
  }

  function getCurrentTrack() {
    const all = getAllTracks();
    return all.find((t) => t.id === vUi.currentTrackId) || all[0];
  }

  function playMechSfx(kind) {
    try {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return;
      if (!sfxCtx) sfxCtx = new AC();
      if (sfxCtx.state === 'suspended') sfxCtx.resume();
      const now = sfxCtx.currentTime;
      const osc = sfxCtx.createOscillator();
      const gain = sfxCtx.createGain();
      if (kind === 'drop') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(165, now);
        osc.frequency.exponentialRampToValueAtTime(68, now + 0.11);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(kind === 'armOn' ? 320 : 240, now);
        osc.frequency.exponentialRampToValueAtTime(kind === 'armOn' ? 420 : 180, now + 0.08);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      }
      osc.connect(gain);
      gain.connect(sfxCtx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    } catch (_) {}
  }

  function clearFade() {
    if (fadeInterval) {
      clearInterval(fadeInterval);
      fadeInterval = null;
    }
  }

  function fadeVolumeTo(targetVol, durationMs, onDone) {
    if (!audioEl) {
      if (onDone) onDone();
      return;
    }
    clearFade();
    const startVol = Number.isFinite(audioEl.volume) ? audioEl.volume : 0;
    const steps = Math.max(1, Math.round(durationMs / 40));
    let step = 0;
    fadeInterval = setInterval(() => {
      step++;
      const t = Math.min(1, step / steps);
      audioEl.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * t));
      if (t >= 1) {
        clearFade();
        if (onDone) onDone();
      }
    }, 40);
  }

  function ensureAudio() {
    if (audioEl) return audioEl;
    audioEl = new Audio();
    audioEl.preload = 'metadata';

    audioEl.addEventListener('timeupdate', () => {
      if (!vUi.isSeeking) {
        vUi.currentTime = audioEl.currentTime || 0;
      }
      if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
        vUi.duration = audioEl.duration;
      }
      updateLiveTimeUI();
    });

    const syncDuration = () => {
      if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
        vUi.duration = audioEl.duration;
        updateLiveTimeUI();
      }
    };
    audioEl.addEventListener('loadedmetadata', syncDuration);
    audioEl.addEventListener('durationchange', syncDuration);
    audioEl.addEventListener('canplay', syncDuration);

    audioEl.addEventListener('ended', () => {
      if (vUi.loopOne) {
        audioEl.currentTime = 0;
        audioEl.play().catch(() => {});
      } else {
        stepTrack(1);
      }
    });

    return audioEl;
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec <= 0) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function updateLiveTimeUI() {
    const curEl = document.getElementById('vinyl-time-cur');
    const durEl = document.getElementById('vinyl-time-dur');
    const seekEl = document.getElementById('vinyl-seek');
    if (curEl) curEl.textContent = formatTime(vUi.currentTime);
    if (durEl) durEl.textContent = formatTime(vUi.duration);
    if (seekEl && !vUi.isSeeking && vUi.duration > 0) {
      seekEl.value = String(Math.min(1000, Math.round((vUi.currentTime / vUi.duration) * 1000)));
    }
  }

  function applyVolume(nextVol) {
    clearFade();
    const clamped = Math.max(0, Math.min(1, Number(nextVol) || 0));
    vUi.volume = clamped;
    vUi.muted = clamped === 0;
    if (clamped > 0) vUi.prevVolume = clamped;
    if (audioEl) audioEl.volume = clamped;
    const slider = document.getElementById('vinyl-vol');
    const pct = document.getElementById('vinyl-vol-pct');
    const muteBtn = document.getElementById('vinyl-mute-btn');
    const pctNum = Math.round(clamped * 100);
    if (slider) slider.value = String(pctNum);
    if (pct) pct.textContent = `${pctNum}%`;
    if (muteBtn) {
      muteBtn.textContent = pctNum === 0 ? '🔇' : (pctNum < 45 ? '🔉' : '🔊');
      muteBtn.title = pctNum === 0 ? 'Bật lại âm thanh' : 'Tắt tiếng';
    }
  }

  function updateTurntableVisualState() {
    const disc = document.getElementById('vinyl-disc-el');
    const arm = document.getElementById('vinyl-tonearm-el');
    const hint = document.getElementById('vinyl-arm-hint');
    const statusDot = document.getElementById('vinyl-status-dot');
    const statusTxt = document.getElementById('vinyl-status-text');

    if (disc) {
      disc.classList.toggle('is-spinning', vUi.isPlaying);
      disc.classList.toggle('is-dropping', vUi.dropping);
    }
    if (arm) {
      arm.classList.toggle('on-disc', vUi.armOnDisc);
      arm.style.transform = '';
    }
    if (hint) {
      hint.textContent = vUi.armOnDisc
        ? 'Gạt cần kim ra ngoài để tắt nhạc'
        : 'Gạt cần kim vào đĩa để phát nhạc';
    }
    if (statusDot) statusDot.classList.toggle('live', vUi.isPlaying);
    if (statusTxt) statusTxt.textContent = vUi.isPlaying ? 'ĐANG QUAY · 33 RPM' : 'ĐANG DỪNG';
  }

  function startPlaybackWithFade() {
    const track = getCurrentTrack();
    if (!track) return;
    const a = ensureAudio();
    const absUrl = new URL(track.url, window.location.href).href;
    if (a.src !== absUrl) {
      a.src = track.url;
      vUi.currentTime = 0;
      vUi.duration = 0;
    }
    vUi.armOnDisc = true;
    vUi.isPlaying = true;
    vUi.pausedByGame = false;
    a.volume = 0;
    a.play()
      .then(() => {
        fadeVolumeTo(vUi.volume, 1600);
        updateTurntableVisualState();
      })
      .catch(() => {
        vUi.isPlaying = false;
        vUi.armOnDisc = false;
        updateTurntableVisualState();
        if (ctx) ctx.showToast('Không thể phát tệp nhạc này. Hãy kiểm tra lại định dạng.');
      });
    updateTurntableVisualState();
  }

  function stopPlaybackWithFade(silent) {
    vUi.armOnDisc = false;
    vUi.isPlaying = false;
    if (!silent) playMechSfx('armOff');
    updateTurntableVisualState();
    if (audioEl && !audioEl.paused) {
      fadeVolumeTo(0, 420, () => {
        if (!vUi.isPlaying && audioEl) audioEl.pause();
      });
    }
  }

  function placeDiscOnTurntable(trackId, autoPlay) {
    const all = getAllTracks();
    const found = all.find((t) => t.id === trackId);
    if (!found) return;

    const isSame = vUi.currentTrackId === found.id;
    vUi.currentTrackId = found.id;
    vUi.dropping = true;
    playMechSfx('drop');

    if (!isSame && audioEl) {
      clearFade();
      audioEl.pause();
      audioEl.currentTime = 0;
      vUi.currentTime = 0;
      vUi.duration = 0;
    }

    render();

    setTimeout(() => {
      vUi.dropping = false;
      if (autoPlay !== false) {
        playMechSfx('armOn');
        startPlaybackWithFade();
      } else {
        updateTurntableVisualState();
      }
    }, 360);
  }

  function stepTrack(delta) {
    const all = getAllTracks();
    if (all.length === 0) return;
    const idx = Math.max(0, all.findIndex((t) => t.id === vUi.currentTrackId));
    const next = all[(idx + delta + all.length) % all.length];
    placeDiscOnTurntable(next.id, true);
  }

  async function addLocalDiscFromComputer() {
    // Ưu tiên hộp thoại native PyWebView để lưu bền vào %APPDATA%\LongGhiKhac\user_audio\
    if (window.pywebview && window.pywebview.api && typeof window.pywebview.api.pick_audio_file === 'function') {
      try {
        const res = await window.pywebview.api.pick_audio_file();
        if (!res || res.cancelled) return;
        if (!res.ok) {
          ctx.showToast(res.error || 'Không thể nạp tệp âm thanh.');
          return;
        }
        const cleanTitle = (res.name || 'Bản nhạc cá nhân').replace(/\.[^/.]+$/, '');
        saveCustomTrack(cleanTitle, res.url);
        return;
      } catch (_) {}
    }

    // Fallback cho trình duyệt thường
    const fileInput = document.getElementById('vinyl-file-input');
    if (fileInput) {
      fileInput.value = '';
      fileInput.click();
    }
  }

  function saveCustomTrack(title, url) {
    const st = ctx.getState();
    if (!Array.isArray(st.vinylTracks)) st.vinylTracks = [];
    const palette = ['#d49b3e', '#5b8a72', '#a8574b', '#6d7ab5', '#b8864b'];
    const color = palette[st.vinylTracks.length % palette.length];
    const newTrack = {
      id: `usr_${Date.now()}`,
      title: String(title || 'Đĩa nhạc cá nhân').slice(0, 64),
      artist: 'Đĩa từ máy tính của bạn',
      url,
      labelColor: color,
      sleeveAccent: 'linear-gradient(135deg, #262033, #3a2d1e)',
      isDefault: false
    };
    st.vinylTracks.push(newTrack);
    ctx.persist();
    ctx.showToast(`💿 Đã thêm đĩa "${newTrack.title}" vào Rổ Đĩa!`);
    placeDiscOnTurntable(newTrack.id, true);
  }

  function removeCustomTrack(trackId) {
    const st = ctx.getState();
    if (!Array.isArray(st.vinylTracks)) return;
    st.vinylTracks = st.vinylTracks.filter((t) => t.id !== trackId);
    if (vUi.currentTrackId === trackId) {
      stopPlaybackWithFade(true);
      vUi.currentTrackId = DEFAULT_TRACKS[0].id;
    }
    ctx.persist();
    ctx.showToast('Đã gỡ đĩa khỏi Rổ Đĩa.');
    render();
  }

  function pauseForGame() {
    if (vUi.isPlaying && audioEl && !audioEl.paused) {
      vUi.pausedByGame = true;
      stopPlaybackWithFade(true);
    }
  }

  function resumeAfterGame() {
    if (vUi.pausedByGame) {
      vUi.pausedByGame = false;
      startPlaybackWithFade();
    }
  }

  function render() {
    const container = document.getElementById('view-music');
    if (!container || !ctx) return;

    const tracks = getAllTracks();
    const cur = getCurrentTrack();

    container.innerHTML = `
      <div class="vinyl-room-shell">
        <div class="page-header" style="margin-bottom:18px;">
          <div>
            <h2 class="page-title">Phòng Đĩa Than Cổ Điển</h2>
            <p class="page-subtitle">Cầm kéo đĩa từ Rổ thả lên Mâm xoay để phát nhạc · Gạt cần kim ra ngoài để tắt nhạc · Nhạc phát xuyên suốt khi bạn đọc Kinh Thánh &amp; học câu gốc.</p>
          </div>
          <div style="display:flex; align-items:center; gap:10px;">
            <span class="vinyl-rpm-pill">
              <i class="vinyl-status-dot ${vUi.isPlaying ? 'live' : ''}" id="vinyl-status-dot"></i>
              <span id="vinyl-status-text">${vUi.isPlaying ? 'ĐANG QUAY · 33 RPM' : 'ĐANG DỪNG'}</span>
            </span>
          </div>
        </div>

        <div class="vinyl-stage-grid">
          <!-- LEFT: VINTAGE WOODEN TURNTABLE -->
          <div class="turntable-cabinet" id="vinyl-drop-zone">
            <div class="turntable-warm-glow" aria-hidden="true"></div>
            <div class="turntable-drop-hint" id="vinyl-drop-hint">💿 Thả đĩa than lên mâm xoay</div>

            <div class="turntable-deck">
              <!-- Platter + Spinning Vinyl Disc -->
              <div class="turntable-platter">
                <div class="vinyl-disc ${vUi.isPlaying ? 'is-spinning' : ''} ${vUi.dropping ? 'is-dropping' : ''}" id="vinyl-disc-el">
                  <div class="vinyl-grooves"></div>
                  <div class="vinyl-sheen"></div>
                  <div class="vinyl-center-label" style="background: radial-gradient(circle at 35% 30%, #f5d887 0%, ${cur.labelColor} 78%, #6e4e18 100%);">
                    <span class="vl-brand">SEED · LP</span>
                    <strong class="vl-title">${ctx.escapeHtml(cur.title)}</strong>
                    <span class="vl-artist">${ctx.escapeHtml(cur.artist)}</span>
                  </div>
                  <div class="vinyl-spindle"></div>
                </div>
              </div>

              <!-- Interactive Vintage Tonearm (Drag or Click to Toggle) -->
              <div class="tonearm-base">
                <div class="tonearm-pivot"></div>
                <div class="tonearm-rest" title="Giá đỡ cần kim"></div>
                <div class="tonearm-assembly ${vUi.armOnDisc ? 'on-disc' : ''}" id="vinyl-tonearm-el" title="Kéo hoặc bấm để gạt cần kim">
                  <div class="tonearm-counterweight"></div>
                  <div class="tonearm-rod"></div>
                  <div class="tonearm-headshell">
                    <div class="tonearm-finger-lift"></div>
                  </div>
                </div>
              </div>
            </div>

            <div class="turntable-arm-caption">
              <span id="vinyl-arm-hint">${vUi.armOnDisc ? 'Gạt cần kim ra ngoài để tắt nhạc' : 'Gạt cần kim vào đĩa để phát nhạc'}</span>
            </div>

            <!-- Classic Brass Controls Bar -->
            <div class="turntable-controls">
              <div class="tc-now-playing">
                <strong>${ctx.escapeHtml(cur.title)}</strong>
                <span>${ctx.escapeHtml(cur.artist)}</span>
              </div>

              <div class="tc-progress-row">
                <span id="vinyl-time-cur">${formatTime(vUi.currentTime)}</span>
                <input type="range" id="vinyl-seek" class="vinyl-slider" min="0" max="1000" value="${vUi.duration > 0 ? Math.round((vUi.currentTime / vUi.duration) * 1000) : 0}" aria-label="Tiến độ bản nhạc" />
                <span id="vinyl-time-dur">${formatTime(vUi.duration)}</span>
              </div>

              <div class="tc-buttons-row">
                <div class="tc-transport">
                  <button type="button" class="vinyl-ctrl-btn" id="vinyl-prev-btn" title="Đĩa trước" aria-label="Đĩa trước">
                    <svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true">
                      <rect x="4.5" y="5.5" width="2.4" height="13" rx="1.2"></rect>
                      <path d="M18.2 6.2a1.2 1.2 0 0 1 1.8 1.04v9.52a1.2 1.2 0 0 1-1.8 1.04l-8.1-4.76a1.2 1.2 0 0 1 0-2.08l8.1-4.76Z"></path>
                    </svg>
                  </button>
                  <button type="button" class="vinyl-ctrl-btn primary" id="vinyl-play-toggle" title="${vUi.isPlaying ? 'Tạm dừng' : 'Phát đĩa'}" aria-label="${vUi.isPlaying ? 'Tạm dừng' : 'Phát đĩa'}">
                    ${vUi.isPlaying
                      ? `<svg viewBox="0 0 24 24" width="25" height="25" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4.4" height="14" rx="1.5"></rect><rect x="13.6" y="5" width="4.4" height="14" rx="1.5"></rect></svg>`
                      : `<svg viewBox="0 0 24 24" width="25" height="25" fill="currentColor" style="transform:translateX(1.5px);" aria-hidden="true"><path d="M7.6 5.2a1.35 1.35 0 0 1 2.04-1.16l10.1 6.12a1.35 1.35 0 0 1 0 2.31l-10.1 6.12A1.35 1.35 0 0 1 7.6 17.43V5.2Z"></path></svg>`}
                  </button>
                  <button type="button" class="vinyl-ctrl-btn" id="vinyl-next-btn" title="Đĩa tiếp" aria-label="Đĩa tiếp">
                    <svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true">
                      <path d="M5.8 6.2A1.2 1.2 0 0 0 4 7.24v9.52a1.2 1.2 0 0 0 1.8 1.04l8.1-4.76a1.2 1.2 0 0 0 0-2.08L5.8 6.2Z"></path>
                      <rect x="17.1" y="5.5" width="2.4" height="13" rx="1.2"></rect>
                    </svg>
                  </button>
                  <button type="button" class="vinyl-ctrl-btn ${vUi.loopOne ? 'active' : ''}" id="vinyl-loop-btn" title="${vUi.loopOne ? 'Đang lặp 1 đĩa (bấm để phát cả rổ)' : 'Đang phát cả rổ (bấm để lặp 1 đĩa)'}" aria-label="${vUi.loopOne ? 'Lặp 1 đĩa' : 'Lặp cả rổ'}">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="m17 2 4 4-4 4"></path>
                      <path d="M3 11v-1a4 4 0 0 1 4-4h14"></path>
                      <path d="m7 22-4-4 4-4"></path>
                      <path d="M21 13v1a4 4 0 0 1-4 4H3"></path>
                    </svg>
                    ${vUi.loopOne ? '<span class="vinyl-loop-badge" aria-hidden="true">1</span>' : ''}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- RIGHT: WOODEN VINYL CRATE (RỔ ĐĨA) -->
          <div class="vinyl-crate-panel">
            <div class="vinyl-crate-head">
              <div>
                <h3>Rổ Đĩa Than (${tracks.length} đĩa)</h3>
                <p>Cầm kéo một đĩa bỏ lên mâm xoay, hoặc bấm chọn trực tiếp.</p>
              </div>
              <button type="button" class="btn btn-gold btn-sm" id="vinyl-upload-btn">+ Thêm đĩa từ máy</button>
              <input type="file" id="vinyl-file-input" accept=".mp3,.wav,.m4a,.ogg,.flac,audio/*" style="display:none;" />
            </div>

            <div class="vinyl-crate-list">
              ${tracks.map((tr) => {
                const isActive = tr.id === cur.id;
                return `
                  <div class="crate-record-item ${isActive ? 'active' : ''}" data-vinyl-id="${ctx.escapeHtml(tr.id)}">
                    <div class="crate-sleeve" style="background:${tr.sleeveAccent};">
                      <span class="crate-sleeve-emblem">✦</span>
                      <div class="crate-peek-disc">
                        <span class="crate-peek-label" style="background:${tr.labelColor};"></span>
                      </div>
                    </div>
                    <div class="crate-record-meta">
                      <strong>${ctx.escapeHtml(tr.title)}</strong>
                      <span>${ctx.escapeHtml(tr.artist)}</span>
                    </div>
                    <div class="crate-record-actions">
                      ${isActive && vUi.isPlaying
                        ? `<span class="crate-playing-tag">♫ Đang quay</span>`
                        : `<span class="crate-drag-tag">Kéo / Chọn</span>`}
                      ${!tr.isDefault
                        ? `<button type="button" class="crate-del-btn" data-del-vinyl="${ctx.escapeHtml(tr.id)}" title="Gỡ đĩa này">×</button>`
                        : ''}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    wireEvents(container);
  }

  function wireEvents(container) {
    // 1. Nút điều khiển cơ bản
    document.getElementById('vinyl-play-toggle')?.addEventListener('click', () => {
      if (vUi.isPlaying) stopPlaybackWithFade(false);
      else {
        playMechSfx('armOn');
        startPlaybackWithFade();
      }
      render();
    });

    document.getElementById('vinyl-prev-btn')?.addEventListener('click', () => stepTrack(-1));
    document.getElementById('vinyl-next-btn')?.addEventListener('click', () => stepTrack(1));

    document.getElementById('vinyl-loop-btn')?.addEventListener('click', () => {
      vUi.loopOne = !vUi.loopOne;
      render();
    });

    const seekInput = document.getElementById('vinyl-seek');
    if (seekInput) {
      const commitSeek = (val) => {
        const a = ensureAudio();
        const dur = (Number.isFinite(a.duration) && a.duration > 0) ? a.duration : vUi.duration;
        if (dur > 0) {
          const targetTime = Math.max(0, Math.min(dur - 0.1, (Number(val) / 1000) * dur));
          vUi.currentTime = targetTime;
          try { a.currentTime = targetTime; } catch (_) {}
          const curEl = document.getElementById('vinyl-time-cur');
          if (curEl) curEl.textContent = formatTime(targetTime);
        }
      };
      seekInput.addEventListener('pointerdown', () => { vUi.isSeeking = true; });
      seekInput.addEventListener('input', (e) => {
        vUi.isSeeking = true;
        commitSeek(e.target.value);
      });
      seekInput.addEventListener('change', (e) => {
        commitSeek(e.target.value);
        vUi.isSeeking = false;
      });
      seekInput.addEventListener('pointerup', () => { vUi.isSeeking = false; });
    }

    // Tự tải trước metadata để hiện ngay tổng thời gian kết thúc của đĩa đang chọn
    const curTr = getCurrentTrack();
    if (curTr) {
      const a = ensureAudio();
      const absUrl = new URL(curTr.url, window.location.href).href;
      if (!a.src || a.src !== absUrl) {
        a.src = curTr.url;
        a.load();
      } else if (Number.isFinite(a.duration) && a.duration > 0) {
        vUi.duration = a.duration;
        updateLiveTimeUI();
      }
    }

    // 2. Thêm đĩa từ máy tính (.mp3, .wav, .m4a, .ogg, .flac)
    document.getElementById('vinyl-upload-btn')?.addEventListener('click', addLocalDiscFromComputer);
    document.getElementById('vinyl-file-input')?.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      const cleanTitle = (file.name || 'Nhạc từ máy').replace(/\.[^/.]+$/, '');
      saveCustomTrack(cleanTitle, url);
    });

    // Xóa đĩa tự thêm
    container.querySelectorAll('[data-del-vinyl]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        removeCustomTrack(btn.dataset.delVinyl);
      });
    });

    // 3. Tương tác KÉO / GẠT CẦN KIM ĐỌC ĐĨA (Tonearm)
    const armEl = document.getElementById('vinyl-tonearm-el');
    if (armEl) {
      armEl.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        const startX = e.clientX;
        const startOn = vUi.armOnDisc;
        let dragged = false;
        let currentDeg = startOn ? 26 : 0;

        armEl.classList.add('dragging-arm');

        const onMove = (ev) => {
          const dx = startX - ev.clientX; // kéo sang trái = đưa kim vào đĩa (+deg), kéo sang phải = gạt kim ra (-deg)
          if (Math.abs(dx) > 5) dragged = true;
          const base = startOn ? 26 : 0;
          currentDeg = Math.max(-4, Math.min(30, base + dx * 0.28));
          armEl.style.transform = `rotate(${currentDeg}deg)`;
        };

        const onUp = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          armEl.classList.remove('dragging-arm');
          armEl.style.transform = '';

          if (!dragged) {
            // Click nhanh -> đảo trạng thái gạt cần
            if (vUi.armOnDisc) stopPlaybackWithFade(false);
            else {
              playMechSfx('armOn');
              startPlaybackWithFade();
            }
          } else {
            // Kéo gạt -> quyết định theo ngưỡng góc
            if (currentDeg >= 13) {
              if (!vUi.isPlaying) {
                playMechSfx('armOn');
                startPlaybackWithFade();
              }
            } else {
              if (vUi.isPlaying || vUi.armOnDisc) stopPlaybackWithFade(false);
            }
          }
          render();
        };

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      });
    }

    // 4. Hiệu ứng CẦM & KÉO THẢ ĐĨA từ Rổ Đĩa đặt lên Mâm Xoay
    const dropZone = document.getElementById('vinyl-drop-zone');
    container.querySelectorAll('.crate-record-item').forEach((item) => {
      item.addEventListener('pointerdown', (e) => {
        if (e.target.closest('[data-del-vinyl]')) return;
        const trackId = item.dataset.vinylId;
        const track = getAllTracks().find((t) => t.id === trackId);
        if (!track) return;

        const startX = e.clientX;
        const startY = e.clientY;
        let isDragging = false;
        let ghost = null;

        const onMove = (ev) => {
          const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
          if (!isDragging && dist > 8) {
            isDragging = true;
            ghost = document.createElement('div');
            ghost.className = 'vinyl-drag-ghost';
            ghost.innerHTML = `
              <div class="vdg-grooves"></div>
              <div class="vdg-label" style="background:${track.labelColor};">
                <span>${ctx.escapeHtml(track.title.slice(0, 14))}</span>
              </div>
              <div class="vdg-hole"></div>
            `;
            document.body.appendChild(ghost);
          }

          if (isDragging && ghost) {
            ghost.style.left = `${ev.clientX}px`;
            ghost.style.top = `${ev.clientY}px`;
            if (dropZone) {
              const r = dropZone.getBoundingClientRect();
              const over = ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
              dropZone.classList.toggle('drop-hover', over);
            }
          }
        };

        const onUp = (ev) => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);

          if (ghost) {
            ghost.remove();
            ghost = null;
          }

          let droppedOnTurntable = false;
          if (isDragging && dropZone) {
            const r = dropZone.getBoundingClientRect();
            droppedOnTurntable = ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
            dropZone.classList.remove('drop-hover');
          }

          if (!isDragging || droppedOnTurntable) {
            placeDiscOnTurntable(trackId, true);
          }
        };

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      });
    });
  }

  function init(appContext) {
    ctx = appContext;
    ensureAudio();
  }

  LGK.vinylPlayer = {
    init,
    render,
    pauseForGame,
    resumeAfterGame
  };
})(window);
