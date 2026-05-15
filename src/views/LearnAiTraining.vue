<template>
  <div class="training-page">
    <header class="page-head">
      <button class="back-btn" @click="router.back()">返回</button>
      <div>
        <h1>针对性训练</h1>
        <p>选择预设经典曲目，进入录唱跟唱，按段落完成练习和评分。</p>
      </div>
    </header>

    <section class="filter-row">
      <button v-for="type in categories" :key="type" class="chip" :class="{ active: activeCategory === type }" @click="activeCategory = type">
        {{ type }}
      </button>
    </section>

    <section class="track-list">
      <article v-for="track in filteredTracks" :key="track.id" class="track-card">
        <img :src="track.cover" :alt="track.title" />
        <div class="track-main">
          <div class="track-head">
            <div>
              <span class="tag">{{ track.category }}</span>
              <h2>{{ track.title }}</h2>
              <p>{{ track.artist }} · {{ track.roleFocus }}</p>
            </div>
            <strong>{{ track.segments.length }} 段</strong>
          </div>

          <div class="segment-list">
            <button
              v-for="segment in track.segments"
              :key="segment.id"
              class="segment-row"
              :class="{ active: selectedSegmentId === segment.id }"
              @click="selectedSegmentId = segment.id"
            >
              <span>{{ segment.role }}</span>
              <div>
                <strong>{{ segment.name }}</strong>
                <p>{{ segment.lyricText }}</p>
              </div>
            </button>
          </div>

          <button class="primary-btn" @click="startSinging(track)">开始录唱跟唱</button>
        </div>
      </article>
    </section>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { usePlayerStore } from '../stores/player'

const router = useRouter()
const playerStore = usePlayerStore()

const trainingTracks = [
  {
    id: 'training-mudan',
    title: '《牡丹亭》游园',
    artist: '杜丽娘',
    category: '昆曲',
    roleFocus: '旦角水磨腔',
    mediaUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    cover: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&q=80&w=600',
    lyrics: [
      { time: 0, text: '原来姹紫嫣红开遍' },
      { time: 8, text: '似这般都付与断井颓垣' },
      { time: 16, text: '良辰美景奈何天' }
    ],
    segments: [
      { id: 'md-1', name: '起句', start: 0, end: 8, role: '旦角', lyricText: '原来姹紫嫣红开遍' },
      { id: 'md-2', name: '承句', start: 8, end: 16, role: '旦角', lyricText: '似这般都付与断井颓垣' },
      { id: 'md-3', name: '转句', start: 16, end: 24, role: '旦角', lyricText: '良辰美景奈何天' }
    ]
  },
  {
    id: 'training-mulan',
    title: '《花木兰》谁说女子不如男',
    artist: '花木兰',
    category: '豫剧',
    roleFocus: '旦角节奏咬字',
    mediaUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    cover: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&q=80&w=600',
    lyrics: [
      { time: 0, text: '刘大哥讲话理太偏' },
      { time: 8, text: '谁说女子享清闲' },
      { time: 16, text: '男子打仗到边关' }
    ],
    segments: [
      { id: 'ml-1', name: '起句', start: 0, end: 8, role: '旦角', lyricText: '刘大哥讲话理太偏' },
      { id: 'ml-2', name: '承句', start: 8, end: 16, role: '旦角', lyricText: '谁说女子享清闲' },
      { id: 'ml-3', name: '收句', start: 16, end: 24, role: '旦角', lyricText: '男子打仗到边关' }
    ]
  },
  {
    id: 'training-kongcheng',
    title: '《空城计》我正在城楼观山景',
    artist: '诸葛亮',
    category: '京剧',
    roleFocus: '老生气息',
    mediaUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    cover: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?auto=format&fit=crop&q=80&w=600',
    lyrics: [
      { time: 0, text: '我正在城楼观山景' },
      { time: 8, text: '耳听得城外乱纷纷' },
      { time: 16, text: '旌旗招展空翻影' }
    ],
    segments: [
      { id: 'kc-1', name: '起句', start: 0, end: 8, role: '老生', lyricText: '我正在城楼观山景' },
      { id: 'kc-2', name: '承句', start: 8, end: 16, role: '老生', lyricText: '耳听得城外乱纷纷' },
      { id: 'kc-3', name: '转句', start: 16, end: 24, role: '老生', lyricText: '旌旗招展空翻影' }
    ]
  },
  {
    id: 'training-bao',
    title: '《铡美案》包公唱段',
    artist: '包拯',
    category: '京剧',
    roleFocus: '净角吐字力度',
    mediaUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    cover: 'https://images.unsplash.com/photo-1545239351-1141bd82e8a6?auto=format&fit=crop&q=80&w=600',
    lyrics: [
      { time: 0, text: '驸马爷近前看端详' },
      { time: 8, text: '上写着秦香莲三十二岁' },
      { time: 16, text: '状告当朝驸马郎' }
    ],
    segments: [
      { id: 'ba-1', name: '起句', start: 0, end: 8, role: '净角', lyricText: '驸马爷近前看端详' },
      { id: 'ba-2', name: '承句', start: 8, end: 16, role: '净角', lyricText: '上写着秦香莲三十二岁' },
      { id: 'ba-3', name: '收句', start: 16, end: 24, role: '净角', lyricText: '状告当朝驸马郎' }
    ]
  }
]

