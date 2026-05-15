<template>
  <div class="home-page">
    <section class="hero">
      <div class="hero-copy">
        <p class="eyebrow">戏曲学习演发生态原型</p>
        <h1>从听曲跟唱，升级为教学、互动、票务、创作联动的一体化平台</h1>
        <p class="hero-text">
          首页不再只是曲库入口，而是把录播课程、名师互动、角色训练、演出评论、在线售票和文创联动串成完整链路。
        </p>
      </div>
      <div class="hero-summary">
        <div class="summary-card">
          <strong>{{ playerStore.mockOperaList.length }}</strong>
          <span>可听可练曲目</span>
        </div>
        <div class="summary-card">
          <strong>{{ learnStore.courseSeries.length }}</strong>
          <span>教学课程包</span>
        </div>
        <div class="summary-card">
          <strong>{{ ticketStore.performances.length }}</strong>
          <span>在线售票场次</span>
        </div>
      </div>
    </section>

    <section class="service-grid">
      <button class="service-card" @click="router.push('/learn')">
        <MicIcon :size="20" />
        <strong>教学中心</strong>
        <span>录播课程、干音训练、角色跟唱和多维评分</span>
      </button>
      <button class="service-card" @click="router.push('/community')">
        <MessageSquareIcon :size="20" />
        <strong>互动社区</strong>
        <span>演出评论、演员评分、跟唱作品和建议反馈</span>
      </button>
      <button class="service-card" @click="router.push('/tickets')">
        <TicketIcon :size="20" />
        <strong>票务商城</strong>
        <span>在线选座、多人拼座、购票联动文创周边</span>
      </button>
      <button class="service-card" @click="router.push('/publish')">
        <UploadCloudIcon :size="20" />
        <strong>创作上架</strong>
        <span>作品发布、内容上架、周边管理与运营联动</span>
      </button>
    </section>

    <section class="section-block">
      <div class="section-head">
        <h2>教学主线</h2>
        <button class="text-btn" @click="router.push('/learn')">进入教学页</button>
      </div>
      <div class="course-list">
        <article v-for="course in learnStore.courseSeries" :key="course.id" class="course-card">
          <div class="course-top">
            <span class="tag">{{ course.level }}</span>
            <span class="tag muted">{{ course.duration }}</span>
          </div>
          <h3>{{ course.title }}</h3>
          <p>{{ course.focus }}</p>
          <div class="course-meta">{{ course.teacher }} · {{ course.lessons }} 节</div>
        </article>
      </div>
    </section>

    <section class="section-block dual-grid">
      <div class="panel-card">
        <div class="section-head compact">
          <h2>名师在线教学与互动</h2>
        </div>
        <div class="stack-list">
          <div v-for="master in learnStore.masters" :key="master.id" class="stack-item">
            <div>
              <strong>{{ master.name }}</strong>
              <p>{{ master.specialty }}</p>
            </div>
            <div class="item-side">
              <span>{{ master.time }}</span>
              <span>{{ master.quota }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="panel-card">
        <div class="section-head compact">
          <h2>训练能力矩阵</h2>
        </div>
        <div class="stack-list">
          <div v-for="drill in learnStore.drills" :key="drill.id" class="stack-item">
            <div>
              <strong>{{ drill.title }}</strong>
              <p>{{ drill.description }}</p>
            </div>
            <div class="tag-row">
              <span v-for="tag in drill.tags" :key="tag" class="tag">{{ tag }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section-block">
      <div class="section-head">
        <h2>学唱曲目</h2>
        <button class="text-btn" @click="router.push('/learn')">管理学唱目录</button>
      </div>
      <div class="track-list">
        <article v-for="item in featuredTracks" :key="item.id" class="track-card">
          <img :src="item.cover" :alt="item.title" class="cover" />
          <div class="track-main" @click="handlePlay(item)">
            <h3>{{ item.title }}</h3>
            <p>{{ item.artist }} · {{ item.category }}</p>
            <div class="tag-row">
              <span class="tag">分段 {{ item.segments.length }}</span>
              <span class="tag">{{ item.mediaType === 'video' ? '视频' : '音频' }}</span>
            </div>
          </div>
          <div class="actions">
            <button class="icon-btn" @click.stop="favoritesStore.toggleFavorite(item)">
              <HeartIcon :size="16" :fill="favoritesStore.isFavorite(item.id) ? 'currentColor' : 'none'" />
            </button>
            <button class="pill-btn" @click.stop="toggleLearn(item.id)">
              {{ playerStore.isTrackInLearn(item.id) ? '已加入' : '加入学唱' }}
            </button>
          </div>
        </article>
      </div>
    </section>

    <section class="section-block dual-grid">
      <div class="panel-card accent">
        <div class="section-head compact">
          <h2>票务联动</h2>
          <button class="text-btn on-dark" @click="router.push('/tickets')">立即选座</button>
        </div>
        <h3 class="highlight-title">{{ ticketStore.currentPerformance.title }}</h3>
        <p class="highlight-copy">
          {{ ticketStore.currentPerformance.date }} · {{ ticketStore.currentPerformance.venue }} · 余票
          {{ ticketStore.currentPerformance.seatsLeft }}
        </p>
      </div>
      <div class="panel-card">
        <div class="section-head compact">
          <h2>商城热卖</h2>
        </div>
        <div class="stack-list">
          <div v-for="item in ticketStore.products.slice(0, 3)" :key="item.id" class="stack-item">
            <div>
              <strong>{{ item.title }}</strong>
              <p>{{ item.type }} · 已售 {{ item.sold }}</p>
            </div>
            <div class="item-side price">¥{{ item.price }}</div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  Heart as HeartIcon,
  MessageSquare as MessageSquareIcon,
  Mic as MicIcon,
  Ticket as TicketIcon,
  UploadCloud as UploadCloudIcon
} from 'lucide-vue-next'
import { useFavoritesStore } from '../stores/favorites'
import { useLearnStore } from '../stores/learn'
import { usePlayerStore } from '../stores/player'
import { useTicketStore } from '../stores/ticket'

const router = useRouter()
const playerStore = usePlayerStore()
const favoritesStore = useFavoritesStore()
const learnStore = useLearnStore()
const ticketStore = useTicketStore()

const featuredTracks = computed(() => playerStore.mockOperaList.slice(0, 4))

const handlePlay = (item) => {
  const ok = playerStore.playTrack(item)
  if (ok === false) {
    alert('当前正在跟唱练习，请先退出练习后再切换曲目。')
  }
}

const toggleLearn = (trackId) => {
  if (playerStore.isTrackInLearn(trackId)) {
    playerStore.removeTrackFromLearn(trackId)
    return
  }
  playerStore.addTrackToLearn(trackId)
}
</script>

<style scoped>
.home-page {
  padding: 20px 16px 120px;
}

.hero,
.service-card,
.course-card,
.panel-card,
.track-card {
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.hero {
  padding: 18px;
  margin-bottom: 18px;
  background:
    linear-gradient(135deg, rgba(159, 47, 36, 0.1), rgba(199, 154, 93, 0.16)),
    var(--surface-color);
}

.eyebrow {
  margin: 0 0 8px;
  font-size: 12px;
  font-weight: 700;
  color: var(--brand-red);
}

h1 {
  margin: 0;
  font-size: 25px;
  line-height: 1.35;
}

.hero-text {
  margin: 12px 0 0;
  color: var(--text-secondary);
  line-height: 1.75;
  font-size: 14px;
}

.hero-summary {
  margin-top: 16px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.summary-card {
  padding: 12px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.64);
}

.summary-card strong {
  display: block;
  font-size: 20px;
}

.summary-card span {
  font-size: 12px;
  color: var(--text-secondary);
}

.service-grid,
.course-list,
.track-list,
.stack-list {
  display: grid;
  gap: 10px;
}

.service-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin-bottom: 18px;
}

.service-card {
  padding: 14px;
  text-align: left;
  display: grid;
  gap: 8px;
}

.service-card strong {
  font-size: 15px;
}

.service-card span,
.course-card p,
.track-main p,
.stack-item p,
.highlight-copy {
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.6;
  margin: 0;
}

.section-block {
  margin-bottom: 18px;
}

.section-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}

