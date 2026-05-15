<template>
  <div class="moments-page">
    <header class="page-head">
      <p class="eyebrow">我的发布</p>
      <h1>跟唱作品与演出分享记录</h1>
      <p class="desc">这里保留你的跟唱发布流，方便从评分结果页回看自己的练习成果。</p>
    </header>

    <section v-if="!socialStore.sortedMoments.length" class="empty-box">
      <p>你还没有发布动态。</p>
      <button class="ghost-btn" @click="router.push('/learn')">去练唱并发布</button>
    </section>

    <section v-else class="list">
      <article v-for="item in socialStore.sortedMoments" :key="item.id" class="item">
        <div class="top">
          <strong>{{ item.trackTitle }}</strong>
          <span class="time">{{ item.createdAt }}</span>
        </div>
        <p class="meta">{{ item.artist }} · 段落 {{ item.segmentCount }} · 角色 {{ item.roleSummary }}</p>
        <div class="score-row">
          <span>综合评分 {{ item.score }}</span>
          <span class="badge">{{ item.grade }}</span>
        </div>
        <audio v-if="item.audioUrl" :src="item.audioUrl" controls />
      </article>
    </section>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useSocialStore } from '../stores/social'

const router = useRouter()
const socialStore = useSocialStore()
</script>

<style scoped>
.moments-page {
  padding: 20px 16px 120px;
}

.page-head,
.empty-box,
.item {
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.page-head {
  padding: 18px;
  margin-bottom: 16px;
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

.desc,
.meta {
  margin: 10px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.7;
}

.empty-box {
  padding: 18px;
  color: var(--text-secondary);
}

.ghost-btn {
  margin-top: 10px;
  height: 36px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.list {
  display: grid;
  gap: 10px;
}

.item {
  padding: 14px;
}

.top,
.score-row {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  align-items: center;
}

.time {
  color: var(--text-secondary);
  font-size: 11px;
}

.score-row {
  margin: 10px 0;
}

.badge {
  min-width: 48px;
  height: 28px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--brand-red);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
}

audio {
  width: 100%;
}
</style>