const categories = ['全部', ...new Set(trainingTracks.map((track) => track.category))]
const activeCategory = ref('全部')
const selectedSegmentId = ref(trainingTracks[0].segments[0].id)

const filteredTracks = computed(() =>
  activeCategory.value === '全部'
    ? trainingTracks
    : trainingTracks.filter((track) => track.category === activeCategory.value)
)

const startSinging = (track) => {
  const target = playerStore.addPublishedTrack({
    title: track.title,
    artist: track.artist,
    category: track.category,
    mediaUrl: track.mediaUrl,
    accompanimentUrl: track.mediaUrl,
    cover: track.cover,
    lyrics: track.lyrics,
    segments: track.segments
  })
  const selected = track.segments.find((segment) => segment.id === selectedSegmentId.value) || track.segments[0]
  playerStore.setSelectedSegment(selected.id)
  router.push(`/sing-practice/${target.id}`)
}
</script>

<style scoped>
.training-page {
  padding: 20px 16px 120px;
}

.page-head,
.track-card {
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.page-head {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr);
  gap: 12px;
  align-items: start;
  padding: 16px;
  margin-bottom: 16px;
}

.back-btn,
.chip,
.primary-btn {
  height: 38px;
  border-radius: 999px;
}

.back-btn,
.chip {
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  color: var(--text-main);
}

h1,
h2 {
  margin: 0;
}

h1 {
  font-size: 24px;
}

.page-head p,
.track-card p,
.segment-row p {
  margin: 8px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.7;
}

.filter-row {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 12px;
}

.chip {
  flex: 0 0 auto;
  padding: 0 14px;
}

.chip.active {
  border-color: var(--brand-red);
  background: rgba(159, 47, 36, 0.08);
  color: var(--brand-red);
}

.track-list {
  display: grid;
  gap: 14px;
}

.track-card {
  overflow: hidden;
}

.track-card img {
  width: 100%;
  aspect-ratio: 16 / 8;
  object-fit: cover;
  display: block;
}

.track-main {
  padding: 14px;
}

.track-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: flex-start;
}

.track-head strong {
  color: var(--brand-red);
  font-size: 12px;
}

.tag {
  min-height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  background: var(--panel-muted);
  color: var(--brand-green);
  font-size: 12px;
  font-weight: 700;
}

.segment-list {
  display: grid;
  gap: 8px;
  margin-top: 12px;
}

.segment-row {
  display: grid;
  grid-template-columns: 48px minmax(0, 1fr);
  gap: 10px;
  width: 100%;
  padding: 10px;
  border-radius: 12px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  text-align: left;
}

.segment-row.active {
  border-color: var(--brand-red);
  background: rgba(159, 47, 36, 0.08);
}

.segment-row > span {
  min-height: 28px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--panel-muted);
  color: var(--brand-red);
  font-size: 12px;
  font-weight: 700;
}

.primary-btn {
  width: 100%;
  margin-top: 12px;
  border: none;
  background: var(--brand-red);
  color: #fff;
}
</style>
