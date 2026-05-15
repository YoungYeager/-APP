<template>
  <div v-if="track" class="player-page" :style="themeStyle">
    <div class="page-bg" :style="{ backgroundImage: `url(${track.cover})` }"></div>
    <div class="page-mask"></div>

    <header class="top-bar">
      <button class="icon-btn" @click="playerStore.closeFullScreen()">
        <ChevronDownIcon />
      </button>
      <div class="title-wrap">
        <strong>{{ track.title }}</strong>
        <span>{{ track.artist }} · {{ track.category }}</span>
      </div>
      <button
        class="icon-btn"
        :class="{ active: isFavoriteTrack }"
        @click="toggleFavorite"
        aria-label="收藏当前曲目"
      >
        <HeartIcon :fill="isFavoriteTrack ? 'currentColor' : 'none'" />
      </button>
    </header>

    <main class="player-main">
      <section class="hero-panel">
        <div class="media-frame" :class="{ compact: stageMode !== 'cover' }">
          <img
            v-if="track.mediaType === 'audio'"
            :src="track.cover"
            :alt="track.title"
            class="cover-art"
            :class="{ spinning: playerStore.isPlaying }"
          />
          <div v-else class="video-poster-wrap">
            <img :src="track.cover" :alt="track.title" class="video-poster" />
            <span class="video-badge">视频唱段</span>
          </div>
        </div>

        <div class="hero-meta">
          <div class="meta-row">
            <span class="badge primary">{{ track.mediaType === 'video' ? '视频听曲' : '音频听曲' }}</span>
            <span class="badge">{{ roleSummary }}</span>
          </div>
          <p class="hero-desc">
            支持听曲、看词、按角色筛段，下一步可一键进入跟唱页继续录唱和评分。
          </p>
        </div>
      </section>

      <section class="mode-switch">
        <button class="mode-btn" :class="{ active: stageMode === 'cover' }" @click="stageMode = 'cover'">
          唱片封面
        </button>
        <button class="mode-btn" :class="{ active: stageMode === 'lyrics' }" @click="stageMode = 'lyrics'">
          歌词舞台
        </button>
        <button class="mode-btn" :class="{ active: stageMode === 'segments' }" @click="stageMode = 'segments'">
          段落练耳
        </button>
      </section>

      <section v-if="stageMode === 'cover'" class="cover-stage">
        <div class="cover-stage-copy">
          <strong>沉浸听曲</strong>
          <p>点击下方切换到歌词舞台或段落练耳，唱片会自动收起，为主内容让出空间。</p>
        </div>
      </section>

      <section v-else-if="stageMode === 'lyrics'" class="lyrics-stage">
        <div class="lyrics-window" ref="lyricsContainerRef">
          <div
            v-for="(line, index) in track.lyrics"
            :key="`${track.id}-${index}`"
            :ref="(el) => setLyricLineRef(el, index)"
            class="lyric-line"
            :class="{
              active: index === currentLineIndex,
              nearby: Math.abs(index - currentLineIndex) <= 1
            }"
          >
            {{ line.text }}
          </div>
        </div>
      </section>

      <section v-else class="segment-stage">
        <div class="role-row" v-if="playerStore.availableRoles.length">
          <button
            class="role-chip"
            :class="{ active: playerStore.selectedRoleName === '' }"
            @click="playerStore.setSelectedRole('')"
          >
            全部角色
          </button>
          <button
            v-for="role in playerStore.availableRoles"
            :key="role"
            class="role-chip"
            :class="{ active: playerStore.selectedRoleName === role }"
            @click="playerStore.setSelectedRole(role)"
          >
            {{ role }}
          </button>
        </div>

        <div class="segment-list">
          <button
            v-for="segment in playerStore.filteredSegments"
            :key="segment.id"
            class="segment-card"
            :class="{ active: playerStore.selectedSegmentId === segment.id }"
            @click="selectSegment(segment.id, segment.start)"
          >
            <div class="segment-card-top">
              <strong>{{ segment.name }}</strong>
              <span>{{ segment.role }}</span>
            </div>
            <p>{{ segment.lyricText }}</p>
            <div class="segment-time">{{ formatTime(segment.start) }} - {{ formatTime(segment.end) }}</div>
          </button>
        </div>
      </section>
    </main>

    <footer class="control-dock">
      <div class="progress-head">
        <span>{{ formatTime(playerStore.currentTime) }}</span>
        <span>{{ formatTime(playerStore.duration) }}</span>
      </div>
      <input
        v-model.number="seekValue"
        class="seek-slider"
        type="range"
        min="0"
        :max="Math.max(1, playerStore.duration)"
        step="0.1"
      />

      <div class="action-row">
        <button class="mini-action" @click="playerStore.playPrevTrack()">
          <SkipBackIcon />
        </button>
        <button class="play-btn" @click="playerStore.togglePlay()">
          <PauseIcon v-if="playerStore.isPlaying" />
          <PlayIcon v-else />
        </button>
        <button class="mini-action" @click="playerStore.playNextTrack()">
          <SkipForwardIcon />
        </button>
      </div>

      <div class="sub-actions">
        <button class="text-action" @click="toggleLoop">
          {{ playerStore.segmentLoopEnabled ? '单段循环中' : '开启单段循环' }}
        </button>
        <button class="text-action strong" @click="goToSingPractice">去跟唱</button>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  ChevronDown as ChevronDownIcon,
  Heart as HeartIcon,
  Pause as PauseIcon,
  Play as PlayIcon,
  SkipBack as SkipBackIcon,
  SkipForward as SkipForwardIcon
} from 'lucide-vue-next'
import { useFavoritesStore } from '../stores/favorites'
import { usePlayerStore } from '../stores/player'

