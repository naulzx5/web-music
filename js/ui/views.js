/**
 * Main Center Stage Views:
 *  - Home, Search/Browse, Category, Playlist Detail, Album Detail, Artist Detail, Liked Songs, Local Files, Synced Lyrics
 */
import { BROWSE_CATEGORIES } from '../data/catalog.js';
import {
  escapeHtml,
  formatTime,
  formatTotalDuration,
  formatNumber,
  getGreeting,
  ICONS
} from './format.js';

export function renderMainView(store) {
  const route = store.currentRoute;
  switch (route.view) {
    case 'search':
      return { html: renderSearchView(store), ambient: '#1e293b' };
    case 'category':
      return renderCategoryView(store, route.id);
    case 'playlist':
      return renderPlaylistView(store, route.id);
    case 'album':
      return renderAlbumView(store, route.id);
    case 'artist':
      return renderArtistView(store, route.id);
    case 'liked':
      return renderLikedView(store);
    case 'local':
      return renderLocalView(store);
    case 'lyrics':
      return renderLyricsView(store);
    case 'home':
    default:
      return renderHomeView(store);
  }
}

function isContextPlaying(store, contextId) {
  return store.isPlaying && store.contextId === contextId;
}

function renderTrackList(store, tracks, contextId, options = {}) {
  if (!tracks.length) {
    return `
      <div class="empty-state">
        ${ICONS.musicNote(42)}
        <h3>Chưa có bài hát nào</h3>
        <p>${escapeHtml(options.emptyText || 'Thêm bài hát vào danh sách để bắt đầu thưởng thức âm nhạc.')}</p>
      </div>
    `;
  }

  const showAlbum = options.showAlbum !== false;
  const userPlaylistId = options.userPlaylistId || '';

  return `
    <div class="track-table-header">
      <span style="text-align:center">#</span>
      <span>Tiêu đề</span>
      ${showAlbum ? '<span class="col-album">Album</span>' : '<span class="col-album">Thể loại</span>'}
      <span class="col-plays">Lượt nghe</span>
      <span class="col-right">${ICONS.clock(15)}</span>
    </div>
    <div class="track-list" data-context-id="${escapeHtml(contextId)}">
      ${tracks
        .map((track, idx) => {
          const isActive = store.currentTrackId === track.id;
          const isPlayingThis = isActive && store.isPlaying;
          const isLiked = store.likedTrackIds.has(track.id);
          const artistName = store.getArtistName(track);
          const albumName = store.getAlbumName(track);

          return `
            <div
              class="track-row ${isActive ? 'active' : ''}"
              data-action="play-track"
              data-track-id="${escapeHtml(track.id)}"
              data-context-id="${escapeHtml(contextId)}"
              data-user-playlist-id="${escapeHtml(userPlaylistId)}"
            >
              <div class="track-idx-cell">
                ${isActive ? ICONS.eqBars(!isPlayingThis) : `<span class="track-idx-num">${idx + 1}</span>`}
                <span class="track-idx-play">${isPlayingThis ? ICONS.pause(15) : ICONS.play(15)}</span>
              </div>

              <div class="track-main-cell">
                <img class="track-thumb" src="${escapeHtml(track.cover)}" alt="" loading="lazy" />
                <div class="track-titles">
                  <div class="track-name">
                    ${track.explicit ? '<span class="explicit-tag">E</span>' : ''}
                    <span>${escapeHtml(track.title)}</span>
                  </div>
                  ${
                    track.artistId
                      ? `<button class="track-artist-link" data-nav="artist" data-id="${escapeHtml(track.artistId)}">${escapeHtml(artistName)}</button>`
                      : `<span class="track-artist-link">${escapeHtml(artistName)}</span>`
                  }
                </div>
              </div>

              ${
                showAlbum
                  ? track.albumId
                    ? `<button class="track-album-cell col-album" data-nav="album" data-id="${escapeHtml(track.albumId)}">${escapeHtml(albumName)}</button>`
                    : `<span class="track-album-cell col-album">${escapeHtml(albumName)}</span>`
                  : `<span class="track-album-cell col-album">${escapeHtml(track.genre || 'Nhạc số')}</span>`
              }

              <div class="track-plays-cell col-plays">${formatNumber(track.plays || 1)}</div>

              <div class="track-end-cell">
                <button
                  class="track-row-like ${isLiked ? 'liked' : ''}"
                  data-action="toggle-like"
                  data-track-id="${escapeHtml(track.id)}"
                  title="${isLiked ? 'Bỏ thích' : 'Lưu vào Bài hát đã thích'}"
                >
                  ${ICONS.heart(16, isLiked)}
                </button>
                <span class="track-duration">${formatTime(track.duration)}</span>
                <button
                  class="track-more-btn"
                  data-action="open-track-menu"
                  data-track-id="${escapeHtml(track.id)}"
                  data-user-playlist-id="${escapeHtml(userPlaylistId)}"
                  title="Tùy chọn khác"
                >
                  ${ICONS.dots(16)}
                </button>
              </div>
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}

