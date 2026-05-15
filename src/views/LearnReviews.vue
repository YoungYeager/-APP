<template>
  <div class="sub-page">
    <header class="page-head">
      <button class="back-btn" @click="router.back()">返回</button>
      <div>
        <h1>复盘记录</h1>
        <p>查看最近跟唱成绩、角色段落和当前薄弱维度。</p>
      </div>
    </header>

    <section class="stats-grid">
      <div class="stat-card">
        <strong>{{ learnStore.learningOverview.averageScore }}</strong>
        <span>平均成绩</span>
      </div>
      <div class="stat-card">
        <strong>{{ learnStore.weakestDimension }}</strong>
        <span>薄弱维度</span>
      </div>
    </section>

    <section v-if="learnStore.recentRecords.length" class="list">
      <article v-for="item in learnStore.recentRecords" :key="item.id" class="row-card">
        <div>
          <strong>{{ item.trackTitle }}</strong>
          <p>{{ item.segmentName }} · {{ item.role }}</p>
        </div>
        <span>{{ item.grade }} {{ item.score }}</span>
      </article>
    </section>
    <div v-else class="empty-box">完成一次跟唱后，这里会自动生成复盘记录。</div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useLearnStore } from '../stores/learn'

const router = useRouter()
const learnStore = useLearnStore()
</script>

<style scoped src="./learn-subpage.css"></style>
