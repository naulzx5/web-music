/**
 * Left Library Sidebar, Right Now Playing & Queue Panels, Modals, and Context Menu
 */
import { AVAILABLE_COVERS, EQ_PRESETS } from '../data/catalog.js';
import { escapeHtml, formatNumber, ICONS } from './format.js';

const EQ_BAND_LABELS = ['60 Hz', '230 Hz', '910 Hz', '3.6 kHz', '14 kHz'];

/* =========================== LEFT LIBRARY SIDEBAR =========================== */
export function renderLibrary(store) {
  const filter = store.libraryFilter;
  const search = (store.librarySearch || '').trim().toLowerCase();
  const route = store.currentRoute;
  const items = [];

  // Always show Liked Songs in 'all' and 'playlists'
  if (filter === 'all' || filter === 'playlists') {
    items.push({
      type: 'liked',
      id: 'liked',
      title: 'Bài hát đã thích',
      sub: `Playlist • ${store.likedTrackIds.size} bài hát`,
      pinned: true,
      likedStyle: true,
      isPlaying: store.isPlaying && store.contextId === 'liked:liked'
    });
  }

  // Local uploaded files
  if (filter === 'all' || filter === 'local') {
    items.push({
      type: 'local',
      id: 'local',
      title: 'Nhạc của tôi (Cục bộ)',
      sub: `Tệp máy tính • ${store.localTracks.length} bài hát`,
      pinned: store.localTracks.length > 0,
      localStyle: true,
      isPlaying: store.isPlaying && store.contextId === 'local:local'
    });
  }

  // User created playlists
  if (filter === 'all' || filter === 'playlists' || filter === 'local') {
    store.userPlaylists.forEach((pl) => {
      items.push({
        type: 'playlist',
        id: pl.id,
        title: pl.title,
        sub: `Playlist • Bạn • ${pl.trackIds.length} bài`,
        cover: pl.cover,
        isPlaying: store.isPlaying && store.contextId === `playlist:${pl.id}`
      });
    });
  }

  // Saved editorial playlists
  if (filter === 'all' || filter === 'playlists') {
    store.editorialPlaylists
      .filter((pl) => store.savedPlaylistIds.has(pl.id))
      .forEach((pl) => {
        items.push({
          type: 'playlist',
          id: pl.id,
          title: pl.title,
          sub: `Playlist • ${pl.creator}`,
          cover: pl.cover,
          isPlaying: store.isPlaying && store.contextId === `playlist:${pl.id}`
        });
      });
  }

  // Followed artists
  if (filter === 'all' || filter === 'artists') {
    store.artists
      .filter((a) => store.followedArtistIds.has(a.id))
      .forEach((a) => {
        items.push({
          type: 'artist',
          id: a.id,
          title: a.name,
          sub: 'Nghệ sĩ',
          cover: a.avatar,
          round: true,
          isPlaying: store.isPlaying && store.contextId === `artist:${a.id}`
        });
      });
  }

  // Saved albums
  if (filter === 'all' || filter === 'albums') {
    store.albums
      .filter((alb) => store.savedAlbumIds.has(alb.id))
      .forEach((alb) => {
        const artist = store.getArtist(alb.artistId);
        items.push({
          type: 'album',
          id: alb.id,
          title: alb.title,
          sub: `Album • ${artist ? artist.name : 'Sonora'}`,
          cover: alb.cover,
          isPlaying: store.isPlaying && store.contextId === `album:${alb.id}`
        });
      });
  }

  let filtered = search
    ? items.filter((i) => i.title.toLowerCase().includes(search) || i.sub.toLowerCase().includes(search))
    : items;

  if (store.librarySort === 'alpha') {
    const pinned = filtered.filter((i) => i.pinned);
    const rest = filtered.filter((i) => !i.pinned).sort((a, b) => a.title.localeCompare(b.title, 'vi'));
    filtered = [...pinned, ...rest];
  }

  if (!filtered.length) {
    return `<div style="padding:20px 12px;text-align:center;color:var(--text-secondary);font-size:13px;">Không có mục nào khớp bộ lọc.</div>`;
  }

  return filtered
    .map((item) => {
      const isActiveRoute =
        (item.type === 'liked' && route.view === 'liked') ||
        (item.type === 'local' && route.view === 'local') ||
        (route.view === item.type && route.id === item.id);

      let thumbHtml = '';
      if (item.likedStyle) {
        thumbHtml = `<div class="lib-thumb liked-gradient">${ICONS.heart(20, true)}</div>`;
      } else if (item.localStyle) {
        thumbHtml = `<div class="lib-thumb local-gradient">${ICONS.musicNote(20)}</div>`;
      } else {
        thumbHtml = `<div class="lib-thumb ${item.round ? 'round' : ''}"><img src="${escapeHtml(item.cover)}" alt="" loading="lazy" /></div>`;
      }

      return `
        <button
          class="lib-item ${isActiveRoute ? 'active' : ''} ${item.isPlaying ? 'is-playing' : ''}"
          data-nav="${item.type}"
          data-id="${escapeHtml(item.id)}"
          title="${escapeHtml(item.title)}"
          role="listitem"
        >
          ${thumbHtml}
          <div class="lib-item-meta">
            <span class="lib-item-title">${escapeHtml(item.title)}</span>
            <span class="lib-item-sub">${item.pinned ? ICONS.pin() : ''}${escapeHtml(item.sub)}</span>
          </div>
          ${item.isPlaying ? `<div class="lib-item-playing">${ICONS.eqBars(false)}</div>` : ''}
        </button>
      `;
    })
    .join('');
}

