<template>
  <div class="points-page">
    <header class="page-head">
      <button class="back-btn" @click="router.back()">返回</button>
      <div>
        <h1>当前积分</h1>
        <p>查看积分余额、获取方式和近期积分记录。</p>
      </div>
    </header>

    <section class="summary-card">
      <strong>{{ userStore.points }}</strong>
      <span>可用积分</span>
      <p>可用于商城兑换、观演权益和学习激励。</p>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>积分获取</h2>
        <button class="text-btn" @click="router.push('/growth')">成长中心</button>
      </div>
      <div class="gain-grid">
        <div>
          <strong>+40</strong>
          <span>购票奖励/张</span>
        </div>
        <div>
          <strong>+30</strong>
          <span>提交建议</span>
        </div>
        <div>
          <strong>+20</strong>
          <span>跟唱练习</span>
        </div>
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>积分记录</h2>
        <span>{{ records.length }} 条</span>
      </div>
      <div class="record-list">
        <article v-for="item in records" :key="item.id" class="record-item">
          <div>
            <strong>{{ item.title }}</strong>
            <p>{{ item.time }}</p>
          </div>
          <span>{{ item.amount }}</span>
        </article>
      </div>
    </section>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'

const router = useRouter()
const userStore = useUserStore()

const records = [
  { id: 'p1', title: '票务下单奖励', time: '最近一次购票', amount: '+80' },
  { id: 'p2', title: '提交互动建议', time: '社区反馈', amount: '+30' },
  { id: 'p3', title: '跟唱练习完成', time: '成长中心', amount: '+20' }
]
</script>

<style scoped>
.points-page {
  padding: 20px 16px 120px;
}

.page-head,
.summary-card,
.section-card,
.record-item {
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.page-head,
.summary-card,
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
.summary-card p,
.record-item p,
.gain-grid span {
  margin: 8px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.7;
}

.summary-card strong {
  display: block;
  font-size: 36px;
}

.summary-card span {
  color: var(--brand-green);
  font-weight: 700;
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

.section-head span,
.text-btn,
.record-item > span {
  color: var(--brand-green);
  font-size: 13px;
}

.text-btn {
  border: none;
  background: transparent;
}

.gain-grid,
.record-list {
  display: grid;
  gap: 10px;
}

.gain-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.gain-grid div {
  padding: 12px 8px;
  border-radius: 14px;
  border: 1px solid var(--border-color);
  text-align: center;
}

.gain-grid strong {
  display: block;
  font-size: 22px;
}

.record-item {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 14px;
}
</style>
