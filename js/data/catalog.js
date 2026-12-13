/**
 * SONORA — Curated Music Catalog
 * 6 Artists, 7 Albums, 8 Editorial Playlists, 18 Uniquely Composed Tracks with Synced Lyrics
 */

export const ARTISTS = [
  {
    id: 'artist-minh-khai',
    name: 'Minh Khải',
    verified: true,
    monthlyListeners: 2841520,
    avatar: 'assets/covers/artist-minh-khai.jpg',
    color: '#1b5e4a',
    genre: 'Indie Pop / Lo-Fi V-Pop',
    bio: 'Ca sĩ kiêm nhạc sĩ indie đến từ Sài Gòn, nổi tiếng với chất giọng ấm áp và những bản phối mang đậm sắc màu phố đêm, mưa rơi và ký ức thanh xuân.'
  },
  {
    id: 'artist-linh-dan',
    name: 'Linh Đan',
    verified: true,
    monthlyListeners: 4192840,
    avatar: 'assets/covers/artist-linh-dan.jpg',
    color: '#7c243a',
    genre: 'V-Pop / Contemporary R&B',
    bio: 'Giọng ca R&B thế hệ mới kết hợp mượt mà giữa giai điệu Á Đông tinh tế và hòa âm soul hiện đại, sở hữu hàng loạt bản hit đứng đầu bảng xếp hạng.'
  },
  {
    id: 'artist-kai-nova',
    name: 'Kai Nova',
    verified: true,
    monthlyListeners: 3510290,
    avatar: 'assets/covers/artist-kai-nova.jpg',
    color: '#3c2a7a',
    genre: 'Synthwave / Deep House',
    bio: 'Nhà sản xuất âm nhạc điện tử chuyên sáng tạo không gian analog synthwave và deep house giàu cảm xúc cho những chuyến lái xe xuyên đêm.'
  },
  {
    id: 'artist-saigon-chill',
    name: 'Sài Gòn Chill Club',
    verified: true,
    monthlyListeners: 1920410,
    avatar: 'assets/covers/midnight-saigon.jpg',
    color: '#7a2f4b',
    genre: 'Lo-Fi Beats / Chillhop',
    bio: 'Tập thể beatmaker lấy cảm hứng từ những quán cà phê góc phố, tiếng mưa rả rích và nhịp sống về khuya đầy chất thơ của Sài Gòn.'
  },
  {
    id: 'artist-may-dalat',
    name: 'Mây Đà Lạt',
    verified: true,
    monthlyListeners: 1485930,
    avatar: 'assets/covers/golden-dalat.jpg',
    color: '#805225',
    genre: 'Indie Acoustic / Folk',
    bio: 'Nhóm nhạc acoustic mộc mạc mang hương rừng thông, sương sớm cao nguyên và những vòng hợp âm guitar dịu nhẹ giúp xoa dịu tâm hồn.'
  },
  {
    id: 'artist-velvet-quartet',
    name: 'Velvet Quartet',
    verified: true,
    monthlyListeners: 980310,
    avatar: 'assets/covers/midnight-jazz.jpg',
    color: '#7a4b1f',
    genre: 'Midnight Jazz / Lounge',
    bio: 'Tứ tấu jazz đương đại với tiếng piano đại dương cầm trầm ấm và âm hưởng phòng trà cổ điển dành cho những buổi tối thư giãn sâu.'
  }
];

export const ALBUMS = [
  {
    id: 'album-saigon-midnight',
    title: 'Sài Gòn Lúc 02:00',
    artistId: 'artist-minh-khai',
    year: 2026,
    cover: 'assets/covers/midnight-saigon.jpg',
    color: '#7c2b48',
    type: 'Album'
  },
  {
    id: 'album-lunar-bloom',
    title: 'Trăng Trên Mặt Hồ',
    artistId: 'artist-linh-dan',
    year: 2026,
    cover: 'assets/covers/lunar-bloom.jpg',
    color: '#5b3c58',
    type: 'Album'
  },
  {
    id: 'album-neon-horizon',
    title: 'Chân Trời Neon',
    artistId: 'artist-kai-nova',
    year: 2025,
    cover: 'assets/covers/neon-horizon.jpg',
    color: '#2d3b8a',
    type: 'Album'
  },
  {
    id: 'album-golden-dalat',
    title: 'Nắng Sớm Đồi Thông',
    artistId: 'artist-may-dalat',
    year: 2026,
    cover: 'assets/covers/golden-dalat.jpg',
    color: '#8a5a26',
    type: 'EP'
  },
  {
    id: 'album-cyber-pulse',
    title: 'Xung Nhịp Tương Lai',
    artistId: 'artist-kai-nova',
    year: 2026,
    cover: 'assets/covers/cyber-pulse.jpg',
    color: '#146652',
    type: 'Album'
  },
  {
    id: 'album-velvet-espresso',
    title: 'Đĩa Than & Espresso',
    artistId: 'artist-saigon-chill',
    year: 2025,
    cover: 'assets/covers/velvet-espresso.jpg',
    color: '#6e4526',
    type: 'Album'
  },
  {
    id: 'album-midnight-jazz',
    title: 'Phòng Trà Đêm Khuya',
    artistId: 'artist-velvet-quartet',
    year: 2025,
    cover: 'assets/covers/midnight-jazz.jpg',
    color: '#7a4919',
    type: 'Album'
  }
];

