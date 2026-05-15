<template>
  <div class="tickets-page">
    <section class="hero-card">
      <p class="eyebrow">票务系统</p>
      <h1>在线选场、选座、下单与票夹管理</h1>
      <p class="hero-copy">本页聚焦用户购票流程，管理员可进入轻量票务工作台维护排班、座位、票价和票数。</p>
    </section>

    <section v-if="settingsStore.canManageTickets" class="admin-entry">
      <div>
        <strong>票务工作台</strong>
        <p>管理演出排班、剧场座位、票数、票价与座位状态。</p>
      </div>
      <button type="button" class="entry-action" @click="router.push('/tickets/workbench')">
        <span>进入</span>
        <i aria-hidden="true">→</i>
      </button>
    </section>

    <section class="show-tabs">
      <button
        v-for="item in ticketStore.performances"
        :key="item.id"
        class="show-tab"
        :class="{ active: ticketStore.selectedPerformanceId === item.id }"
        @click="ticketStore.selectPerformance(item.id)"
      >
        <strong>{{ item.title }}</strong>
        <span>{{ item.date }} · {{ item.venue }}</span>
      </button>
    </section>

    <section class="show-summary">
      <div class="summary-card">
        <strong>{{ ticketStore.currentPerformance.date }}</strong>
        <span>演出时间</span>
      </div>
      <div class="summary-card">
        <strong>￥{{ ticketStore.currentPerformance.priceFrom }}</strong>
        <span>起售价格</span>
      </div>
      <div class="summary-card">
        <strong>{{ ticketStore.currentPerformance.seatsLeft }}</strong>
        <span>剩余座位</span>
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>演出详情</h2>
        <span>{{ ticketStore.currentPerformance.venue }}</span>
      </div>
      <p>{{ ticketStore.currentPerformance.description }}</p>
      <div class="tag-row">
        <span class="tag" v-for="actor in ticketStore.currentPerformance.cast" :key="actor">{{ actor }}</span>
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>剧场座位图</h2>
        <span>最多可选 4 座</span>
      </div>
      <div class="stage-label">舞台</div>
      <div class="seat-grid">
        <div v-for="row in ticketStore.currentPerformance.seatMap" :key="row[0].row" class="seat-row" :style="seatRowStyle(row.length)">
          <button v-for="seat in row" :key="seat.code" class="seat" :class="seatClass(seat)" @click="ticketStore.toggleSeat(seat.code)">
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
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>订单确认</h2>
        <span>下单后自动累计积分</span>
      </div>
      <div class="order-list">
        <div class="order-row">
          <span>已选座位</span>
          <strong>{{ selectedSeatLabel }}</strong>
        </div>
        <div class="order-row">
          <span>多人选座</span>
          <strong>{{ ticketStore.selectedSeats.length > 1 ? '已开启' : '可继续加座' }}</strong>
        </div>
        <div class="order-row total">
          <span>合计</span>
          <strong>￥{{ totalPrice }}</strong>
        </div>
      </div>
      <button class="primary-btn full" @click="confirmOrder">确认购票</button>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>票务关联</h2>
        <button class="text-btn" @click="router.push('/shop')">进入线上商城</button>
      </div>
      <div class="related-row">
        <button class="link-card" @click="router.push('/ticket-wallet')">
          <strong>我的票夹</strong>
          <span>{{ ticketStore.orders.length }} 张票券</span>
        </button>
        <button class="link-card" @click="router.push('/shop')">
          <strong>同主题周边</strong>
          <span>{{ ticketStore.linkedProducts.length }} 件推荐</span>
        </button>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useSettingsStore } from '../stores/settings'
import { useTicketStore } from '../stores/ticket'

const router = useRouter()
const settingsStore = useSettingsStore()
const ticketStore = useTicketStore()

const selectedSeatLabel = computed(() => (ticketStore.selectedSeats.length ? ticketStore.selectedSeats.join('、') : '尚未选择'))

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

const seatRowStyle = (count) => ({ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` })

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
.admin-entry,
.summary-card,
.section-card,
.show-tab,
.link-card {
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.hero-card,
.admin-entry,
.section-card {
  padding: 16px;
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
.admin-entry p,
.section-card p,
.show-tab span,
.section-head span,
.link-card span {
  margin: 8px 0 0;
  color: var(--text-secondary);
  line-height: 1.7;
  font-size: 13px;
}

.admin-entry,
.section-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.entry-action {
  appearance: none;
  -webkit-appearance: none;
  flex: 0 0 auto;
  width: 88px;
  height: 36px;
  padding: 0 7px 0 15px;
  border: 1px solid rgba(47, 109, 98, 0.32);
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: rgba(47, 109, 98, 0.08);
  color: var(--brand-green);
  font-size: 13px;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
}

.entry-action i {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--brand-green);
  color: #fff;
  font-style: normal;
  font-size: 13px;
}

.show-tabs,
.show-summary,
.seat-grid,
.tag-row,
.order-list,
.related-row {
  display: grid;
  gap: 10px;
}

.show-tabs {
  margin-bottom: 16px;
}

.show-tab,
.link-card {
  padding: 14px;
  text-align: left;
}

.show-tab.active {
  border-color: var(--brand-red);
  background: rgba(159, 47, 36, 0.08);
}

.show-tab strong,
.show-tab span,
.link-card strong,
.link-card span {
  display: block;
}

.show-summary {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-bottom: 16px;
}

.summary-card {
  padding: 14px 8px;
  text-align: center;
}

.summary-card strong {
  display: block;
  font-size: 18px;
}

.summary-card span {
  color: var(--text-secondary);
  font-size: 12px;
}

.section-head {
  margin-bottom: 10px;
}

.section-head h2 {
  font-size: 18px;
}

.tag-row {
  grid-template-columns: repeat(auto-fit, minmax(72px, max-content));
  margin-top: 12px;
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

.stage-label {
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

.seat-row {
  display: grid;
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

.seat.selected,
.primary-btn {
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
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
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

.order-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid var(--border-color);
}

.order-row span {
  color: var(--text-secondary);
}

.order-row.total strong {
  color: var(--brand-red);
}

.primary-btn {
  height: 40px;
  border: none;
  border-radius: 999px;
  padding: 0 14px;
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

.related-row {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
</style>