function renderMediaCard({ type, id, title, subtitle, cover, color, isRound = false, store }) {
  const contextKey = `${type}:${id}`;
  const playing = isContextPlaying(store, contextKey);
  return `
    <div
      class="media-card ${isRound ? 'artist-card' : ''} ${playing ? 'is-playing' : ''}"
      data-nav="${escapeHtml(type)}"
      data-id="${escapeHtml(id)}"
      data-hover-color="${escapeHtml(color || '#1e4d3a')}"
    >
      <div class="media-cover-wrap">
        <img src="${escapeHtml(cover)}" alt="${escapeHtml(title)}" loading="lazy" />
        <button
          class="card-play-fab"
          data-action="play-collection"
          data-col-type="${escapeHtml(type)}"
          data-col-id="${escapeHtml(id)}"
          title="${playing ? 'Tạm dừng' : 'Phát'}"
        >
          ${playing ? ICONS.pause(20) : ICONS.play(20)}
        </button>
      </div>
      <div class="media-card-title">${escapeHtml(title)}</div>
      <div class="media-card-desc">${escapeHtml(subtitle)}</div>
    </div>
  `;
}

/* =========================== HOME VIEW =========================== */
function renderHomeView(store) {
  const filter = store.homeFilter || 'all';
  const curTrack = store.getCurrentTrack();
  const baseAmbient = curTrack?.color || '#1b5e4a';

  // Quick-pick top cards (2x4 Spotify header grid)
  const quickPicks = [
    {
      type: 'liked',
      id: 'liked',
      title: 'Bài hát đã thích',
      cover: null,
      color: '#4e29b8',
      isLikedCard: true
    },
    ...store.editorialPlaylists.slice(0, 7).map((p) => ({
      type: 'playlist',
      id: p.id,
      title: p.title,
      cover: p.cover,
      color: p.color
    }))
  ];

  // Filtered playlists
  let madeForYou = store.editorialPlaylists.slice(0, 5);
  let moodPlaylists = store.editorialPlaylists.slice(3, 8);
  if (filter === 'chill') {
    madeForYou = store.editorialPlaylists.filter((p) =>
      ['Lo-Fi & Chill', 'Acoustic', 'Jazz & Cà Phê', 'Tập trung'].includes(p.category)
    );
  } else if (filter === 'energy') {
    madeForYou = store.editorialPlaylists.filter((p) =>
      ['Synthwave', 'EDM & House', 'V-Pop'].includes(p.category)
    );
  }

  const html = `
    <div class="home-pills">
      <button class="home-pill ${filter === 'all' ? 'active' : ''}" data-home-filter="all">Tất cả</button>
      <button class="home-pill ${filter === 'music' ? 'active' : ''}" data-home-filter="music">Âm nhạc</button>
      <button class="home-pill ${filter === 'chill' ? 'active' : ''}" data-home-filter="chill">Chill & Tập trung</button>
      <button class="home-pill ${filter === 'energy' ? 'active' : ''}" data-home-filter="energy">Năng lượng & Đêm</button>
    </div>

    <h1 class="greeting-heading">${getGreeting()}</h1>

    <section class="quick-picks-grid" aria-label="Phát nhanh">
      ${quickPicks
        .map((item) => {
          const ctxKey = item.type === 'liked' ? 'liked:liked' : `playlist:${item.id}`;
          const playing = isContextPlaying(store, ctxKey);
          return `
            <div
              class="quick-pick-card ${playing ? 'is-playing' : ''}"
              data-nav="${item.type}"
              data-id="${escapeHtml(item.id)}"
              data-hover-color="${escapeHtml(item.color)}"
            >
              ${
                item.isLikedCard
                  ? `<div class="quick-pick-thumb lib-thumb liked-gradient" style="width:58px;height:58px;border-radius:0;">${ICONS.heart(24, true)}</div>`
                  : `<img class="quick-pick-thumb" src="${escapeHtml(item.cover)}" alt="" />`
              }
              <span class="quick-pick-title">${escapeHtml(item.title)}</span>
              <button
                class="quick-pick-play"
                data-action="play-collection"
                data-col-type="${item.type}"
                data-col-id="${escapeHtml(item.id)}"
                title="${playing ? 'Tạm dừng' : 'Phát'}"
              >
                ${playing ? ICONS.pause(18) : ICONS.play(18)}
              </button>
            </div>
          `;
        })
        .join('')}
    </section>

    <section class="shelf-section">
      <div class="shelf-header">
        <div>
          <h2 class="shelf-title">Dành riêng cho bạn</h2>
          <p class="shelf-subtitle">Tuyển chọn thông minh theo gu âm nhạc của bạn hôm nay</p>
        </div>
        <button class="shelf-more-btn" data-nav="search">Khám phá thêm</button>
      </div>
      <div class="media-grid">
        ${madeForYou
          .map((pl) =>
            renderMediaCard({
              type: 'playlist',
              id: pl.id,
              title: pl.title,
              subtitle: pl.description,
              cover: pl.cover,
              color: pl.color,
              store
            })
          )
          .join('')}
      </div>
    </section>

    <section class="shelf-section">
      <div class="shelf-header">
        <div>
          <h2 class="shelf-title">Nghệ sĩ phổ biến</h2>
          <p class="shelf-subtitle">Các nghệ sĩ được yêu thích nhất trên Sonora</p>
        </div>
      </div>
      <div class="media-grid">
        ${store.artists
          .map((artist) =>
            renderMediaCard({
              type: 'artist',
              id: artist.id,
              title: artist.name,
              subtitle: 'Nghệ sĩ • ' + formatNumber(artist.monthlyListeners) + ' người nghe',
              cover: artist.avatar,
              color: artist.color,
              isRound: true,
              store
            })
          )
          .join('')}
      </div>
    </section>

    <section class="shelf-section">
      <div class="shelf-header">
        <div>
          <h2 class="shelf-title">Album & EP nổi bật</h2>
          <p class="shelf-subtitle">Phát hành chất lượng cao Hi-Fi mới nhất</p>
        </div>
      </div>
      <div class="media-grid">
        ${store.albums
          .map((alb) => {
            const artist = store.getArtist(alb.artistId);
            return renderMediaCard({
              type: 'album',
              id: alb.id,
              title: alb.title,
              subtitle: `${alb.year} • ${artist ? artist.name : 'Sonora'}`,
              cover: alb.cover,
              color: alb.color,
              store
            });
          })
          .join('')}
      </div>
    </section>

    <section class="shelf-section">
      <div class="shelf-header">
        <div>
          <h2 class="shelf-title">Tâm trạng & Tập trung</h2>
          <p class="shelf-subtitle">Âm nhạc cho mọi khoảnh khắc trong ngày</p>
        </div>
      </div>
      <div class="media-grid">
        ${moodPlaylists
          .map((pl) =>
            renderMediaCard({
              type: 'playlist',
              id: pl.id,
              title: pl.title,
              subtitle: pl.description,
              cover: pl.cover,
              color: pl.color,
              store
            })
          )
          .join('')}
      </div>
    </section>
  `;

  return { html, ambient: baseAmbient };
}

