/**
 * SONORA — Main Application Controller
 * Connects State Store, Studio Web Audio Engine, All Views, Sliders, Visualizers, Drag & Drop, and Keyboard Shortcuts.
 */
import { EQ_PRESETS } from './data/catalog.js';
import { SonoraAudioEngine } from './audio/engine.js';
import { SonoraStore } from './state/store.js';
import { formatTime } from './ui/format.js';
import { renderMainView } from './ui/views.js';
import {
  renderLibrary,
  renderRightPanel,
  renderEqualizerModal,
  renderPlaylistModal,
  renderShortcutsModal,
  renderProfileModal,
  renderTrackContextMenu
} from './ui/panels.js';

const store = new SonoraStore();
const audio = new SonoraAudioEngine();

// DOM references
const dom = {
  mainView: document.getElementById('main-view'),
  mainScroll: document.getElementById('main-scroll'),
  ambientBackdrop: document.getElementById('ambient-backdrop'),
  libraryList: document.getElementById('library-list'),
  leftSidebar: document.getElementById('left-sidebar'),
  rightSidebar: document.getElementById('right-sidebar'),
  rightPanelContent: document.getElementById('right-panel-content'),

  navBackBtn: document.getElementById('nav-back-btn'),
  navForwardBtn: document.getElementById('nav-forward-btn'),
  topHomeBtn: document.getElementById('top-home-btn'),
  browseBtn: document.getElementById('browse-btn'),
  searchInput: document.getElementById('global-search-input'),
  searchClearBtn: document.getElementById('search-clear-btn'),
  localAudioInput: document.getElementById('local-audio-input'),

  playerCover: document.getElementById('player-cover'),
  playerTitle: document.getElementById('player-title'),
  playerArtist: document.getElementById('player-artist'),
  playerLikeBtn: document.getElementById('player-like-btn'),
  shuffleBtn: document.getElementById('shuffle-btn'),
  prevBtn: document.getElementById('prev-btn'),
  playPauseBtn: document.getElementById('play-pause-btn'),
  playIcon: document.getElementById('play-icon'),
  pauseIcon: document.getElementById('pause-icon'),
  nextBtn: document.getElementById('next-btn'),
  repeatBtn: document.getElementById('repeat-btn'),
  repeatOneBadge: document.getElementById('repeat-one-badge'),
  timeElapsed: document.getElementById('time-elapsed'),
  timeDuration: document.getElementById('time-duration'),
  progressBar: document.getElementById('progress-bar'),
  progressFill: document.getElementById('progress-fill'),

  lyricsToggleBtn: document.getElementById('lyrics-toggle-btn'),
  queueToggleBtn: document.getElementById('queue-toggle-btn'),
  eqToggleBtn: document.getElementById('eq-toggle-btn'),
  nowPlayingToggleBtn: document.getElementById('now-playing-toggle-btn'),
  muteBtn: document.getElementById('mute-btn'),
  volHighIcon: document.getElementById('vol-high-icon'),
  volMuteIcon: document.getElementById('vol-mute-icon'),
  volumeBar: document.getElementById('volume-bar'),
  volumeFill: document.getElementById('volume-fill'),
  cinemaToggleBtn: document.getElementById('cinema-toggle-btn'),

  cinemaOverlay: document.getElementById('cinema-overlay'),
  cinemaBg: document.getElementById('cinema-bg'),
  cinemaCover: document.getElementById('cinema-cover'),
  cinemaGenreTag: document.getElementById('cinema-genre-tag'),
  cinemaTitle: document.getElementById('cinema-title'),
  cinemaArtist: document.getElementById('cinema-artist'),
  cinemaLiveLyric: document.getElementById('cinema-live-lyric'),
  cinemaPlayIcon: document.getElementById('cinema-play-icon'),
  cinemaPauseIcon: document.getElementById('cinema-pause-icon'),
  cinemaVisualizer: document.getElementById('cinema-visualizer'),

  modalBackdrop: document.getElementById('modal-backdrop'),
  modalContainer: document.getElementById('modal-container'),
  contextMenu: document.getElementById('context-menu'),
  dropOverlay: document.getElementById('drop-overlay'),
  toastContainer: document.getElementById('toast-container')
};

let currentAmbientColor = '#1b5e4a';
let activeLyricIndex = -1;
let isSeekingProgress = false;
let pendingTrackForNewPlaylist = null;

/* ==========================================================================
   TOAST FEEDBACK
   ========================================================================== */
function showToast(message) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  dom.toastContainer.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    el.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, 2400);
}

/* ==========================================================================
   COLLECTION & TRACK PLAYBACK ENGINE BRIDGE
   ========================================================================== */
function getCollectionTrackIds(type, id) {
  if (type === 'playlist') return store.getPlaylist(id)?.trackIds || [];
  if (type === 'album') return store.catalogTracks.filter((t) => t.albumId === id).map((t) => t.id);
  if (type === 'artist') return store.catalogTracks.filter((t) => t.artistId === id).map((t) => t.id);
  if (type === 'liked') return Array.from(store.likedTrackIds);
  if (type === 'local') return store.localTracks.map((t) => t.id);
  if (type === 'category') {
    const matched = store.allTracks.filter((t) => t.genre === id).map((t) => t.id);
    return matched.length ? matched : store.catalogTracks.slice(0, 6).map((t) => t.id);
  }
  return store.catalogTracks.map((t) => t.id);
}

