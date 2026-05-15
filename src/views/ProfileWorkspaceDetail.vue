<template>
  <div class="workspace-detail-page">
    <header class="page-head">
      <button class="back-btn" @click="router.back()">返回</button>
      <div>
        <h1>{{ currentModule.title }}</h1>
        <p>{{ currentModule.desc }}</p>
      </div>
    </header>

    <section v-if="moduleKey === 'bought'" class="section-card">
      <div class="section-head">
        <h2>已购商品</h2>
        <span>{{ cleanBoughtGoods.length }} 件</span>
      </div>
      <article v-for="item in cleanBoughtGoods" :key="item.id" class="order-product-item" @click="openOrder(item.id)">
        <img :src="item.cover" :alt="item.title" />
        <div>
          <strong>{{ item.title }}</strong>
          <p>{{ item.status }} · ￥{{ item.amount }} · {{ item.purchasedAt }}</p>
          <span>{{ item.address }}</span>
          <div class="action-row">
            <button class="ghost-btn" @click.stop="openProduct(item.productId)">查看商品</button>
            <button class="primary-btn" @click.stop="openOrder(item.id)">订单详情</button>
          </div>
        </div>
      </article>
    </section>

    <section v-else-if="moduleKey === 'goodsFavorites'" class="section-card">
      <div class="section-head">
        <h2>商品收藏</h2>
        <span>{{ cleanFavoriteGoods.length }} 件</span>
      </div>
      <article v-for="item in cleanFavoriteGoods" :key="item.id" class="simple-item" @click="openProduct(item.productId)">
        <strong>{{ item.title }}</strong>
        <p>收藏商品 · ￥{{ item.price }}</p>
      </article>
    </section>

    <section v-else-if="moduleKey === 'published'" class="section-card">
      <div class="section-head">
        <h2>已发布商品</h2>
        <button class="text-btn" @click="router.push('/shop/manage')">管理商品</button>
      </div>
      <article v-for="item in cleanMerchantProducts" :key="item.id" class="product-item" @click="openProduct(item.id)">
        <img :src="item.cover" :alt="item.title" />
        <div>
          <strong>{{ item.title }}</strong>
          <p>{{ item.type }} · {{ item.status }} · 库存 {{ item.inventory }} · 已售 {{ item.sold }}</p>
        </div>
      </article>
    </section>

    <section v-else-if="moduleKey === 'selling'" class="section-card">
      <div class="section-head">
        <h2>出售中商品</h2>
        <span>{{ sellingProducts.length }} 件</span>
      </div>
      <article v-for="item in sellingProducts" :key="item.id" class="product-item" @click="openProduct(item.id)">
        <img :src="item.cover" :alt="item.title" />
        <div>
          <strong>{{ item.title }}</strong>
          <p>￥{{ item.price }} · 库存 {{ item.inventory }} · 已售 {{ item.sold }}</p>
        </div>
      </article>
    </section>

    <section v-else-if="moduleKey === 'sold'" class="section-card">
      <div class="section-head">
        <h2>卖出商品</h2>
        <span>销售额 ￥{{ soldAmount }}</span>
      </div>
      <article v-for="item in soldProducts" :key="item.id" class="product-item" @click="openProduct(item.id)">
        <img :src="item.cover" :alt="item.title" />
        <div>
          <strong>{{ item.title }}</strong>
          <p>已卖出 {{ item.sold }} 件 · 销售额 ￥{{ item.sold * item.price }}</p>
        </div>
      </article>
    </section>

    <section v-else-if="moduleKey === 'reviewing'" class="section-card">
      <div class="section-head">
        <h2>审核中心</h2>
        <span>{{ cleanListingRequests.length }} 条</span>
      </div>
      <article v-for="request in cleanListingRequests" :key="request.id" class="audit-item">
        <div>
          <strong>{{ request.productTitle }}</strong>
          <p>{{ request.action }} · {{ request.status }} · {{ request.submittedAt }}</p>
          <span>{{ request.reason }}</span>
        </div>
        <div class="action-row">
          <button class="primary-btn" @click="approve(request.id)">通过</button>
          <button class="ghost-btn" @click="reject(request.id)">驳回</button>
        </div>
      </article>
    </section>

    <section v-else-if="moduleKey === 'adminGoods'" class="section-card">
      <div class="section-head">
        <h2>商品管理</h2>
        <button class="text-btn" @click="router.push('/shop/manage')">进入管理台</button>
      </div>
      <article v-for="item in cleanProducts" :key="item.id" class="product-item admin" @click="openProduct(item.id)">
        <img :src="item.cover" :alt="item.title" />
        <div>
          <strong>{{ item.title }}</strong>
          <p>{{ item.type }} · {{ item.status }} · 库存 {{ item.inventory }} · 已售 {{ item.sold }}</p>
          <div class="action-row">
            <button class="ghost-btn" @click.stop="ticketStore.adjustInventory(item.id, 10)">补货 +10</button>
            <button class="ghost-btn" @click.stop="ticketStore.adjustInventory(item.id, -10)">扣减 -10</button>
          </div>
        </div>
      </article>
    </section>

    <section v-else class="section-card">
      <p>该模块暂不可用，请返回个人中心重新选择。</p>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTicketStore } from '../stores/ticket'