const router = useRouter()
const playerStore = usePlayerStore()
const favoritesStore = useFavoritesStore()

const track = computed(() => playerStore.currentTrack)
const isFavoriteTrack = computed(() => favoritesStore.isFavorite(track.value?.id))
const stageMode = ref('lyrics')
const currentLineIndex = ref(0)
const lyricsContainerRef = ref(null)
const lyricLineRefs = ref([])

const seekValue = computed({
  get: () => Number(playerStore.currentTime || 0),
  set: (value) => {
    playerStore.currentTime = Math.max(0, Number(value) || 0)
  }
})

const roleSummary = computed(() => {
  const roles = [...new Set((track.value?.segments || []).map((item) => item.role).filter(Boolean))]
  return roles.join(' / ') || '未分角色'
})

const themeStyle = computed(() => {
  const category = track.value?.category || ''
  const paletteMap = {
    京剧: ['#3f1317', '#7d2d29'],
    昆曲: ['#103b46', '#1a6b6d'],
    黄梅戏: ['#36275c', '#6643a3'],
    越剧: ['#0c4d54', '#1f7b77']
  }
  const [start, end] = paletteMap[category] || ['#231613', '#6b3b2f']
  return {
    '--karaoke-start': start,
    '--karaoke-end': end
  }
})

const toggleFavorite = () => {
  if (track.value) {
    favoritesStore.toggleFavorite(track.value)
  }
}

const goToSingPractice = () => {
  if (!track.value?.id) return
  playerStore.closeFullScreen()
  router.push(`/sing-practice/${track.value.id}`)
}

const toggleLoop = () => {
  playerStore.toggleSegmentLoop()
}

const selectSegment = (segmentId, startTime) => {
  playerStore.setSelectedSegment(segmentId)
  playerStore.currentTime = Number(startTime || 0)
}

const formatTime = (seconds = 0) => {
  const total = Math.max(0, Math.floor(seconds))
  const mm = String(Math.floor(total / 60)).padStart(2, '0')
  const ss = String(total % 60).padStart(2, '0')
  return `${mm}:${ss}`
}

