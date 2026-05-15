<template>
  <div class="settings-page">
    <header class="page-head">
      <button class="back-btn" @click="router.back()">返回</button>
      <div>
        <h1>设置</h1>
        <p>切换预设账号，查看不同角色在商城、教学和票务中的不同权限。</p>
      </div>
    </header>

    <section class="section-card">
      <div class="section-head">
        <h2>当前账号</h2>
        <span>{{ settingsStore.currentAccount.role }}</span>
      </div>
      <div class="account-current">
        <img :src="settingsStore.currentAccount.avatar" :alt="settingsStore.currentAccount.name" class="account-avatar" />
        <div>
          <strong>{{ settingsStore.currentAccount.name }}</strong>
          <p>{{ settingsStore.currentAccount.description }}</p>
        </div>
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>预设账号</h2>
        <span>用于原型演示</span>
      </div>
      <div class="account-list">
        <button
          v-for="account in settingsStore.accounts"
          :key="account.id"
          class="account-card"
          :class="{ active: settingsStore.currentAccountId === account.id }"
          @click="settingsStore.setCurrentAccount(account.id)"
        >
          <img :src="account.avatar" :alt="account.name" class="account-avatar small" />
          <div>
            <strong>{{ account.name }}</strong>
            <span>{{ account.role }}</span>
            <p>{{ account.description }}</p>
          </div>
        </button>
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>角色权限说明</h2>
        <span>商城模块</span>
      </div>
      <div class="permission-list">
        <div class="permission-card">
          <strong>普通用户</strong>
          <p>可浏览商品、查看积分、进行积分兑换，不显示商品上下架管理。</p>
        </div>
        <div class="permission-card">
          <strong>商家账号</strong>
          <p>可查看自有商品状态，提交上架或下架申请，正式审核仍由后台完成。</p>
        </div>
        <div class="permission-card">
          <strong>商城管理员</strong>
          <p>可查看文创管理、周边管理、积分制度和 PC 后台职责说明。</p>
        </div>
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>主题换肤</h2>
        <span>{{ themeStore.currentPreset.name }}</span>
      </div>
      <div class="theme-grid">
        <button
          v-for="preset in themeStore.presets"
          :key="preset.id"
          class="theme-card"
          :class="{ active: themeStore.currentTheme === preset.id }"
          @click="themeStore.setTheme(preset.id)"
        >
          <strong>{{ preset.name }}</strong>
          <p>{{ preset.description }}</p>
        </button>
      </div>
    </section>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useSettingsStore } from '../stores/settings'
import { useThemeStore } from '../stores/theme'

const router = useRouter()
const settingsStore = useSettingsStore()
const themeStore = useThemeStore()
</script>

<style scoped>
.settings-page {
  padding: 20px 16px 120px;
}

.page-head {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr);
  gap: 14px;
  align-items: start;
  margin-bottom: 18px;
}

.back-btn,
.section-card,
.account-card,
.permission-card,
.theme-card {
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  border-radius: 16px;
}

.back-btn {
  height: 40px;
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
.account-current p,
.account-card p,
.permission-card p,
.theme-card p {
  margin: 6px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.7;
}

.section-card {
  padding: 16px;
  margin-bottom: 16px;
}

.section-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  margin-bottom: 12px;
}

.section-head span,
.account-card span {
  color: var(--brand-green);
  font-size: 12px;
  font-weight: 700;
}

.account-current,
.account-card {
  display: flex;
  gap: 12px;
  align-items: center;
}

.account-current {
  padding: 14px;
  border-radius: 16px;
  background: var(--panel-muted);
}

.account-list,
.permission-list,
.theme-grid {
  display: grid;
  gap: 10px;
}

.account-card,
.permission-card,
.theme-card {
  padding: 14px;
  text-align: left;
}

.account-card.active,
.theme-card.active {
  border-color: var(--brand-red);
  background: rgba(159, 47, 36, 0.08);
}

.account-avatar {
  width: 54px;
  height: 54px;
  border-radius: 50%;
  object-fit: cover;
}

.account-avatar.small {
  width: 42px;
  height: 42px;
}

.theme-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
</style>