.section-head.compact {
  margin-bottom: 12px;
}

.section-head h2 {
  margin: 0;
  font-size: 18px;
}

.text-btn,
.pill-btn,
.icon-btn {
  border-radius: 999px;
}

.text-btn {
  border: none;
  background: transparent;
  color: var(--brand-red);
  font-size: 13px;
}

.course-card,
.panel-card,
.track-card {
  padding: 14px;
}

.course-top,
.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.course-card h3,
.track-main h3,
.highlight-title {
  margin: 8px 0 6px;
  font-size: 16px;
}

.course-meta {
  margin-top: 8px;
  font-size: 12px;
  color: var(--text-tertiary);
}

.tag {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  background: var(--panel-muted);
  color: var(--text-secondary);
  font-size: 11px;
}

.tag.muted {
  background: rgba(47, 109, 98, 0.12);
  color: var(--brand-green);
}

.dual-grid {
  display: grid;
  gap: 10px;
}

.stack-item {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding: 12px;
  border-radius: 12px;
  background: var(--panel-muted);
}

.item-side {
  text-align: right;
  color: var(--text-secondary);
  font-size: 12px;
  line-height: 1.6;
}

.price {
  color: var(--brand-red);
  font-weight: 700;
}

.track-card {
  display: grid;
  grid-template-columns: 64px 1fr;
  gap: 12px;
}

.cover {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  object-fit: cover;
}

.track-main {
  min-width: 0;
}

.actions {
  grid-column: 1 / -1;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.icon-btn {
  width: 36px;
  height: 36px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  color: var(--brand-red);
}

.pill-btn {
  min-width: 96px;
  height: 36px;
  border: none;
  padding: 0 14px;
  background: var(--brand-red);
  color: #fff;
  font-size: 12px;
}

.panel-card.accent {
  background: linear-gradient(135deg, rgba(159, 47, 36, 0.9), rgba(93, 39, 24, 0.92));
  color: #fff;
}

.panel-card.accent .highlight-copy,
.panel-card.accent .text-btn.on-dark {
  color: rgba(255, 255, 255, 0.86);
}
</style>
