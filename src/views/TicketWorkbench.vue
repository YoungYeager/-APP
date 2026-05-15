<template>
  <div class="workbench-page">
    <section class="hero-card">
      <button class="back-btn" @click="router.back()">返回</button>
      <div>
        <p class="eyebrow">票务工作台</p>
        <h1>演出排班与座位管理</h1>
        <p>移动端轻量维护剧场、票价、票数和座位状态。</p>
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>新增排班</h2>
        <span>系统管理员</span>
      </div>
      <div class="form-grid">
        <input v-model.trim="draft.title" placeholder="演出名称" />
        <input v-model.trim="draft.date" placeholder="演出时间，例如 6 月 1 日 19:30" />
        <input v-model.trim="draft.venue" placeholder="剧场或演出地" />
        <input v-model.number="draft.priceFrom" type="number" min="0" placeholder="起售票价" />
        <input v-model.number="draft.rows" type="number" min="1" max="12" placeholder="座位行数" />
        <input v-model.number="draft.cols" type="number" min="1" max="12" placeholder="每行座位数" />
      </div>
      <button class="primary-btn full" @click="createPerformance">新增排班</button>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>选择排班</h2>
        <span>{{ ticketStore.performances.length }} 场</span>
      </div>
      <div class="show-list">
        <button
          v-for="item in ticketStore.performances"
          :key="item.id"
          class="show-card"
          :class="{ active: ticketStore.selectedPerformanceId === item.id }"
          @click="loadPerformance(item)"
        >
          <strong>{{ item.title }}</strong>
          <span>{{ item.date }} · {{ item.venue }}</span>
        </button>
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>票务设置</h2>
        <span>{{ current.seatsLeft }} 张可售</span>
      </div>
      <div class="form-grid">
        <input v-model.trim="edit.title" placeholder="演出名称" />
        <input v-model.trim="edit.date" placeholder="演出时间" />
        <input v-model.trim="edit.venue" placeholder="剧场或演出地" />
        <input v-model.number="edit.priceFrom" type="number" min="0" placeholder="起售票价" />
        <select v-model="edit.status">
          <option value="on_sale">售票中</option>
          <option value="paused">暂停售票</option>
          <option value="ended">已结束</option>
        </select>
        <input v-model.trim="edit.description" placeholder="演出说明" />
      </div>
      <button class="primary-btn full" @click="saveSettings">保存票务设置</button>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>座位与票数</h2>
        <span>{{ current.rows }} 行 × {{ current.cols }} 列</span>
      </div>
      <div class="seat-size-row">
        <input v-model.number="seatRows" type="number" min="1" max="12" placeholder="行数" />
        <input v-model.number="seatCols" type="number" min="1" max="12" placeholder="列数" />
        <button class="ghost-btn" @click="rebuildSeatMap">重建座位</button>
      </div>
      <div class="stage-label">舞台</div>
      <div class="seat-grid">
        <div v-for="row in current.seatMap" :key="row[0].row" class="seat-row" :style="seatRowStyle(row.length)">
          <button v-for="seat in row" :key="seat.code" class="seat" :class="seat.status" @click="cycleSeat(seat)">
            {{ seat.code }}
          </button>
        </div>
      </div>
      <div class="legend">
        <span><i class="seat-dot available" /> 可售</span>
        <span><i class="seat-dot locked" /> 锁座</span>
        <span><i class="seat-dot sold" /> 已售</span>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useTicketStore } from '../stores/ticket'

const router = useRouter()
const ticketStore = useTicketStore()
const current = computed(() => ticketStore.currentPerformance)

const draft = reactive({
  title: '',
  date: '',
  venue: '',
  priceFrom: null,
  rows: 5,
  cols: 6
})

const edit = reactive({
  title: '',
  date: '',
  venue: '',
  priceFrom: 0,
  status: 'on_sale',
  description: ''
})

const seatRows = ref(6)
const seatCols = ref(8)

const syncEdit = () => {
  if (!current.value) return
  edit.title = current.value.title
  edit.date = current.value.date
  edit.venue = current.value.venue
  edit.priceFrom = current.value.priceFrom
  edit.status = current.value.status
  edit.description = current.value.description
  seatRows.value = current.value.rows
  seatCols.value = current.value.cols
}

watch(() => ticketStore.selectedPerformanceId, syncEdit, { immediate: true })

const loadPerformance = (item) => {
  ticketStore.selectPerformance(item.id)
}

const createPerformance = () => {
  if (!draft.title || !draft.venue) {
    alert('请填写演出名称和剧场。')
    return
  }
  ticketStore.addPerformance({ ...draft })
  draft.title = ''
  draft.date = ''
  draft.venue = ''
  draft.priceFrom = null
  draft.rows = 5
  draft.cols = 6
  syncEdit()
  alert('排班已新增，可继续设置座位和票价。')
}

const saveSettings = () => {
  ticketStore.updatePerformanceSettings(current.value.id, { ...edit })
  alert('票务设置已保存。')
}

const rebuildSeatMap = () => {
  ticketStore.rebuildSeatMapForPerformance(current.value.id, seatRows.value, seatCols.value)
  alert('座位图已重建。')
}

const cycleSeat = (seat) => {
  const next = seat.status === 'available' ? 'locked' : seat.status === 'locked' ? 'sold' : 'available'
  ticketStore.setSeatStatus(current.value.id, seat.code, next)
}

const seatRowStyle = (count) => ({ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` })
</script>

<style scoped>
.workbench-page {
  padding: 20px 16px 120px;
}

.hero-card,
.section-card,
.show-card {
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.hero-card,
.section-card {
  padding: 16px;
  margin-bottom: 16px;
}

.hero-card {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr);
  gap: 12px;
  align-items: start;
}

.back-btn,
.ghost-btn {
  height: 38px;
  border-radius: 999px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  color: var(--text-main);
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

h2 {
  font-size: 18px;
}

.hero-card p,
.section-head span,
.show-card span {
  margin: 8px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.7;
}

.section-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  margin-bottom: 12px;
}

.form-grid,
.show-list,
.seat-grid {
  display: grid;
  gap: 10px;
}

.form-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.form-grid input,
.form-grid select,
.seat-size-row input {
  height: 40px;
  min-width: 0;
  border-radius: 12px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  color: var(--text-main);
  padding: 0 12px;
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

.show-card {
  padding: 14px;
  text-align: left;
}

.show-card.active {
  border-color: var(--brand-red);
  background: rgba(159, 47, 36, 0.08);
}

.show-card strong,
.show-card span {
  display: block;
}

.seat-size-row {
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  gap: 8px;
  margin-bottom: 12px;
}

.ghost-btn {
  padding: 0 12px;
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

.seat.locked {
  background: rgba(199, 154, 93, 0.24);
  color: #7a5a2f;
}

.seat.sold {
  background: rgba(111, 93, 86, 0.24);
  color: var(--text-tertiary);
}

.legend {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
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

.seat-dot.locked {
  background: rgba(199, 154, 93, 0.4);
}

.seat-dot.sold {
  background: rgba(111, 93, 86, 0.24);
}

@media (max-width: 420px) {
  .form-grid,
  .seat-size-row {
    grid-template-columns: 1fr;
  }
}
</style>
