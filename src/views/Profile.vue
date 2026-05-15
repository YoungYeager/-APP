<template>
  <div class="profile-page">
    <section class="hero-card">
      <div class="profile-top">
        <img class="avatar" :src="userStore.currentUser.avatar" :alt="cleanAccount.name" />
        <div>
          <p class="eyebrow">个人中心</p>
          <h1>{{ cleanAccount.name }}</h1>
          <p class="hero-copy">{{ cleanAccount.role }} · 积分、票夹、戏曲收藏和角色工作台统一入口</p>
        </div>
      </div>

      <div class="stats-row">
        <button class="stat-card" @click="router.push('/profile/points')">
          <strong>{{ userStore.points }}</strong>
          <span>当前积分</span>
          <small>可兑换权益</small>
        </button>
        <button class="stat-card" @click="router.push('/ticket-wallet')">
          <strong>{{ ticketStore.orders.length }}</strong>
          <span>票务订单</span>
          <small>{{ paidTicketCount }} 张待观演</small>
        </button>
        <button class="stat-card" @click="router.push('/profile/favorites')">
          <strong>{{ favoritesStore.count }}</strong>
          <span>戏曲收藏</span>
          <small>曲目与唱段</small>
        </button>
      </div>
    </section>

    <section class="workspace-card">
      <div class="section-head">
        <div>
          <h2>{{ workspaceTitle }}</h2>
          <p>{{ workspaceCopy }}</p>
        </div>
        <span>{{ cleanAccount.role }}</span>
      </div>

      <div class="workspace-grid">
        <button v-for="module in visibleModules" :key="module.key" class="module-card" @click="openModule(module.key)">
          <strong>{{ module.count }}</strong>
          <span>{{ module.label }}</span>
          <small>{{ module.desc }}</small>
        </button>
      </div>
    </section>

    <section class="quick-grid">
      <button class="quick-card" @click="router.push('/shop')">
        <strong>进入商城</strong>
        <span>浏览商品、查看详情、积分兑换和商品评价。</span>
      </button>
      <button class="quick-card" @click="router.push('/ticket-wallet')">
        <strong>我的票夹</strong>
        <span>查看购票记录、票券状态和观演信息。</span>
      </button>
      <button class="quick-card" @click="router.push('/growth')">
        <strong>成长中心</strong>
        <span>查看练习次数、最好成绩和唱段进度。</span>
      </button>
      <button class="quick-card" @click="router.push('/profile/theme')">
        <strong>主题皮肤</strong>
        <span>切换简雅配色，适配整个 App 的视觉风格。</span>
      </button>
      <button class="quick-card" @click="router.push('/settings')">
        <strong>账号切换</strong>
        <span>切换普通用户、商家账号和系统管理员。</span>
      </button>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useFavoritesStore } from '../stores/favorites'
import { useSettingsStore } from '../stores/settings'
import { useTicketStore } from '../stores/ticket'
import { useUserStore } from '../stores/user'

const router = useRouter()
const favoritesStore = useFavoritesStore()
const settingsStore = useSettingsStore()
const ticketStore = useTicketStore()
const userStore = useUserStore()

const accountText = {
  'opera-fan': { name: '梨园听客', role: '普通用户' },
  merchant: { name: '水袖文创店', role: '商家账号' },
  admin: { name: '平台运营员', role: '系统管理员' },
  teacher: { name: '戏曲教习', role: '教学账号' }
}

const cleanAccount = computed(() => accountText[settingsStore.currentAccount.id] || settingsStore.currentAccount)
const paidTicketCount = computed(() => ticketStore.orders.filter((item) => item.status === 'paid').length)
const isMerchantLike = computed(() => settingsStore.isMerchant || settingsStore.currentAccount.roleType === 'teacher')

const cleanProducts = computed(() => ticketStore.products)
const cleanMerchantProducts = computed(() => ticketStore.merchantProducts)
const sellingProducts = computed(() => cleanMerchantProducts.value.filter((item) => item.status === '已上架' || item.sold > 0))
const soldProducts = computed(() => cleanMerchantProducts.value.filter((item) => item.sold > 0))