/* =========================== SEARCH & BROWSE VIEW =========================== */
function renderSearchView(store) {
  const q = (store.searchQuery || '').trim().toLowerCase();

  if (!q) {
    return `
      <div class="shelf-header" style="margin-bottom:18px;">
        <div>
          <h1 class="greeting-heading" style="margin-bottom:4px;">Duyệt tìm tất cả</h1>
          <p class="shelf-subtitle">Chọn thể loại hoặc tâm trạng để khám phá ngay lập tức</p>
        </div>
      </div>
      <div class="categories-grid">
        ${BROWSE_CATEGORIES.map(
          (cat) => `
            <button
              class="category-card"
              style="background:${cat.bg};"
              data-nav="category"
              data-id="${escapeHtml(cat.id)}"
            >
              <h3>${escapeHtml(cat.name)}</h3>
              <img class="category-art" src="${escapeHtml(cat.cover)}" alt="" loading="lazy" />
            </button>
          `
        ).join('')}
      </div>
    `;
  }

  const matchedTracks = store.allTracks.filter(
    (t) =>
      t.title.toLowerCase().includes(q) ||
      store.getArtistName(t).toLowerCase().includes(q) ||
      store.getAlbumName(t).toLowerCase().includes(q) ||
      (t.genre || '').toLowerCase().includes(q)
  );
  const matchedArtists = store.artists.filter(
    (a) => a.name.toLowerCase().includes(q) || a.genre.toLowerCase().includes(q)
  );
  const matchedAlbums = store.albums.filter(
    (a) => a.title.toLowerCase().includes(q) || (store.getArtist(a.artistId)?.name || '').toLowerCase().includes(q)
  );
  const matchedPlaylists = store.allPlaylists.filter(
    (p) => p.title.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q)
  );

  if (!matchedTracks.length && !matchedArtists.length && !matchedAlbums.length && !matchedPlaylists.length) {
    return `
      <div class="empty-state">
        ${ICONS.musicNote(44)}
        <h3>Không tìm thấy kết quả cho "${escapeHtml(store.searchQuery)}"</h3>
        <p>Hãy thử kiểm tra chính tả hoặc tìm theo thể loại như Lo-Fi, Synthwave, V-Pop, Jazz, Đà Lạt...</p>
      </div>
    `;
  }

  // Pick top result
  const topArtist = matchedArtists[0];
  const topTrack = matchedTracks[0];
  const topResultHtml = topArtist
    ? `
      <div class="top-result-card" data-nav="artist" data-id="${escapeHtml(topArtist.id)}">
        <img class="top-result-cover round" src="${escapeHtml(topArtist.avatar)}" alt="" />
        <div class="top-result-title">${escapeHtml(topArtist.name)}</div>
        <div class="top-result-sub">
          <span class="result-type-pill">Nghệ sĩ</span>
          <span>${formatNumber(topArtist.monthlyListeners)} người nghe hàng tháng</span>
        </div>
        <button class="card-play-fab" data-action="play-collection" data-col-type="artist" data-col-id="${escapeHtml(topArtist.id)}">${ICONS.play(20)}</button>
      </div>
    `
    : topTrack
    ? `
      <div class="top-result-card" data-action="play-track" data-track-id="${escapeHtml(topTrack.id)}" data-context-id="search:${escapeHtml(q)}">
        <img class="top-result-cover" src="${escapeHtml(topTrack.cover)}" alt="" />
        <div class="top-result-title">${escapeHtml(topTrack.title)}</div>
        <div class="top-result-sub">
          <span class="result-type-pill">Bài hát</span>
          <span>${escapeHtml(store.getArtistName(topTrack))}</span>
        </div>
        <button class="card-play-fab" data-action="play-track" data-track-id="${escapeHtml(topTrack.id)}" data-context-id="search:${escapeHtml(q)}">${ICONS.play(20)}</button>
      </div>
    `
    : '';

  return `
    ${
      topResultHtml || matchedTracks.length
        ? `
      <section class="search-top-grid">
        <div>
          <h2 class="shelf-title" style="margin-bottom:14px;">Kết quả hàng đầu</h2>
          ${topResultHtml}
        </div>
        <div>
          <h2 class="shelf-title" style="margin-bottom:14px;">Bài hát</h2>
          ${renderTrackList(store, matchedTracks.slice(0, 5), `search:${q}`, { showAlbum: false })}
        </div>
      </section>
    `
        : ''
    }

    ${
      matchedArtists.length
        ? `
      <section class="shelf-section">
        <h2 class="shelf-title" style="margin-bottom:14px;">Nghệ sĩ</h2>
        <div class="media-grid">
          ${matchedArtists
            .map((a) =>
              renderMediaCard({
                type: 'artist',
                id: a.id,
                title: a.name,
                subtitle: 'Nghệ sĩ',
                cover: a.avatar,
                color: a.color,
                isRound: true,
                store
              })
            )
            .join('')}
        </div>
      </section>
    `
        : ''
    }

    ${
      matchedAlbums.length
        ? `
      <section class="shelf-section">
        <h2 class="shelf-title" style="margin-bottom:14px;">Album</h2>
        <div class="media-grid">
          ${matchedAlbums
            .map((alb) =>
              renderMediaCard({
                type: 'album',
                id: alb.id,
                title: alb.title,
                subtitle: `${alb.year} • ${store.getArtist(alb.artistId)?.name || ''}`,
                cover: alb.cover,
                color: alb.color,
                store
              })
            )
            .join('')}
        </div>
      </section>
    `
        : ''
    }

    ${
      matchedPlaylists.length
        ? `
      <section class="shelf-section">
        <h2 class="shelf-title" style="margin-bottom:14px;">Playlist</h2>
        <div class="media-grid">
          ${matchedPlaylists
            .map((pl) =>
              renderMediaCard({
                type: 'playlist',
                id: pl.id,
                title: pl.title,
                subtitle: pl.description,
                cover: pl.cover,
                color: pl.color,
                store
              })
            )
            .join('')}
        </div>
      </section>
    `
        : ''
    }
  `;
}