const setLyricLineRef = (element, index) => {
  lyricLineRefs.value[index] = element
}

const updateCurrentLineIndex = () => {
  const lyrics = track.value?.lyrics || []
  const nextIndex = lyrics.findIndex(
    (line, index) =>
      line.time <= playerStore.currentTime &&
      (index === lyrics.length - 1 || lyrics[index + 1].time > playerStore.currentTime)
  )
  currentLineIndex.value = nextIndex === -1 ? 0 : nextIndex
}

const scrollToActiveLyric = () => {
  const activeElement = lyricLineRefs.value[currentLineIndex.value]
  if (!activeElement || !lyricsContainerRef.value) return
  activeElement.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

watch(
  () => playerStore.currentTime,
  () => {
    updateCurrentLineIndex()
    if (stageMode.value === 'lyrics') {
      scrollToActiveLyric()
    }
  },
  { immediate: true }
)

watch(
  () => track.value?.id,
  () => {
    lyricLineRefs.value = []
    currentLineIndex.value = 0
    playerStore.setSelectedRole('')
    nextTick(() => updateCurrentLineIndex())
  },
  { immediate: true }
)
</script>

<style scoped>
.player-page {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  flex-direction: column;
  color: #fff;
  background: linear-gradient(180deg, var(--karaoke-start), var(--karaoke-end));
  overflow: hidden;
}

.page-bg,
.page-mask {
  position: absolute;
  inset: 0;
}

.page-bg {
  background-size: cover;
  background-position: center;
  filter: blur(34px) saturate(1.2);
  opacity: 0.28;
}

.page-mask {
  background:
    linear-gradient(180deg, rgba(7, 6, 10, 0.24), rgba(7, 6, 10, 0.72)),
    linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, 0.22) 100%);
}

.top-bar,
.player-main,
.control-dock {
  position: relative;
  z-index: 1;
}

.top-bar {
  height: 72px;
  display: grid;
  grid-template-columns: 40px 1fr 40px;
  align-items: center;
  gap: 12px;
  padding: 16px 16px 0;
}

.icon-btn {
  width: 40px;
  height: 40px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}

.icon-btn.active {
  color: #ff9bb2;
}

.title-wrap {
  text-align: center;
  min-width: 0;
}

.title-wrap strong,
.title-wrap span {
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.title-wrap strong {
  font-size: 16px;
}

.title-wrap span {
  margin-top: 4px;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.72);
}

.player-main {
  flex: 1;
  padding: 8px 16px 0;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.hero-panel {
  display: grid;
  gap: 10px;
  transition: gap 0.24s ease;
}

.media-frame {
  width: min(64vw, 280px);
  height: min(64vw, 280px);
  margin: 0 auto;
  border-radius: 50%;
  padding: 12px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 24px 50px rgba(0, 0, 0, 0.24);
  display: flex;
  align-items: center;
  justify-content: center;
  transition:
    width 0.26s ease,
    height 0.26s ease,
    transform 0.26s ease,
    opacity 0.26s ease,
    margin 0.26s ease;
}

.media-frame.compact {
  width: min(34vw, 132px);
  height: min(34vw, 132px);
  margin-top: 2px;
  margin-bottom: 2px;
  transform: scale(0.96);
}

.cover-art,
.video-poster {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
  border: 8px solid rgba(24, 18, 16, 0.88);
}

.cover-art.spinning {
  animation: spin 20s linear infinite;
}

.video-poster-wrap {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  overflow: hidden;
}

.video-badge {
  position: absolute;
  right: 12px;
  bottom: 12px;
  height: 28px;
  padding: 0 12px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  background: rgba(0, 0, 0, 0.42);
  font-size: 12px;
}

.hero-meta {
  text-align: center;
  transition: opacity 0.2s ease;
}

.meta-row,
.sub-actions,
.role-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}

.badge,
.role-chip {
  height: 28px;
  padding: 0 12px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}