function playTrackById(trackId, contextId = null, customQueue = null) {
  const track = store.getTrack(trackId);
  if (!track) return;

  // Toggle pause if clicking currently playing track
  if (store.currentTrackId === trackId && contextId === store.contextId && store.isPlaying && !customQueue) {
    pausePlayback();
    return;
  }

  if (customQueue && customQueue.length) {
    store.contextQueue = [...customQueue];
  } else if (contextId) {
    const [colType, colId] = contextId.split(':');
    if (['playlist', 'album', 'artist', 'liked', 'local', 'category'].includes(colType)) {
      const ids = getCollectionTrackIds(colType, colId);
      if (ids.length) store.contextQueue = ids;
    } else if (colType === 'search') {
      const q = (colId || '').toLowerCase();
      store.contextQueue = store.allTracks
        .filter((t) => t.title.toLowerCase().includes(q) || store.getArtistName(t).toLowerCase().includes(q))
        .map((t) => t.id);
    }
  }

  if (contextId) store.contextId = contextId;
  store.currentTrackId = trackId;
  store.currentTime = 0;
  store.duration = track.duration || 180;
  store.isPlaying = true;
  activeLyricIndex = -1;
  store.persist();

  audio.loadTrack(track, true);
  updatePlayerBarUI();
  updateCinemaUI();
  renderAll();
}

function playCollection(type, id) {
  const ctxKey = `${type}:${id}`;
  if (store.contextId === ctxKey) {
    togglePlayPause();
    return;
  }
  const trackIds = getCollectionTrackIds(type, id);
  if (!trackIds.length) {
    showToast('Danh sách này chưa có bài hát nào.');
    return;
  }
  const startId = store.shuffle ? trackIds[Math.floor(Math.random() * trackIds.length)] : trackIds[0];
  playTrackById(startId, ctxKey, trackIds);
}

function togglePlayPause() {
  const track = store.getCurrentTrack();
  if (!track) return;
  if (store.isPlaying) {
    pausePlayback();
  } else {
    if (!audio.track || audio.track.id !== track.id) {
      audio.loadTrack(track, true);
    } else {
      audio.play();
    }
    store.isPlaying = true;
    updatePlayerBarUI();
    updateCinemaUI();
    renderAll();
  }
}

function pausePlayback() {
  audio.pause();
  store.isPlaying = false;
  updatePlayerBarUI();
  updateCinemaUI();
  renderAll();
}

function playNextTrack() {
  if (store.repeat === 'one') {
    audio.seek(0);
    audio.play();
    store.isPlaying = true;
    updatePlayerBarUI();
    return;
  }
  const nextId = store.getNextTrackId();
  if (!nextId) {
    pausePlayback();
    audio.seek(0);
    return;
  }
  playTrackById(nextId, store.contextId, store.contextQueue);
}

function playPrevTrack() {
  if (store.currentTime > 3.5) {
    audio.seek(0);
    return;
  }
  const prevId = store.getPrevTrackId();
  if (prevId) {
    playTrackById(prevId, store.contextId, store.contextQueue);
  }
}

/* ==========================================================================
   RENDERING PIPELINE
   ========================================================================== */
function setAmbientColor(color) {
  const c = color || '#1b5e4a';
  dom.ambientBackdrop.style.setProperty('--ambient-color', c);
  document.documentElement.style.setProperty('--ambient-color', c);
}

function renderAll(scrollToTop = false) {
  // Top nav states
  const route = store.currentRoute;
  dom.navBackBtn.disabled = store.historyIndex <= 0;
  dom.navForwardBtn.disabled = store.historyIndex >= store.history.length - 1;
  dom.topHomeBtn.classList.toggle('active', route.view === 'home');
  dom.browseBtn.classList.toggle('active', route.view === 'search');
  dom.lyricsToggleBtn.classList.toggle('active', route.view === 'lyrics');
  dom.queueToggleBtn.classList.toggle('active', store.rightPanelOpen && store.rightPanelTab === 'queue');
  dom.nowPlayingToggleBtn.classList.toggle('active', store.rightPanelOpen && store.rightPanelTab === 'now-playing');

  // Mobile nav sync
  document.querySelectorAll('.mobile-nav-btn').forEach((btn) => {
    const target = btn.dataset.mobileNav;
    const isAct =
      (target === 'library' && dom.leftSidebar.classList.contains('mobile-open')) ||
      (!dom.leftSidebar.classList.contains('mobile-open') && route.view === target);
    btn.classList.toggle('active', isAct);
  });

  // Left sidebar library
  dom.leftSidebar.classList.toggle('collapsed', store.sidebarCollapsed);
  dom.libraryList.innerHTML = renderLibrary(store);

  // Main view
  const { html, ambient } = renderMainView(store);
  dom.mainView.innerHTML = html;
  currentAmbientColor = ambient;
  setAmbientColor(ambient);
  if (scrollToTop) {
    dom.mainScroll.scrollTop = 0;
  }

  // Right sidebar
  dom.rightSidebar.classList.toggle('hidden-panel', !store.rightPanelOpen);
  document.querySelectorAll('.right-tab-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.rightTab === store.rightPanelTab);
  });
  if (store.rightPanelOpen) {
    dom.rightPanelContent.innerHTML = renderRightPanel(store);
  }

  updateSyncedLyrics(store.currentTime, false);
}