import { useUserStore } from '../stores/user'

const route = useRoute()
const router = useRouter()
const ticketStore = useTicketStore()
const userStore = useUserStore()

const moduleKey = computed(() => String(route.params.module || 'bought'))

const moduleMeta = {
  bought: { title: '已购商品', desc: '查看购买记录、订单状态、金额和售后入口。' },
  goodsFavorites: { title: '商品收藏', desc: '查看收藏过的文创商品与周边。' },
  published: { title: '已发布商品', desc: '查看商家已经发布的商品信息。' },
  selling: { title: '出售中商品', desc: '跟踪正在销售的商品库存和销量。' },
  sold: { title: '卖出商品', desc: '查看销售结果和商品销售额。' },
  reviewing: { title: '审核中心', desc: '处理商品上下架申请和审核意见。' },
  adminGoods: { title: '商品管理', desc: '维护平台商品库存和经营状态。' }
}

const goodsMap = {
  'bought-1': {
    productId: 'prod-1',
    title: '牡丹亭人物书签礼盒',
    status: '待收货',
    amount: 68,
    purchasedAt: '5月12日 14:20',
    address: '福州市鼓楼区东街口 88 号'
  },
  'bought-2': {
    productId: 'prod-2',
    title: '闽剧唱段练声卡',
    status: '已完成',
    amount: 99,
    purchasedAt: '5月9日 19:05',
    address: '厦门市思明区演武路 21 号'
  },
  'fav-good-1': { productId: 'prod-1', title: '戏服纹样丝巾', price: 168 },
  'fav-good-2': { productId: 'prod-2', title: '角色脸谱徽章套装', price: 49 },
  'prod-1': { title: '牡丹亭人物书签礼盒', type: '文创礼盒', status: '已上架' },
  'prod-2': { title: '闽剧唱段练声卡', type: '学习辅助', status: '已上架' }
}

const currentModule = computed(() => moduleMeta[moduleKey.value] || { title: '角色模块', desc: '查看模块详情。' })
const cleanBoughtGoods = computed(() =>
  userStore.boughtGoods.map((item) => {
    const merged = { ...item, ...(goodsMap[item.id] || {}) }
    const product = ticketStore.getProductById(merged.productId)
    return {
      ...merged,
      cover: product?.cover,
      type: product?.type
    }
  })
)
const cleanFavoriteGoods = computed(() => userStore.favoriteGoods.map((item) => ({ ...item, ...(goodsMap[item.id] || {}) })))
const cleanProducts = computed(() => ticketStore.products.map((item) => ({ ...item, ...(goodsMap[item.id] || {}) })))
const cleanMerchantProducts = computed(() => ticketStore.merchantProducts.map((item) => ({ ...item, ...(goodsMap[item.id] || {}) })))
const sellingProducts = computed(() => cleanMerchantProducts.value.filter((item) => item.status === '已上架' || item.sold > 0))
const soldProducts = computed(() => cleanMerchantProducts.value.filter((item) => item.sold > 0))
const soldAmount = computed(() => soldProducts.value.reduce((sum, item) => sum + item.sold * item.price, 0))

const cleanListingRequests = computed(() =>
  ticketStore.listingRequests.map((request) => ({
    id: request.id,
    productTitle: goodsMap[request.productId]?.title || '未命名商品',
    action: '下架申请',
    status: '待审核',
    submittedAt: '5月11日 15:40',
    reason: '库存低于安全线，申请临时下架补货。'
  }))
)

const openProduct = (id) => {
  router.push(`/shop/product/${id}`)
}

const openOrder = (id) => {
  router.push(`/shop/order/${id}`)
}

const approve = (requestId) => alert(ticketStore.approveListingRequest(requestId).message)
const reject = (requestId) => alert(ticketStore.rejectListingRequest(requestId).message)
</script>

<style scoped>
.workspace-detail-page {
  padding: 20px 16px 120px;
}

.page-head,
.section-card,
.simple-item,
.product-item,
.audit-item,
.order-product-item {
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.page-head,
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

h2 {
  font-size: 18px;
}

.page-head p,
.simple-item p,
.product-item p,
.audit-item p,
.audit-item span,
.order-product-item p,
.order-product-item span,
.section-card > p {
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

.section-head span,
.text-btn {
  color: var(--brand-green);
  font-size: 13px;
  font-weight: 700;
}

.text-btn {
  border: none;
  background: transparent;
}

.simple-item,
.product-item,
.audit-item,
.order-product-item {
  padding: 14px;
  margin-bottom: 10px;
}

.simple-item,
.product-item,
.order-product-item {
  cursor: pointer;
}

.product-item,
.order-product-item {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr);
  gap: 12px;
  align-items: center;
}

.product-item.admin {
  align-items: start;
}

.product-item img,
.order-product-item img {
  width: 72px;
  height: 72px;
  border-radius: 12px;
  object-fit: cover;
}

.action-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.ghost-btn,
.primary-btn {
  height: 34px;
  padding: 0 14px;
  border-radius: 999px;
  font-size: 12px;
}

.ghost-btn {
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  color: var(--text-main);
}

.primary-btn {
  border: none;
  background: var(--brand-red);
  color: #fff;
}
</style>