export const TRACKS = [
  {
    id: 't1',
    title: 'Đêm Mưa Sài Gòn',
    artistId: 'artist-minh-khai',
    albumId: 'album-saigon-midnight',
    duration: 194,
    plays: 24810920,
    cover: 'assets/covers/midnight-saigon.jpg',
    color: '#7c2b48',
    genre: 'Lo-Fi & Chill',
    addedAt: '3 ngày trước',
    synth: {
      bpm: 82,
      chords: [[62, 65, 69, 72], [58, 62, 65, 69], [60, 64, 67, 71], [57, 60, 64, 67]],
      bass: [38, 34, 36, 33],
      melody: [74, 0, 72, 69, 72, 0, 67, 69, 72, 74, 77, 0, 76, 74, 72, 0],
      drumStyle: 'lofi',
      leadTone: 'rhodes',
      vinyl: true,
      swing: 0.14
    },
    lyrics: [
      { time: 0, text: '♪ Nhạc dạo — Tiếng mưa nhẹ trên phố khuya Sài Gòn ♪' },
      { time: 11, text: 'Ánh đèn vàng in trên mặt đường sau cơn mưa' },
      { time: 19, text: 'Quán quen góc phố vẫn còn sáng ô cửa thưa' },
      { time: 28, text: 'Ly cà phê đá tan dần theo nhịp thời gian' },
      { time: 37, text: 'Gió đêm lướt qua mang theo bao điều dở dang' },
      { time: 47, text: 'Sài Gòn hai giờ sáng chẳng vội vàng như ban trưa' },
      { time: 57, text: 'Chỉ còn tiếng lốp xe lăn qua vệt nước mưa' },
      { time: 67, text: 'Ta nghe lòng mình dịu lại giữa ánh neon mờ' },
      { time: 78, text: 'Giữ trọn phút giây bình yên trong giai điệu nên thơ' },
      { time: 92, text: '♪ Đoạn nhạc hòa tấu Piano điện & Bass trầm ♪' },
      { time: 112, text: 'Nếu mai nắng lên phố lại đông người qua' },
      { time: 123, text: 'Xin giữ đêm nay như một khúc ca không nhòa' },
      { time: 136, text: 'Ánh đèn neon phản chiếu giấc mơ dịu êm' },
      { time: 150, text: 'Sài Gòn thức cùng ta qua từng nhịp đêm...' },
      { time: 168, text: '♪ Outro — Mưa rơi dần xa ♪' }
    ]
  },
  {
    id: 't2',
    title: 'Ánh Đèn Ngã Tư',
    artistId: 'artist-minh-khai',
    albumId: 'album-saigon-midnight',
    duration: 186,
    plays: 16420310,
    cover: 'assets/covers/midnight-saigon.jpg',
    color: '#6b2854',
    genre: 'Indie Việt',
    addedAt: '1 tuần trước',
    synth: {
      bpm: 92,
      chords: [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 67]],
      bass: [36, 33, 29, 31],
      melody: [76, 74, 72, 0, 71, 72, 74, 0, 76, 79, 76, 74, 72, 0, 69, 0],
      drumStyle: 'rnb',
      leadTone: 'pluck',
      vinyl: false,
      swing: 0.08
    },
    lyrics: [
      { time: 0, text: '♪ Nhạc dạo ấm áp ♪' },
      { time: 10, text: 'Đèn xanh rồi đèn đỏ giữa ngã tư mùa thu' },
      { time: 20, text: 'Dòng người đi hối hả còn ta đứng trầm tư' },
      { time: 30, text: 'Chiếc tai nghe bật lên bản nhạc cũ năm nào' },
      { time: 41, text: 'Ký ức bỗng ùa về tựa làn gió lao xao' },
      { time: 54, text: 'Dù thành phố đổi thay qua bao mùa nắng mưa' },
      { time: 66, text: 'Góc phố này vẫn giữ nụ cười của ngày xưa' },
      { time: 80, text: 'Đừng quên gọi nhau khi hoàng hôn vừa buông' },
      { time: 96, text: 'Để lòng bớt chênh vênh giữa dòng đời cuồn cuộn' },
      { time: 118, text: '♪ Gian tấu Guitar & Synth mềm ♪' },
      { time: 142, text: 'Ánh đèn ngã tư đưa ta về nơi bình yên' },
      { time: 160, text: 'Gửi lại hết muộn phiền vào làn mây trôi...' }
    ]
  },
  {
    id: 't3',
    title: 'Sen Trắng Dưới Ánh Trăng',
    artistId: 'artist-linh-dan',
    albumId: 'album-lunar-bloom',
    duration: 212,
    plays: 31940550,
    cover: 'assets/covers/lunar-bloom.jpg',
    color: '#634161',
    genre: 'V-Pop',
    addedAt: '2 ngày trước',
    synth: {
      bpm: 78,
      chords: [[64, 67, 71, 74], [60, 64, 67, 71], [57, 60, 64, 67], [59, 62, 66, 71]],
      bass: [40, 36, 33, 35],
      melody: [79, 76, 74, 71, 0, 74, 76, 79, 83, 0, 81, 79, 76, 74, 71, 0],
      drumStyle: 'rnb',
      leadTone: 'bell',
      vinyl: false,
      swing: 0.06
    },
    lyrics: [
      { time: 0, text: '♪ Tiếng chuông pha lê vang trên mặt hồ tĩnh lặng ♪' },
      { time: 12, text: 'Mặt hồ đêm sâu lắng soi bóng vầng trăng ngà' },
      { time: 23, text: 'Cánh sen trắng khẽ nở giữa làn sương phôi pha' },
      { time: 35, text: 'Giọt sương rơi khe khẽ rung nhẹ làn nước xanh' },
      { time: 47, text: 'Như lời thương chưa nói còn vương trong mắt anh' },
      { time: 60, text: 'Đêm nay trăng sáng quá, soi rõ những giấc mơ' },
      { time: 73, text: 'Ta viết tên người ấy bằng ngàn câu mong chờ' },
      { time: 86, text: 'Dẫu tháng năm trôi mãi như mây bay cuối trời' },
      { time: 100, text: 'Hương sen vẫn ở lại thơm dịu suốt một đời' },
      { time: 118, text: '♪ Điệp khúc ngân vang cùng dàn dây mượt mà ♪' },
      { time: 145, text: 'Cánh sen trắng dưới ánh trăng dịu dàng' },
      { time: 162, text: 'Gửi trao bình yên qua những đêm mênh mang' },
      { time: 182, text: '♪ Kết nhạc nhẹ nhàng tan vào không gian ♪' }
    ]
  },
  {
    id: 't4',
    title: 'Mây Hồng Phía Cuối Trời',
    artistId: 'artist-linh-dan',
    albumId: 'album-lunar-bloom',
    duration: 198,
    plays: 22105400,
    cover: 'assets/covers/artist-linh-dan.jpg',
    color: '#7c243a',
    genre: 'R&B / Soul',
    addedAt: '5 ngày trước',
    synth: {
      bpm: 96,
      chords: [[61, 64, 68, 71], [57, 61, 64, 68], [59, 63, 66, 71], [56, 59, 63, 68]],
      bass: [37, 33, 35, 32],
      melody: [76, 75, 73, 71, 0, 73, 76, 80, 78, 76, 75, 0, 73, 71, 68, 0],
      drumStyle: 'rnb',
      leadTone: 'rhodes',
      vinyl: false,
      swing: 0.12
    },
    lyrics: [
      { time: 0, text: '♪ Groove R&B trầm ấm ♪' },
      { time: 10, text: 'Hoàng hôn nhuộm sắc hồng lên khung cửa chiều nay' },
      { time: 21, text: 'Nhịp tim khẽ rung động khi bàn tay chạm tay' },
      { time: 32, text: 'Không cần lời hứa hẹn xa xôi ở tương lai' },
      { time: 44, text: 'Chỉ cần khoảnh khắc này bình yên chẳng nhạt phai' },
      { time: 58, text: 'Gió đưa hương hoa khẽ qua bờ vai em' },
      { time: 72, text: 'Mọi âu lo hôm qua bỗng hóa nên dịu êm' },
      { time: 88, text: 'Mây hồng phía cuối trời chứng nhân cho đôi ta' },
      { time: 104, text: 'Hát lên khúc tình ca giữa chiều thu bao la' },
      { time: 132, text: '♪ Outro Soulful ♪' }
    ]
  },
  {
    id: 't5',
    title: 'Chân Trời Neon',
    artistId: 'artist-kai-nova',
    albumId: 'album-neon-horizon',
    duration: 218,
    plays: 28750110,
    cover: 'assets/covers/neon-horizon.jpg',
    color: '#2d3b8a',
    genre: 'Synthwave',
    addedAt: '4 ngày trước',
    synth: {
      bpm: 112,
      chords: [[57, 60, 64, 69], [53, 57, 60, 65], [60, 64, 67, 72], [55, 59, 62, 67]],
      bass: [33, 29, 36, 31],
      melody: [81, 0, 79, 76, 72, 76, 79, 0, 81, 84, 81, 79, 76, 74, 72, 0],
      drumStyle: 'synthwave',
      leadTone: 'sawLead',
      vinyl: false,
      swing: 0
    },
    lyrics: [
      { time: 0, text: '♪ Analog Synth Arpeggio — Khởi hành lúc nửa đêm ♪' },
      { time: 12, text: 'Xa lộ trải dài dưới bầu trời cực quang xanh' },
      { time: 23, text: 'Ánh đèn thành phố lùi dần sau gương chiếu hậu' },
      { time: 35, text: 'Nhịp bass analog vang lên trong lồng ngực' },
      { time: 47, text: 'Đưa ta vượt qua ranh giới của thời gian' },
      { time: 60, text: 'Chasing electric waves across the midnight ocean' },
      { time: 74, text: 'Neon reflections dancing in slow motion' },
      { time: 88, text: 'Không điểm dừng, chỉ có âm nhạc và tự do' },
      { time: 105, text: 'Chân trời neon bừng sáng phía trước mắt ta' },
      { time: 128, text: '♪ Synth Solo Cao Trào ♪' },
      { time: 164, text: 'Giữ vững tay lái hướng về bình minh mới...' }
    ]
  },
  {
    id: 't6',
    title: 'Đại Lộ Ánh Sao',
    artistId: 'artist-kai-nova',
    albumId: 'album-neon-horizon',
    duration: 204,
    plays: 19300820,
    cover: 'assets/covers/artist-kai-nova.jpg',
    color: '#3c2a7a',
    genre: 'Lái xe đêm',
    addedAt: '1 tuần trước',
    synth: {
      bpm: 118,
      chords: [[62, 65, 69, 74], [58, 62, 65, 70], [55, 58, 62, 67], [57, 61, 64, 69]],
      bass: [38, 34, 31, 33],
      melody: [74, 77, 81, 0, 79, 77, 74, 72, 74, 77, 82, 81, 79, 76, 74, 0],
      drumStyle: 'synthwave',
      leadTone: 'sawLead',
      vinyl: false,
      swing: 0
    },
    lyrics: [
      { time: 0, text: '♪ Nhịp trống Retro 80s đầy năng lượng ♪' },
      { time: 14, text: 'Đêm nay đại lộ ngập tràn ánh sao băng' },
      { time: 26, text: 'Tăng tốc cùng tiếng synth ngân vang trong gió' },
      { time: 40, text: 'Mọi giới hạn tan biến giữa không gian vô tận' },
      { time: 56, text: 'Starlight boulevard, we own the night' },
      { time: 72, text: 'Cảm nhận từng xung nhịp chuyển động mượt mà' },
      { time: 92, text: '♪ Drop Điện Tử Bùng Nổ ♪' },
      { time: 132, text: 'Băng qua màn đêm tới chân trời rực rỡ...' }
    ]
  },
  {
    id: 't7',
    title: 'Xung Nhịp Lục Bảo',
    artistId: 'artist-kai-nova',
    albumId: 'album-cyber-pulse',
    duration: 224,
    plays: 26480390,
    cover: 'assets/covers/cyber-pulse.jpg',
    color: '#146652',
    genre: 'EDM & House',
    addedAt: '2 ngày trước',
    explicit: false,
    synth: {
      bpm: 124,
      chords: [[60, 63, 67, 70], [56, 60, 63, 67], [58, 62, 65, 68], [55, 58, 62, 67]],
      bass: [36, 32, 34, 31],
      melody: [79, 0, 75, 72, 75, 79, 82, 0, 84, 82, 79, 75, 74, 72, 70, 0],
      drumStyle: 'house',
      leadTone: 'pluck',
      vinyl: false,
      swing: 0.04
    },
    lyrics: [
      { time: 0, text: '♪ Deep House Kick 124 BPM — Khởi động năng lượng ♪' },
      { time: 14, text: 'Cảm nhận nguồn năng lượng lan tỏa từng nhịp tim' },
      { time: 28, text: 'Ánh sáng lục bảo bừng cháy giữa không gian đêm' },
      { time: 44, text: 'Feel the emerald pulse running through the sound' },
      { time: 60, text: 'Bước vào dòng chảy âm thanh không trọng lực' },
      { time: 78, text: '♪ Main Club Drop — Bass & Pluck Lead ♪' },
      { time: 118, text: 'Nâng tầm tập trung, bứt phá mọi giới hạn' },
      { time: 150, text: 'Xung nhịp tương lai dẫn lối đến đỉnh cao...' }
    ]
  },
  {
    id: 't8',
    title: 'Đà Lạt Sương Sớm',
    artistId: 'artist-may-dalat',
    albumId: 'album-golden-dalat',
    duration: 188,
    plays: 19820410,
    cover: 'assets/covers/golden-dalat.jpg',
    color: '#8a5a26',
    genre: 'Acoustic',
    addedAt: '6 ngày trước',
    synth: {
      bpm: 88,
      chords: [[67, 71, 74, 79], [64, 67, 71, 76], [60, 64, 67, 72], [62, 66, 69, 74]],
      bass: [43, 40, 36, 38],
      melody: [79, 78, 74, 71, 0, 72, 74, 76, 79, 0, 81, 79, 76, 74, 71, 0],
      drumStyle: 'acoustic',
      leadTone: 'pluck',
      vinyl: false,
      swing: 0.05
    },
    lyrics: [
      { time: 0, text: '♪ Tiếng guitar gỗ rải đều trong nắng sớm ♪' },
      { time: 10, text: 'Mở cửa sổ đón tia nắng vàng xuyên rừng thông' },
      { time: 21, text: 'Sương sớm bảng lảng bay trên sườn đồi mênh mông' },
      { time: 33, text: 'Hương cà phê nóng ấm tay trong sáng se lạnh' },
      { time: 45, text: 'Chim hót líu lo trên tán lá xanh trong lành' },
      { time: 59, text: 'Đà Lạt sáng nay dịu dàng như bản tình ca' },
      { time: 73, text: 'Gói gọn bình yên vào từng hơi thở chan hòa' },
      { time: 89, text: 'Chẳng cần vội vã, cứ để mây trôi thật chậm' },
      { time: 106, text: 'Giữ lại thanh xuân trong buổi sớm mai trong ngần' },
      { time: 132, text: '♪ Gian tấu Acoustic êm dịu ♪' },
      { time: 156, text: 'Nắng ấm đồi thông ôm trọn trái tim bình an...' }
    ]
  },
  {
    id: 't9',
    title: 'Đồi Thông Nắng Vàng',
    artistId: 'artist-may-dalat',
    albumId: 'album-golden-dalat',
    duration: 176,
    plays: 12540780,
    cover: 'assets/covers/golden-dalat.jpg',
    color: '#916327',
    genre: 'Indie Việt',
    addedAt: '2 tuần trước',
    synth: {
      bpm: 94,
      chords: [[65, 69, 72, 76], [60, 64, 67, 72], [62, 65, 69, 72], [58, 62, 65, 69]],
      bass: [41, 36, 38, 34],
      melody: [77, 76, 72, 69, 0, 72, 74, 77, 76, 0, 74, 72, 69, 67, 65, 0],
      drumStyle: 'acoustic',
      leadTone: 'bell',
      vinyl: false,
      swing: 0.06
    },
    lyrics: [
      { time: 0, text: '♪ Giai điệu Acoustic trong trẻo ♪' },
      { time: 11, text: 'Con dốc nhỏ uốn quanh hàng thông reo vi vu' },
      { time: 23, text: 'Nắng rót mật vàng lên những triền hoa dã quỳ' },
      { time: 36, text: 'Bước chân thong dong quên hết bộn bề thành thị' },
      { time: 50, text: 'Nghe gió hát lời bình yên giữa chiều thu' },
      { time: 68, text: 'Nụ cười ấm áp hơn cả nắng ban trưa' },
      { time: 86, text: 'Giữa đồi thông xanh ta tìm thấy chính mình' },
      { time: 120, text: '♪ Nhạc kết nhẹ nhàng bay theo gió ♪' }
    ]
  },
  {
    id: 't10',
    title: 'Cà Phê Đĩa Than',
    artistId: 'artist-saigon-chill',
    albumId: 'album-velvet-espresso',
    duration: 182,
    plays: 17910320,
    cover: 'assets/covers/velvet-espresso.jpg',
    color: '#6e4526',
    genre: 'Lo-Fi & Chill',
    addedAt: '3 ngày trước',
    synth: {
      bpm: 76,
      chords: [[65, 69, 72, 76], [64, 67, 71, 74], [62, 65, 69, 72], [60, 64, 67, 71]],
      bass: [41, 40, 38, 36],
      melody: [76, 0, 74, 72, 71, 0, 72, 74, 76, 79, 76, 0, 74, 72, 69, 0],
      drumStyle: 'lofi',
      leadTone: 'rhodes',
      vinyl: true,
      swing: 0.18
    },
    lyrics: [
      { time: 0, text: '♪ Tiếng kim đĩa than chạm rãnh nhạc ấm áp ♪' },
      { time: 12, text: 'Vòng quay vinyl chầm chậm giữa chiều mưa bay' },
      { time: 26, text: 'Hương espresso lan nhẹ qua từng trang sách' },
      { time: 42, text: 'Không gian lặng yên chỉ còn hợp âm Jazzhop' },
      { time: 58, text: 'Tâm trí thả lỏng theo từng nhịp trống mềm' },
      { time: 78, text: '♪ Đoạn hòa tấu Rhodes Electric Piano ♪' },
      { time: 116, text: 'Một buổi chiều hoàn hảo để sáng tạo và mơ' },
      { time: 146, text: '♪ Tiếng đĩa than xoay đều tới cuối bản nhạc ♪' }
    ]
  },
  {
    id: 't11',
    title: 'Góc Phố Chiều Mưa',
    artistId: 'artist-saigon-chill',
    albumId: 'album-velvet-espresso',
    duration: 168,
    plays: 14320890,
    cover: 'assets/covers/velvet-espresso.jpg',
    color: '#5c3c24',
    genre: 'Tập trung',
    addedAt: '1 tuần trước',
    synth: {
      bpm: 80,
      chords: [[60, 64, 67, 71], [62, 65, 69, 72], [59, 62, 67, 71], [57, 60, 64, 67]],
      bass: [36, 38, 35, 33],
      melody: [72, 74, 76, 0, 79, 76, 74, 0, 72, 71, 69, 71, 72, 0, 67, 0],
      drumStyle: 'lofi',
      leadTone: 'piano',
      vinyl: true,
      swing: 0.16
    },
    lyrics: [
      { time: 0, text: '♪ Instrumental Lo-Fi Focus — Nhịp điệu tập trung sâu ♪' },
      { time: 18, text: 'Hạt mưa gõ nhẹ lên mái hiên gỗ nâu' },
      { time: 42, text: 'Ánh đèn bàn ấm áp cùng từng dòng ý tưởng' },
      { time: 72, text: 'Hít sâu, tập trung và tận hưởng trạng thái Flow' },
      { time: 112, text: '♪ Hợp âm ấm áp dẫn dắt cảm hứng sáng tạo ♪' }
    ]
  },
  {
    id: 't12',
    title: 'Dạ Khúc Piano Đêm',
    artistId: 'artist-velvet-quartet',
    albumId: 'album-midnight-jazz',
    duration: 210,
    plays: 11290440,
    cover: 'assets/covers/midnight-jazz.jpg',
    color: '#7a4919',
    genre: 'Jazz & Cà Phê',
    addedAt: '5 ngày trước',
    synth: {
      bpm: 84,
      chords: [[62, 65, 69, 72, 76], [55, 59, 62, 65, 69], [60, 64, 67, 71, 74], [57, 61, 64, 67, 72]],
      bass: [38, 43, 36, 33],
      melody: [76, 74, 72, 71, 69, 0, 72, 74, 76, 79, 77, 76, 74, 72, 0, 69],
      drumStyle: 'jazz',
      leadTone: 'piano',
      vinyl: true,
      swing: 0.22
    },
    lyrics: [
      { time: 0, text: '♪ Đại dương cầm & Walking Bass trong ánh đèn hổ phách ♪' },
      { time: 16, text: 'Khúc jazz trầm lắng mở ra không gian cổ điển' },
      { time: 38, text: 'Từng phím đàn ngân lên như giọt mật đêm khuya' },
      { time: 66, text: 'Chổi trống khẽ lướt tạo nên nhịp swing mềm mại' },
      { time: 98, text: '♪ Solo Piano Jazz ngẫu hứng ♪' },
      { time: 146, text: 'Thư thái thưởng thức hương vị đêm tĩnh lặng...' }
    ]
  },
  {
    id: 't13',
    title: 'Khúc Saxophone Hổ Phách',
    artistId: 'artist-velvet-quartet',
    albumId: 'album-midnight-jazz',
    duration: 196,
    plays: 9410230,
    cover: 'assets/covers/midnight-jazz.jpg',
    color: '#804c18',
    genre: 'Jazz & Cà Phê',
    addedAt: '2 tuần trước',
    synth: {
      bpm: 78,
      chords: [[60, 63, 67, 70], [65, 68, 72, 75], [58, 62, 65, 68], [63, 67, 70, 74]],
      bass: [36, 41, 34, 39],
      melody: [75, 74, 72, 70, 0, 72, 75, 79, 77, 75, 74, 72, 70, 0, 67, 0],
      drumStyle: 'jazz',
      leadTone: 'flute',
      vinyl: true,
      swing: 0.2
    },
    lyrics: [
      { time: 0, text: '♪ Giai điệu kèn đồng ấm áp dưới ánh đèn sân khấu ♪' },
      { time: 20, text: 'Màn khói mỏng bay nhẹ qua ánh đèn vàng' },
      { time: 52, text: 'Nốt trầm ngân vang kể câu chuyện tình cổ điển' },
      { time: 92, text: '♪ Ngẫu hứng Jazz Midnight ♪' },
      { time: 145, text: 'Lắng đọng cùng âm hưởng sang trọng của đêm...' }
    ]
  },
  {
    id: 't14',
    title: 'Đừng Quên Mùa Hè Ấy',
    artistId: 'artist-minh-khai',
    albumId: 'album-saigon-midnight',
    duration: 192,
    plays: 21340190,
    cover: 'assets/covers/artist-minh-khai.jpg',
    color: '#1b5e4a',
    genre: 'V-Pop',
    addedAt: '4 ngày trước',
    synth: {
      bpm: 102,
      chords: [[64, 68, 71, 76], [59, 63, 66, 71], [61, 64, 68, 71], [57, 61, 64, 69]],
      bass: [40, 35, 37, 33],
      melody: [76, 78, 80, 76, 0, 75, 76, 78, 80, 83, 80, 78, 76, 73, 71, 0],
      drumStyle: 'rnb',
      leadTone: 'bell',
      vinyl: false,
      swing: 0.06
    },
    lyrics: [
      { time: 0, text: '♪ Nhịp điệu Indie Pop tươi sáng ♪' },
      { time: 10, text: 'Nắng tháng sáu lấp lánh trên hàng cây xanh biếc' },
      { time: 20, text: 'Tiếng cười giòn tan vang khắp con đường ven biển' },
      { time: 31, text: 'Chúng ta đã hứa giữ mãi màu trời hôm đó' },
      { time: 43, text: 'Dù mai này trưởng thành đi về muôn phương xa' },
      { time: 56, text: 'Đừng quên mùa hè ấy với bầu trời ngập nắng' },
      { time: 69, text: 'Và những ước mơ trong trẻo chưa từng phai nhạt' },
      { time: 84, text: 'Mỗi khi nghe giai điệu này vang lên trong tim' },
      { time: 98, text: 'Ta lại thấy tuổi trẻ mỉm cười thật gần...' },
      { time: 126, text: '♪ Điệp khúc rộn ràng ♪' }
    ]
  },
  {
    id: 't15',
    title: 'Vũ Điệu Ánh Sáng',
    artistId: 'artist-kai-nova',
    albumId: 'album-cyber-pulse',
    duration: 215,
    plays: 23780640,
    cover: 'assets/covers/cyber-pulse.jpg',
    color: '#0e5c6b',
    genre: 'Tập luyện',
    addedAt: '3 ngày trước',
    synth: {
      bpm: 128,
      chords: [[62, 65, 69, 72], [58, 62, 65, 69], [60, 64, 67, 70], [55, 58, 62, 65]],
      bass: [38, 34, 36, 31],
      melody: [81, 81, 79, 77, 74, 0, 77, 79, 81, 84, 81, 79, 77, 76, 74, 0],
      drumStyle: 'house',
      leadTone: 'sawLead',
      vinyl: false,
      swing: 0
    },
    lyrics: [
      { time: 0, text: '♪ High Energy 128 BPM — Khởi động cường độ cao ♪' },
      { time: 14, text: 'Bùng nổ năng lượng ngay từ giây đầu tiên' },
      { time: 30, text: 'Không lùi bước, giữ vững nhịp độ mạnh mẽ' },
      { time: 48, text: 'Light up the floor, push beyond the limit!' },
      { time: 72, text: '♪ Peak Drop — Bứt tốc toàn lực ♪' },
      { time: 124, text: 'Chạm tới đỉnh cao của sức bền và tốc độ!' }
    ]
  },
  {
    id: 't16',
    title: 'Giấc Mơ Phố Cổ',
    artistId: 'artist-linh-dan',
    albumId: 'album-lunar-bloom',
    duration: 201,
    plays: 18650220,
    cover: 'assets/covers/lunar-bloom.jpg',
    color: '#543b61',
    genre: 'Thư giãn',
    addedAt: '1 tuần trước',
    synth: {
      bpm: 74,
      chords: [[60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67]],
      bass: [36, 33, 29, 31],
      melody: [72, 76, 79, 0, 76, 74, 72, 0, 69, 72, 76, 74, 72, 67, 64, 0],
      drumStyle: 'ambient',
      leadTone: 'flute',
      vinyl: false,
      swing: 0
    },
    lyrics: [
      { time: 0, text: '♪ Không gian Ambient êm dịu cho giấc ngủ sâu ♪' },
      { time: 16, text: 'Gió nhẹ thổi qua mái ngói rêu phong yên bình' },
      { time: 36, text: 'Ánh trăng trải bạc lên con phố nhỏ ngủ say' },
      { time: 58, text: 'Khép mi mắt lại để những âu lo tan biến' },
      { time: 84, text: 'Bồng bềnh trôi theo giấc mơ nhẹ tựa làn mây' },
      { time: 120, text: '♪ Hợp âm Pad ấm áp ru êm tâm trí ♪' }
    ]
  },
  {
    id: 't17',
    title: 'Code Xuyên Màn Đêm',
    artistId: 'artist-saigon-chill',
    albumId: 'album-velvet-espresso',
    duration: 190,
    plays: 15890110,
    cover: 'assets/covers/neon-horizon.jpg',
    color: '#234a6b',
    genre: 'Tập trung',
    addedAt: '2 ngày trước',
    synth: {
      bpm: 86,
      chords: [[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 67], [52, 55, 59, 64]],
      bass: [33, 29, 31, 28],
      melody: [72, 76, 79, 76, 74, 72, 71, 0, 72, 76, 81, 79, 76, 74, 72, 0],
      drumStyle: 'lofi',
      leadTone: 'pluck',
      vinyl: true,
      swing: 0.1
    },
    lyrics: [
      { time: 0, text: '♪ Deep Focus Synth-LoFi — Dành cho lập trình & học tập ♪' },
      { time: 22, text: 'Màn hình sáng dịu, tiếng phím cơ gõ đều nhịp' },
      { time: 52, text: 'Từng dòng thuật toán mượt mà trôi theo giai điệu' },
      { time: 88, text: 'Trạng thái tập trung tuyệt đối giữa màn đêm tĩnh lặng' },
      { time: 130, text: '♪ Flow State — Không gián đoạn ♪' }
    ]
  },
  {
    id: 't18',
    title: 'Bình Minh Trên Biển',
    artistId: 'artist-may-dalat',
    albumId: 'album-golden-dalat',
    duration: 184,
    plays: 13720560,
    cover: 'assets/covers/artist-minh-khai.jpg',
    color: '#1b6357',
    genre: 'Thư giãn',
    addedAt: '5 ngày trước',
    synth: {
      bpm: 84,
      chords: [[62, 66, 69, 74], [57, 61, 64, 69], [59, 62, 66, 71], [55, 59, 62, 67]],
      bass: [38, 33, 35, 31],
      melody: [78, 76, 74, 73, 74, 0, 78, 81, 79, 78, 76, 74, 73, 74, 0, 69],
      drumStyle: 'ambient',
      leadTone: 'bell',
      vinyl: false,
      swing: 0
    },
    lyrics: [
      { time: 0, text: '♪ Ánh mặt trời đầu tiên chạm mặt sóng ♪' },
      { time: 16, text: 'Bầu trời chuyển sắc xanh trong veo rạng rỡ' },
      { time: 38, text: 'Hương gió biển mặn mà đánh thức ngày mới' },
      { time: 64, text: 'Một khởi đầu tràn đầy cảm hứng và hy vọng' },
      { time: 104, text: '♪ Hòa âm trong sáng lan tỏa bình an ♪' }
    ]
  }
];