const workspaceTitle = computed(() => {
  if (settingsStore.isAdmin) return '审核与管理'
  if (isMerchantLike.value) return '商家工作台'
  return '我的商城'
})

const workspaceCopy = computed(() => {
  if (settingsStore.isAdmin) return '处理商品审核、库存和平台商品状态。'
  if (isMerchantLike.value) return '查看发布商品、在售情况和销售结果。'
  return '查看已购商品与商品收藏。'
})

const visibleModules = computed(() => {
  if (settingsStore.isAdmin) {
    return [
      { key: 'reviewing', label: '审核中心', count: ticketStore.listingRequests.length, desc: '处理上下架申请' },
      { key: 'adminGoods', label: '商品管理', count: cleanProducts.value.length, desc: '维护库存与状态' },
      { key: 'bought', label: '已购商品', count: userStore.boughtGoods.length, desc: '查看购买记录' },
      { key: 'goodsFavorites', label: '商品收藏', count: userStore.favoriteGoods.length, desc: '查看收藏商品' }
    ]
  }
  if (isMerchantLike.value) {
    return [
      { key: 'published', label: '已发布', count: cleanMerchantProducts.value.length, desc: '查看发布商品' },
      { key: 'selling', label: '出售中', count: sellingProducts.value.length, desc: '跟踪在售商品' },
      { key: 'sold', label: '卖出', count: soldProducts.value.length, desc: '查看销售结果' },
      { key: 'bought', label: '已购商品', count: userStore.boughtGoods.length, desc: '查看购买记录' }
    ]
  }
  return [
    { key: 'bought', label: '已购商品', count: userStore.boughtGoods.length, desc: '查看购买记录' },
    { key: 'goodsFavorites', label: '商品收藏', count: userStore.favoriteGoods.length, desc: '查看收藏商品' }
  ]
})

const openModule = (key) => {
  router.push(`/profile/workspace/${key}`)
}
</script>

<style scoped>
.profile-page {
  padding: 20px 16px 120px;
}

.hero-card,
.workspace-card,
.stat-card,
.module-card,
.quick-card {
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.hero-card,
.workspace-card {
  padding: 16px;
  margin-bottom: 16px;
}

.profile-top {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr);
  gap: 14px;
  align-items: start;
}

.avatar {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  object-fit: cover;
}

.eyebrow {
  margin: 0 0 8px;
  color: var(--brand-green);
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
  font-size: 20px;
}

.hero-copy,
.section-head p,
.quick-card span,
.module-card small {
  margin: 8px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.7;
}

.stats-row,
.workspace-grid,
.quick-grid {
  display: grid;
  gap: 10px;
}

.stats-row {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-top: 16px;
}

.stat-card,
.module-card {
  min-height: 106px;
  padding: 14px 8px;
  text-align: center;
}

.stat-card strong,
.module-card strong {
  display: block;
  color: var(--text-main);
  font-size: 22px;
}

.stat-card span,
.stat-card small,
.module-card span,
.section-head > span {
  display: block;
  color: var(--text-secondary);
  font-size: 12px;
}

.module-card span {
  margin-top: 4px;
  color: var(--text-main);
  font-size: 14px;
  font-weight: 700;
}

.stat-card small {
  margin-top: 4px;
}

.stat-card:focus,
.stat-card:hover,
.module-card:focus,
.module-card:hover {
  border-color: var(--brand-green);
  background: rgba(47, 109, 98, 0.08);
}

.section-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: flex-start;
  margin-bottom: 12px;
}

.section-head > span {
  flex-shrink: 0;
  min-height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  background: var(--panel-muted);
  color: var(--brand-green);
  font-weight: 700;
}

.workspace-grid,
.quick-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.quick-card {
  padding: 14px;
  text-align: left;
}
</style>