/* =========================== RIGHT PANEL (NOW PLAYING / QUEUE) =========================== */
export function renderRightPanel(store) {
  if (store.rightPanelTab === 'queue') {
    return renderQueueTab(store);
  }
  return renderNowPlayingTab(store);
}

function renderNowPlayingTab(store) {
  const track = store.getCurrentTrack();
  if (!track) return '';

  const artist = track.artistId ? store.getArtist(track.artistId) : null;
  const isLiked = store.likedTrackIds.has(track.id);
  const isFollowed = artist ? store.followedArtistIds.has(artist.id) : false;

  // Peek next track
  const nextId =
    store.userQueue[0] ||
    (() => {
      const list = store.contextQueue;
      const idx = list.indexOf(track.id);
      return idx >= 0 && idx + 1 < list.length ? list[idx + 1] : list[0];
    })();
  const nextTrack = nextId && nextId !== track.id ? store.getTrack(nextId) : null;

  return `
    <div class="np-cover-box">
      <img src="${escapeHtml(track.cover)}" alt="${escapeHtml(track.title)}" />
      <span class="np-live-badge">
        <span class="np-live-dot"></span>
        ${track.isLocal ? 'LOCAL HI-FI' : 'STUDIO AUDIO'}
      </span>
    </div>

    <div class="np-title-row">
      <div style="min-width:0;">
        <div class="np-track-title">${escapeHtml(track.title)}</div>
        ${
          artist
            ? `<button class="np-track-artist link-btn" data-nav="artist" data-id="${escapeHtml(artist.id)}">${escapeHtml(artist.name)}</button>`
            : `<div class="np-track-artist">${escapeHtml(store.getArtistName(track))}</div>`
        }
      </div>
      <button class="icon-ghost-btn like-btn ${isLiked ? 'liked' : ''}" data-action="toggle-like" data-track-id="${escapeHtml(track.id)}" title="${isLiked ? 'Bỏ thích' : 'Thích'}">
        ${ICONS.heart(19, isLiked)}
      </button>
    </div>

    <div class="mini-viz-card">
      <div class="mini-viz-top">
        <span>Phổ âm thanh thời gian thực</span>
        <span style="color:var(--accent-hover);">${track.synth ? track.synth.bpm + ' BPM' : 'PCM'}</span>
      </div>
      <canvas id="mini-visualizer" width="290" height="54"></canvas>
    </div>

    ${
      artist
        ? `
      <div class="np-artist-card">
        <div class="np-artist-banner">
          <img src="${escapeHtml(artist.avatar)}" alt="" />
          <span class="np-artist-label">Giới thiệu về nghệ sĩ</span>
        </div>
        <div class="np-artist-body">
          <div class="np-artist-head">
            <div>
              <button class="np-artist-name link-btn" data-nav="artist" data-id="${escapeHtml(artist.id)}">${escapeHtml(artist.name)}</button>
              <div class="np-artist-listeners">${formatNumber(artist.monthlyListeners)} người nghe hàng tháng</div>
            </div>
            <button class="follow-btn ${isFollowed ? 'following' : ''}" data-action="toggle-follow" data-artist-id="${escapeHtml(artist.id)}">
              ${isFollowed ? 'Đang theo dõi' : 'Theo dõi'}
            </button>
          </div>
          <p class="np-artist-bio">${escapeHtml(artist.bio)}</p>
        </div>
      </div>
    `
        : ''
    }

    ${
      nextTrack
        ? `
      <div class="np-next-card">
        <div class="np-next-head">
          <span>Tiếp theo trong danh sách</span>
          <button class="shelf-more-btn" data-right-tab-jump="queue">Mở hàng đợi</button>
        </div>
        <div class="queue-item" data-action="play-track" data-track-id="${escapeHtml(nextTrack.id)}" data-context-id="${escapeHtml(store.contextId)}">
          <img src="${escapeHtml(nextTrack.cover)}" alt="" />
          <div class="queue-item-info">
            <div class="queue-item-title">${escapeHtml(nextTrack.title)}</div>
            <div class="queue-item-artist">${escapeHtml(store.getArtistName(nextTrack))}</div>
          </div>
        </div>
      </div>
    `
        : ''
    }
  `;
}