export const EDITORIAL_PLAYLISTS = [
  {
    id: 'pl-top50-vn',
    title: 'Top 50 — Việt Nam',
    description: 'Những bản nhạc được nghe nhiều nhất Việt Nam hôm nay. Cập nhật hàng ngày bởi Sonora.',
    creator: 'Sonora Charts',
    cover: 'assets/covers/lunar-bloom.jpg',
    color: '#633863',
    category: 'V-Pop',
    isEditorial: true,
    trackIds: ['t3', 't5', 't7', 't1', 't15', 't4', 't14', 't8', 't6', 't16']
  },
  {
    id: 'pl-saigon-lofi',
    title: 'Sài Gòn Lúc Nửa Đêm',
    description: 'Giai điệu Lo-Fi, Chillhop và Indie êm ái đồng hành cùng bạn qua những cơn mưa khuya.',
    creator: 'Sonora Editorial',
    cover: 'assets/covers/midnight-saigon.jpg',
    color: '#7c2b48',
    category: 'Lo-Fi & Chill',
    isEditorial: true,
    trackIds: ['t1', 't10', 't2', 't11', 't17', 't12', 't16']
  },
  {
    id: 'pl-daily-mix-1',
    title: 'Daily Mix 1',
    description: 'Minh Khải, Linh Đan, Mây Đà Lạt và những giai điệu hợp gu của bạn nhất.',
    creator: 'Dành riêng cho bạn',
    cover: 'assets/covers/artist-minh-khai.jpg',
    color: '#1b5e4a',
    category: 'Indie Việt',
    isEditorial: true,
    trackIds: ['t1', 't3', 't8', 't14', 't4', 't2', 't9', 't18']
  },
  {
    id: 'pl-synth-drive',
    title: 'Lái Xe Xuyên Đêm',
    description: 'Synthwave, Retrowave và Deep House cuốn hút cho những cung đường ngập ánh đèn.',
    creator: 'Sonora Electronic',
    cover: 'assets/covers/neon-horizon.jpg',
    color: '#2d3b8a',
    category: 'Synthwave',
    isEditorial: true,
    trackIds: ['t5', 't6', 't7', 't15', 't17', 't4']
  },
  {
    id: 'pl-deep-focus',
    title: 'Tập Trung Sâu & Code',
    description: 'Âm nhạc không gây xao nhãng giúp duy trì trạng thái Flow đỉnh cao khi làm việc.',
    creator: 'Sonora Focus',
    cover: 'assets/covers/velvet-espresso.jpg',
    color: '#6e4526',
    category: 'Tập trung',
    isEditorial: true,
    trackIds: ['t17', 't11', 't10', 't12', 't16', 't18']
  },
  {
    id: 'pl-dalat-morning',
    title: 'Sáng Đà Lạt & Acoustic',
    description: 'Tiếng đàn guitar mộc mạc và ánh nắng dịu nhẹ để bắt đầu một ngày thật trọn vẹn.',
    creator: 'Sonora Chill',
    cover: 'assets/covers/golden-dalat.jpg',
    color: '#8a5a26',
    category: 'Acoustic',
    isEditorial: true,
    trackIds: ['t8', 't9', 't18', 't14', 't2', 't16']
  },
  {
    id: 'pl-workout-pulse',
    title: 'Năng Lượng Bùng Nổ',
    description: 'Nhịp bass 124–128 BPM mạnh mẽ tiếp lửa cho buổi tập luyện và bứt phá giới hạn.',
    creator: 'Sonora Energy',
    cover: 'assets/covers/cyber-pulse.jpg',
    color: '#146652',
    category: 'EDM & House',
    isEditorial: true,
    trackIds: ['t7', 't15', 't5', 't6', 't14']
  },
  {
    id: 'pl-midnight-jazz',
    title: 'Phòng Trà Jazz Cổ Điển',
    description: 'Piano đại dương cầm, kèn saxophone ấm áp và tiếng đĩa than cho buổi tối tinh tế.',
    creator: 'Sonora Lounge',
    cover: 'assets/covers/midnight-jazz.jpg',
    color: '#7a4919',
    category: 'Jazz & Cà Phê',
    isEditorial: true,
    trackIds: ['t12', 't13', 't10', 't11', 't1']
  }
];