/* =========================== CATEGORY VIEW =========================== */
function renderCategoryView(store, categoryId) {
  const cat = BROWSE_CATEGORIES.find((c) => c.id === categoryId) || {
    id: categoryId,
    name: categoryId,
    bg: '#1b5e4a',
    cover: 'assets/covers/midnight-saigon.jpg'
  };

  const tracks = store.allTracks.filter((t) => t.genre === cat.id);
  const playlists = store.editorialPlaylists.filter((p) => p.category === cat.id);
  const fallbackTracks = tracks.length ? tracks : store.catalogTracks.slice(0, 6);
  const ctxKey = `category:${cat.id}`;
  const playing = isContextPlaying(store, ctxKey);

  const html = `
    <div class="detail-hero">
      <div class="detail-cover">
        <img src="${escapeHtml(cat.cover)}" alt="" />
      </div>
      <div class="detail-meta">
        <span class="detail-type">THỂ LOẠI & TÂM TRẠNG</span>
        <h1 class="detail-title">${escapeHtml(cat.name)}</h1>
        <p class="detail-description">Tuyển tập những bản nhạc ${escapeHtml(cat.name)} chất lượng cao được tuyển chọn bởi biên tập viên Sonora.</p>
      </div>
    </div>

    <div class="detail-actions">
      <button class="big-play-btn" data-action="play-collection" data-col-type="category" data-col-id="${escapeHtml(cat.id)}">
        ${playing ? ICONS.pause(24) : ICONS.play(24)}
      </button>
    </div>

    ${
      playlists.length
        ? `
      <section class="shelf-section">
        <h2 class="shelf-title" style="margin-bottom:14px;">Playlist tiêu biểu</h2>
        <div class="media-grid">
          ${playlists
            .map((pl) =>
              renderMediaCard({
                type: 'playlist',
                id: pl.id,
                title: pl.title,
                subtitle: pl.description,
                cover: pl.cover,
                color: pl.color,
                store
              })
            )
            .join('')}
        </div>
      </section>
    `
        : ''
    }

    <section class="shelf-section">
      <h2 class="shelf-title" style="margin-bottom:14px;">Bài hát nổi bật</h2>
      ${renderTrackList(store, fallbackTracks, ctxKey)}
    </section>
  `;

  return { html, ambient: cat.bg };
}

