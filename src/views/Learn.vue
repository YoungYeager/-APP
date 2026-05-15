<template>
  <div class="learn-page">
    <section class="hero-card">
      <p class="eyebrow">教学中心</p>
      <h1>把教学功能拆成清晰入口</h1>
      <p class="hero-copy">课程矩阵和学唱目录分开进入，页面不再混在一起。</p>
    </section>

    <section class="quick-grid">
      <button v-for="item in entries" :key="item.path" class="entry-card" @click="router.push(item.path)">
        <div class="entry-icon">{{ item.icon }}</div>
        <div>
          <strong>{{ item.title }}</strong>
          <p>{{ item.desc }}</p>
        </div>
        <span>{{ item.meta }}</span>
      </button>
    </section>

    <section v-if="learnStore.continueTrackSummary" class="section-card">
      <div class="section-head">
        <h2>继续学习</h2>
        <span>{{ learnStore.continueTrackSummary.segmentName }}</span>
      </div>
      <button class="continue-card" @click="router.push(`/learn/track/${learnStore.continueTrackSummary.trackId}`)">
        <div>
          <strong>{{ learnStore.continueTrackSummary.title }}</strong>
          <p>{{ learnStore.continueTrackSummary.subtitle }}</p>
        </div>
        <span>进入</span>
      </button>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useLearnStore } from '../stores/learn'
import { usePlayerStore } from '../stores/player'
import { courses } from '../data/courses'

const router = useRouter()
const learnStore = useLearnStore()
const playerStore = usePlayerStore()

const entries = computed(() => [
  { title: '课程矩阵', desc: '课程列表、章节目录、课程视频、PDF 资料和讲师信息', path: '/learn/courses', icon: '课', meta: `${courses.length} 个课程` },
  { title: '学唱目录', desc: '已加入的曲目、角色、段落和练习进度', path: '/learn/catalog', icon: '唱', meta: `${playerStore.learnTrackList.length} 首曲目` }
])
</script>

<style scoped>
.learn-page {
  padding: 20px 16px 120px;
}

.hero-card,
.entry-card,
.section-card,
.continue-card {
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.hero-card,
.section-card {
  padding: 18px;
  margin-bottom: 16px;
}

.eyebrow {
  margin: 0 0 8px;
  color: var(--brand-red);
  font-size: 12px;
  font-weight: 700;
}

h1,
h2 {
  margin: 0;
}

h1 {
  font-size: 24px;
  line-height: 1.35;
}

.hero-copy,
.entry-card p,
.continue-card p {
  margin: 8px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.7;
}

.quick-grid {
  display: grid;
  gap: 10px;
  margin-bottom: 16px;
}

.entry-card {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr);
  gap: 12px;
  padding: 14px;
  text-align: left;
}

.entry-icon {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  background: rgba(159, 47, 36, 0.1);
  color: var(--brand-red);
  font-weight: 800;
}

.entry-card > span {
  grid-column: 2;
  color: var(--brand-green);
  font-size: 12px;
}

.section-head,
.continue-card {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
}

.section-head {
  margin-bottom: 10px;
}

.section-head h2 {
  font-size: 18px;
}

.section-head span,
.continue-card > span {
  color: var(--brand-red);
  font-size: 12px;
  font-weight: 700;
}

.continue-card {
  width: 100%;
  padding: 14px;
  text-align: left;
}
</style>