export const BROWSE_CATEGORIES = [
  { id: 'V-Pop', name: 'V-Pop', bg: '#dc148c', cover: 'assets/covers/lunar-bloom.jpg' },
  { id: 'Lo-Fi & Chill', name: 'Lo-Fi & Chill', bg: '#8d2a49', cover: 'assets/covers/midnight-saigon.jpg' },
  { id: 'Indie Việt', name: 'Indie Việt', bg: '#1e6b4f', cover: 'assets/covers/artist-minh-khai.jpg' },
  { id: 'Synthwave', name: 'Synthwave', bg: '#3b2db8', cover: 'assets/covers/neon-horizon.jpg' },
  { id: 'EDM & House', name: 'EDM & House', bg: '#0d7377', cover: 'assets/covers/cyber-pulse.jpg' },
  { id: 'Jazz & Cà Phê', name: 'Jazz & Cà Phê', bg: '#9c5221', cover: 'assets/covers/midnight-jazz.jpg' },
  { id: 'Acoustic', name: 'Acoustic', bg: '#b06d24', cover: 'assets/covers/golden-dalat.jpg' },
  { id: 'R&B / Soul', name: 'R&B / Soul', bg: '#9b1c31', cover: 'assets/covers/artist-linh-dan.jpg' },
  { id: 'Tập trung', name: 'Tập trung', bg: '#475569', cover: 'assets/covers/velvet-espresso.jpg' },
  { id: 'Lái xe đêm', name: 'Lái xe đêm', bg: '#312e81', cover: 'assets/covers/artist-kai-nova.jpg' },
  { id: 'Tập luyện', name: 'Tập luyện', bg: '#0f766e', cover: 'assets/covers/cyber-pulse.jpg' },
  { id: 'Thư giãn', name: 'Thư giãn', bg: '#5b21b6', cover: 'assets/covers/lunar-bloom.jpg' }
];