function updatePlayerBarUI() {
  const track = store.getCurrentTrack();
  if (!track) return;

  dom.playerCover.src = track.cover;
  dom.playerTitle.textContent = track.title;
  dom.playerArtist.textContent = store.getArtistName(track);
  document.title = store.isPlaying ? `${track.title} • ${store.getArtistName(track)} — Sonora` : 'Sonora — Nghe nhạc trực tuyến chất lượng cao';

  const isLiked = store.likedTrackIds.has(track.id);
  dom.playerLikeBtn.classList.toggle('liked', isLiked);
  dom.playerLikeBtn.title = isLiked ? 'Bỏ khỏi Bài hát đã thích' : 'Lưu vào Bài hát đã thích';

  dom.playIcon.classList.toggle('hidden', store.isPlaying);
  dom.pauseIcon.classList.toggle('hidden', !store.isPlaying);
  dom.cinemaPlayIcon.classList.toggle('hidden', store.isPlaying);
  dom.cinemaPauseIcon.classList.toggle('hidden', !store.isPlaying);

  dom.shuffleBtn.classList.toggle('active', store.shuffle);
  dom.repeatBtn.classList.toggle('active', store.repeat !== 'off');
  dom.repeatOneBadge.classList.toggle('hidden', store.repeat !== 'one');
  dom.repeatBtn.title =
    store.repeat === 'off' ? 'Lặp lại: Tắt' : store.repeat === 'all' ? 'Lặp lại danh sách' : 'Lặp lại 1 bài';

  dom.volHighIcon.classList.toggle('hidden', store.isMuted || store.volume === 0);
  dom.volMuteIcon.classList.toggle('hidden', !(store.isMuted || store.volume === 0));
  const volPct = store.isMuted ? 0 : Math.round(store.volume * 100);
  dom.volumeFill.style.width = `${volPct}%`;
  dom.volumeBar.setAttribute('aria-valuenow', String(volPct));

  updateProgressUI(store.currentTime, store.duration);
}

function updateProgressUI(current, duration) {
  if (isSeekingProgress) return;
  const dur = Math.max(1, duration || 1);
  const pct = Math.max(0, Math.min(100, (current / dur) * 100));
  dom.timeElapsed.textContent = formatTime(current);
  dom.timeDuration.textContent = formatTime(dur);
  dom.progressFill.style.width = `${pct}%`;
  dom.progressBar.setAttribute('aria-valuenow', String(Math.round(pct)));
}

function updateCinemaUI() {
  const track = store.getCurrentTrack();
  if (!track) return;
  dom.cinemaCover.src = track.cover;
  dom.cinemaBg.style.backgroundImage = `url('${track.cover}')`;
  dom.cinemaGenreTag.textContent = (track.genre || 'HI-FI AUDIO').toUpperCase();
  dom.cinemaTitle.textContent = track.title;
  dom.cinemaArtist.textContent = store.getArtistName(track);
}

/* ==========================================================================
   SYNCED LYRICS ENGINE (ZERO-FLICKER)
   ========================================================================== */
