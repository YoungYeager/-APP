<template>
  <div class="profile-page">
    <section class="hero-card">
      <div class="profile-top">
        <img class="avatar" :src="userStore.currentUser.avatar" :alt="userStore.currentUser.name" />
        <div>
          <p class="eyebrow">个人中心 / 用户资产</p>
          <h1>{{ userStore.currentUser.name }}</h1>
          <p class="hero-copy">
            这里承接你的积分、票夹、作品、收藏、成长数据和创作者工作台，是所有个人资产的统一入口。
          </p>
        </div>
      </div>
      <div class="stats-row">
        <div class="stat-card">
          <strong>{{ userStore.points }}</strong>
          <span>当前积分</span>
        </div>
        <div class="stat-card">
          <strong>{{ ticketStore.orders.length }}</strong>
          <span>票务订单</span>
        </div>
        <div class="stat-card">
          <strong>{{ favoritesStore.count }}</strong>
          <span>内容收藏</span>
        </div>
      </div>
    </section>

    <section class="quick-grid">
      <button class="quick-card" @click="router.push('/publish')">
        <strong>作品上架台</strong>
        <span>继续管理发布草稿、识别歌词和作品上架。</span>
      </button>
      <button class="quick-card" @click="router.push('/tickets')">
        <strong>票夹与座位单</strong>
        <span>查看购票记录、票夹状态和票务联动商品。</span>
      </button>
      <button class="quick-card" @click="router.push('/moments')">
        <strong>我的发布</strong>
        <span>查看跟唱作品、演出分享和互动记录。</span>
      </button>
      <button class="quick-card" @click="router.push('/growth')">
        <strong>成长中心</strong>
        <span>查看练习次数、最佳成绩、唱段进度和积分成长。</span>
      </button>
      <button class="quick-card" @click="router.push('/community')">
        <strong>互动记录</strong>
        <span>继续查看讨论、建议和社区里的最新反馈。</span>
      </button>
      <button class="quick-card" @click="router.push('/settings')">
        <strong>设置中心</strong>
        <span>主题换肤、缓存清理、帮助反馈和账号切换。</span>
      </button>
    </section>

    <section class="section-block">
      <div class="section-head">
        <h2>成长概览</h2>
        <span class="section-tip">跟唱与学习沉淀</span>
      </div>
      <div class="overview-grid">
        <div class="overview-card">
          <strong>{{ userStore.growthSummary.totalPracticeCount }}</strong>
          <span>累计练习</span>
        </div>
        <div class="overview-card">
          <strong>{{ userStore.growthSummary.bestScore }}</strong>
          <span>最佳成绩</span>
        </div>
        <div class="overview-card">
          <strong>{{ userStore.growthSummary.averageScore }}</strong>
          <span>平均成绩</span>
        </div>
        <div class="overview-card">
          <strong>{{ userStore.growthSummary.segmentPracticeCount }}</strong>
          <span>完成唱段</span>
        </div>
      </div>
    </section>

    <section class="section-block">
      <div class="section-head">
        <h2>创作者工作台</h2>
        <span class="section-tip">作品与周边管理</span>
      </div>
      <div class="overview-grid">
        <div class="overview-card">
          <strong>{{ publishStore.drafts.length }}</strong>
          <span>作品草稿</span>
        </div>
        <div class="overview-card">
          <strong>{{ userStore.creatorOverview.publishedCount }}</strong>
          <span>已上架周边</span>
        </div>
        <div class="overview-card">
          <strong>{{ userStore.creatorOverview.draftCount }}</strong>
          <span>待处理商品</span>
        </div>
      </div>
      <div class="goods-list">
        <div v-for="item in userStore.creatorGoods" :key="item.id" class="goods-item">
          <div>
            <strong>{{ item.title }}</strong>
            <p>{{ item.status }} · 库存 {{ item.inventory }}</p>
          </div>
          <button class="ghost-btn" @click="userStore.toggleGoodsStatus(item.id)">
            {{ item.status === '已上架' ? '下架' : '上架' }}
          </button>
        </div>
      </div>
    </section>

    <section class="section-block dual-grid">
      <div class="panel-card">
        <div class="section-head compact">
          <h2>最近购票与订单</h2>
        </div>
        <div class="ticket-list">
          <div v-for="item in ticketStore.orders.slice(0, 3)" :key="item.id" class="ticket-item">
            <div>
              <strong>{{ item.title }}</strong>
              <p>{{ item.detail }} · {{ item.createdAt }}</p>
            </div>
            <span class="price">¥{{ item.amount }}</span>
          </div>
        </div>
      </div>

      <div class="panel-card">
        <div class="section-head compact">
          <h2>我的建议池</h2>
        </div>
        <div class="suggestion-list">
          <div v-for="item in communityStore.suggestions.slice(0, 3)" :key="item.id" class="suggestion-item">
            <strong>{{ item.content }}</strong>
            <p>{{ item.status }} · {{ item.createdAt }}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section-block">
      <div class="section-head">
        <h2>最近播放与收藏</h2>
        <span class="section-tip">保留原有听曲能力</span>
      </div>
      <div class="track-list">
        <div v-for="item in recentAndFavoriteTracks" :key="item.id" class="track-item" @click="playTrack(item)">
          <img :src="item.cover" :alt="item.title" class="cover" />
          <div class="track-main">
            <strong>{{ item.title }}</strong>
            <p>{{ item.artist }} · {{ item.category }}</p>
          </div>
          <button class="ghost-btn small">播放</button>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useCommunityStore } from '../stores/community'
