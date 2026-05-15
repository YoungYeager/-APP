<template>
  <div v-if="order" class="order-detail-page">
    <header class="page-head">
      <button class="back-btn" @click="router.back()">返回</button>
      <div>
        <p class="eyebrow">订单详情</p>
        <h1>{{ order.title }}</h1>
        <p>{{ order.status }} · {{ order.purchasedAt }}</p>
      </div>
    </header>

    <section class="section-card">
      <div class="section-head">
        <h2>商品信息</h2>
        <button class="text-btn" @click="router.push(`/shop/product/${order.productId}`)">查看商品</button>
      </div>
      <div class="product-row">
        <img :src="product?.cover" :alt="order.title" />
        <div>
          <strong>{{ order.title }}</strong>
          <p>{{ product?.type || '戏曲周边' }} · ￥{{ order.amount }}</p>
        </div>
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>交易信息</h2>
        <span>{{ order.orderNo }}</span>
      </div>
      <div class="info-list">
        <div>
          <span>购买时间</span>
          <strong>{{ order.purchasedAt }}</strong>
        </div>
        <div>
          <span>交易金额</span>
          <strong>￥{{ order.amount }}</strong>
        </div>
        <div>
          <span>支付方式</span>
          <strong>{{ order.payMethod }}</strong>
        </div>
        <div>
          <span>订单状态</span>
          <strong>{{ order.status }}</strong>
        </div>
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>收货信息</h2>
        <span>{{ order.receiver }}</span>
      </div>
      <p>{{ order.phone }}</p>
      <p>{{ order.address }}</p>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>售后服务</h2>
        <span>{{ order.afterSaleStatus }}</span>
      </div>
      <p>{{ order.afterSaleDesc }}</p>
      <div class="action-row">
        <button class="ghost-btn" @click="alertService('联系商家')">联系商家</button>
        <button class="primary-btn" @click="alertService('申请售后')">申请售后</button>
      </div>
    </section>
  </div>
  <div v-else class="order-detail-page">
    <div class="section-card">未找到对应订单。</div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTicketStore } from '../stores/ticket'

const route = useRoute()
const router = useRouter()
const ticketStore = useTicketStore()

const orders = {
  'bought-1': {
    id: 'bought-1',
    orderNo: 'SC20260512001',
    productId: 'prod-1',
    title: '牡丹亭人物书签礼盒',
    status: '待收货',
    amount: 68,
    purchasedAt: '2026年5月12日 14:20',
    payMethod: '积分抵扣 + 微信支付',
    receiver: '梨园听客',
    phone: '138****6521',
    address: '福州市鼓楼区东街口 88 号',
    afterSaleStatus: '可申请',
    afterSaleDesc: '订单发货后 7 天内可申请退换，文创礼盒需保持外包装完整。'
  },
  'bought-2': {
    id: 'bought-2',
    orderNo: 'SC20260509003',
    productId: 'prod-2',
    title: '闽剧唱段练声卡',
    status: '已完成',
    amount: 99,
    purchasedAt: '2026年5月9日 19:05',
    payMethod: '微信支付',
    receiver: '梨园听客',
    phone: '136****0928',
    address: '厦门市思明区演武路 21 号',
    afterSaleStatus: '售后期内',
    afterSaleDesc: '可提交质量问题售后，平台将在 24 小时内给出处理建议。'
  }
}

const order = computed(() => orders[String(route.params.id)])
const product = computed(() => (order.value ? ticketStore.getProductById(order.value.productId) : null))

const alertService = (type) => {
  alert(`${type}已提交，当前为原型演示。`)
}
</script>

<style scoped>
.order-detail-page {
  padding: 20px 16px 120px;
}

.page-head,
.section-card {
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

.page-head p,
.section-card p,
.product-row p,
.info-list span,
.section-head span {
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

.text-btn {
  border: none;
  background: transparent;
  color: var(--brand-green);
  font-size: 13px;
  font-weight: 700;
}

.product-row {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr);
  gap: 12px;
  align-items: center;
}

.product-row img {
  width: 72px;
  height: 72px;
  border-radius: 12px;
  object-fit: cover;
}

.info-list {
  display: grid;
  gap: 10px;
}

.info-list div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid var(--border-color);
}

.info-list div:last-child {
  border-bottom: none;
}

.info-list strong {
  text-align: right;
}

.action-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 14px;
}

.ghost-btn,
.primary-btn {
  height: 38px;
  border-radius: 999px;
  font-size: 13px;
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
