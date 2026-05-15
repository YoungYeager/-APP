<template>
  <div class="app-container" :data-theme="currentTheme">
    <router-view class="main-view" />

    <MiniPlayer v-show="!isSingPracticePage" />
    <BottomNav v-show="!isSingPracticePage" />

    <transition name="slide-up">
      <PlayerFullScreen v-if="playerStore.isFullScreen" />
    </transition>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import BottomNav from './components/BottomNav.vue'
import MiniPlayer from './components/MiniPlayer.vue'
import PlayerFullScreen from './views/Player.vue'
import { usePlayerStore } from './stores/player'
import { useThemeStore } from './stores/theme'

const playerStore = usePlayerStore()
const themeStore = useThemeStore()
const route = useRoute()

const currentTheme = computed(() => themeStore.currentTheme)
const isSingPracticePage = computed(() => route.name === 'SingPractice')
</script>

<style scoped>
.app-container {
  width: 100%;
  height: 100vh;
  position: relative;
  background-color: var(--bg-color);
  color: var(--text-main);
  overflow: hidden;
}

.main-view {
  height: calc(100vh - var(--bottom-nav-height));
  overflow-y: auto;
  padding-bottom: 80px;
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: transform 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(100%);
}
</style>
