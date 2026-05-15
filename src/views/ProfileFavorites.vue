<template>
  <div class="favorites-page">
    <header class="page-head">
      <button class="back-btn" @click="router.back()">返回</button>
      <div>
        <h1>戏曲收藏</h1>
        <p>集中查看收藏的曲目和唱段，可继续学习或直接播放。</p>
      </div>
    </header>

    <section class="section-card">
      <div class="section-head">
        <h2>收藏曲目</h2>
        <button class="text-btn" @click="router.push('/search')">去搜索</button>
      </div>
      <div v-if="favoriteTracks.length" class="track-list">
        <article v-for="track in favoriteTracks" :key="track.id" class="track-item" @click="router.push(`/learn/track/${track.id}`)">
          <img :src="track.cover" :alt="track.title" class="cover" />
          <div>
            <span class="tag">{{ track.category }}</span>
            <strong>{{ track.title }}</strong>
            <p>{{ track.artist }}</p>
          </div>
          <button class="ghost-btn" @click.stop="playTrack(track)">播放</button>
        </article>
      </div>
      <div v-else class="empty-box">还没有收藏曲目，可以在首页或曲目详情中收藏。</div>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useFavoritesStore } from '../stores/favorites'
import { usePlayerStore } from '../stores/player'

const router = useRouter()
const favoritesStore = useFavoritesStore()
const playerStore = usePlayerStore()

const favoriteTracks = computed(() => favoritesStore.favoritesList)

const playTrack = (track) => {
  const ok = playerStore.playTrack(track)
  if (ok === false) alert('当前正在跟唱练习，请先退出练习后再切换曲目。')
}
</script>

<style scoped>
.favorites-page {
  padding: 20px 16px 120px;
}

.page-head,
.section-card,
.track-item,
.empty-box {
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.page-head,
.section-card {
  padding: 16px;
  margin-bottom: 16px;
}

.page-head {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr);
  gap: 12px;
  align-items: start;
}

.back-btn {
  height: 38px;
  border-radius: 999px;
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
.track-item p,
.empty-box {
  margin: 8px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.7;
}

.section-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.section-head h2 {
  font-size: 18px;
}

.text-btn {
  border: none;
  background: transparent;
  color: var(--brand-green);
  font-size: 13px;
}

.track-list {
  display: grid;
  gap: 10px;
}

.track-item {
  display: grid;
  grid-template-columns: 64px minmax(0, 1fr) 62px;
  gap: 12px;
  align-items: center;
  padding: 12px;
}

.cover {
  width: 64px;
  height: 64px;
  border-radius: 14px;
  object-fit: cover;
}

.tag {
  min-height: 22px;
  padding: 0 9px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  background: var(--panel-muted);
  color: var(--brand-green);
  font-size: 11px;
}

.track-item strong {
  display: block;
  margin-top: 8px;
}

.ghost-btn {
  height: 34px;
  border-radius: 999px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  color: var(--text-main);
  font-size: 12px;
}

.empty-box {
  padding: 14px;
}
</style>
