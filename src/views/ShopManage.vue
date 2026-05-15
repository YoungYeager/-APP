<template>
  <div class="manage-page">
    <section class="hero-card">
      <button class="back-btn" @click="router.back()">返回</button>
      <div>
        <p class="eyebrow">商品管理</p>
        <h1>文创与戏曲周边管理</h1>
        <p>新增商品、维护库存，并提交上架或下架申请。</p>
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>新增商品</h2>
        <span>{{ settingsStore.currentAccount.role }}</span>
      </div>
      <div class="form-grid">
        <input v-model.trim="draft.title" placeholder="商品名称" />
        <select v-model="draft.type">
          <option>文创作品</option>
          <option>戏曲周边</option>
        </select>
        <input v-model.trim="draft.category" placeholder="商品分类，例如 文创礼盒" />
        <input v-model.number="draft.price" type="number" min="0" placeholder="价格" />
        <input v-model.number="draft.inventory" type="number" min="0" placeholder="库存" />
        <input v-model.trim="draft.summary" placeholder="商品简介" />
      </div>
      <button class="primary-btn wide" @click="createProduct">新增到商品管理</button>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>商品列表</h2>
        <span>{{ managedProducts.length }} 件</span>
      </div>
      <div class="product-list">
        <article v-for="item in managedProducts" :key="item.id" class="manage-item">
          <img :src="item.cover" :alt="item.title" />
          <div>
            <strong>{{ item.title }}</strong>
            <p>{{ item.type }} · {{ item.category }}</p>
            <p>{{ item.status }} · {{ item.auditStatus }} · 库存 {{ item.inventory }} · 已售 {{ item.sold }}</p>
            <div class="action-row">
              <button class="ghost-btn" @click="ticketStore.adjustInventory(item.id, 10)">补货 +10</button>
              <button class="ghost-btn" @click="ticketStore.adjustInventory(item.id, -10)">扣减 -10</button>
              <template v-if="settingsStore.isAdmin">
                <button class="ghost-btn" :disabled="item.status === '已上架'" @click="ticketStore.adminSetProductStatus(item.id, '已上架')">
                  直接上架
                </button>
                <button class="ghost-btn" :disabled="item.status !== '已上架'" @click="ticketStore.adminSetProductStatus(item.id, '已下架')">
                  直接下架
                </button>
              </template>
              <button v-if="pendingRequest(item)" class="cancel-btn" @click="cancelRequest(item)">
                撤销申请
              </button>
              <template v-else>
                <button class="ghost-btn" :disabled="isApplyUpDisabled(item)" @click="submitRequest(item, '上架申请')">
                  {{ upButtonText(item) }}
                </button>
                <button class="ghost-btn" :disabled="isApplyDownDisabled(item)" @click="submitRequest(item, '下架申请')">
                  {{ downButtonText(item) }}
                </button>
              </template>
            </div>
            <div v-if="latestRequest(item.id)" class="request-note">
              最近申请：{{ latestRequest(item.id).action }} / {{ latestRequest(item.id).status }}
            </div>
          </div>
        </article>
      </div>
    </section>

    <section v-if="settingsStore.isAdmin" class="section-card">
      <div class="section-head">
        <h2>上架/下架审核</h2>
        <span>{{ ticketStore.pendingRequests.length }} 条待审核</span>
      </div>
      <div class="product-list">
        <article v-for="request in ticketStore.listingRequests" :key="request.id" class="audit-item">
          <div>
            <strong>{{ productName(request.productId) }}</strong>
            <p>{{ request.action }} · {{ request.status }} · {{ request.submittedAt }}</p>
            <p>{{ request.reason }}</p>
          </div>
          <div v-if="request.status === '待审核'" class="action-row">
            <button class="primary-btn" @click="approve(request.id)">通过</button>
            <button class="ghost-btn" @click="reject(request.id)">驳回</button>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useSettingsStore } from '../stores/settings'
import { useTicketStore } from '../stores/ticket'

