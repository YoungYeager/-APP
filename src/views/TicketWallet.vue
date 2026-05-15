<template>
  <div class="wallet-page">
    <header class="hero-card">
      <button class="back-btn" @click="router.back()">返回</button>
      <div>
        <p class="eyebrow">我的票夹</p>
        <h1>统一查看待观演、已观演和历史票务记录</h1>
        <p class="hero-copy">购票成功后，电子票会自动沉淀到这里，后续可继续进入社区评论和观演反馈。</p>
      </div>
    </header>

    <section class="section-card">
      <div class="section-head">
        <h2>待观演</h2>
        <span>{{ ticketStore.walletGroups.upcoming.length }} 张</span>
      </div>
      <div v-if="ticketStore.walletGroups.upcoming.length" class="ticket-list">
        <article v-for="item in ticketStore.walletGroups.upcoming" :key="item.id" class="ticket-card">
          <div>
            <strong>{{ item.title }}</strong>
            <p>{{ item.detail }} · {{ item.createdAt }}</p>
          </div>
          <div class="ticket-side">
            <span class="status-tag active">待观演</span>
            <span class="price">¥{{ item.amount }}</span>
          </div>
        </article>
      </div>
      <div v-else class="empty-box">当前没有待观演票券，去票务页选一场喜欢的演出吧。</div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>已观演 / 历史</h2>
        <span>{{ ticketStore.walletGroups.completed.length }} 张</span>
      </div>
      <div v-if="ticketStore.walletGroups.completed.length" class="ticket-list">
        <article v-for="item in ticketStore.walletGroups.completed" :key="item.id" class="ticket-card">
          <div>
            <strong>{{ item.title }}</strong>
            <p>{{ item.detail }} · {{ item.createdAt }}</p>
          </div>
          <div class="ticket-side">
            <span class="status-tag">已观演</span>
            <span class="price">¥{{ item.amount }}</span>
          </div>
        </article>
      </div>
      <div v-else class="empty-box">暂时还没有已观演的历史票券。</div>
    </section>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useTicketStore } from '../stores/ticket'

const router = useRouter()
const ticketStore = useTicketStore()
</script>

<style scoped>
.wallet-page {
  padding: 20px 16px 120px;
}

.hero-card,
.section-card,
.ticket-card,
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
.ticket-card p {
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
  margin: 0;
  font-size: 18px;
}

.section-head span {
  color: var(--text-secondary);
  font-size: 12px;
}

.ticket-list {
  display: grid;
  gap: 10px;
}

.ticket-card {
  padding: 14px;
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
}

.ticket-side {
  display: grid;
  justify-items: end;
  gap: 6px;
}

.status-tag {
  display: inline-flex;
  align-items: center;
  min-height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  background: rgba(111, 93, 86, 0.12);
  color: var(--text-secondary);
  font-size: 11px;
}

.status-tag.active {
  background: rgba(47, 133, 90, 0.12);
  color: var(--success-color);
}

.price {
  color: var(--brand-red);
  font-weight: 700;
}

.empty-box {
  padding: 18px 16px;
  color: var(--text-secondary);
  line-height: 1.8;
}
</style>
