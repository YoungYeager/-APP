<template>
  <div class="tickets-page">
    <section class="hero-card">
      <div>
        <p class="eyebrow">票务系统</p>
        <h1>从选场、选座、下单到票夹，形成更完整的观演流程</h1>
        <p class="hero-copy">
          先选演出，再选座位，确认订单后自动进入票夹，同时联动同主题周边和后续社区讨论。
        </p>
      </div>
      <div class="show-tabs">
        <button
          v-for="item in ticketStore.performances"
          :key="item.id"
          class="show-tab"
          :class="{ active: ticketStore.selectedPerformanceId === item.id }"
          @click="ticketStore.selectPerformance(item.id)"
        >
          {{ item.title }}
        </button>
      </div>
    </section>

    <section class="show-summary">
      <div class="summary-card">
        <strong>{{ ticketStore.currentPerformance.date }}</strong>
        <span>演出时间</span>
      </div>
      <div class="summary-card">
        <strong>¥{{ ticketStore.currentPerformance.priceFrom }}</strong>
        <span>起售价格</span>
      </div>
      <div class="summary-card">
        <strong>{{ ticketStore.currentPerformance.seatsLeft }}</strong>
        <span>剩余座位</span>
      </div>
    </section>

    <section class="section-block">
      <div class="section-head">
        <h2>演出详情</h2>
        <span class="section-tip">{{ ticketStore.currentPerformance.venue }}</span>
      </div>
      <div class="detail-card">
        <p>{{ ticketStore.currentPerformance.description }}</p>
        <div class="tag-row">
          <span class="tag" v-for="actor in ticketStore.currentPerformance.cast" :key="actor">{{ actor }}</span>
        </div>
      </div>
    </section>

    <section class="section-block">
      <div class="section-head">
        <h2>剧场座位图</h2>
        <span class="section-tip">最多可选 4 座</span>
      </div>
      <div class="seat-panel">
        <div class="stage-label">舞台</div>
        <div class="seat-grid">
          <div v-for="row in ticketStore.currentPerformance.seatMap" :key="row[0].row" class="seat-row">
            <button
              v-for="seat in row"
              :key="seat.code"
              class="seat"
              :class="seatClass(seat)"
              @click="ticketStore.toggleSeat(seat.code)"
            >
              {{ seat.code }}
            </button>
          </div>
        </div>
        <div class="legend">
          <span><i class="seat-dot available" /> 可选</span>
          <span><i class="seat-dot selected" /> 已选</span>
          <span><i class="seat-dot sold" /> 已售</span>
          <span><i class="seat-dot locked" /> 锁座</span>
        </div>
      </div>
    </section>

    <section class="section-block dual-grid">
      <div class="order-card">
        <div class="section-head compact">
          <h2>订单确认</h2>
          <span class="section-tip">下单后自动累积积分</span>
        </div>
        <div class="order-list">
          <div class="order-row">
            <span>已选座位</span>
            <strong>{{ selectedSeatLabel }}</strong>
          </div>
          <div class="order-row">
            <span>多人拼座</span>
            <strong>{{ ticketStore.selectedSeats.length > 1 ? '已开启' : '可继续加座' }}</strong>
          </div>
          <div class="order-row">
            <span>支付方式</span>
            <strong>原型支付</strong>
          </div>
          <div class="order-row total">
            <span>合计</span>
            <strong>¥{{ totalPrice }}</strong>
          </div>
        </div>
        <button class="primary-btn full" @click="confirmOrder">确认购票</button>
      </div>

      <div class="order-card">
        <div class="section-head compact">
          <h2>票务联动商城</h2>
          <span class="section-tip">同主题文创推荐</span>
        </div>
        <div class="product-list">
          <div v-for="item in ticketStore.linkedProducts" :key="item.id" class="product-item">
            <div>
              <strong>{{ item.title }}</strong>
              <p>{{ item.type }} · {{ item.points }} 积分可兑</p>
            </div>
            <span class="price">¥{{ item.price }}</span>
          </div>
        </div>
      </div>
    </section>

    <section class="section-block">
      <div class="section-head">
        <h2>我的票夹</h2>
        <button class="text-btn" @click="router.push('/ticket-wallet')">进入完整票夹</button>
      </div>
      <div class="ticket-list">
        <div v-for="item in ticketStore.orders" :key="item.id" class="ticket-item">
          <div>
            <strong>{{ item.title }}</strong>
            <p>{{ item.detail }} · {{ item.createdAt }}</p>
          </div>
          <div class="ticket-side">
            <span class="status-tag">{{ statusLabel(item.status) }}</span>
            <span class="price">¥{{ item.amount }}</span>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useTicketStore } from '../stores/ticket'

const router = useRouter()
const ticketStore = useTicketStore()

const selectedSeatLabel = computed(() =>
  ticketStore.selectedSeats.length ? ticketStore.selectedSeats.join('、') : '尚未选择'
)