export const AVAILABLE_COVERS = [
  'assets/covers/midnight-saigon.jpg',
  'assets/covers/neon-horizon.jpg',
  'assets/covers/velvet-espresso.jpg',
  'assets/covers/golden-dalat.jpg',
  'assets/covers/cyber-pulse.jpg',
  'assets/covers/lunar-bloom.jpg',
  'assets/covers/midnight-jazz.jpg',
  'assets/covers/artist-minh-khai.jpg',
  'assets/covers/artist-linh-dan.jpg',
  'assets/covers/artist-kai-nova.jpg'
];

export const EQ_PRESETS = {
  flat: { label: 'Phẳng (Chuẩn)', gains: [0, 0, 0, 0, 0] },
  bass: { label: 'Tăng Bass', gains: [7, 4.5, 0, 1, 2] },
  vocal: { label: 'Vocal Rõ', gains: [-2, 1, 5.5, 4, 1.5] },
  edm: { label: 'EDM Club', gains: [6, 2.5, -1.5, 3.5, 5.5] },
  lofi: { label: 'Lo-Fi Ấm', gains: [3.5, 2.5, 0.5, -2.5, -4.5] },
  acoustic: { label: 'Acoustic Mộc', gains: [1.5, 1, 2.5, 3.5, 4] }
};
