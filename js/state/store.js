/**
 * SONORA Reactive State Store with LocalStorage Persistence
 */
import {
  ARTISTS,
  ALBUMS,
  TRACKS,
  EDITORIAL_PLAYLISTS,
  AVAILABLE_COVERS,
  EQ_PRESETS
} from '../data/catalog.js';

const STORAGE_KEY = 'sonora_user_state_v1';

function loadPersisted() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export class SonoraStore {
  constructor() {
    const saved = loadPersisted();

    // Immutable catalog + dynamic user tracks
    this.artists = ARTISTS;
    this.albums = ALBUMS;
    this.catalogTracks = TRACKS;
    this.localTracks = []; // Session uploaded audio files

    this.editorialPlaylists = EDITORIAL_PLAYLISTS;
    this.userPlaylists = saved?.userPlaylists || [
      {
        id: 'user-pl-chill',
        title: 'Nhạc Chill Của Tôi',
        description: 'Playlist cá nhân tuyển chọn để nghe mỗi tối.',
        creator: 'Bạn',
        cover: 'assets/covers/velvet-espresso.jpg',
        color: '#6e4526',
        isUser: true,
        trackIds: ['t1', 't3', 't8', 't10']
      }
    ];

    this.likedTrackIds = new Set(saved?.likedTrackIds || ['t1', 't3', 't5', 't8']);
    this.followedArtistIds = new Set(saved?.followedArtistIds || ['artist-minh-khai', 'artist-linh-dan']);
    this.savedPlaylistIds = new Set(saved?.savedPlaylistIds || ['pl-top50-vn', 'pl-saigon-lofi', 'pl-daily-mix-1']);
    this.savedAlbumIds = new Set(saved?.savedAlbumIds || ['album-saigon-midnight', 'album-neon-horizon']);

    // Audio & Player state
    this.currentTrackId = saved?.currentTrackId || 't1';
    this.isPlaying = false;
    this.currentTime = 0;
    this.duration = 194;
    this.volume = saved?.volume ?? 0.78;
    this.isMuted = false;
    this.shuffle = saved?.shuffle ?? false;
    this.repeat = saved?.repeat || 'off'; // 'off' | 'all' | 'one'
    this.eqGains = saved?.eqGains || [...EQ_PRESETS.flat.gains];
    this.eqPreset = saved?.eqPreset || 'flat';

    // Queue management
    this.contextQueue = ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8', 't10', 't12'];
    this.contextId = 'pl-saigon-lofi';
    this.userQueue = []; // Explicitly "Add to Queue" tracks played next

    // UI & Navigation state
    this.history = [{ view: 'home' }];
    this.historyIndex = 0;
    this.homeFilter = 'all';
    this.libraryFilter = 'all';
    this.librarySearch = '';
    this.librarySort = 'recent';
    this.searchQuery = '';
    this.sidebarCollapsed = false;
    this.rightPanelOpen = true;
    this.rightPanelTab = 'now-playing'; // 'now-playing' | 'queue'
    this.cinemaOpen = false;

    this.listeners = new Set();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify(event = 'state') {
    this.listeners.forEach((fn) => fn(event, this));
  }

  persist() {
    try {
      const data = {
        userPlaylists: this.userPlaylists,
        likedTrackIds: Array.from(this.likedTrackIds),
        followedArtistIds: Array.from(this.followedArtistIds),
        savedPlaylistIds: Array.from(this.savedPlaylistIds),
        savedAlbumIds: Array.from(this.savedAlbumIds),
        currentTrackId: this.currentTrackId,
        volume: this.volume,
        shuffle: this.shuffle,
        repeat: this.repeat,
        eqGains: this.eqGains,
        eqPreset: this.eqPreset
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage unavailable
    }
  }

  get allTracks() {
    return [...this.catalogTracks, ...this.localTracks];
  }

  get allPlaylists() {
    return [...this.userPlaylists, ...this.editorialPlaylists];
  }

  get currentRoute() {
    return this.history[this.historyIndex] || { view: 'home' };
  }

  getTrack(id) {
    return this.allTracks.find((t) => t.id === id) || null;
  }

  getArtist(id) {
    return this.artists.find((a) => a.id === id) || null;
  }

  getAlbum(id) {
    return this.albums.find((a) => a.id === id) || null;
  }

  getPlaylist(id) {
    return this.allPlaylists.find((p) => p.id === id) || null;
  }

  getCurrentTrack() {
    return this.getTrack(this.currentTrackId) || this.catalogTracks[0];
  }

  navigate(route, replace = false) {
    const cur = this.currentRoute;
    if (cur.view === route.view && cur.id === route.id && !replace) {
      return;
    }
    if (replace) {
      this.history[this.historyIndex] = route;
    } else {
      this.history = this.history.slice(0, this.historyIndex + 1);
      this.history.push(route);
      this.historyIndex = this.history.length - 1;
    }
    this.notify('route');
  }

  goBack() {
    if (this.historyIndex > 0) {
      this.historyIndex--;
      this.notify('route');
    }
  }

  goForward() {
    if (this.historyIndex < this.history.length - 1) {
      this.historyIndex++;
      this.notify('route');
    }
  }

  toggleLike(trackId) {
    let added = false;
    if (this.likedTrackIds.has(trackId)) {
      this.likedTrackIds.delete(trackId);
    } else {
      this.likedTrackIds.add(trackId);
      added = true;
    }
    this.persist();
    this.notify('library');
    return added;
  }

  toggleFollowArtist(artistId) {
    let followed = false;
    if (this.followedArtistIds.has(artistId)) {
      this.followedArtistIds.delete(artistId);
    } else {
      this.followedArtistIds.add(artistId);
      followed = true;
    }
    this.persist();
    this.notify('library');
    return followed;
  }

  toggleSavePlaylist(playlistId) {
    let saved = false;
    if (this.savedPlaylistIds.has(playlistId)) {
      this.savedPlaylistIds.delete(playlistId);
    } else {
      this.savedPlaylistIds.add(playlistId);
      saved = true;
    }
    this.persist();
    this.notify('library');
    return saved;
  }

  toggleSaveAlbum(albumId) {
    let saved = false;
    if (this.savedAlbumIds.has(albumId)) {
      this.savedAlbumIds.delete(albumId);
    } else {
      this.savedAlbumIds.add(albumId);
      saved = true;
    }
    this.persist();
    this.notify('library');
    return saved;
  }

  createPlaylist({ title, description, cover }) {
    const id = 'user-pl-' + Date.now();
    const chosenCover = cover || AVAILABLE_COVERS[this.userPlaylists.length % AVAILABLE_COVERS.length];
    const pl = {
      id,
      title: title.trim() || `Playlist của tôi #${this.userPlaylists.length + 1}`,
      description: description.trim() || 'Danh sách phát do bạn tạo trên Sonora.',
      creator: 'Bạn',
      cover: chosenCover,
      color: '#1b5e4a',
      isUser: true,
      trackIds: []
    };
    this.userPlaylists.unshift(pl);
    this.persist();
    this.notify('library');
    return pl;
  }

  updatePlaylist(id, { title, description, cover }) {
    const pl = this.userPlaylists.find((p) => p.id === id);
    if (!pl) return null;
    if (title !== undefined) pl.title = title.trim() || pl.title;
    if (description !== undefined) pl.description = description.trim();
    if (cover) pl.cover = cover;
    this.persist();
    this.notify('library');
    return pl;
  }

  deletePlaylist(id) {
    const idx = this.userPlaylists.findIndex((p) => p.id === id);
    if (idx === -1) return false;
    this.userPlaylists.splice(idx, 1);
    this.persist();
    this.notify('library');
    return true;
  }

  addTrackToPlaylist(playlistId, trackId) {
    const pl = this.userPlaylists.find((p) => p.id === playlistId);
    if (!pl) return false;
    if (pl.trackIds.includes(trackId)) return false;
    pl.trackIds.push(trackId);
    this.persist();
    this.notify('library');
    return true;
  }

  removeTrackFromPlaylist(playlistId, trackId) {
    const pl = this.userPlaylists.find((p) => p.id === playlistId);
    if (!pl) return false;
    pl.trackIds = pl.trackIds.filter((id) => id !== trackId);
    this.persist();
    this.notify('library');
    return true;
  }

  addToUserQueue(trackId) {
    this.userQueue.push(trackId);
    this.notify('queue');
  }

  removeFromUserQueue(index) {
    this.userQueue.splice(index, 1);
    this.notify('queue');
  }

  clearUserQueue() {
    this.userQueue = [];
    this.notify('queue');
  }

  addLocalTrack(file, audioUrl, duration) {
    const cleanTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
    const id = 'local-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
    const track = {
      id,
      title: cleanTitle || 'Bản nhạc cục bộ',
      artistId: null,
      artistName: 'Tệp nhạc cục bộ',
      albumId: null,
      albumName: 'Nhạc từ máy tính',
      duration: Math.round(duration) || 180,
      plays: 1,
      cover: 'assets/covers/cyber-pulse.jpg',
      color: '#146652',
      genre: 'Tệp cục bộ',
      addedAt: 'Vừa tải lên',
      isLocal: true,
      audioUrl,
      lyrics: [
        { time: 0, text: `♪ Đang phát tệp cục bộ: ${cleanTitle} ♪` },
        { time: 8, text: 'Âm thanh đang chạy trực tiếp qua bộ xử lý Equalizer 5 băng tần & Phân tích phổ thời gian thực.' }
      ]
    };
    this.localTracks.unshift(track);
    this.notify('library');
    return track;
  }

  getArtistName(track) {
    if (!track) return '';
    if (track.artistName) return track.artistName;
    return this.getArtist(track.artistId)?.name || 'Nghệ sĩ';
  }

  getAlbumName(track) {
    if (!track) return '';
    if (track.albumName) return track.albumName;
    return this.getAlbum(track.albumId)?.title || 'Đĩa đơn';
  }

  getNextTrackId() {
    if (this.userQueue.length > 0) {
      return this.userQueue.shift();
    }
    const list = this.contextQueue.length ? this.contextQueue : this.catalogTracks.map((t) => t.id);
    if (!list.length) return this.currentTrackId;

    if (this.shuffle && list.length > 1) {
      const others = list.filter((id) => id !== this.currentTrackId);
      return others[Math.floor(Math.random() * others.length)];
    }

    const idx = list.indexOf(this.currentTrackId);
    if (idx === -1) return list[0];
    if (idx + 1 < list.length) return list[idx + 1];
    return this.repeat === 'all' ? list[0] : null;
  }

  getPrevTrackId() {
    const list = this.contextQueue.length ? this.contextQueue : this.catalogTracks.map((t) => t.id);
    if (!list.length) return this.currentTrackId;
    const idx = list.indexOf(this.currentTrackId);
    if (idx <= 0) return list[list.length - 1];
    return list[idx - 1];
  }
}