/* =========================== PLAYLIST DETAIL VIEW =========================== */
function renderPlaylistView(store, playlistId) {
  const pl = store.getPlaylist(playlistId);
  if (!pl) return renderHomeView(store);

  const tracks = pl.trackIds.map((id) => store.getTrack(id)).filter(Boolean);
  const totalSec = tracks.reduce((acc, t) => acc + (t.duration || 0), 0);
  const ctxKey = `playlist:${pl.id}`;
  const playing = isContextPlaying(store, ctxKey);
  const isSaved = store.savedPlaylistIds.has(pl.id);

  // Recommended quick-add tracks for user playlists
  const recommended = pl.isUser
    ? store.catalogTracks.filter((t) => !pl.trackIds.includes(t.id)).slice(0, 5)
    : [];

  const html = `
    <div class="detail-hero">
      <div class="detail-cover">
        <img src="${escapeHtml(pl.cover)}" alt="${escapeHtml(pl.title)}" />
      </div>
      <div class="detail-meta">
        <span class="detail-type">${pl.isUser ? 'PLAYLIST CỦA BẠN' : 'PLAYLIST CÔNG KHAI'}</span>
        <h1 class="detail-title">${escapeHtml(pl.title)}</h1>
        <p class="detail-description">${escapeHtml(pl.description || '')}</p>
        <div class="detail-stats">
          <strong>${escapeHtml(pl.creator || 'Sonora')}</strong>
          <span class="stat-dot">•</span>
          <span>${tracks.length} bài hát</span>
          ${totalSec ? `<span class="stat-dot">•</span><span>khoảng ${formatTotalDuration(totalSec)}</span>` : ''}
        </div>
      </div>
    </div>

    <div class="detail-actions">
      <button class="big-play-btn" data-action="play-collection" data-col-type="playlist" data-col-id="${escapeHtml(pl.id)}" title="${playing ? 'Tạm dừng' : 'Phát playlist'}">
        ${playing ? ICONS.pause(24) : ICONS.play(24)}
      </button>

      ${
        !pl.isUser
          ? `<button class="follow-btn ${isSaved ? 'following' : ''}" data-action="toggle-save-playlist" data-id="${escapeHtml(pl.id)}">
              ${isSaved ? 'Đã lưu vào Thư viện' : 'Lưu vào Thư viện'}
            </button>`
          : `<button class="secondary-action-btn" data-action="edit-playlist" data-id="${escapeHtml(pl.id)}">Chỉnh sửa</button>
             <button class="secondary-action-btn danger" data-action="delete-playlist" data-id="${escapeHtml(pl.id)}">Xóa playlist</button>`
      }
    </div>

    ${renderTrackList(store, tracks, ctxKey, {
      userPlaylistId: pl.isUser ? pl.id : '',
      emptyText: 'Playlist này hiện chưa có bài hát. Hãy nhấn "Thêm" từ danh sách gợi ý bên dưới!'
    })}

    ${
      pl.isUser && recommended.length
        ? `
      <section class="shelf-section" style="margin-top:34px;">
        <div class="shelf-header">
          <div>
            <h2 class="shelf-title">Đề xuất cho playlist của bạn</h2>
            <p class="shelf-subtitle">Nhấn Thêm để bổ sung nhanh vào "${escapeHtml(pl.title)}"</p>
          </div>
        </div>
        <div class="track-list">
          ${recommended
            .map(
              (t) => `
              <div class="track-row" style="grid-template-columns: 44px 1fr auto;">
                <img class="track-thumb" src="${escapeHtml(t.cover)}" alt="" />
                <div class="track-titles">
                  <div class="track-name">${escapeHtml(t.title)}</div>
                  <span class="track-artist-link">${escapeHtml(store.getArtistName(t))} • ${escapeHtml(store.getAlbumName(t))}</span>
                </div>
                <button class="follow-btn" data-action="quick-add-track" data-playlist-id="${escapeHtml(pl.id)}" data-track-id="${escapeHtml(t.id)}">
                  + Thêm
                </button>
              </div>
            `
            )
            .join('')}
        </div>
      </section>
    `
        : ''
    }
  `;

  return { html, ambient: pl.color || '#1b5e4a' };
}

