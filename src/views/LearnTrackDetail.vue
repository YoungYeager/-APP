<template>
  <div v-if="track" class="detail-page">
    <header class="hero-card">
      <button class="back-btn" @click="router.back()">返回</button>
      <div class="hero-main">
        <img :src="track.cover" :alt="track.title" class="cover" />
        <div>
          <p class="eyebrow">曲目学习详情</p>
          <h1>{{ track.title }}</h1>
          <p class="hero-copy">{{ track.artist }} · {{ track.category }} · {{ learnStore.getTrackRoles(track) }}</p>
          <div class="tag-row">
            <span class="tag">分段 {{ track.segments.length }}</span>
            <span class="tag">平均分 {{ averageScore || '待练习' }}</span>
            <span class="tag">{{ track.mediaType === 'video' ? '视频示范' : '音频示范' }}</span>
          </div>
        </div>
      </div>
    </header>

    <section class="section-card">
      <div class="section-head">
        <h2>推荐动作</h2>
        <span>按顺序完成更顺手</span>
      </div>
      <div class="action-grid">
        <button class="action-card" @click="playDemo">听示范</button>
        <button class="action-card" @click="router.push(`/sing-practice/${track.id}`)">进入跟唱</button>
        <button class="action-card" @click="markSegmentDone">完成一段</button>
        <button class="action-card" @click="router.push('/learn')">返回任务页</button>
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>唱段列表</h2>
        <span>{{ track.segments.length }} 段可练</span>
      </div>
      <div class="segment-list">
        <article v-for="segment in track.segments" :key="segment.id" class="segment-card">
          <div>
            <strong>{{ segment.name }}</strong>
            <p>{{ segment.role }} · {{ formatTime(segment.start) }} - {{ formatTime(segment.end) }}</p>
            <div class="lyric">{{ segment.lyricText || '暂无歌词说明' }}</div>
          </div>
          <button class="ghost-btn" @click="startWithSegment(segment.id)">练这一段</button>
        </article>
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>最近成绩</h2>
        <span>自动来自跟唱结果</span>
      </div>
      <div v-if="history.length" class="history-list">
        <article v-for="item in history" :key="item.id" class="history-card">
          <div>
            <strong>{{ item.segmentName }}</strong>
            <p>{{ item.role }} · {{ formatDate(item.createdAt) }}</p>
          </div>
          <div class="history-score">
            <span>{{ item.grade }}</span>
            <strong>{{ item.score }}</strong>
          </div>
        </article>
      </div>
      <div v-else class="empty-box">还没有这首曲目的练习记录，先完成一次跟唱试试。</div>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useLearnStore } from '../stores/learn'
import { usePlayerStore } from '../stores/player'

const route = useRoute()
const router = useRouter()
const learnStore = useLearnStore()
const playerStore = usePlayerStore()

const track = computed(() =>
  playerStore.mockOperaList.find((item) => Number(item.id) === Number(route.params.id)) || null
)

const history = computed(() => learnStore.getTrackHistory(route.params.id))
const averageScore = computed(() => learnStore.getTrackAverageScore(route.params.id))

const formatTime = (seconds) => {
  const safe = Math.max(0, Math.floor(Number(seconds || 0)))
  const m = String(Math.floor(safe / 60)).padStart(2, '0')
  const s = String(safe % 60).padStart(2, '0')
  return `${m}:${s}`
}

const formatDate = (timestamp) =>
  new Date(timestamp).toLocaleString('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  })

const playDemo = () => {
  if (!track.value) return
  playerStore.playTrack(track.value)
  playerStore.openFullScreen()
}

const startPracticeCore = (segmentId = '') => {
  if (!track.value) return
  const ok = playerStore.playTrack(track.value)
  if (ok === false) {
    alert('当前正在跟唱练习，请先退出练习后再切换曲目。')
    return
  }
  if (segmentId) {
    playerStore.setSelectedSegment(segmentId)
  }
  playerStore.touchTrackPractice(track.value.id)
  router.push(`/sing-practice/${track.value.id}`)
}

const startWithSegment = (segmentId) => startPracticeCore(segmentId)

const markSegmentDone = () => {
  if (!track.value) return
  playerStore.markTrackSegmentPracticed(track.value.id, 1)
}
</script>

<style scoped>
.detail-page {
  padding: 20px 16px 120px;
}

.hero-card,
.section-card,
.segment-card,
.history-card,
.empty-box {
  border-radius: 18px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.hero-card,
.section-card {
  padding: 16px;
  margin-bottom: 16px;
}

.back-btn,
.action-card,
.ghost-btn {
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  color: var(--text-main);
}

.back-btn {
  height: 40px;
  padding: 0 16px;
  border-radius: 999px;
}

.hero-main {
  display: grid;
  grid-template-columns: 88px 1fr;
  gap: 14px;
  align-items: start;
  margin-top: 14px;
}

.cover {
  width: 88px;
  height: 88px;
  border-radius: 16px;
  object-fit: cover;
}

.eyebrow {
  margin: 0 0 8px;
  color: var(--brand-red);
  font-size: 12px;
  font-weight: 700;
}

h1 {
  margin: 0;
  font-size: 24px;
}

.hero-copy,
.segment-card p,
.history-card p,
.section-head span {
  margin: 8px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.7;
}

.tag-row,
.action-grid,
.segment-list,
.history-list {
  display: grid;
  gap: 10px;
}

.tag-row {
  grid-template-columns: repeat(3, minmax(0, max-content));
  margin-top: 12px;
}

.tag {
  display: inline-flex;
  align-items: center;
  min-height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  background: var(--panel-muted);
  color: var(--text-secondary);
  font-size: 11px;
}

.section-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  margin-bottom: 12px;
}

.section-head h2 {
  margin: 0;
  font-size: 18px;
}

.action-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.action-card {
  min-height: 48px;
  border-radius: 14px;
  font-size: 14px;
}

.segment-card,
.history-card {
  padding: 14px;
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
}

.lyric {
  margin-top: 8px;
  color: var(--text-main);
  line-height: 1.6;
}

.ghost-btn {
  min-width: 86px;
  height: 36px;
  border-radius: 999px;
}

.history-score {
  text-align: right;
}

.history-score span {
  color: var(--brand-red);
  font-size: 12px;
  font-weight: 700;
}

.history-score strong {
  display: block;
  font-size: 20px;
}

.empty-box {
  padding: 18px 16px;
  color: var(--text-secondary);
  line-height: 1.8;
}
</style>