function updateSyncedLyrics(time, shouldScroll = true) {
  const track = store.getCurrentTrack();
  const lyrics = track?.lyrics;
  if (!lyrics || !lyrics.length) return;

  let idx = 0;
  for (let i = 0; i < lyrics.length; i++) {
    if (time >= lyrics[i].time) idx = i;
    else break;
  }

  // Always update Cinema single-line caption
  if (dom.cinemaLiveLyric && lyrics[idx]) {
    dom.cinemaLiveLyric.textContent = lyrics[idx].text;
  }

  // Update Lyrics view lines in-place if open
  const container = document.getElementById('lyrics-lines');
  if (!container) return;

  const lines = container.querySelectorAll('.lyric-line');
  lines.forEach((el, i) => {
    el.classList.toggle('active', i === idx);
    el.classList.toggle('passed', i < idx);
  });

  if (idx !== activeLyricIndex && shouldScroll && lines[idx]) {
    activeLyricIndex = idx;
    lines[idx].scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

/* ==========================================================================
   REAL-TIME SPECTRUM VISUALIZER LOOP (MINI + CINEMA)
   ========================================================================== */
function startVisualizerLoop() {
  let phase = 0;

  function draw() {
    phase += 0.04;
    const freqData = audio.getFrequencyData();

    // 1. Right Panel Mini Visualizer
    const miniCanvas = document.getElementById('mini-visualizer');
    if (miniCanvas && store.rightPanelOpen && store.rightPanelTab === 'now-playing') {
      const ctx = miniCanvas.getContext('2d');
      const w = miniCanvas.width;
      const h = miniCanvas.height;
      ctx.clearRect(0, 0, w, h);

      const bars = 32;
      const gap = 3;
      const barW = (w - gap * (bars - 1)) / bars;

      for (let i = 0; i < bars; i++) {
        let norm = 0.08;
        if (freqData && store.isPlaying) {
          const bin = Math.min(freqData.length - 1, Math.floor((i / bars) * (freqData.length * 0.72)));
          norm = Math.max(0.08, freqData[bin] / 255);
        } else {
          norm = 0.08 + 0.05 * Math.sin(phase + i * 0.35);
        }
        const barH = Math.max(3, norm * h);
        const grad = ctx.createLinearGradient(0, h - barH, 0, h);
        grad.addColorStop(0, '#1ED760');
        grad.addColorStop(1, '#0d9488');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(i * (barW + gap), h - barH, barW, barH, 2);
        ctx.fill();
      }
    }

    // 2. Fullscreen Cinema Visualizer
    if (store.cinemaOpen && dom.cinemaVisualizer) {
      const c = dom.cinemaVisualizer;
      const ctx = c.getContext('2d');
      const w = c.width;
      const h = c.height;
      ctx.clearRect(0, 0, w, h);

      const bars = 64;
      const gap = 5;
      const barW = (w - gap * (bars - 1)) / bars;

      for (let i = 0; i < bars; i++) {
        let norm = 0.06;
        if (freqData && store.isPlaying) {
          // Symmetrical spectrum from center
          const distFromCenter = Math.abs(i - bars / 2) / (bars / 2);
          const bin = Math.min(freqData.length - 1, Math.floor(distFromCenter * freqData.length * 0.65));
          norm = Math.max(0.06, freqData[bin] / 255);
        } else {
          norm = 0.07 + 0.04 * Math.sin(phase + i * 0.22);
        }
        const barH = Math.max(5, norm * (h - 10));
        const grad = ctx.createLinearGradient(0, h - barH, 0, h);
        grad.addColorStop(0, '#1ED760');
        grad.addColorStop(0.6, '#1DB954');
        grad.addColorStop(1, 'rgba(29, 185, 84, 0.18)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(i * (barW + gap), h - barH, barW, barH, 4);
        ctx.fill();
      }
    }

    requestAnimationFrame(draw);
  }

  requestAnimationFrame(draw);
}

/* ==========================================================================
   MODALS & CONTEXT MENU
   ========================================================================== */
function openModal(html, wide = false) {
  dom.modalContainer.innerHTML = html;
  dom.modalContainer.classList.toggle('wide', wide);
  dom.modalBackdrop.classList.remove('hidden');
}

function closeModal() {
  dom.modalBackdrop.classList.add('hidden');
  dom.modalContainer.innerHTML = '';
  pendingTrackForNewPlaylist = null;
}

function openContextMenu(x, y, trackId, userPlaylistId = '') {
  dom.contextMenu.innerHTML = renderTrackContextMenu(store, trackId, userPlaylistId);
  dom.contextMenu.classList.remove('hidden');

  const rect = dom.contextMenu.getBoundingClientRect();
  const posX = Math.min(x, window.innerWidth - rect.width - 12);
  const posY = Math.min(y, window.innerHeight - rect.height - 12);
  dom.contextMenu.style.left = `${Math.max(8, posX)}px`;
  dom.contextMenu.style.top = `${Math.max(8, posY)}px`;
}

function closeContextMenu() {
  dom.contextMenu.classList.add('hidden');
}

/* ==========================================================================
   LOCAL AUDIO UPLOAD (CLICK OR DRAG & DROP)
   ========================================================================== */
function handleLocalFiles(fileList) {
  const files = Array.from(fileList).filter((f) => f.type.startsWith('audio/') || /\.(mp3|wav|ogg|flac|m4a|aac)$/i.test(f.name));
  if (!files.length) {
    showToast('Vui lòng chọn tệp âm thanh (MP3, WAV, OGG, FLAC, M4A).');
    return;
  }

  let loadedCount = 0;
  let firstTrackId = null;

  files.forEach((file) => {
    const url = URL.createObjectURL(file);
    const probe = new Audio();
    probe.preload = 'metadata';
    probe.src = url;

    const finish = (dur) => {
      const track = store.addLocalTrack(file, url, dur);
      if (!firstTrackId) firstTrackId = track.id;
      loadedCount++;
      if (loadedCount === files.length) {
        showToast(`Đã tải lên ${loadedCount} bài hát cục bộ!`);
        store.navigate({ view: 'local' });
        if (firstTrackId) {
          playTrackById(
            firstTrackId,
            'local:local',
            store.localTracks.map((t) => t.id)
          );
        }
      }
    };

    probe.onloadedmetadata = () => finish(probe.duration || 180);
    probe.onerror = () => finish(180);
  });
}

/* ==========================================================================
   INTERACTIVE SLIDER HELPER (CLICK & DRAG)
   ========================================================================== */
function bindSlider(trackEl, { onStart, onMove, onEnd }) {
  const calcRatio = (clientX) => {
    const rect = trackEl.getBoundingClientRect();
    return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  };

  trackEl.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    trackEl.classList.add('dragging');
    const ratio = calcRatio(e.clientX);
    if (onStart) onStart(ratio);
    if (onMove) onMove(ratio);

    const handleMove = (ev) => {
      if (onMove) onMove(calcRatio(ev.clientX));
    };
    const handleUp = (ev) => {
      trackEl.classList.remove('dragging');
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      if (onEnd) onEnd(calcRatio(ev.clientX));
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  });
}

/* ==========================================================================
   EVENT BINDINGS
   ========================================================================== */
function bindEvents() {
  // Audio callbacks
  audio.onTimeUpdate = (cur, dur) => {
    store.currentTime = cur;
    store.duration = dur;
    updateProgressUI(cur, dur);
    updateSyncedLyrics(cur, true);
  };

  audio.onEnded = () => {
    playNextTrack();
  };

  // Store notifications
  store.subscribe((ev) => {
    if (ev === 'route') {
      renderAll(true);
    } else if (ev === 'library' || ev === 'queue') {
      updatePlayerBarUI();
      renderAll(false);
    }
  });

  // Topbar navigation
  document.getElementById('brand-home-btn').addEventListener('click', () => store.navigate({ view: 'home' }));
  dom.topHomeBtn.addEventListener('click', () => store.navigate({ view: 'home' }));
  dom.navBackBtn.addEventListener('click', () => store.goBack());
  dom.navForwardBtn.addEventListener('click', () => store.goForward());
  dom.browseBtn.addEventListener('click', () => {
    store.searchQuery = '';
    dom.searchInput.value = '';
    dom.searchClearBtn.classList.add('hidden');
    store.navigate({ view: 'search' });
  });

  // Search input live updates
  dom.searchInput.addEventListener('focus', () => {
    if (store.currentRoute.view !== 'search') {
      store.navigate({ view: 'search' });
    }
  });
  dom.searchInput.addEventListener('input', (e) => {
    store.searchQuery = e.target.value;
    dom.searchClearBtn.classList.toggle('hidden', !store.searchQuery);
    if (store.currentRoute.view !== 'search') {
      store.navigate({ view: 'search' });
    } else {
      renderAll(false);
    }
  });
  dom.searchClearBtn.addEventListener('click', () => {
    store.searchQuery = '';
    dom.searchInput.value = '';
    dom.searchClearBtn.classList.add('hidden');
    dom.searchInput.focus();
    renderAll(false);
  });

  // Topbar actions
  document.getElementById('upload-local-btn').addEventListener('click', () => dom.localAudioInput.click());
  dom.localAudioInput.addEventListener('change', (e) => {
    if (e.target.files?.length) {
      handleLocalFiles(e.target.files);
      e.target.value = '';
    }
  });
  document.getElementById('shortcuts-btn').addEventListener('click', () => openModal(renderShortcutsModal()));
  document.getElementById('profile-btn').addEventListener('click', () => openModal(renderProfileModal(store)));

  // Left library controls
  document.getElementById('toggle-sidebar-btn').addEventListener('click', () => {
    store.sidebarCollapsed = !store.sidebarCollapsed;
    dom.leftSidebar.classList.toggle('collapsed', store.sidebarCollapsed);
  });
  document.getElementById('create-playlist-btn').addEventListener('click', () => {
    openModal(renderPlaylistModal(null));
  });
  document.getElementById('library-filters').addEventListener('click', (e) => {
    const chip = e.target.closest('[data-lib-filter]');
    if (!chip) return;
    store.libraryFilter = chip.dataset.libFilter;
    document.querySelectorAll('[data-lib-filter]').forEach((c) => c.classList.toggle('active', c === chip));
    dom.libraryList.innerHTML = renderLibrary(store);
  });
  document.getElementById('library-filter-input').addEventListener('input', (e) => {
    store.librarySearch = e.target.value;
    dom.libraryList.innerHTML = renderLibrary(store);
  });
  document.getElementById('library-sort-select').addEventListener('change', (e) => {
    store.librarySort = e.target.value;
    dom.libraryList.innerHTML = renderLibrary(store);
  });

  // Right sidebar tabs
  document.querySelectorAll('.right-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.rightPanelTab = btn.dataset.rightTab;
      renderAll(false);
    });
  });
  document.getElementById('close-right-panel-btn').addEventListener('click', () => {
    store.rightPanelOpen = false;
    renderAll(false);
  });

  // Player bar controls
  dom.playPauseBtn.addEventListener('click', togglePlayPause);
  dom.nextBtn.addEventListener('click', playNextTrack);
  dom.prevBtn.addEventListener('click', playPrevTrack);

  dom.shuffleBtn.addEventListener('click', () => {
    store.shuffle = !store.shuffle;
    store.persist();
    updatePlayerBarUI();
    showToast(store.shuffle ? 'Đã bật phát ngẫu nhiên' : 'Đã tắt phát ngẫu nhiên');
  });

  dom.repeatBtn.addEventListener('click', () => {
    const modes = ['off', 'all', 'one'];
    store.repeat = modes[(modes.indexOf(store.repeat) + 1) % modes.length];
    store.persist();
    updatePlayerBarUI();
    const label = store.repeat === 'off' ? 'Tắt lặp lại' : store.repeat === 'all' ? 'Lặp lại tất cả' : 'Lặp lại 1 bài hát';
    showToast(label);
  });

  dom.playerLikeBtn.addEventListener('click', () => {
    const added = store.toggleLike(store.currentTrackId);
    showToast(added ? 'Đã thêm vào Bài hát đã thích' : 'Đã xóa khỏi Bài hát đã thích');
  });

  dom.playerTitle.addEventListener('click', () => {
    const t = store.getCurrentTrack();
    if (t?.albumId) store.navigate({ view: 'album', id: t.albumId });
    else store.navigate({ view: 'lyrics' });
  });

  dom.playerArtist.addEventListener('click', () => {
    const t = store.getCurrentTrack();
    if (t?.artistId) store.navigate({ view: 'artist', id: t.artistId });
  });

  document.getElementById('player-thumb-wrap').addEventListener('click', openCinema);
  dom.cinemaToggleBtn.addEventListener('click', openCinema);
  document.getElementById('cinema-close-btn').addEventListener('click', closeCinema);
  document.getElementById('cinema-play-btn').addEventListener('click', togglePlayPause);
  document.getElementById('cinema-next-btn').addEventListener('click', playNextTrack);
  document.getElementById('cinema-prev-btn').addEventListener('click', playPrevTrack);

  dom.lyricsToggleBtn.addEventListener('click', () => {
    if (store.currentRoute.view === 'lyrics') store.goBack();
    else store.navigate({ view: 'lyrics' });
  });

  dom.queueToggleBtn.addEventListener('click', () => {
    if (store.rightPanelOpen && store.rightPanelTab === 'queue') {
      store.rightPanelOpen = false;
    } else {
      store.rightPanelOpen = true;
      store.rightPanelTab = 'queue';
    }
    renderAll(false);
  });

  dom.nowPlayingToggleBtn.addEventListener('click', () => {
    if (store.rightPanelOpen && store.rightPanelTab === 'now-playing') {
      store.rightPanelOpen = false;
    } else {
      store.rightPanelOpen = true;
      store.rightPanelTab = 'now-playing';
    }
    renderAll(false);
  });

  dom.eqToggleBtn.addEventListener('click', () => openModal(renderEqualizerModal(store), true));

  dom.muteBtn.addEventListener('click', () => {
    store.isMuted = !store.isMuted;
    audio.setMuted(store.isMuted);
    updatePlayerBarUI();
  });

  // Seek progress slider
  bindSlider(dom.progressBar, {
    onStart: () => {
      isSeekingProgress = true;
    },
    onMove: (ratio) => {
      const target = ratio * (store.duration || 180);
      dom.timeElapsed.textContent = formatTime(target);
      dom.progressFill.style.width = `${ratio * 100}%`;
    },
    onEnd: (ratio) => {
      isSeekingProgress = false;
      const target = ratio * (store.duration || 180);
      store.currentTime = target;
      audio.seek(target);
      updateSyncedLyrics(target, true);
    }
  });

  // Volume slider
  bindSlider(dom.volumeBar, {
    onMove: (ratio) => {
      store.volume = ratio;
      store.isMuted = ratio === 0;
      audio.setVolume(ratio);
      updatePlayerBarUI();
    },
    onEnd: () => {
      store.persist();
    }
  });

  // Mobile bottom navigation
  document.querySelectorAll('.mobile-nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.mobileNav;
      if (target === 'library') {
        dom.leftSidebar.classList.toggle('mobile-open');
      } else {
        dom.leftSidebar.classList.remove('mobile-open');
        store.navigate({ view: target });
      }
      renderAll(false);
    });
  });

  // Dynamic ambient gradient hover on Home quick picks & media cards
  dom.mainView.addEventListener('mouseover', (e) => {
    const hoverCard = e.target.closest('[data-hover-color]');
    if (hoverCard && store.currentRoute.view === 'home') {
      setAmbientColor(hoverCard.dataset.hoverColor);
    }
  });
  dom.mainView.addEventListener('mouseleave', () => {
    if (store.currentRoute.view === 'home') {
      setAmbientColor(currentAmbientColor);
    }
  });

  // Delegated click handler across the whole app
  document.addEventListener('click', (e) => {
    // Close context menu if clicking outside
    if (!e.target.closest('#context-menu')) {
      closeContextMenu();
    }

    // Context menu actions
    const ctxBtn = e.target.closest('[data-ctx]');
    if (ctxBtn) {
      handleContextAction(ctxBtn);
      closeContextMenu();
      return;
    }

    // Modal backdrop click
    if (e.target === dom.modalBackdrop) {
      closeModal();
      return;
    }

    // Cover picker inside Playlist modal
    const coverPick = e.target.closest('[data-pick-cover]');
    if (coverPick) {
      const hidden = document.getElementById('pl-cover-input');
      if (hidden) hidden.value = coverPick.dataset.pickCover;
      document.querySelectorAll('.cover-pick-opt').forEach((b) => b.classList.toggle('selected', b === coverPick));
      return;
    }

    // Home filter pills
    const homeFilterBtn = e.target.closest('[data-home-filter]');
    if (homeFilterBtn) {
      store.homeFilter = homeFilterBtn.dataset.homeFilter;
      renderAll(false);
      return;
    }

    // Right panel jump to Queue
    const rightJump = e.target.closest('[data-right-tab-jump]');
    if (rightJump) {
      store.rightPanelOpen = true;
      store.rightPanelTab = rightJump.dataset.rightTabJump;
      renderAll(false);
      return;
    }

    // Priority Actions (buttons inside clickable rows/cards)
    const actionEl = e.target.closest('[data-action]');
    if (actionEl) {
      const action = actionEl.dataset.action;

      if (action === 'play-collection') {
        e.stopPropagation();
        playCollection(actionEl.dataset.colType, actionEl.dataset.colId);
        return;
      }
      if (action === 'toggle-like') {
        e.stopPropagation();
        const added = store.toggleLike(actionEl.dataset.trackId);
        showToast(added ? 'Đã thêm vào Bài hát đã thích' : 'Đã xóa khỏi Bài hát đã thích');
        return;
      }
      if (action === 'open-track-menu') {
        e.stopPropagation();
        const rect = actionEl.getBoundingClientRect();
        openContextMenu(rect.left - 180, rect.bottom + 4, actionEl.dataset.trackId, actionEl.dataset.userPlaylistId);
        return;
      }
      if (action === 'toggle-follow') {
        e.stopPropagation();
        const followed = store.toggleFollowArtist(actionEl.dataset.artistId);
        showToast(followed ? 'Đã theo dõi nghệ sĩ' : 'Đã bỏ theo dõi nghệ sĩ');
        return;
      }
      if (action === 'toggle-save-playlist') {
        e.stopPropagation();
        const saved = store.toggleSavePlaylist(actionEl.dataset.id);
        showToast(saved ? 'Đã lưu playlist vào Thư viện' : 'Đã xóa playlist khỏi Thư viện');
        return;
      }
      if (action === 'toggle-save-album') {
        e.stopPropagation();
        const saved = store.toggleSaveAlbum(actionEl.dataset.id);
        showToast(saved ? 'Đã lưu album vào Thư viện' : 'Đã xóa album khỏi Thư viện');
        return;
      }
      if (action === 'edit-playlist') {
        e.stopPropagation();
        const pl = store.getPlaylist(actionEl.dataset.id);
        if (pl) openModal(renderPlaylistModal(pl));
        return;
      }
      if (action === 'delete-playlist') {
        e.stopPropagation();
        const pl = store.getPlaylist(actionEl.dataset.id);
        if (pl) {
          store.deletePlaylist(pl.id);
          showToast(`Đã xóa playlist "${pl.title}"`);
          store.navigate({ view: 'home' });
        }
        return;
      }
      if (action === 'quick-add-track') {
        e.stopPropagation();
        const added = store.addTrackToPlaylist(actionEl.dataset.playlistId, actionEl.dataset.trackId);
        if (added) showToast('Đã thêm bài hát vào playlist');
        return;
      }
      if (action === 'trigger-upload') {
        dom.localAudioInput.click();
        return;
      }
      if (action === 'open-cinema') {
        openCinema();
        return;
      }
      if (action === 'seek-lyric') {
        const sec = parseFloat(actionEl.dataset.time) || 0;
        audio.seek(sec);
        if (!store.isPlaying) togglePlayPause();
        return;
      }
      if (action === 'clear-queue') {
        store.clearUserQueue();
        showToast('Đã xóa danh sách chờ');
        return;
      }
      if (action === 'remove-queued-index') {
        e.stopPropagation();
        store.removeFromUserQueue(Number(actionEl.dataset.queueIndex));
        return;
      }
      if (action === 'play-queued-index') {
        const idx = Number(actionEl.dataset.queueIndex);
        const trackId = store.userQueue[idx];
        if (trackId) {
          store.userQueue.splice(idx, 1);
          playTrackById(trackId, store.contextId, store.contextQueue);
        }
        return;
      }
      if (action === 'apply-eq-preset') {
        const key = actionEl.dataset.preset;
        const preset = EQ_PRESETS[key];
        if (preset) {
          store.eqPreset = key;
          store.eqGains = [...preset.gains];
          audio.setAllEqGains(store.eqGains);
          store.persist();
          openModal(renderEqualizerModal(store), true);
          showToast(`Đã áp dụng cấu hình EQ: ${preset.label}`);
        }
        return;
      }
      if (action === 'close-modal') {
        closeModal();
        return;
      }
    }

    // Navigation links (including artist/album links inside track rows)
    const navEl = e.target.closest('[data-nav]');
    if (navEl) {
      e.stopPropagation();
      dom.leftSidebar.classList.remove('mobile-open');
      store.navigate({ view: navEl.dataset.nav, id: navEl.dataset.id });
      return;
    }

    // Track row click -> Play track
    const trackRow = e.target.closest('[data-action="play-track"]');
    if (trackRow) {
      playTrackById(trackRow.dataset.trackId, trackRow.dataset.contextId);
    }
  });

  // Right-click on any track row opens Spotify Context Menu
  document.addEventListener('contextmenu', (e) => {
    const row = e.target.closest('.track-row[data-track-id]');
    if (!row) return;
    e.preventDefault();
    openContextMenu(e.clientX, e.clientY, row.dataset.trackId, row.dataset.userPlaylistId);
  });

  // Real-time EQ slider adjustments
  document.addEventListener('input', (e) => {
    if (e.target.matches('[data-eq-band]')) {
      const band = Number(e.target.dataset.eqBand);
      const val = parseFloat(e.target.value);
      store.eqGains[band] = val;
      store.eqPreset = 'custom';
      audio.setEqGain(band, val);
      store.persist();
      const label = document.getElementById(`eq-db-${band}`);
      if (label) label.textContent = `${val > 0 ? '+' : ''}${val.toFixed(1)} dB`;
      document.querySelectorAll('.eq-preset-btn').forEach((b) => b.classList.remove('active'));
    }
  });

  // Create / Edit Playlist form submit
  document.addEventListener('submit', (e) => {
    if (e.target.id !== 'playlist-form') return;
    e.preventDefault();
    const editId = e.target.dataset.editId;
    const title = document.getElementById('pl-title-input')?.value || '';
    const description = document.getElementById('pl-desc-input')?.value || '';
    const cover = document.getElementById('pl-cover-input')?.value || '';

    if (editId) {
      store.updatePlaylist(editId, { title, description, cover });
      showToast('Đã cập nhật thông tin playlist');
      closeModal();
    } else {
      const pl = store.createPlaylist({ title, description, cover });
      if (pendingTrackForNewPlaylist) {
        store.addTrackToPlaylist(pl.id, pendingTrackForNewPlaylist);
      }
      showToast(`Đã tạo playlist "${pl.title}"`);
      closeModal();
      store.navigate({ view: 'playlist', id: pl.id });
    }
  });

  // Drag & Drop local music anywhere on window
  let dragDepth = 0;
  window.addEventListener('dragenter', (e) => {
    if (e.dataTransfer?.types?.includes('Files')) {
      dragDepth++;
      dom.dropOverlay.classList.remove('hidden');
    }
  });
  window.addEventListener('dragover', (e) => {
    if (e.dataTransfer?.types?.includes('Files')) {
      e.preventDefault();
    }
  });
  window.addEventListener('dragleave', () => {
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0) dom.dropOverlay.classList.add('hidden');
  });
  window.addEventListener('drop', (e) => {
    e.preventDefault();
    dragDepth = 0;
    dom.dropOverlay.classList.add('hidden');
    if (e.dataTransfer?.files?.length) {
      handleLocalFiles(e.dataTransfer.files);
    }
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

    if (e.key === 'Escape') {
      closeContextMenu();
      closeModal();
      if (store.cinemaOpen) closeCinema();
      return;
    }

    if (isTyping) return;

    if (e.code === 'Space') {
      e.preventDefault();
      togglePlayPause();
    } else if (e.key === '/' || (e.ctrlKey && e.key.toLowerCase() === 'k')) {
      e.preventDefault();
      dom.searchInput.focus();
    } else if (e.key.toLowerCase() === 'm') {
      store.isMuted = !store.isMuted;
      audio.setMuted(store.isMuted);
      updatePlayerBarUI();
    } else if (e.key === 'ArrowRight' && e.shiftKey) {
      playNextTrack();
    } else if (e.key === 'ArrowLeft' && e.shiftKey) {
      playPrevTrack();
    } else if (e.key === 'ArrowRight') {
      audio.seek(store.currentTime + 5);
    } else if (e.key === 'ArrowLeft') {
      audio.seek(store.currentTime - 5);
    } else if (e.key === '?') {
      openModal(renderShortcutsModal());
    }
  });
}