.badge {
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.8);
}

.badge.primary {
  background: rgba(255, 189, 127, 0.18);
  color: #ffd7ad;
}

.hero-desc {
  margin: 8px auto 0;
  max-width: 340px;
  color: rgba(255, 255, 255, 0.72);
  font-size: 12px;
  line-height: 1.6;
}

.mode-switch {
  margin-top: 12px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.mode-btn {
  height: 40px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.74);
  font-size: 13px;
}

.mode-btn.active {
  background: rgba(255, 255, 255, 0.16);
  color: #fff;
}

.cover-stage,
.lyrics-stage,
.segment-stage {
  flex: 1;
  min-height: 0;
  margin-top: 12px;
}

.cover-stage {
  display: flex;
  align-items: center;
  justify-content: center;
}

.cover-stage-copy {
  max-width: 320px;
  text-align: center;
  padding: 18px 16px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.cover-stage-copy strong {
  display: block;
  font-size: 22px;
  color: #fff2dc;
}

.cover-stage-copy p {
  margin: 10px 0 0;
  color: rgba(255, 255, 255, 0.72);
  font-size: 14px;
  line-height: 1.8;
}

.lyrics-window {
  height: 100%;
  overflow-y: auto;
  padding: 12px 8px 40px;
  text-align: center;
  scrollbar-width: none;
}

.lyrics-window::-webkit-scrollbar {
  display: none;
}

.lyric-line {
  margin: 12px 0;
  color: rgba(255, 255, 255, 0.38);
  font-size: 20px;
  line-height: 1.9;
  transition: all 0.22s ease;
}

.lyric-line.nearby {
  color: rgba(255, 255, 255, 0.62);
}

.lyric-line.active {
  color: #fff2dc;
  font-size: 34px;
  font-weight: 700;
  text-shadow: 0 4px 16px rgba(0, 0, 0, 0.24);
}

.segment-stage {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.role-chip {
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.78);
}

.role-chip.active {
  background: rgba(255, 255, 255, 0.16);
  color: #fff;
}

.segment-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: grid;
  gap: 12px;
  padding-bottom: 16px;
}

.segment-card {
  text-align: left;
  padding: 16px;
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
}

.segment-card.active {
  background: rgba(255, 255, 255, 0.14);
  border-color: rgba(255, 215, 173, 0.4);
}

.segment-card-top {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  align-items: center;
}

.segment-card p,
.segment-time {
  margin: 10px 0 0;
  color: rgba(255, 255, 255, 0.72);
  font-size: 14px;
  line-height: 1.7;
}

.segment-card strong {
  font-size: 18px;
}

.control-dock {
  padding: 12px 16px 32px;
  background: linear-gradient(180deg, rgba(12, 10, 16, 0.08), rgba(12, 10, 16, 0.48));
  backdrop-filter: blur(16px);
}

.progress-head {
  display: flex;
  justify-content: space-between;
  color: rgba(255, 255, 255, 0.74);
  font-size: 12px;
}

.seek-slider {
  width: 100%;
  margin: 10px 0 16px;
  accent-color: #ffd7ad;
}

.action-row {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 18px;
}

.mini-action,
.play-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.mini-action {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.08);
}

.play-btn {
  width: 70px;
  height: 70px;
  border-radius: 50%;
  border: none;
  background: linear-gradient(180deg, #fff0dc, #ffd5a1);
  color: #552516;
  box-shadow: 0 16px 28px rgba(0, 0, 0, 0.24);
}

.play-btn :deep(svg) {
  width: 32px;
  height: 32px;
}

.sub-actions {
  margin-top: 16px;
}

.text-action {
  min-width: 124px;
  height: 36px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.82);
  font-size: 12px;
}

.text-action.strong {
  background: rgba(255, 214, 164, 0.18);
  color: #ffe8c7;
  border-color: rgba(255, 214, 164, 0.26);
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