const totalPrice = computed(() =>
  ticketStore.selectedSeats.reduce((sum, code) => {
    const seat = ticketStore.currentPerformance.seatMap.flat().find((item) => item.code === code)
    return sum + Number(seat?.price || ticketStore.currentPerformance.priceFrom)
  }, 0)
)

const seatClass = (seat) => ({
  selected: ticketStore.selectedSeats.includes(seat.code),
  sold: seat.status === 'sold',
  locked: seat.status === 'locked',
  available: seat.status === 'available'
})

const statusLabel = (status) => {
  if (status === 'paid') return '待观演'
  if (status === 'used') return '已观演'
  if (status === 'refunded') return '已退款'
  return status
}

const confirmOrder = () => {
  const order = ticketStore.confirmTicketOrder()
  if (!order) {
    alert('请先选择座位后再提交订单。')
    return
  }
  alert(`购票成功：${order.title}，座位 ${order.detail}`)
}
</script>

<style scoped>
.tickets-page {
  padding: 20px 16px 120px;
}

.hero-card,
.summary-card,
.seat-panel,
.order-card,
.ticket-item,
.detail-card {
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.hero-card,
.seat-panel,
.order-card,
.detail-card {
  padding: 16px;
}

.hero-card {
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
  line-height: 1.35;
}

.hero-copy,
.product-item p,
.ticket-item p,
.detail-card p {
  margin: 10px 0 0;
  color: var(--text-secondary);
  line-height: 1.7;
  font-size: 13px;
}

.show-tabs,
.show-summary,
.seat-grid,
.legend,
.product-list,
.ticket-list,
.tag-row {
  display: grid;
  gap: 10px;
}

.show-tabs {
  margin-top: 14px;
}

.show-tab {
  min-height: 40px;
  border-radius: 12px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  color: var(--text-main);
  text-align: left;
  padding: 0 12px;
}

.show-tab.active {
  border-color: var(--brand-red);
  background: rgba(159, 47, 36, 0.08);
}

.show-summary {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-bottom: 18px;
}

.summary-card {
  padding: 14px 10px;
  text-align: center;
}

.summary-card strong {
  display: block;
  font-size: 20px;
}

.summary-card span,
.section-tip,
.order-row span:first-child {
  color: var(--text-secondary);
  font-size: 12px;
}

.section-block {
  margin-bottom: 18px;
}

.section-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  margin-bottom: 10px;
}

.section-head.compact {
  margin-bottom: 12px;
}

.section-head h2 {
  margin: 0;
  font-size: 18px;
}

.tag-row {
  grid-template-columns: repeat(3, minmax(0, max-content));
  margin-top: 12px;
}

.tag {
  display: inline-flex;
  align-items: center;
  min-height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  background: var(--panel-muted);
  color: var(--text-secondary);
  font-size: 11px;
}

.stage-label {
  width: 100%;
  height: 34px;
  border-radius: 12px;
  background: var(--panel-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
  font-size: 12px;
  color: var(--text-secondary);
}

.seat-grid {
  gap: 8px;
}

.seat-row {
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  gap: 8px;
}

.seat {
  aspect-ratio: 1 / 1;
  border-radius: 10px;
  border: none;
  font-size: 11px;
  background: var(--panel-muted);
  color: var(--text-main);
}

.seat.selected {
  background: var(--brand-red);
  color: #fff;
}

.seat.sold {
  background: rgba(111, 93, 86, 0.24);
  color: var(--text-tertiary);
}

.seat.locked {
  background: rgba(199, 154, 93, 0.24);
  color: #7a5a2f;
}

.legend {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin-top: 14px;
  color: var(--text-secondary);
  font-size: 12px;
}

.legend span {
  display: flex;
  align-items: center;
  gap: 8px;
}

.seat-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
}

.seat-dot.available {
  background: var(--panel-muted);
}

.seat-dot.selected {
  background: var(--brand-red);
}

.seat-dot.sold {
  background: rgba(111, 93, 86, 0.24);
}

.seat-dot.locked {
  background: rgba(199, 154, 93, 0.4);
}

.dual-grid {
  display: grid;
  gap: 10px;
}

.order-list {
  display: grid;
  gap: 10px;
}

.order-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid var(--border-color);
}

.order-row.total strong,
.price {
  color: var(--brand-red);
  font-weight: 700;
}

.order-row:last-child {
  border-bottom: none;
}

.primary-btn {
  height: 40px;
  border: none;
  border-radius: 999px;
  background: var(--brand-red);
  color: #fff;
  font-size: 13px;
}

.primary-btn.full {
  width: 100%;
  margin-top: 12px;
}

.text-btn {
  border: none;
  background: transparent;
  color: var(--brand-red);
  font-size: 13px;
}

.product-item,
.ticket-item {
  padding: 12px;
  display: flex;
  justify-content: space-between;
  gap: 10px;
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
  background: rgba(47, 133, 90, 0.12);
  color: var(--success-color);
  font-size: 11px;
}
</style>
