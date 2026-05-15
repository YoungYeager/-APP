<template>
  <div v-if="product" class="detail-page">
    <header class="page-head">
      <button class="back-btn" @click="router.back()">返回</button>
      <div>
        <p class="eyebrow">{{ product.type }}</p>
        <h1>{{ product.title }}</h1>
        <p>{{ product.summary }}</p>
      </div>
    </header>

    <section class="gallery-card">
      <img :src="activeImage" :alt="product.title" class="main-image" />
      <div class="thumb-row">
        <button
          v-for="image in product.gallery"
          :key="image"
          :class="{ active: activeImage === image }"
          @click="activeImage = image"
        >
          <img :src="image" :alt="product.title" />
        </button>
      </div>
    </section>

    <section class="section-card">
      <div class="price-row">
        <strong>￥{{ product.price }}</strong>
        <span>{{ product.points }} 积分可兑</span>
      </div>
      <div class="status-grid">
        <div>
          <strong>{{ product.sold }}</strong>
          <span>已售</span>
        </div>
        <div>
          <strong>{{ product.inventory }}</strong>
          <span>库存</span>
        </div>
        <div>
          <strong>{{ product.rating }}</strong>
          <span>评分</span>
        </div>
      </div>
      <p>{{ product.detail }}</p>
      <div class="tag-row">
        <span v-for="spec in product.specs" :key="spec" class="tag">{{ spec }}</span>
      </div>
      <div class="action-row">
        <button class="ghost-btn" @click="alertPoints">积分兑换</button>
        <button class="primary-btn" :disabled="product.inventory <= 0" @click="alertBuy">
          {{ product.inventory > 0 ? '立即购买' : '暂时缺货' }}
        </button>
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>视频介绍</h2>
        <span>{{ product.videoTitle }}</span>
      </div>
      <video class="intro-video" :src="product.videoUrl" controls playsinline :poster="product.cover" />
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>用户评价</h2>
        <span>{{ product.reviews.length }} 条评价</span>
      </div>
      <div class="review-list">
        <article v-for="review in product.reviews" :key="review.id" class="review-card">
          <div>
            <strong>{{ review.user }}</strong>
            <p>{{ review.content }}</p>
          </div>
          <span>{{ review.score }} 分 · {{ review.time }}</span>
        </article>
      </div>
    </section>
  </div>
  <div v-else class="detail-page">
    <div class="empty-box">未找到对应商品。</div>
  </div>
</template>

<script setup>
import { computed, ref, watchEffect } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTicketStore } from '../stores/ticket'

const route = useRoute()
const router = useRouter()
const ticketStore = useTicketStore()
const product = computed(() => ticketStore.getProductById(route.params.id))
const activeImage = ref('')

watchEffect(() => {
  if (product.value && !activeImage.value) activeImage.value = product.value.cover
})

const alertBuy = () => {
  if (!product.value || product.value.inventory <= 0) return
  alert(`已进入 ${product.value.title} 的订单确认流程。`)
}

const alertPoints = () => {
  if (!product.value) return
  alert(`${product.value.title} 可使用 ${product.value.points} 积分兑换。`)
}
</script>

<style scoped>
.detail-page {
  padding: 20px 16px 180px;
}

.page-head {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr);
  gap: 12px;
  align-items: start;
  margin-bottom: 16px;
}

.back-btn,
.gallery-card,
.section-card,
.review-card,
.empty-box {
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.back-btn {
  height: 40px;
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

.page-head p,
.section-card p,
.review-card p,
.section-head span,
.price-row span {
  margin: 8px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.7;
}

.gallery-card,
.section-card {
  padding: 16px;
  margin-bottom: 16px;
}

.main-image {
  width: 100%;
  aspect-ratio: 16 / 11;
  border-radius: 14px;
  object-fit: cover;
}

.thumb-row {
  display: flex;
  gap: 8px;
  margin-top: 10px;
  overflow-x: auto;
}

.thumb-row button {
  flex: 0 0 64px;
  height: 64px;
  border-radius: 12px;
  border: 2px solid transparent;
  padding: 0;
  overflow: hidden;
  background: transparent;
}

.thumb-row button.active {
  border-color: var(--brand-red);
}

.thumb-row img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.price-row,
.section-head,
.review-card {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
}

.price-row strong {
  color: var(--brand-red);
  font-size: 24px;
}

.status-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin: 12px 0;
}

.status-grid div {
  padding: 12px;
  border-radius: 12px;
  text-align: center;
  background: var(--panel-muted);
}

.status-grid strong {
  display: block;
  font-size: 18px;
}

.status-grid span,
.tag,
.review-card > span {
  color: var(--text-secondary);
  font-size: 12px;
}

.tag-row,
.review-list {
  display: grid;
  gap: 10px;
}

.tag-row {
  grid-template-columns: repeat(auto-fit, minmax(86px, max-content));
  margin-top: 12px;
}

.tag {
  min-height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  background: var(--panel-muted);
}

.intro-video {
  width: 100%;
  border-radius: 14px;
  background: #1f1a18;
}

.review-card {
  padding: 12px;
  align-items: flex-start;
}

.review-card > span {
  white-space: nowrap;
}

.action-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 16px;
}

.primary-btn,
.ghost-btn {
  height: 42px;
  border-radius: 999px;
  font-size: 13px;
}

.primary-btn {
  border: none;
  background: var(--brand-red);
  color: #fff;
}

.primary-btn:disabled {
  opacity: 0.55;
}

.ghost-btn {
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  color: var(--text-main);
}

.empty-box {
  padding: 18px;
  color: var(--text-secondary);
}
</style>
