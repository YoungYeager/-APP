<template>
  <div class="growth-page">
    <header class="hero-card">
      <button class="back-btn" @click="router.back()">返回</button>
      <div>
        <p class="eyebrow">成长中心</p>
        <h1>把练习次数、最佳成绩和阶段成长沉淀成长期资产</h1>
        <p class="hero-copy">这里集中看你的练唱进度、分数趋势、学习成果和账号积分沉淀。</p>
      </div>
    </header>

    <section class="overview-grid">
      <div class="overview-card">
        <strong>{{ userStore.growthSummary.totalPracticeCount }}</strong>
        <span>累计练习</span>
      </div>
      <div class="overview-card">
        <strong>{{ userStore.growthSummary.segmentPracticeCount }}</strong>
        <span>完成唱段</span>
      </div>
      <div class="overview-card">
        <strong>{{ userStore.growthSummary.bestScore }}</strong>
        <span>最佳成绩</span>
      </div>
      <div class="overview-card">
        <strong>{{ userStore.points }}</strong>
        <span>当前积分</span>
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>最近学习表现</h2>
        <span>{{ learnStore.learningOverview.weakestDimension }}</span>
      </div>
      <div class="record-list" v-if="learnStore.recentRecords.length">
        <article v-for="item in learnStore.recentRecords" :key="item.id" class="record-card">
          <div>
            <strong>{{ item.trackTitle }}</strong>
            <p>{{ item.segmentName }} · {{ item.role }}</p>
          </div>
          <div class="record-side">
            <span>{{ item.grade }}</span>
            <strong>{{ item.score }}</strong>
          </div>
        </article>
      </div>
      <div v-else class="empty-box">还没有练习记录，先去完成一次跟唱吧。</div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>训练建议</h2>
        <span>系统推荐</span>
      </div>
      <div class="advice-list">
        <div class="advice-card">
          <strong>当前薄弱项：{{ learnStore.learningOverview.weakestDimension }}</strong>
          <p>建议优先回到学习中心，完成对应维度的专项训练任务。</p>
        </div>
        <div class="advice-card">
          <strong>本周练习次数：{{ learnStore.learningOverview.weeklyPracticeCount }}</strong>
          <p>保持每周稳定练唱，有助于更快积累角色和唱段熟练度。</p>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useLearnStore } from '../stores/learn'
import { useUserStore } from '../stores/user'

const router = useRouter()
const learnStore = useLearnStore()
const userStore = useUserStore()
</script>

<style scoped>
.growth-page {
  padding: 20px 16px 120px;
}

.hero-card,
.overview-card,
.section-card,
.record-card,
.advice-card,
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

.back-btn {
  height: 40px;
  padding: 0 16px;
  border-radius: 999px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  color: var(--text-main);
}

.eyebrow {
  margin: 14px 0 8px;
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
.record-card p,
.advice-card p {
  margin: 8px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.7;
}

.overview-grid,
.record-list,
.advice-list {
  display: grid;
  gap: 10px;
}

.overview-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin-bottom: 16px;
}

.overview-card {
  padding: 14px 10px;
  text-align: center;
}

.overview-card strong {
  display: block;
  font-size: 22px;
}

.overview-card span,
.section-head span {
  color: var(--text-secondary);
  font-size: 12px;
}

.section-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.section-head h2 {
  margin: 0;
  font-size: 18px;
}

.record-card,
.advice-card {
  padding: 14px;
}

.record-card {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
}

.record-side {
  text-align: right;
}

.record-side span {
  color: var(--brand-red);
  font-size: 12px;
  font-weight: 700;
}

.record-side strong {
  display: block;
  font-size: 20px;
}

.empty-box {
  padding: 18px 16px;
  color: var(--text-secondary);
  line-height: 1.8;
}
</style>
