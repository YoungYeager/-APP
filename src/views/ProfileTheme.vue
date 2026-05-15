<template>
  <div class="theme-page">
    <header class="page-head">
      <button class="back-btn" @click="router.back()">返回</button>
      <div>
        <p class="eyebrow">主题皮肤</p>
        <h1>选择你的戏曲 App 色彩</h1>
        <p>预设几套简雅配色，切换后会适配首页、教学、票务、商城和我的页面。</p>
      </div>
    </header>

    <section class="theme-list">
      <button
        v-for="preset in themeStore.presets"
        :key="preset.id"
        class="theme-card"
        :class="{ active: themeStore.currentTheme === preset.id }"
        @click="themeStore.setTheme(preset.id)"
      >
        <div class="swatches">
          <span v-for="color in preset.colors" :key="color" :style="{ backgroundColor: color }" />
        </div>
        <div>
          <strong>{{ preset.name }}</strong>
          <p>{{ preset.description }}</p>
        </div>
        <span class="status">{{ themeStore.currentTheme === preset.id ? '使用中' : '切换' }}</span>
      </button>
    </section>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useThemeStore } from '../stores/theme'

const router = useRouter()
const themeStore = useThemeStore()
</script>

<style scoped>
.theme-page {
  padding: 20px 16px 120px;
}

.page-head,
.theme-card {
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.page-head {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr);
  gap: 12px;
  align-items: start;
  padding: 16px;
  margin-bottom: 16px;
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
  color: var(--brand-green);
  font-size: 12px;
  font-weight: 700;
}

h1 {
  margin: 0;
  font-size: 24px;
  line-height: 1.35;
}

.page-head p,
.theme-card p {
  margin: 8px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.7;
}

.theme-list {
  display: grid;
  gap: 12px;
}

.theme-card {
  width: 100%;
  padding: 14px;
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr) auto;
  gap: 12px;
  align-items: center;
  text-align: left;
  color: var(--text-main);
}

.theme-card.active {
  border-color: var(--brand-green);
  background: rgba(47, 109, 98, 0.08);
}

.swatches {
  height: 42px;
  border-radius: 999px;
  overflow: hidden;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  border: 1px solid var(--border-color);
}

.swatches span {
  display: block;
}

.status {
  min-height: 30px;
  padding: 0 12px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--panel-muted);
  color: var(--brand-green);
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}
</style>
