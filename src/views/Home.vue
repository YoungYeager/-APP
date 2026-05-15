<template>
  <div class="home-page">
    <button class="search-entry" @click="router.push('/search')">
      <SearchIcon :size="18" />
      <span>搜索曲目、角色、剧种、演员</span>
    </button>

    <section class="banner-strip" aria-label="戏曲推荐轮播">
      <div
        ref="bannerTrackRef"
        class="banner-track"
        @scroll="handleBannerScroll"
        @pointerdown="handleBannerPointerDown"
        @pointermove="handleBannerPointerMove"
        @pointerup="handleBannerPointerUp"
        @pointercancel="handleBannerPointerUp"
        @mouseenter="pauseBanner"
        @mouseleave="resumeBanner"
      >
        <article v-for="item in banners" :key="item.id" class="banner-card" @click="goBanner(item)">
          <span>{{ item.kicker }}</span>
          <h1>{{ item.title }}</h1>
          <p>{{ item.desc }}</p>
        </article>
      </div>
      <div class="banner-dots" aria-hidden="true">
        <span v-for="(item, index) in banners" :key="item.id" :class="{ active: activeBannerIndex === index }"></span>
      </div>
    </section>

    <section class="category-strip">
      <button
        v-for="category in categories"
        :key="category"
        class="category-chip"
        :class="{ active: activeCategory === category }"
        @click="activeCategory = category"
      >
        {{ category }}
      </button>
    </section>

    <section class="section-block">
      <div class="section-head">
        <h2>戏曲目录</h2>
        <button class="text-btn" @click="router.push('/learn/catalog')">学唱目录</button>
      </div>
      <div class="track-list">
        <article v-for="track in catalogTracks" :key="track.id" class="track-card">
          <img :src="track.cover" :alt="track.title" class="cover" @click="playTrack(track)" />
          <div class="track-main" @click="router.push(`/learn/track/${track.id}`)">
            <span class="tag">{{ track.category }}</span>
            <h3>{{ track.title }}</h3>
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
    </section>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Heart as HeartIcon, Search as SearchIcon } from 'lucide-vue-next'
import { useFavoritesStore } from '../stores/favorites'
import { usePlayerStore } from '../stores/player'

const router = useRouter()
const playerStore = usePlayerStore()
const favoritesStore = useFavoritesStore()
const activeCategory = ref('全部')
const activeBannerIndex = ref(0)
const bannerTrackRef = ref(null)
const isBannerInteracting = ref(false)
const didBannerDrag = ref(false)
let bannerTimer = null
let bannerPointerStartX = 0

const banners = [
  {
    id: 'classic',
    kicker: '今日推荐',
    title: '从经典唱段开始学唱',
    desc: '牡丹亭、女驸马、穆桂英挂帅等曲目已加入曲库。',
    to: '/learn/catalog'
  },
  {
    id: 'practice',
    kicker: '跟唱练习',
    title: '按段落练，唱完就复盘',
    desc: '进入曲目详情，选择“练这一段”即可跳到对应唱段。',
    to: '/learn'
  },
  {
    id: 'performance',
    kicker: '演出联动',
    title: '听曲、学唱、看演出',
    desc: '从戏曲内容延伸到票务、社区和文创。',
    to: '/tickets'
  }
]

const categories = computed(() => ['全部', ...new Set(playerStore.mockOperaList.map((track) => track.category).filter(Boolean))])

const catalogTracks = computed(() => {
  const tracks = playerStore.mockOperaList
  return activeCategory.value === '全部' ? tracks : tracks.filter((track) => track.category === activeCategory.value)
})

const getTrackRoles = (track) => {
  const roles = [...new Set((track.segments || []).map((segment) => segment.role).filter(Boolean))]
  return roles.join(' / ') || '未分角色'
}

const scrollToBanner = (index) => {
  const track = bannerTrackRef.value
  if (!track) return
  const target = track.children[index]
  activeBannerIndex.value = index
  track.scrollTo({ left: target?.offsetLeft || 0, behavior: 'smooth' })
}

const nextBanner = () => {
  if (isBannerInteracting.value) return
  scrollToBanner((activeBannerIndex.value + 1) % banners.length)
}

const pauseBanner = () => {
  isBannerInteracting.value = true
}

const resumeBanner = () => {
  isBannerInteracting.value = false
}

const handleBannerScroll = () => {
  const track = bannerTrackRef.value
  if (!track) return
  const positions = Array.from(track.children).map((item) => Math.abs(item.offsetLeft - track.scrollLeft))
  activeBannerIndex.value = positions.indexOf(Math.min(...positions))
}

const handleBannerPointerDown = (event) => {
  pauseBanner()
  didBannerDrag.value = false
  bannerPointerStartX = event.clientX
}

const handleBannerPointerMove = (event) => {
  if (Math.abs(event.clientX - bannerPointerStartX) > 8) {
    didBannerDrag.value = true
  }
}

const handleBannerPointerUp = () => {
  window.setTimeout(() => {
    didBannerDrag.value = false
    resumeBanner()
  }, 180)
}

const goBanner = (item) => {
  if (didBannerDrag.value) return
  router.push(item.to)
}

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

onMounted(() => {
  bannerTimer = window.setInterval(nextBanner, 3000)
})

onBeforeUnmount(() => {
  if (bannerTimer) window.clearInterval(bannerTimer)
})
</script>

<style scoped>
.home-page {
  padding: 16px 16px 120px;
}

.search-entry,
.banner-card,
.track-card {
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.search-entry {
  width: 100%;
  height: 46px;
  padding: 0 14px;
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--text-secondary);
  text-align: left;
  font-size: 14px;
}

.banner-strip {
  margin: 16px 0 14px;
}

.banner-track {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 100%;
  gap: 12px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
}

.banner-track::-webkit-scrollbar {
  display: none;
}

.banner-card {
  min-height: 156px;
  padding: 16px;
  color: var(--text-main);
  display: flex;
  flex-direction: column;
  justify-content: center;
  scroll-snap-align: start;
  background:
    linear-gradient(135deg, rgba(159, 47, 36, 0.08), rgba(47, 109, 98, 0.08)),
    var(--surface-color);
  cursor: pointer;
}

.banner-card span {
  font-size: 12px;
  font-weight: 700;
  color: var(--brand-red);
}

.banner-card h1 {
  margin: 8px 0 0;
  font-size: 22px;
  line-height: 1.35;
}

.banner-card p {
  margin: 10px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.7;
}

.banner-dots {
  display: flex;
  justify-content: center;
  gap: 6px;
  margin-top: 8px;
}

.banner-dots span {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: rgba(47, 109, 98, 0.22);
  transition: width 0.2s ease, background 0.2s ease;
}

.banner-dots span.active {
  width: 18px;
  background: var(--brand-green);
}

.category-strip {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  margin-bottom: 18px;
  padding-bottom: 2px;
}

.category-chip {
  flex: 0 0 auto;
  height: 34px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  color: var(--text-secondary);
  font-size: 13px;
}

.category-chip.active {
  border-color: var(--brand-red);
  background: rgba(159, 47, 36, 0.08);
  color: var(--brand-red);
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

.section-head h2,
.track-main h3 {
  margin: 0;
}

.section-head h2 {
  font-size: 20px;
}

.text-btn {
  border: none;
  background: transparent;
  color: var(--brand-green);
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

.track-main h3 {
  margin-top: 8px;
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
</style>
