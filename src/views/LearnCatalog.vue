<template>
  <div class="catalog-page">
    <header class="page-head">
      <button class="back-btn" @click="router.back()">返回</button>
      <div>
        <h1>学唱目录</h1>
        <p>管理已加入的曲目，可按曲目名称、剧种、演员或角色检索。</p>
      </div>
    </header>

    <section class="search-card">
      <input v-model.trim="keyword" placeholder="搜索曲目名称、角色、剧种或演员" />
    </section>

    <section v-if="filteredTracks.length" class="list">
      <article v-for="track in filteredTracks" :key="track.id" class="track-card">
        <img :src="track.cover" :alt="track.title" />
        <div class="track-main">
          <h2>{{ track.title }}</h2>
          <p>{{ track.artist }} · {{ track.category }}</p>
          <div class="tag-row">
            <span class="tag">分段 {{ track.segments.length }}</span>
            <span class="tag">{{ learnStore.getTrackRoles(track) }}</span>
          </div>
        </div>
        <button class="primary-btn" @click="router.push(`/learn/track/${track.id}`)">详情</button>
      </article>
    </section>

    <div v-else class="empty-box">
      {{ playerStore.learnTrackList.length ? '没有找到匹配曲目，换个关键词试试。' : '还没有加入学唱曲目，可以从首页添加曲目。' }}
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useLearnStore } from '../stores/learn'
import { usePlayerStore } from '../stores/player'

const router = useRouter()
const learnStore = useLearnStore()
const playerStore = usePlayerStore()
const keyword = ref('')

const filteredTracks = computed(() => {
  const word = keyword.value.toLowerCase()
  if (!word) return playerStore.learnTrackList
  return playerStore.learnTrackList.filter((track) => {
    const roleText = learnStore.getTrackRoles(track)
    const segmentText = (track.segments || []).map((segment) => `${segment.role}${segment.name}${segment.lyricText}`).join('')
    return `${track.title}${track.artist}${track.category}${roleText}${segmentText}`.toLowerCase().includes(word)
  })
})
</script>

<style scoped>
.catalog-page {
  padding: 20px 16px 120px;
}

.page-head,
.search-card,
.track-card,
.empty-box {
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.page-head,
.search-card {
  padding: 16px;
  margin-bottom: 16px;
}

.page-head {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr);
  gap: 12px;
  align-items: start;
}

.back-btn,
.primary-btn {
  height: 38px;
  border-radius: 999px;
}

.back-btn {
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
.empty-box {
  margin: 8px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.7;
}

.search-card input {
  width: 100%;
  height: 42px;
  border-radius: 999px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  color: var(--text-main);
  padding: 0 14px;
}

.list {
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

.track-card img {
  width: 76px;
  height: 76px;
  border-radius: 14px;
  object-fit: cover;
}

.track-main {
  min-width: 0;
}

.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.tag {
  min-height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  background: var(--panel-muted);
  color: var(--text-secondary);
  font-size: 11px;
}

.primary-btn {
  grid-column: 2;
  border: none;
  background: var(--brand-red);
  color: #fff;
}

.empty-box {
  padding: 16px;
}
</style>