function renderQueueTab(store) {
  const current = store.getCurrentTrack();
  const userQueued = store.userQueue.map((id) => store.getTrack(id)).filter(Boolean);

  const curIdx = store.contextQueue.indexOf(current?.id);
  const upcomingIds =
    curIdx >= 0 ? store.contextQueue.slice(curIdx + 1, curIdx + 12) : store.contextQueue.slice(0, 10);
  const upcoming = upcomingIds.map((id) => store.getTrack(id)).filter(Boolean);

  return `
    <div>
      <div class="queue-section-title"><span>Đang phát</span></div>
      ${
        current
          ? `
        <div class="queue-item current">
          <img src="${escapeHtml(current.cover)}" alt="" />
          <div class="queue-item-info">
            <div class="queue-item-title">${escapeHtml(current.title)}</div>
            <div class="queue-item-artist">${escapeHtml(store.getArtistName(current))}</div>
          </div>
          ${ICONS.eqBars(!store.isPlaying)}
        </div>
      `
          : ''
      }
    </div>

    ${
      userQueued.length
        ? `
      <div>
        <div class="queue-section-title">
          <span>Tiếp theo trong hàng đợi (${userQueued.length})</span>
          <button class="shelf-more-btn" data-action="clear-queue">Xóa tất cả</button>
        </div>
        ${userQueued
          .map(
            (t, idx) => `
            <div class="queue-item" data-action="play-queued-index" data-queue-index="${idx}">
              <img src="${escapeHtml(t.cover)}" alt="" />
              <div class="queue-item-info">
                <div class="queue-item-title">${escapeHtml(t.title)}</div>
                <div class="queue-item-artist">${escapeHtml(store.getArtistName(t))}</div>
              </div>
              <button class="icon-ghost-btn" data-action="remove-queued-index" data-queue-index="${idx}" title="Xóa khỏi danh sách chờ">×</button>
            </div>
          `
          )
          .join('')}
      </div>
    `
        : ''
    }

    <div>
      <div class="queue-section-title"><span>Tiếp theo từ danh sách phát</span></div>
      ${
        upcoming.length
          ? upcoming
              .map(
                (t) => `
              <div class="queue-item" data-action="play-track" data-track-id="${escapeHtml(t.id)}" data-context-id="${escapeHtml(store.contextId)}">
                <img src="${escapeHtml(t.cover)}" alt="" />
                <div class="queue-item-info">
                  <div class="queue-item-title">${escapeHtml(t.title)}</div>
                  <div class="queue-item-artist">${escapeHtml(store.getArtistName(t))}</div>
                </div>
              </div>
            `
              )
              .join('')
          : `<p style="color:var(--text-secondary);font-size:13px;">Hết danh sách phát hiện tại.</p>`
      }
    </div>
  `;
}

