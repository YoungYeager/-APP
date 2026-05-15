<template>
  <div class="shop-page">
    <section class="hero-card">
      <p class="eyebrow">线上商城</p>
      <h1>{{ heroTitle }}</h1>
      <p class="hero-copy">{{ heroCopy }}</p>
      <div class="account-chip">当前账号：{{ cleanAccount.name }} · {{ cleanAccount.role }}</div>
    </section>

    <section v-if="settingsStore.canManageShop" class="manage-entry">
      <div>
        <strong>商品管理</strong>
        <p>新增文创商品或戏曲周边商品，管理库存，并提交上架/下架申请。</p>
      </div>
      <button type="button" class="manage-action" @click="router.push('/shop/manage')">
        <span>进入</span>
        <i aria-hidden="true">→</i>
      </button>
    </section>

    <section class="search-panel">
      <input v-model.trim="keyword" class="search-input" placeholder="搜索文创、周边、练声卡" />
      <div class="category-tabs">
        <button
          v-for="category in ticketStore.productCategories"
          :key="category"
          :class="{ active: activeCategory === category }"
          @click="activeCategory = category"
        >
          {{ category }}
        </button>
      </div>
    </section>

    <section class="stats-row">
      <div class="stat-card">
        <strong>{{ filteredProducts.length }}</strong>
        <span>筛选商品</span>
      </div>
      <div class="stat-card">
        <strong>{{ userStore.points }}</strong>
        <span>我的积分</span>
      </div>
      <div class="stat-card">
        <strong>{{ lowStockCount }}</strong>
        <span>低库存</span>
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>商品列表</h2>
        <span>图片 / 视频 / 评价 / 库存</span>
      </div>
      <div class="product-grid">
        <article v-for="item in filteredProducts" :key="item.id" class="product-card" @click="router.push(`/shop/product/${item.id}`)">
          <div class="cover-wrap">
            <img :src="item.cover" :alt="item.title" />
            <span class="video-pill">视频介绍</span>
          </div>
          <div class="product-main">
            <span class="tag">{{ item.type }}</span>
            <h3>{{ item.title }}</h3>
            <p>{{ item.summary }}</p>
            <div class="meta-row">
              <span>已售 {{ item.sold }}</span>
              <span>库存 {{ item.inventory }}</span>
              <span>{{ item.status }}</span>
            </div>
            <div class="price-row">
              <strong>￥{{ item.price }}</strong>
              <span>{{ item.points }} 积分可兑</span>
            </div>
          </div>
        </article>
      </div>
      <div v-if="!filteredProducts.length" class="empty-box">没有找到匹配商品，换个关键词或分类试试。</div>
    </section>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useSettingsStore } from '../stores/settings'
import { useTicketStore } from '../stores/ticket'
import { useUserStore } from '../stores/user'

const router = useRouter()
const settingsStore = useSettingsStore()
const ticketStore = useTicketStore()
const userStore = useUserStore()
const keyword = ref('')
const activeCategory = ref('全部')

const accountText = {
  'opera-fan': { name: '梨园听客', role: '普通用户' },
  merchant: { name: '水袖文创店', role: '商家账号' },
  admin: { name: '平台运营员', role: '系统管理员' },
  teacher: { name: '戏曲教习', role: '教学账号' }
}

const cleanAccount = computed(() => accountText[settingsStore.currentAccount.id] || settingsStore.currentAccount)

const heroTitle = computed(() => {
  if (settingsStore.isAdmin) return '商城前台与商品管理'
  if (settingsStore.isMerchant) return '商城前台与商家商品管理'
  return '文创作品与戏曲周边商城'
})

const heroCopy = computed(() => {
  if (settingsStore.canManageShop) return '商城页保留消费浏览体验，商品新增与上下架管理进入独立页面处理。'
  return '普通用户可搜索商品、按分类浏览、查看详情视频和评价，并使用积分兑换。'
})

const filteredProducts = computed(() => {
  const word = keyword.value.toLowerCase()
  return ticketStore.products.filter((item) => {
    const matchCategory = activeCategory.value === '全部' || item.type === activeCategory.value
    const matchWord = !word || `${item.title}${item.type}${item.category}${item.summary}`.toLowerCase().includes(word)
    return matchCategory && matchWord
  })
})

const lowStockCount = computed(() => ticketStore.products.filter((item) => item.inventory <= 20).length)
</script>

<style scoped>
.shop-page {
  padding: 20px 16px 120px;
}

.hero-card,
.manage-entry,
.search-panel,
.stat-card,
.section-card,
.product-card {
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.hero-card,
.manage-entry,
.search-panel,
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
h2,
h3 {
  margin: 0;
}

h1 {
  font-size: 24px;
  line-height: 1.35;
}

h2 {
  font-size: 18px;
}

.hero-copy,
.manage-entry p,
.product-card p,
.section-head span {
  margin: 8px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.7;
}

.account-chip {
  display: inline-flex;
  min-height: 28px;
  align-items: center;
  margin-top: 12px;
  padding: 0 12px;
  border-radius: 999px;
  background: var(--panel-muted);
  color: var(--brand-green);
  font-size: 12px;
  font-weight: 700;
}

.manage-entry,
.section-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
}

.manage-entry > div {
  min-width: 0;
}

.manage-action {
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

.manage-action i {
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

.category-tabs button {
  height: 32px;
  border-radius: 999px;
  padding: 0 12px;
  font-size: 12px;
}

.category-tabs button.active {
  border: none;
  background: var(--brand-red);
  color: #fff;
}

.search-input {
  width: 100%;
  height: 42px;
  border: 1px solid var(--border-color);
  border-radius: 999px;
  padding: 0 14px;
  background: var(--surface-color);
  color: var(--text-main);
}

.category-tabs,
.meta-row,
.price-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.category-tabs {
  overflow-x: auto;
  margin-top: 12px;
}

.category-tabs button {
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  color: var(--text-secondary);
}

.stats-row,
.product-grid {
  display: grid;
  gap: 10px;
}

.stats-row {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-bottom: 16px;
}

.stat-card {
  padding: 14px 8px;
  text-align: center;
}

.stat-card strong {
  display: block;
  font-size: 20px;
}

.stat-card span,
.tag,
.meta-row,
.price-row span {
  color: var(--text-secondary);
  font-size: 12px;
}

.section-head {
  margin-bottom: 12px;
}

.product-card {
  overflow: hidden;
}

.cover-wrap {
  position: relative;
  aspect-ratio: 16 / 10;
  background: var(--panel-muted);
}

.cover-wrap img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.video-pill {
  position: absolute;
  right: 10px;
  bottom: 10px;
  min-height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  background: rgba(31, 26, 24, 0.82);
  color: #fff;
  font-size: 11px;
}

.product-main {
  padding: 14px;
}

.tag {
  min-height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  background: var(--panel-muted);
}

.price-row {
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
}

.price-row strong {
  color: var(--brand-red);
  font-size: 18px;
}

.empty-box {
  padding: 16px;
  color: var(--text-secondary);
  line-height: 1.7;
}
</style>