/* =========================== ALBUM DETAIL VIEW =========================== */
function renderAlbumView(store, albumId) {
  const alb = store.getAlbum(albumId);
  if (!alb) return renderHomeView(store);

  const artist = store.getArtist(alb.artistId);
  const tracks = store.catalogTracks.filter((t) => t.albumId === alb.id);
  const totalSec = tracks.reduce((acc, t) => acc + t.duration, 0);
  const ctxKey = `album:${alb.id}`;
  const playing = isContextPlaying(store, ctxKey);
  const isSaved = store.savedAlbumIds.has(alb.id);

  const html = `
    <div class="detail-hero">
      <div class="detail-cover">
        <img src="${escapeHtml(alb.cover)}" alt="${escapeHtml(alb.title)}" />
      </div>
      <div class="detail-meta">
        <span class="detail-type">${escapeHtml(alb.type || 'ALBUM')}</span>
        <h1 class="detail-title">${escapeHtml(alb.title)}</h1>
        <div class="detail-stats">
          ${
            artist
              ? `<button class="link-btn" style="font-weight:700;color:#fff;" data-nav="artist" data-id="${escapeHtml(artist.id)}">${escapeHtml(artist.name)}</button>`
              : '<strong>Sonora</strong>'
          }
          <span class="stat-dot">•</span>
          <span>${alb.year}</span>
          <span class="stat-dot">•</span>
          <span>${tracks.length} bài hát, ${formatTotalDuration(totalSec)}</span>
        </div>
      </div>
    </div>

    <div class="detail-actions">
      <button class="big-play-btn" data-action="play-collection" data-col-type="album" data-col-id="${escapeHtml(alb.id)}">
        ${playing ? ICONS.pause(24) : ICONS.play(24)}
      </button>
      <button class="follow-btn ${isSaved ? 'following' : ''}" data-action="toggle-save-album" data-id="${escapeHtml(alb.id)}">
        ${isSaved ? 'Đã lưu Album' : 'Lưu Album'}
      </button>
    </div>

    ${renderTrackList(store, tracks, ctxKey, { showAlbum: false })}
  `;

  return { html, ambient: alb.color || '#1b5e4a' };
}