/* =========================== MODALS =========================== */
export function renderEqualizerModal(store) {
  return `
    <div class="modal-header">
      <h3>Bộ chỉnh âm Equalizer 5 Băng Tần</h3>
      <button class="icon-ghost-btn" data-action="close-modal">×</button>
    </div>
    <div class="modal-body">
      <div class="eq-presets">
        ${Object.entries(EQ_PRESETS)
          .map(
            ([key, preset]) => `
            <button
              class="eq-preset-btn ${store.eqPreset === key ? 'active' : ''}"
              data-action="apply-eq-preset"
              data-preset="${key}"
            >
              ${escapeHtml(preset.label)}
            </button>
          `
          )
          .join('')}
      </div>

      <div class="eq-bands-grid">
        ${store.eqGains
          .map(
            (db, i) => `
            <div class="eq-band">
              <span class="eq-db" id="eq-db-${i}">${db > 0 ? '+' : ''}${Number(db).toFixed(1)} dB</span>
              <div class="eq-slider-wrap">
                <input
                  type="range"
                  class="eq-range"
                  min="-12"
                  max="12"
                  step="0.5"
                  value="${db}"
                  data-eq-band="${i}"
                  aria-label="Băng tần ${EQ_BAND_LABELS[i]}"
                />
              </div>
              <span class="eq-freq">${EQ_BAND_LABELS[i]}</span>
            </div>
          `
          )
          .join('')}
      </div>
      <p style="font-size:12.5px;color:var(--text-secondary);">Thay đổi có tác dụng tức thì trên cả nhạc nền Hi-Fi lẫn các tệp âm thanh bạn tải lên từ máy tính.</p>
    </div>
    <div class="modal-footer">
      <button class="btn-ghost" data-action="apply-eq-preset" data-preset="flat">Đặt lại mặc định</button>
      <button class="btn-primary" data-action="close-modal">Xong</button>
    </div>
  `;
}

export function renderPlaylistModal(existing = null) {
  const selectedCover = existing?.cover || AVAILABLE_COVERS[0];
  return `
    <div class="modal-header">
      <h3>${existing ? 'Chỉnh sửa thông tin Playlist' : 'Tạo Playlist mới'}</h3>
      <button class="icon-ghost-btn" data-action="close-modal">×</button>
    </div>
    <form id="playlist-form" data-edit-id="${existing ? escapeHtml(existing.id) : ''}">
      <div class="modal-body">
        <div class="form-field">
          <label for="pl-title-input">Tên playlist</label>
          <input id="pl-title-input" class="form-input" type="text" required maxlength="60" placeholder="Ví dụ: Nhạc chill đi làm..." value="${escapeHtml(existing?.title || '')}" />
        </div>
        <div class="form-field">
          <label for="pl-desc-input">Mô tả ngắn</label>
          <textarea id="pl-desc-input" class="form-input" rows="2" maxlength="160" placeholder="Thêm mô tả cho danh sách phát...">${escapeHtml(existing?.description || '')}</textarea>
        </div>
        <div class="form-field">
          <label>Chọn ảnh bìa</label>
          <input type="hidden" id="pl-cover-input" value="${escapeHtml(selectedCover)}" />
          <div class="cover-picker-grid">
            ${AVAILABLE_COVERS.map(
              (cov) => `
              <button type="button" class="cover-pick-opt ${cov === selectedCover ? 'selected' : ''}" data-pick-cover="${escapeHtml(cov)}">
                <img src="${escapeHtml(cov)}" alt="" />
              </button>
            `
            ).join('')}
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn-ghost" data-action="close-modal">Hủy</button>
        <button type="submit" class="btn-primary">${existing ? 'Lưu thay đổi' : 'Tạo Playlist'}</button>
      </div>
    </form>
  `;
}

export function renderShortcutsModal() {
  const rows = [
    ['Phát / Tạm dừng', 'Space'],
    ['Tua lùi / Tua nhanh 5 giây', '← / →'],
    ['Bài trước / Bài tiếp theo', 'Shift + ← / →'],
    ['Tắt / Bật âm thanh', 'M'],
    ['Tìm kiếm nhanh', '/'],
    ['Đóng hộp thoại / Thoát Cinema', 'Esc']
  ];
  return `
    <div class="modal-header">
      <h3>Phím tắt Sonora Studio</h3>
      <button class="icon-ghost-btn" data-action="close-modal">×</button>
    </div>
    <div class="modal-body">
      <div class="shortcuts-grid">
        ${rows
          .map(
            ([label, key]) => `
            <span>${escapeHtml(label)}</span>
            <span class="kbd-chip">${escapeHtml(key)}</span>
          `
          )
          .join('')}
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn-primary" data-action="close-modal">Đã hiểu</button>
    </div>
  `;
}