const router = useRouter()
const settingsStore = useSettingsStore()
const ticketStore = useTicketStore()

const draft = reactive({
  title: '',
  type: '文创作品',
  category: '',
  price: null,
  inventory: null,
  summary: ''
})

const managedProducts = computed(() => (settingsStore.isAdmin ? ticketStore.products : ticketStore.merchantProducts))
const productName = (productId) => ticketStore.getProductById(productId)?.title || '未知商品'
const latestRequest = (productId) => ticketStore.getProductRequests(productId)[0] || null
const pendingRequest = (item) => ticketStore.getProductRequests(item.id).find((request) => request.status === '待审核') || null
const hasPending = (item, action) => ticketStore.hasPendingRequest(item.id, action)

const isApplyUpDisabled = (item) => item.status === '已上架'
const isApplyDownDisabled = (item) => item.status !== '已上架'

const upButtonText = (item) => {
  if (hasPending(item, '上架申请')) return '上架审核中'
  if (item.status === '已上架') return '已上架'
  return '申请上架'
}

const downButtonText = (item) => {
  if (hasPending(item, '下架申请')) return '下架审核中'
  if (item.status !== '已上架') return '不可下架'
  return '申请下架'
}

const resetDraft = () => {
  draft.title = ''
  draft.type = '文创作品'
  draft.category = ''
  draft.price = null
  draft.inventory = null
  draft.summary = ''
}

const createProduct = () => {
  if (!draft.title) {
    alert('请先填写商品名称。')
    return
  }
  ticketStore.addProduct({ ...draft })
  resetDraft()
  alert('商品已新增，当前为已下架草稿，可继续提交上架申请。')
}

const submitRequest = (item, action) => {
  const result = ticketStore.submitListingRequest(item.id, action, `${settingsStore.currentAccount.name} 提交 ${item.title} 的${action}`)
  alert(result.message)
}

const cancelRequest = (item) => {
  const request = pendingRequest(item)
  if (!request) return
  alert(ticketStore.cancelListingRequest(request.id).message)
}

const approve = (requestId) => alert(ticketStore.approveListingRequest(requestId).message)
const reject = (requestId) => alert(ticketStore.rejectListingRequest(requestId).message)
</script>

<style scoped>
.manage-page {
  padding: 20px 16px 120px;
}

.hero-card,
.section-card,
.manage-item,
.audit-item {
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

.back-btn {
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
.manage-item p,
.audit-item p,
.request-note {
  margin: 8px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.7;
}

.section-head,
.audit-item {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
}

.section-head {
  margin-bottom: 12px;
}

.form-grid,
.product-list {
  display: grid;
  gap: 10px;
}

.form-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.form-grid input,
.form-grid select {
  height: 40px;
  min-width: 0;
  border-radius: 12px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  color: var(--text-main);
  padding: 0 12px;
}

.manage-item {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr);
  gap: 12px;
  padding: 12px;
}

.manage-item img {
  width: 72px;
  height: 72px;
  border-radius: 12px;
  object-fit: cover;
}

.audit-item {
  padding: 12px;
  align-items: flex-start;
}

.action-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.ghost-btn,
.primary-btn,
.cancel-btn {
  height: 32px;
  border-radius: 999px;
  padding: 0 12px;
  font-size: 12px;
}

.ghost-btn {
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  color: var(--text-main);
}

.ghost-btn:disabled,
.primary-btn:disabled {
  border-color: var(--border-color);
  background: var(--panel-muted);
  color: var(--text-secondary);
  cursor: not-allowed;
  opacity: 0.62;
}

.primary-btn {
  border: none;
  background: var(--brand-red);
  color: #fff;
}

.cancel-btn {
  border: 1px solid rgba(159, 47, 36, 0.38);
  background: rgba(159, 47, 36, 0.08);
  color: var(--brand-red);
}

.primary-btn.wide {
  width: 100%;
  margin-top: 12px;
}

@media (max-width: 420px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