import { useFavoritesStore } from '../stores/favorites'
import { usePlayerStore } from '../stores/player'
import { usePublishStore } from '../stores/publish'
import { useTicketStore } from '../stores/ticket'
import { useUserStore } from '../stores/user'

const router = useRouter()
const communityStore = useCommunityStore()
const favoritesStore = useFavoritesStore()
const playerStore = usePlayerStore()
const publishStore = usePublishStore()
const ticketStore = useTicketStore()
const userStore = useUserStore()

const recentAndFavoriteTracks = computed(() => {
  const merged = [...playerStore.recentTracks, ...favoritesStore.favoritesList]
  const seen = new Set()
  return merged
    .filter((item) => {
      if (!item || seen.has(item.id)) return false
      seen.add(item.id)
      return true
    })
    .slice(0, 4)
})

const playTrack = (item) => {
  const ok = playerStore.playTrack(item)
  if (ok === false) {
    alert('当前正在跟唱练习，请先退出练习后再切换曲目。')
  }
}
</script>

<style scoped>
.profile-page {
  padding: 20px 16px 120px;
}

.hero-card,
.stat-card,
.quick-card,
.overview-card,
.goods-item,
.panel-card,
.ticket-item,
.suggestion-item,
.track-item {
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.hero-card,
.panel-card {
  padding: 16px;
}

.hero-card {
  margin-bottom: 16px;
}

.profile-top {
  display: grid;
  grid-template-columns: 72px 1fr;
  gap: 14px;
  align-items: start;
}

.avatar {
  width: 72px;
  height: 72px;
  border-radius: 50%;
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
  line-height: 1.35;
}

.hero-copy,
.goods-item p,
.ticket-item p,
.suggestion-item p,
.track-main p,
.quick-card span {
  margin: 8px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.7;
}

.stats-row,
.quick-grid,
.overview-grid,
.goods-list,
.ticket-list,
.suggestion-list,
.track-list {
  display: grid;
  gap: 10px;
}

.stats-row {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-top: 16px;
}

.stat-card,
.overview-card {
  padding: 14px 10px;
  text-align: center;
}

.stat-card strong,
.overview-card strong {
  display: block;
  font-size: 20px;
}

.stat-card span,
.overview-card span,
.section-tip {
  color: var(--text-secondary);
  font-size: 12px;
}

.quick-grid,
.overview-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin-bottom: 18px;
}

.quick-card {
  padding: 14px;
  text-align: left;
}

.quick-card strong {
  display: block;
  font-size: 15px;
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

.goods-item,
.ticket-item,
.track-item {
  padding: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.ghost-btn {
  height: 34px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  color: var(--text-main);
  font-size: 12px;
}

.ghost-btn.small {
  min-width: 64px;
}

.dual-grid {
  display: grid;
  gap: 10px;
}

.price {
  color: var(--brand-red);
  font-weight: 700;
}

.suggestion-item {
  padding: 12px;
}

.cover {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  object-fit: cover;
}

.track-main {
  flex: 1;
}
</style>
