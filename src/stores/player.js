import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

const makeOperaCover = (title, subtitle, startColor, endColor) => {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${startColor}" />
        <stop offset="100%" stop-color="${endColor}" />
      </linearGradient>
    </defs>
    <rect width="300" height="300" fill="url(#bg)" rx="24" />
    <circle cx="150" cy="126" r="58" fill="rgba(255,255,255,0.2)" />
    <circle cx="150" cy="126" r="22" fill="rgba(255,255,255,0.85)" />
    <text x="150" y="225" fill="#fff" font-family="Arial, sans-serif" font-size="22" font-weight="700" text-anchor="middle">${title}</text>
    <text x="150" y="252" fill="rgba(255,255,255,0.92)" font-family="Arial, sans-serif" font-size="16" text-anchor="middle">${subtitle}</text>
  </svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

const COVER_JINGJU = makeOperaCover('国韵戏曲', '京剧示例', '#8F2D56', '#D76D77')
const COVER_KUNQU = makeOperaCover('国韵戏曲', '昆曲示例', '#4D7C8A', '#7FB069')
const COVER_HUANGMEI = makeOperaCover('国韵戏曲', '黄梅戏示例', '#4C3F91', '#9145B6')
const COVER_YUEJU = makeOperaCover('国韵戏曲', '越剧示例', '#006466', '#2A9D8F')
const COVER_LOCAL = makeOperaCover('国韵戏曲', '本地导入', '#1F2937', '#374151')
const COVER_PUBLISH = makeOperaCover('国韵戏曲', '用户发布', '#0F766E', '#0891B2')

const buildDefaultSegments = (duration, roleLabel = '未分角色') => {
  const safeDuration = Number.isFinite(duration) && duration > 30 ? duration : 180
  const unit = Math.max(20, Math.floor(safeDuration / 4))
  return [
    { id: 'auto-1', name: '第一段', start: 0, end: unit, role: roleLabel, lyricText: '导入后可编辑唱词片段 1' },
    { id: 'auto-2', name: '第二段', start: unit, end: unit * 2, role: roleLabel, lyricText: '导入后可编辑唱词片段 2' },
    {
      id: 'auto-3',
      name: '第三段',
      start: unit * 2,
      end: Math.min(safeDuration, unit * 3),
      role: roleLabel,
      lyricText: '导入后可编辑唱词片段 3'
    }
  ]
}

const mockOperaList = [
  {
    id: 1,
    title: '穆桂英挂帅（猛听得金鼓响）',
    artist: '梅兰芳',
    category: '京剧',
    mediaType: 'audio',
    mediaUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    accompanimentUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    cover: COVER_JINGJU,
    sourceType: 'public-demo',
    sourceUrl: 'https://www.soundhelix.com/audio-examples',
    licenseNote: '公开演示音频，仅用于产品原型功能验证',
    lyrics: [
      { time: 0, text: '(伴奏)' },
      { time: 5, text: '猛听得金鼓响画角声震' },
      { time: 12, text: '唤起我破天门壮志凌云' },
      { time: 20, text: '想当年桃花马上威风凛凛' },
      { time: 28, text: '敌血飞溅石榴裙' }
    ],
    segments: [
      { id: 'j1', name: '起句', start: 5, end: 12, role: '旦', lyricText: '猛听得金鼓响画角声震' },
      { id: 'j2', name: '承句', start: 12, end: 20, role: '旦', lyricText: '唤起我破天门壮志凌云' },
      { id: 'j3', name: '转句', start: 20, end: 28, role: '旦', lyricText: '想当年桃花马上威风凛凛' },
      { id: 'j4', name: '收句', start: 28, end: 35, role: '旦', lyricText: '敌血飞溅石榴裙' }
    ]
  },
  {
    id: 2,
    title: '牡丹亭·惊梦（原来姹紫嫣红开遍）',
    artist: '张继青',
    category: '昆曲',
    mediaType: 'video',
    mediaUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    accompanimentUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    cover: COVER_KUNQU,
    sourceType: 'public-demo',
    sourceUrl: 'https://www.w3schools.com/html/html5_video.asp',
    licenseNote: '公开演示视频，仅用于产品原型功能验证',
    lyrics: [
      { time: 0, text: '(伴奏)' },
      { time: 4, text: '原来姹紫嫣红开遍' },
      { time: 10, text: '似这般都付与断井颓垣' },
      { time: 16, text: '良辰美景奈何天' },
      { time: 22, text: '赏心乐事谁家院' }
    ],
    segments: [
      { id: 'k1', name: '起句', start: 4, end: 10, role: '旦', lyricText: '原来姹紫嫣红开遍' },
      { id: 'k2', name: '承句', start: 10, end: 16, role: '旦', lyricText: '似这般都付与断井颓垣' },
      { id: 'k3', name: '转句', start: 16, end: 22, role: '旦', lyricText: '良辰美景奈何天' },
      { id: 'k4', name: '收句', start: 22, end: 28, role: '旦', lyricText: '赏心乐事谁家院' }
    ]
  },
  {
    id: 3,
    title: '女驸马（谁料皇榜中状元）',
    artist: '韩再芬',
    category: '黄梅戏',
    mediaType: 'audio',
    mediaUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    accompanimentUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    cover: COVER_HUANGMEI,
    sourceType: 'public-demo',
    sourceUrl: 'https://www.soundhelix.com/audio-examples',
    licenseNote: '公开演示音频，仅用于产品原型功能验证',
    lyrics: [
      { time: 0, text: '(伴奏)' },
      { time: 4, text: '为救李郎离家园' },
      { time: 10, text: '谁料皇榜中状元' },
      { time: 18, text: '中状元着红袍' },
      { time: 24, text: '帽插宫花好呀好新鲜' }
    ],
    segments: [
      { id: 'h1', name: '起句', start: 4, end: 10, role: '旦', lyricText: '为救李郎离家园' },
      { id: 'h2', name: '承句', start: 10, end: 18, role: '旦', lyricText: '谁料皇榜中状元' },
      { id: 'h3', name: '转句', start: 18, end: 24, role: '旦', lyricText: '中状元着红袍' },
      { id: 'h4', name: '收句', start: 24, end: 31, role: '旦', lyricText: '帽插宫花好呀好新鲜' }
    ]
  },
  {
    id: 4,
    title: '天上掉下个林妹妹',
    artist: '徐玉兰 / 王文娟',
    category: '越剧',
    mediaType: 'video',
    mediaUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    accompanimentUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    cover: COVER_YUEJU,
    sourceType: 'public-demo',
    sourceUrl: 'https://www.w3schools.com/html/html5_video.asp',
    licenseNote: '公开演示视频，仅用于产品原型功能验证',
    lyrics: [
      { time: 0, text: '(伴奏)' },
      { time: 5, text: '天上掉下个林妹妹' },
      { time: 12, text: '似一朵轻云刚出岫' },
      { time: 18, text: '只道他腹内草莽人轻浮' },
      { time: 24, text: '却原来骨骼清奇非俗流' }
    ],
    segments: [
      { id: 'y1', name: '宝玉起句', start: 5, end: 12, role: '生', lyricText: '天上掉下个林妹妹' },
      { id: 'y2', name: '黛玉承句', start: 12, end: 18, role: '旦', lyricText: '似一朵轻云刚出岫' },
      { id: 'y3', name: '宝玉转句', start: 18, end: 24, role: '生', lyricText: '只道他腹内草莽人轻浮' },
      { id: 'y4', name: '黛玉收句', start: 24, end: 35, role: '旦', lyricText: '却原来骨骼清奇非俗流' }
    ]
  }
]

const realOperaCases = [
  {
    id: 101,
    title: '牡丹亭·游园',
    artist: '杜丽娘',
    category: '昆曲',
    mediaType: 'video',
    mediaUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    accompanimentUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    cover: makeOperaCover('牡丹亭', '昆曲·旦', '#7C3AED', '#DB2777'),
    sourceType: 'public-demo',
    sourceUrl: 'https://www.w3schools.com/html/html5_video.asp',
    licenseNote: '原型演示曲目，音视频使用公开示例素材占位',
    lyrics: [
      { time: 0, text: '原来姹紫嫣红开遍' },
      { time: 8, text: '似这般都付与断井颓垣' },
      { time: 16, text: '良辰美景奈何天' },
      { time: 24, text: '赏心乐事谁家院' }
    ],
    segments: [
      { id: 'mdt-1', name: '起句', start: 0, end: 8, role: '旦', lyricText: '原来姹紫嫣红开遍' },
      { id: 'mdt-2', name: '承句', start: 8, end: 16, role: '旦', lyricText: '似这般都付与断井颓垣' },
      { id: 'mdt-3', name: '转句', start: 16, end: 24, role: '旦', lyricText: '良辰美景奈何天' },
      { id: 'mdt-4', name: '收句', start: 24, end: 32, role: '旦', lyricText: '赏心乐事谁家院' }
    ]
  },
  {
    id: 102,
    title: '女驸马·谁料皇榜中状元',
    artist: '冯素珍',
    category: '黄梅戏',
    mediaType: 'audio',
    mediaUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    accompanimentUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    cover: makeOperaCover('女驸马', '黄梅戏·旦', '#6D28D9', '#9333EA'),
    sourceType: 'public-demo',
    sourceUrl: 'https://www.soundhelix.com/audio-examples',
    licenseNote: '原型演示曲目，音频使用公开示例素材占位',
    lyrics: [
      { time: 0, text: '为救李郎离家园' },
      { time: 8, text: '谁料皇榜中状元' },
      { time: 16, text: '中状元着红袍' },
      { time: 24, text: '帽插宫花好新鲜' }
    ],
    segments: [
      { id: 'nfm-1', name: '起句', start: 0, end: 8, role: '旦', lyricText: '为救李郎离家园' },
      { id: 'nfm-2', name: '承句', start: 8, end: 16, role: '旦', lyricText: '谁料皇榜中状元' },
      { id: 'nfm-3', name: '转句', start: 16, end: 24, role: '旦', lyricText: '中状元着红袍' },
      { id: 'nfm-4', name: '收句', start: 24, end: 32, role: '旦', lyricText: '帽插宫花好新鲜' }
    ]
  },
  {
    id: 103,
    title: '穆桂英挂帅·猛听得金鼓响',
    artist: '穆桂英',
    category: '京剧',
    mediaType: 'audio',
    mediaUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    accompanimentUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    cover: makeOperaCover('穆桂英', '京剧·旦', '#BE123C', '#F97316'),
    sourceType: 'public-demo',
    sourceUrl: 'https://www.soundhelix.com/audio-examples',
    licenseNote: '原型演示曲目，音频使用公开示例素材占位',
    lyrics: [
      { time: 0, text: '猛听得金鼓响' },
      { time: 8, text: '画角声震' },
      { time: 16, text: '唤起我破天门壮志凌云' },
      { time: 24, text: '想当年桃花马上威风凛凛' }
    ],
    segments: [
      { id: 'mgy-1', name: '起句', start: 0, end: 8, role: '旦', lyricText: '猛听得金鼓响' },
      { id: 'mgy-2', name: '承句', start: 8, end: 16, role: '旦', lyricText: '画角声震' },
      { id: 'mgy-3', name: '转句', start: 16, end: 24, role: '旦', lyricText: '唤起我破天门壮志凌云' },
      { id: 'mgy-4', name: '收句', start: 24, end: 32, role: '旦', lyricText: '想当年桃花马上威风凛凛' }
    ]
  },
  {
    id: 104,
    title: '梁祝·十八相送',
    artist: '梁山伯 / 祝英台',
    category: '越剧',
    mediaType: 'video',
    mediaUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    accompanimentUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    cover: makeOperaCover('梁祝', '越剧·生旦', '#047857', '#0EA5E9'),
    sourceType: 'public-demo',
    sourceUrl: 'https://www.w3schools.com/html/html5_video.asp',
    licenseNote: '原型演示曲目，音视频使用公开示例素材占位',
    lyrics: [
      { time: 0, text: '一路相送到长亭' },
      { time: 8, text: '同窗情意记心间' },
      { time: 16, text: '欲言又止难开口' },
      { time: 24, text: '山水依依别意深' }
    ],
    segments: [
      { id: 'lz-1', name: '山伯起句', start: 0, end: 8, role: '生', lyricText: '一路相送到长亭' },
      { id: 'lz-2', name: '英台承句', start: 8, end: 16, role: '旦', lyricText: '同窗情意记心间' },
      { id: 'lz-3', name: '山伯转句', start: 16, end: 24, role: '生', lyricText: '欲言又止难开口' },
      { id: 'lz-4', name: '英台收句', start: 24, end: 32, role: '旦', lyricText: '山水依依别意深' }
    ]
  },
  {
    id: 105,
    title: '空城计·我正在城楼观山景',
    artist: '诸葛亮',
    category: '京剧',
    mediaType: 'audio',
    mediaUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    accompanimentUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    cover: makeOperaCover('空城计', '京剧·老生', '#1D4ED8', '#0F172A'),
    sourceType: 'public-demo',
    sourceUrl: 'https://www.soundhelix.com/audio-examples',
    licenseNote: '原型演示曲目，音频使用公开示例素材占位',
    lyrics: [
      { time: 0, text: '我正在城楼观山景' },
      { time: 8, text: '耳听得城外乱纷纷' },
      { time: 16, text: '旌旗招展空翻影' },
      { time: 24, text: '却原来是司马发来的兵' }
    ],
    segments: [
      { id: 'kcj-1', name: '起句', start: 0, end: 8, role: '老生', lyricText: '我正在城楼观山景' },
      { id: 'kcj-2', name: '承句', start: 8, end: 16, role: '老生', lyricText: '耳听得城外乱纷纷' },
      { id: 'kcj-3', name: '转句', start: 16, end: 24, role: '老生', lyricText: '旌旗招展空翻影' },
      { id: 'kcj-4', name: '收句', start: 24, end: 32, role: '老生', lyricText: '却原来是司马发来的兵' }
    ]
  }
]

mockOperaList.push(...realOperaCases)

const RECENT_STORAGE_KEY = 'xiqu-recent-plays-v1'
const PLAYED_IDS_STORAGE_KEY = 'xiqu-played-track-ids-v1'
const MAX_RECENT = 30

export const usePlayerStore = defineStore('player', () => {
  const currentTrack = ref(mockOperaList[0])
  const isPlaying = ref(false)
  const isFullScreen = ref(false)
  const currentTime = ref(0)
  const duration = ref(180)
  const volume = ref(0.8)
  const playbackLock = ref('none')
  const lockTrackId = ref(null)
  const singBgmMode = ref('original')
  const playingMode = ref('normal')
  const selectedRoleName = ref('')
  const selectedSegmentId = ref('')
  const segmentLoopEnabled = ref(false)
  const importedTrackIds = ref([])
  const learnTrackIds = ref([1, 3, 101, 102, 103, 104, 105])
  const learnProgress = ref({})
  const recentPlayLog = ref([])
  const playedTrackIdsUnique = ref([])

  const loadRecentFromStorage = () => {
    try {
      const raw = localStorage.getItem(RECENT_STORAGE_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        recentPlayLog.value = parsed.filter(
          (item) => item && typeof item.trackId === 'number' && typeof item.playedAt === 'number'
        )
      }
    } catch {
      recentPlayLog.value = []
    }
  }

  const saveRecentToStorage = () => {
    try {
      localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(recentPlayLog.value))
    } catch {
      /* ignore */
    }
  }

  const loadPlayedIdsFromStorage = () => {
    try {
      const raw = localStorage.getItem(PLAYED_IDS_STORAGE_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        playedTrackIdsUnique.value = parsed.filter((id) => typeof id === 'number')
      }
    } catch {
      playedTrackIdsUnique.value = []
    }
  }

  const savePlayedIdsToStorage = () => {
    try {
      localStorage.setItem(PLAYED_IDS_STORAGE_KEY, JSON.stringify(playedTrackIdsUnique.value))
    } catch {
      /* ignore */
    }
  }

  loadRecentFromStorage()
  loadPlayedIdsFromStorage()

  const recordPlayHistory = (trackId) => {
    const id = Number(trackId)
    if (!Number.isFinite(id)) return
    const now = Date.now()
    const rest = recentPlayLog.value.filter((item) => item.trackId !== id)
    recentPlayLog.value = [{ trackId: id, playedAt: now }, ...rest].slice(0, MAX_RECENT)
    saveRecentToStorage()
    if (!playedTrackIdsUnique.value.includes(id)) {
      playedTrackIdsUnique.value = [...playedTrackIdsUnique.value, id]
      savePlayedIdsToStorage()
    }
  }

  const clearRecentPlays = () => {
    recentPlayLog.value = []
    saveRecentToStorage()
  }

  const recentTracks = computed(() =>
    recentPlayLog.value
      .map((item) => {
        const track = mockOperaList.find((x) => x.id === item.trackId)
        return track ? { ...track, _playedAt: item.playedAt } : null
      })
      .filter(Boolean)
  )

  const uniquePlayedTrackCount = computed(() => playedTrackIdsUnique.value.length)

  const availableRoles = computed(() => {
    const roles = (currentTrack.value?.segments || []).map((item) => item.role).filter(Boolean)
    return [...new Set(roles)]
  })

  const filteredSegments = computed(() => {
    const segments = currentTrack.value?.segments || []
    if (!selectedRoleName.value) return segments
    return segments.filter((item) => item.role === selectedRoleName.value)
  })

  const currentSegment = computed(() => {
    const list = filteredSegments.value
    if (!list.length) return null
    return list.find((item) => item.id === selectedSegmentId.value) || list[0]
  })

  const learnTrackList = computed(() => {
    const list = mockOperaList.filter((item) => learnTrackIds.value.includes(item.id))
    return list.sort((a, b) => {
      const aTime = learnProgress.value[a.id]?.lastPracticedAt || 0
      const bTime = learnProgress.value[b.id]?.lastPracticedAt || 0
      return bTime - aTime
    })
  })

  const togglePlay = () => {
    isPlaying.value = !isPlaying.value
  }

  const setVolume = (value) => {
    const parsed = Number(value)
    if (Number.isNaN(parsed)) return
    volume.value = Math.min(1, Math.max(0, parsed))
  }

  const setPlaybackLock = (lock = 'none', trackId = null) => {
    playbackLock.value = lock
    lockTrackId.value = trackId == null ? null : Number(trackId)
  }

  const canSwitchTrack = (nextTrack) => {
    if (playbackLock.value !== 'sing-practice') return true
    const ownerId = lockTrackId.value
    if (!ownerId || !nextTrack?.id) return false
    return Number(nextTrack.id) === Number(ownerId)
  }

  const setSingBgmMode = (mode = 'original') => {
    singBgmMode.value = mode === 'accompaniment' ? 'accompaniment' : 'original'
  }

  const getTrackMediaUrl = (track) => {
    if (!track) return ''
    if (playingMode.value === 'sing' && singBgmMode.value === 'accompaniment') {
      return track.accompanimentUrl || track.mediaUrl
    }
    return track.mediaUrl
  }

  const playTrack = (track) => {
    if (!canSwitchTrack(track)) return false
    currentTrack.value = track
    isPlaying.value = true
    currentTime.value = 0
    selectedRoleName.value = ''
    selectedSegmentId.value = track?.segments?.[0]?.id || ''
    recordPlayHistory(track.id)
    return true
  }

  const playPrevTrack = () => {
    const list = mockOperaList
    if (!list.length || !currentTrack.value) return
    const currentIndex = list.findIndex((item) => item.id === currentTrack.value.id)
    const targetIndex = currentIndex <= 0 ? list.length - 1 : currentIndex - 1
    playTrack(list[targetIndex])
  }

  const playNextTrack = () => {
    const list = mockOperaList
    if (!list.length || !currentTrack.value) return
    const currentIndex = list.findIndex((item) => item.id === currentTrack.value.id)
    const targetIndex = currentIndex === -1 || currentIndex === list.length - 1 ? 0 : currentIndex + 1
    playTrack(list[targetIndex])
  }

  const toggleFullScreen = () => {
    isFullScreen.value = !isFullScreen.value
  }

  const openFullScreen = () => {
    isFullScreen.value = true
  }

  const closeFullScreen = () => {
    isFullScreen.value = false
  }

  const setPlayingMode = (mode, role = '') => {
    playingMode.value = mode
    selectedRoleName.value = role || ''
    const list = role
      ? (currentTrack.value?.segments || []).filter((item) => item.role === role)
      : currentTrack.value?.segments || []
    selectedSegmentId.value = list[0]?.id || ''
  }

  const setSelectedRole = (role = '') => {
    selectedRoleName.value = role
    const list = role
      ? (currentTrack.value?.segments || []).filter((item) => item.role === role)
      : currentTrack.value?.segments || []
    selectedSegmentId.value = list[0]?.id || ''
  }

  const setSelectedSegment = (segmentId) => {
    selectedSegmentId.value = segmentId
  }

  const toggleSegmentLoop = () => {
    segmentLoopEnabled.value = !segmentLoopEnabled.value
  }

  const playPrevSegment = () => {
    const list = filteredSegments.value
    if (!list.length) return
    const currentIndex = list.findIndex((item) => item.id === selectedSegmentId.value)
    const nextIndex = currentIndex <= 0 ? list.length - 1 : currentIndex - 1
    selectedSegmentId.value = list[nextIndex].id
    currentTime.value = list[nextIndex].start
  }

  const playNextSegment = () => {
    const list = filteredSegments.value
    if (!list.length) return
    const currentIndex = list.findIndex((item) => item.id === selectedSegmentId.value)
    const nextIndex = currentIndex === -1 || currentIndex === list.length - 1 ? 0 : currentIndex + 1
    selectedSegmentId.value = list[nextIndex].id
    currentTime.value = list[nextIndex].start
  }

  const updateTrackSegments = (trackId, segments) => {
    const target = mockOperaList.find((item) => item.id === trackId)
    if (!target) return
    target.segments = (segments || []).map((item, index) => ({
      id: item.id || `manual-${index + 1}`,
      name: item.name || `段落 ${index + 1}`,
      start: Number(item.start) || 0,
      end: Number(item.end) || 0,
      role: item.role || '未分角色',
      lyricText: item.lyricText || '导入后可继续编辑唱词'
    }))
    if (currentTrack.value?.id === trackId) {
      currentTrack.value = { ...target, segments: [...target.segments] }
      selectedSegmentId.value = target.segments[0]?.id || ''
    }
  }

  const importLocalMedia = (file, durationHint = 180) => {
    const url = URL.createObjectURL(file)
    const isVideo = file.type.startsWith('video')
    const fallbackRole = isVideo ? '生' : '旦'
    const defaultSegments = buildDefaultSegments(durationHint, fallbackRole).map((item, index) => ({
      ...item,
      id: `local-${Date.now()}-${index + 1}`
    }))
    const newTrack = {
      id: Date.now(),
      title: file.name,
      artist: '本地导入',
      category: isVideo ? '本地视频' : '本地音频',
      mediaType: isVideo ? 'video' : 'audio',
      mediaUrl: url,
      accompanimentUrl: url,
      cover: COVER_LOCAL,
      sourceType: 'local-import',
      sourceUrl: '',
      licenseNote: '用户本地导入素材',
      lyrics: [
        { time: 0, text: '本地文件暂无唱词，可在切段面板补充。' },
        { time: 12, text: '建议按句录入歌词，便于逐段跟唱。' }
      ],
      segments: defaultSegments
    }
    mockOperaList.unshift(newTrack)
    importedTrackIds.value.unshift(newTrack.id)
    playTrack(newTrack)
  }

  const addPublishedTrack = (payload) => {
    const normalizedSegments = (payload.segments || []).map((item, index) => ({
      id: item.id || `pub-seg-${Date.now()}-${index + 1}`,
      name: item.name || `第 ${index + 1} 句`,
      start: Number(item.start) || 0,
      end: Number(item.end) || 0,
      role: item.role || '未分角色',
      lyricText: item.lyricText || item.name || '发布唱词'
    }))

    const newTrack = {
      id: Date.now(),
      title: payload.title || '未命名发布曲目',
      artist: payload.artist || '用户发布',
      category: payload.category || '戏曲发布',
      mediaType: 'audio',
      mediaUrl: payload.mediaUrl,
      accompanimentUrl: payload.accompanimentUrl || payload.mediaUrl,
      cover: payload.cover || COVER_PUBLISH,
      sourceType: 'user-published',
      sourceUrl: '',
      licenseNote: '用户发布内容（原型环境）',
      lyrics: payload.lyrics || [{ time: 0, text: '暂无唱词' }],
      segments: normalizedSegments
    }

    mockOperaList.unshift(newTrack)
    playTrack(newTrack)
    return newTrack
  }

  const addTrackToLearn = (trackId) => {
    if (learnTrackIds.value.includes(trackId)) return
    learnTrackIds.value.push(trackId)
    const track = mockOperaList.find((item) => item.id === trackId)
    learnProgress.value[trackId] = {
      practicedSegments: 0,
      totalSegments: track?.segments?.length || 0,
      lastPracticedAt: 0
    }
  }

  const removeTrackFromLearn = (trackId) => {
    learnTrackIds.value = learnTrackIds.value.filter((id) => id !== trackId)
    delete learnProgress.value[trackId]
  }

  const isTrackInLearn = (trackId) => learnTrackIds.value.includes(trackId)

  const touchTrackPractice = (trackId) => {
    const track = mockOperaList.find((item) => item.id === trackId)
    if (!learnProgress.value[trackId]) {
      learnProgress.value[trackId] = {
        practicedSegments: 0,
        totalSegments: track?.segments?.length || 0,
        lastPracticedAt: 0
      }
    }
    learnProgress.value[trackId].totalSegments = track?.segments?.length || 0
    learnProgress.value[trackId].lastPracticedAt = Date.now()
  }

  const markTrackSegmentPracticed = (trackId, count = 1) => {
    const track = mockOperaList.find((item) => item.id === trackId)
    if (!track) return
    touchTrackPractice(trackId)
    const total = track.segments?.length || 0
    const current = learnProgress.value[trackId].practicedSegments || 0
    learnProgress.value[trackId].practicedSegments = Math.min(total, current + count)
  }

  const getTrackProgress = (trackId) => {
    const info = learnProgress.value[trackId]
    if (!info || !info.totalSegments) return 0
    return Math.round((info.practicedSegments / info.totalSegments) * 100)
  }

  return {
    mockOperaList,
    currentTrack,
    isPlaying,
    isFullScreen,
    currentTime,
    duration,
    volume,
    playbackLock,
    lockTrackId,
    singBgmMode,
    playingMode,
    selectedRoleName,
    selectedSegmentId,
    segmentLoopEnabled,
    learnTrackIds,
    learnProgress,
    learnTrackList,
    availableRoles,
    filteredSegments,
    currentSegment,
    importedTrackIds,
    togglePlay,
    setVolume,
    setPlaybackLock,
    canSwitchTrack,
    setSingBgmMode,
    getTrackMediaUrl,
    playTrack,
    playPrevTrack,
    playNextTrack,
    toggleFullScreen,
    openFullScreen,
    closeFullScreen,
    setPlayingMode,
    setSelectedRole,
    setSelectedSegment,
    toggleSegmentLoop,
    playPrevSegment,
    playNextSegment,
    updateTrackSegments,
    importLocalMedia,
    addPublishedTrack,
    addTrackToLearn,
    removeTrackFromLearn,
    isTrackInLearn,
    touchTrackPractice,
    markTrackSegmentPracticed,
    getTrackProgress,
    recentPlayLog,
    recentTracks,
    uniquePlayedTrackCount,
    clearRecentPlays
  }
})
