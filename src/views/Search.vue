<template>
  <div class="search-page">
    <header class="search-head">
      <button class="back-btn" @click="router.back()">返回</button>
      <div class="search-box">
        <SearchIcon :size="18" />
        <input ref="inputRef" v-model.trim="keyword" placeholder="搜索曲目、角色、剧种、演员" />
      </div>
    </header>

    <section class="quick-tags">
      <button v-for="tag in hotTags" :key="tag" @click="keyword = tag">{{ tag }}</button>
    </section>

    <section class="section-block">
      <div class="section-head">
        <h1>{{ keyword ? '检索结果' : '推荐搜索' }}</h1>
        <span>{{ resultTracks.length }} 首</span>
      </div>
      <div v-if="resultTracks.length" class="track-list">
        <article v-for="track in resultTracks" :key="track.id" class="track-card">
          <img :src="track.cover" :alt="track.title" class="cover" @click="playTrack(track)" />
          <div class="track-main" @click="router.push(`/learn/track/${track.id}`)">
            <span class="tag">{{ track.category }}</span>
            <h2>{{ track.title }}</h2>
            <p>{{ track.artist }} · {{ getTrackRoles(track) }}</p>
          </div>
          <div class="actions">
            <button class="icon-btn" :aria-label="favoritesStore.isFavorite(track.id) ? '取消收藏' : '收藏'" @click.stop="favoritesStore.toggleFavorite(track)">
              <HeartIcon :size="17" :fill="favoritesStore.isFavorite(track.id) ? 'currentColor' : 'none'" />
            </button>
            <button class="pill-btn" @click.stop="toggleLearn(track.id)">
              {{ playerStore.isTrackInLearn(track.id) ? '已加入' : '加入学唱' }}
            </button>
          </div>
        </article>
      </div>
      <div v-else class="empty-box">没有找到匹配曲目，换个关键词试试。</div>
    </section>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Heart as HeartIcon, Search as SearchIcon } from 'lucide-vue-next'
import { useFavoritesStore } from '../stores/favorites'
import { usePlayerStore } from '../stores/player'

const route = useRoute()
const router = useRouter()
const playerStore = usePlayerStore()
const favoritesStore = useFavoritesStore()
const keyword = ref(String(route.query.q || ''))
const inputRef = ref(null)
const hotTags = ['京剧', '昆曲', '越剧', '黄梅戏', '旦', '老生']

const getTrackRoles = (track) => {
  const roles = [...new Set((track.segments || []).map((segment) => segment.role).filter(Boolean))]
  return roles.join(' / ') || '未分角色'
}

const resultTracks = computed(() => {
  const word = keyword.value.toLowerCase()
  if (!word) return playerStore.mockOperaList.slice(0, 8)
  return playerStore.mockOperaList.filter((track) => {
    const segmentText = (track.segments || []).map((segment) => `${segment.role}${segment.name}${segment.lyricText}`).join('')
    return `${track.title}${track.artist}${track.category}${getTrackRoles(track)}${segmentText}`.toLowerCase().includes(word)
  })
})

const playTrack = (track) => {
  const ok = playerStore.playTrack(track)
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

watch(keyword, (value) => {
  router.replace({ path: '/search', query: value ? { q: value } : {} })
})

onMounted(() => {
  nextTick(() => inputRef.value?.focus())
})
</script>

<style scoped>
.search-page {
  padding: 16px 16px 120px;
}

.search-head {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr);
  gap: 10px;
  align-items: center;
}

.back-btn,
.search-box,
.quick-tags button,
.track-card,
.empty-box {
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.back-btn {
  height: 42px;
  color: var(--text-main);
}

.search-box {
  height: 42px;
  padding: 0 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--text-secondary);
}

.search-box input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text-main);
}

.quick-tags {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  margin: 14px 0 18px;
}

.quick-tags button {
  flex: 0 0 auto;
  height: 32px;
  padding: 0 14px;
  color: var(--text-secondary);
}

.section-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  margin-bottom: 10px;
}

.section-head h1 {
  margin: 0;
  font-size: 20px;
}

.section-head span {
  color: var(--text-secondary);
  font-size: 13px;
}

.track-list {
  display: grid;
  gap: 12px;
}

.track-card {
  display: grid;
  grid-template-columns: 76px minmax(0, 1fr);
  gap: 12px;
  padding: 12px;
  align-items: center;
}

.cover {
  width: 76px;
  height: 76px;
  border-radius: 14px;
  object-fit: cover;
}

.track-main {
  min-width: 0;
}

.track-main h2 {
  margin: 8px 0 0;
  font-size: 17px;
}

.track-main p {
  margin: 6px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.6;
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

.actions {
  grid-column: 2;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.icon-btn,
.pill-btn {
  height: 36px;
  border-radius: 999px;
}

.icon-btn {
  width: 36px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  color: var(--brand-green);
}

.pill-btn {
  min-width: 88px;
  border: none;
  padding: 0 14px;
  background: var(--brand-green);
  color: #fff;
}

.empty-box {
  padding: 16px;
  color: var(--text-secondary);
  line-height: 1.7;
}
</style>
