<template>
  <div class="sub-page">
    <header class="page-head">
      <button class="back-btn" @click="router.back()">返回</button>
      <div>
        <h1>今日练习</h1>
        <p>完成练唱任务，自动累积积分和成长记录。</p>
      </div>
    </header>

    <section class="stats-grid">
      <div class="stat-card">
        <strong>{{ learnStore.learningOverview.weeklyPracticeCount }}</strong>
        <span>本周练习</span>
      </div>
      <div class="stat-card">
        <strong>{{ learnStore.learningOverview.totalMinutes }}</strong>
        <span>累计分钟</span>
      </div>
      <div class="stat-card">
        <strong>{{ learnStore.learningOverview.averageScore }}</strong>
        <span>平均成绩</span>
      </div>
    </section>

    <section class="section-card">
      <h2>任务列表</h2>
      <div class="list">
        <article v-for="task in learnStore.todayTasks" :key="task.id" class="row-card">
          <div>
            <strong>{{ task.title }}</strong>
            <p>进度 {{ task.currentValue }} / {{ task.targetValue }}</p>
          </div>
          <span :class="{ done: task.status === 'completed' }">{{ task.status === 'completed' ? '已完成' : `+${task.rewardPoints}` }}</span>
        </article>
      </div>
    </section>

    <button class="primary-btn full" @click="goPractice">开始练习</button>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useLearnStore } from '../stores/learn'
import { usePlayerStore } from '../stores/player'

const router = useRouter()
const learnStore = useLearnStore()
const playerStore = usePlayerStore()

const goPractice = () => {
  const track = learnStore.continueTrack || playerStore.learnTrackList[0] || playerStore.mockOperaList[0]
  if (track) router.push(`/sing-practice/${track.id}`)
}
</script>

<style scoped src="./learn-subpage.css"></style>