export function renderProfileModal(store) {
  return `
    <div class="modal-header">
      <h3>Tài khoản Sonora Premium</h3>
      <button class="icon-ghost-btn" data-action="close-modal">×</button>
    </div>
    <div class="modal-body">
      <div style="display:flex;align-items:center;gap:14px;">
        <div class="profile-avatar" style="width:54px;height:54px;font-size:22px;">M</div>
        <div>
          <div style="font-size:17px;font-weight:800;">Thành viên Sonora Hi-Fi</div>
          <div style="font-size:13px;color:var(--accent-hover);font-weight:700;">Gói Premium Studio • Không quảng cáo</div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:6px;">
        <div style="background:#171717;padding:12px;border-radius:8px;text-align:center;">
          <div style="font-size:20px;font-weight:800;">${store.likedTrackIds.size}</div>
          <div style="font-size:12px;color:var(--text-secondary);">Bài đã thích</div>
        </div>
        <div style="background:#171717;padding:12px;border-radius:8px;text-align:center;">
          <div style="font-size:20px;font-weight:800;">${store.userPlaylists.length}</div>
          <div style="font-size:12px;color:var(--text-secondary);">Playlist tạo</div>
        </div>
        <div style="background:#171717;padding:12px;border-radius:8px;text-align:center;">
          <div style="font-size:20px;font-weight:800;">${store.followedArtistIds.size}</div>
          <div style="font-size:12px;color:var(--text-secondary);">Đang theo dõi</div>
        </div>
      </div>
      <p style="font-size:12.5px;color:var(--text-secondary);">Mọi playlist cá nhân, danh sách yêu thích và cấu hình Equalizer đều được tự động lưu trên trình duyệt của bạn.</p>
    </div>
    <div class="modal-footer">
      <button class="btn-primary" data-action="close-modal">Đóng</button>
    </div>
  `;
}

/* =========================== FLOATING CONTEXT MENU =========================== */
export function renderTrackContextMenu(store, trackId, userPlaylistId = '') {
  const track = store.getTrack(trackId);
  if (!track) return '';
  const isLiked = store.likedTrackIds.has(trackId);

  return `
    <button class="ctx-item" data-ctx="play-now" data-track-id="${escapeHtml(trackId)}">▶ Phát ngay</button>
    <button class="ctx-item" data-ctx="add-queue" data-track-id="${escapeHtml(trackId)}">+ Thêm vào danh sách chờ</button>
    <button class="ctx-item" data-ctx="toggle-like" data-track-id="${escapeHtml(trackId)}">${isLiked ? '♥ Bỏ khỏi Bài hát đã thích' : '♡ Lưu vào Bài hát đã thích'}</button>
    <div class="ctx-divider"></div>
    <div class="ctx-heading">Thêm vào Playlist</div>
    ${store.userPlaylists
      .map(
        (pl) => `
        <button class="ctx-item" data-ctx="add-to-pl" data-playlist-id="${escapeHtml(pl.id)}" data-track-id="${escapeHtml(trackId)}">
          ♫ ${escapeHtml(pl.title)}
        </button>
      `
      )
      .join('')}
    <button class="ctx-item" data-ctx="new-pl-with-track" data-track-id="${escapeHtml(trackId)}">+ Tạo playlist mới...</button>
    ${
      userPlaylistId
        ? `<div class="ctx-divider"></div>
           <button class="ctx-item" style="color:#fca5a5;" data-ctx="remove-from-pl" data-playlist-id="${escapeHtml(userPlaylistId)}" data-track-id="${escapeHtml(trackId)}">✕ Xóa khỏi playlist này</button>`
        : ''
    }
    ${
      track.artistId || track.albumId
        ? `<div class="ctx-divider"></div>
           ${track.artistId ? `<button class="ctx-item" data-ctx="goto-artist" data-id="${escapeHtml(track.artistId)}">Đi đến Nghệ sĩ</button>` : ''}
           ${track.albumId ? `<button class="ctx-item" data-ctx="goto-album" data-id="${escapeHtml(track.albumId)}">Đi đến Album</button>` : ''}`
        : ''
    }
  `;
}
