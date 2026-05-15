<template>
  <div class="settings-page">
    <header class="page-head">
      <button class="back-btn" @click="router.back()">返回</button>
      <div>
        <h1>设置</h1>
        <p>主题、缓存、账号与帮助中心</p>
      </div>
    </header>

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
          <div class="theme-swatches" :data-theme-preview="preset.id">
            <span></span>
            <span></span>
            <span></span>
          </div>
          <strong>{{ preset.name }}</strong>
          <p>{{ preset.description }}</p>
        </button>
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>缓存管理</h2>
        <span>{{ cacheSummary }}</span>
      </div>
      <div class="list-block">
        <div class="setting-row">
          <div>
            <strong>清理缓存垃圾</strong>
            <p>清除最近播放、发布草稿和演示动态等临时数据。</p>
          </div>
          <button class="action-btn" @click="handleClearCache">立即清理</button>
        </div>
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>账号与安全</h2>
        <span>{{ settingsStore.currentAccount.role }}</span>
      </div>
      <div class="account-current">
        <img :src="settingsStore.currentAccount.avatar" :alt="settingsStore.currentAccount.name" class="account-avatar" />
        <div>
          <strong>{{ settingsStore.currentAccount.name }}</strong>
          <p>{{ settingsStore.currentAccount.role }}</p>
        </div>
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
            <p>{{ account.role }}</p>
          </div>
        </button>
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>帮助与反馈</h2>
        <span>常见支持入口</span>
      </div>
      <div class="list-block">
        <button class="setting-link" @click="showHelp">
          <div>
            <strong>帮助中心</strong>
            <p>查看跟唱、发布、票务和社区常见问题。</p>
          </div>
          <span>查看</span>
        </button>
        <button class="setting-link" @click="showFeedback">
          <div>
            <strong>意见反馈</strong>
            <p>提交产品建议、体验问题和功能诉求。</p>
          </div>
          <span>填写</span>
        </button>
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>关于 APP</h2>
        <span>版本信息</span>
      </div>
      <div class="about-block">
        <strong>{{ settingsStore.appName }}</strong>
        <p>
          面向戏曲学习、跟唱练习、票务联动与社区分享的综合原型应用，强调传统戏曲内容的现代化体验。
        </p>
        <span>版本 {{ settingsStore.appVersion }}</span>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useThemeStore } from '../stores/theme'
import { useSettingsStore } from '../stores/settings'
import { usePlayerStore } from '../stores/player'
import { usePublishStore } from '../stores/publish'
import { useSocialStore } from '../stores/social'

const router = useRouter()
const themeStore = useThemeStore()
const settingsStore = useSettingsStore()
const playerStore = usePlayerStore()
const publishStore = usePublishStore()
const socialStore = useSocialStore()

const cacheSummary = computed(() => {
  const recent = playerStore.recentPlayLog.length
  const drafts = publishStore.drafts.length
  const moments = socialStore.myMoments.length
  const total = recent + drafts + moments
  return total ? `${total} 项临时数据` : '缓存已很干净'
})

const handleClearCache = () => {
  playerStore.clearRecentPlays()
  publishStore.clearDrafts()
  socialStore.clearMoments()
  alert('已清理最近播放、发布草稿和演示动态缓存。')
}

const showHelp = () => {
  alert('帮助中心：\n1. 跟唱页可点击歌词定位\n2. 发布页支持草稿识别\n3. 票务页可查看订单与积分')
}

const showFeedback = () => {
  alert('反馈入口已开启：\n你可以在社区页继续提交产品建议与体验问题。')
}
</script>

<style scoped>
.settings-page {
  padding: 20px 16px 120px;
}

.page-head {
  display: grid;
  grid-template-columns: 72px 1fr;
  gap: 14px;
  align-items: start;
  margin-bottom: 18px;
}