function handleContextAction(btn) {
  const action = btn.dataset.ctx;
  const trackId = btn.dataset.trackId;

  if (action === 'play-now') {
    playTrackById(trackId, store.contextId);
  } else if (action === 'add-queue') {
    store.addToUserQueue(trackId);
    showToast('Đã thêm vào danh sách chờ');
  } else if (action === 'toggle-like') {
    const added = store.toggleLike(trackId);
    showToast(added ? 'Đã thêm vào Bài hát đã thích' : 'Đã xóa khỏi Bài hát đã thích');
  } else if (action === 'add-to-pl') {
    const added = store.addTrackToPlaylist(btn.dataset.playlistId, trackId);
    showToast(added ? 'Đã thêm vào playlist' : 'Bài hát đã có trong playlist này');
  } else if (action === 'new-pl-with-track') {
    pendingTrackForNewPlaylist = trackId;
    openModal(renderPlaylistModal(null));
  } else if (action === 'remove-from-pl') {
    store.removeTrackFromPlaylist(btn.dataset.playlistId, trackId);
    showToast('Đã xóa bài hát khỏi playlist');
  } else if (action === 'goto-artist') {
    store.navigate({ view: 'artist', id: btn.dataset.id });
  } else if (action === 'goto-album') {
    store.navigate({ view: 'album', id: btn.dataset.id });
  }
}

function openCinema() {
  store.cinemaOpen = true;
  updateCinemaUI();
  dom.cinemaOverlay.classList.remove('hidden');
  dom.cinemaOverlay.setAttribute('aria-hidden', 'false');
}

function closeCinema() {
  store.cinemaOpen = false;
  dom.cinemaOverlay.classList.add('hidden');
  dom.cinemaOverlay.setAttribute('aria-hidden', 'true');
}

/* ==========================================================================
   INITIALIZATION
   ========================================================================== */
function init() {
  const initialTrack = store.getCurrentTrack();
  audio.setVolume(store.volume);
  audio.setAllEqGains(store.eqGains);
  audio.loadTrack(initialTrack, false);
  store.duration = initialTrack?.duration || 180;

  bindEvents();
  updatePlayerBarUI();
  updateCinemaUI();
  renderAll(true);
  startVisualizerLoop();
}

init();