/* =========================== ARTIST DETAIL VIEW =========================== */
function renderArtistView(store, artistId) {
  const artist = store.getArtist(artistId);
  if (!artist) return renderHomeView(store);

  const tracks = store.catalogTracks
    .filter((t) => t.artistId === artist.id)
    .sort((a, b) => b.plays - a.plays);
  const albums = store.albums.filter((a) => a.artistId === artist.id);
  const ctxKey = `artist:${artist.id}`;
  const playing = isContextPlaying(store, ctxKey);
  const isFollowed = store.followedArtistIds.has(artist.id);

  const html = `
    <div class="detail-hero">
      <div class="detail-cover round">
        <img src="${escapeHtml(artist.avatar)}" alt="${escapeHtml(artist.name)}" />
      </div>
      <div class="detail-meta">
        ${
          artist.verified
            ? `<span class="verified-badge">${ICONS.verified()} Nghệ sĩ đã xác minh</span>`
            : `<span class="detail-type">NGHỆ SĨ</span>`
        }
        <h1 class="detail-title">${escapeHtml(artist.name)}</h1>
        <p class="detail-stats"><strong>${formatNumber(artist.monthlyListeners)}</strong> người nghe hàng tháng • ${escapeHtml(artist.genre)}</p>
      </div>
    </div>

    <div class="detail-actions">
      <button class="big-play-btn" data-action="play-collection" data-col-type="artist" data-col-id="${escapeHtml(artist.id)}">
        ${playing ? ICONS.pause(24) : ICONS.play(24)}
      </button>
      <button class="follow-btn ${isFollowed ? 'following' : ''}" data-action="toggle-follow" data-artist-id="${escapeHtml(artist.id)}">
        ${isFollowed ? 'Đang theo dõi' : 'Theo dõi'}
      </button>
    </div>

    <section class="shelf-section">
      <h2 class="shelf-title" style="margin-bottom:14px;">Phổ biến</h2>
      ${renderTrackList(store, tracks, ctxKey)}
    </section>

    ${
      albums.length
        ? `
      <section class="shelf-section">
        <h2 class="shelf-title" style="margin-bottom:14px;">Danh sách đĩa nhạc</h2>
        <div class="media-grid">
          ${albums
            .map((alb) =>
              renderMediaCard({
                type: 'album',
                id: alb.id,
                title: alb.title,
                subtitle: `${alb.year} • ${alb.type}`,
                cover: alb.cover,
                color: alb.color,
                store
              })
            )
            .join('')}
        </div>
      </section>
    `
        : ''
    }

    <section class="shelf-section">
      <h2 class="shelf-title" style="margin-bottom:12px;">Giới thiệu</h2>
      <div class="np-artist-card" style="max-width:660px;padding:20px;">
        <p style="font-size:14.5px;color:rgba(255,255,255,0.85);line-height:1.65;">${escapeHtml(artist.bio)}</p>
      </div>
    </section>
  `;

  return { html, ambient: artist.color || '#1b5e4a' };
}