.back-btn,
.action-btn,
.setting-link,
.theme-card,
.account-card {
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.back-btn {
  height: 42px;
  border-radius: 999px;
  color: var(--text-main);
}

.page-head h1 {
  margin: 0;
  font-size: 24px;
}

.page-head p {
  margin: 6px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
}

.section-card {
  margin-bottom: 16px;
  padding: 16px;
  border-radius: 18px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.section-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.section-head h2 {
  margin: 0;
  font-size: 18px;
}

.section-head span,
.about-block span {
  color: var(--text-secondary);
  font-size: 12px;
}

.theme-grid,
.account-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.theme-card {
  padding: 14px;
  border-radius: 16px;
  text-align: left;
  transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
}

.theme-card.active,
.account-card.active {
  border-color: var(--primary-color);
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.08);
  transform: translateY(-1px);
}

.theme-card strong,
.account-card strong,
.setting-row strong,
.setting-link strong,
.about-block strong {
  display: block;
  font-size: 15px;
}

.theme-card p,
.setting-row p,
.setting-link p,
.account-card p,
.about-block p {
  margin: 6px 0 0;
  color: var(--text-secondary);
  font-size: 12px;
  line-height: 1.6;
}

.theme-swatches {
  height: 58px;
  border-radius: 14px;
  padding: 10px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.theme-swatches span {
  flex: 1;
  height: 100%;
  border-radius: 10px;
  opacity: 0.96;
}

.theme-swatches[data-theme-preview='light'] { background: #f6efe8; }
.theme-swatches[data-theme-preview='light'] span:nth-child(1) { background: #9f2f24; }
.theme-swatches[data-theme-preview='light'] span:nth-child(2) { background: #c79a5d; }
.theme-swatches[data-theme-preview='light'] span:nth-child(3) { background: #fffaf6; }
.theme-swatches[data-theme-preview='dark'] { background: #171110; }
.theme-swatches[data-theme-preview='dark'] span:nth-child(1) { background: #b94e40; }
.theme-swatches[data-theme-preview='dark'] span:nth-child(2) { background: #d4a76a; }
.theme-swatches[data-theme-preview='dark'] span:nth-child(3) { background: #291f1d; }
.theme-swatches[data-theme-preview='opera-blue'] { background: #edf4fa; }
.theme-swatches[data-theme-preview='opera-blue'] span:nth-child(1) { background: #2d5b88; }
.theme-swatches[data-theme-preview='opera-blue'] span:nth-child(2) { background: #86b6dc; }
.theme-swatches[data-theme-preview='opera-blue'] span:nth-child(3) { background: #f8fbff; }
.theme-swatches[data-theme-preview='jade'] { background: #f1f7f3; }
.theme-swatches[data-theme-preview='jade'] span:nth-child(1) { background: #2f7868; }
.theme-swatches[data-theme-preview='jade'] span:nth-child(2) { background: #8fbc9d; }
.theme-swatches[data-theme-preview='jade'] span:nth-child(3) { background: #fbfefb; }
.theme-swatches[data-theme-preview='plum'] { background: #fbf3f6; }
.theme-swatches[data-theme-preview='plum'] span:nth-child(1) { background: #a24d6f; }
.theme-swatches[data-theme-preview='plum'] span:nth-child(2) { background: #d9a7bc; }
.theme-swatches[data-theme-preview='plum'] span:nth-child(3) { background: #fffafd; }

.list-block {
  display: grid;
  gap: 10px;
}

.setting-row,
.setting-link,
.about-block,
.account-current,
.account-card {
  padding: 14px;
  border-radius: 16px;
}

.setting-row,
.account-current {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  background: var(--panel-muted);
}

.action-btn {
  min-width: 88px;
  height: 38px;
  border-radius: 999px;
  color: var(--text-main);
}

.account-current {
  margin-bottom: 10px;
}

.account-list {
  grid-template-columns: 1fr;
}

.account-card {
  display: flex;
  align-items: center;
  gap: 12px;
  text-align: left;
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

.setting-link {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  text-align: left;
}

.setting-link span {
  color: var(--primary-color);
  font-size: 12px;
  font-weight: 700;
}
</style>