/* =========================== LIKED SONGS VIEW =========================== */
function renderLikedView(store) {
  const tracks = Array.from(store.likedTrackIds)
    .map((id) => store.getTrack(id))
    .filter(Boolean);
  const totalSec = tracks.reduce((acc, t) => acc + (t.duration || 0), 0);
  const ctxKey = 'liked:liked';
  const playing = isContextPlaying(store, ctxKey);

  const html = `
    <div class="detail-hero">
      <div class="detail-cover liked-gradient">
        ${ICONS.heart(74, true)}
      </div>
      <div class="detail-meta">
        <span class="detail-type">PLAYLIST</span>
        <h1 class="detail-title">Bài hát đã thích</h1>
        <div class="detail-stats">
          <strong>Bạn</strong>
          <span class="stat-dot">•</span>
          <span>${tracks.length} bài hát</span>
          ${totalSec ? `<span class="stat-dot">•</span><span>${formatTotalDuration(totalSec)}</span>` : ''}
        </div>
      </div>
    </div>

    <div class="detail-actions">
      <button class="big-play-btn" data-action="play-collection" data-col-type="liked" data-col-id="liked">
        ${playing ? ICONS.pause(24) : ICONS.play(24)}
      </button>
    </div>

    ${renderTrackList(store, tracks, ctxKey, {
      emptyText: 'Nhấn biểu tượng trái tim ở bất kỳ bài hát nào để lưu vào đây.'
    })}
  `;

  return { html, ambient: '#4a26b5' };
}

/* =========================== LOCAL UPLOADED FILES VIEW =========================== */
function renderLocalView(store) {
  const tracks = store.localTracks;
  const ctxKey = 'local:local';
  const playing = isContextPlaying(store, ctxKey);

  const html = `
    <div class="detail-hero">
      <div class="detail-cover local-gradient">
        ${ICONS.musicNote(72)}
      </div>
      <div class="detail-meta">
        <span class="detail-type">TỆP CỤC BỘ HI-FI</span>
        <h1 class="detail-title">Nhạc của tôi</h1>
        <p class="detail-description">Phát trực tiếp tệp MP3, WAV, OGG, FLAC từ máy tính qua Equalizer 5 băng tần và Sóng âm thời gian thực.</p>
        <div class="detail-stats">
          <strong>${tracks.length} tệp đã tải lên</strong>
        </div>
      </div>
    </div>

    <div class="detail-actions">
      ${
        tracks.length
          ? `<button class="big-play-btn" data-action="play-collection" data-col-type="local" data-col-id="local">
              ${playing ? ICONS.pause(24) : ICONS.play(24)}
            </button>`
          : ''
      }
      <button class="btn-primary" data-action="trigger-upload">+ Chọn tệp nhạc từ máy tính</button>
    </div>

    ${renderTrackList(store, tracks, ctxKey, {
      emptyText: 'Kéo thả tệp MP3/WAV/OGG vào bất cứ đâu trên màn hình hoặc nhấn nút "Tải nhạc lên".'
    })}
  `;

  return { html, ambient: '#0f6a46' };
}

/* =========================== SYNCED LYRICS VIEW =========================== */
function renderLyricsView(store) {
  const track = store.getCurrentTrack();
  const lyrics = track?.lyrics || [
    { time: 0, text: '♪ Hiện chưa có lời bài hát cho bản nhạc này ♪' }
  ];
  const color = track?.color || '#1b5e4a';

  const html = `
    <div class="lyrics-canvas" style="background: linear-gradient(180deg, ${escapeHtml(color)}dd 0%, rgba(18,18,18,0.92) 100%);">
      <div class="lyrics-header-bar">
        <div class="lyrics-track-mini">
          <img src="${escapeHtml(track.cover)}" alt="" />
          <div>
            <h2>${escapeHtml(track.title)}</h2>
            <p>${escapeHtml(store.getArtistName(track))} • Nhấn vào từng câu hát để tua nhanh</p>
          </div>
        </div>
        <button class="secondary-action-btn" data-action="open-cinema">Mở chế độ Cinema</button>
      </div>
      <div id="lyrics-lines" class="lyrics-lines">
        ${lyrics
          .map(
            (line, i) => `
            <button
              class="lyric-line"
              data-action="seek-lyric"
              data-time="${line.time}"
              data-lyric-index="${i}"
            >
              ${escapeHtml(line.text)}
            </button>
          `
          )
          .join('')}
      </div>
    </div>
  `;

  return { html, ambient: color };
}
