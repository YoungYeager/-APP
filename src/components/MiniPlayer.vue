<template>
  <div
    class="mini-player glass-effect"
    v-if="currentTrack"
    :class="{ hidden: playerStore.isFullScreen }"
    @click="openFullScreen"
  >
    <div class="cover-wrapper">
      <img :src="currentTrack.cover" class="cover" :class="{ 'rotating': isPlaying }" />
    </div>
    
    <div class="info">
      <div class="title">{{ currentTrack.title }}</div>
      <div class="artist">{{ currentTrack.artist }}</div>
    </div>
    
    <div class="controls" @click.stop>
      <button class="btn" @click="playerStore.togglePlay">
        <PauseIcon v-if="isPlaying" class="icon" />
        <PlayIcon v-else class="icon" />
      </button>
    </div>

    <audio
      v-if="currentTrack.mediaType === 'audio'"
      ref="mediaRef"
      :src="currentMediaUrl"
      preload="metadata"
      style="display: none;"
      @loadedmetadata="handleLoadedMetadata"
      @timeupdate="handleTimeUpdate"
    ></audio>
    <video
      v-else
      ref="mediaRef"
      :src="currentMediaUrl"
      preload="metadata"
      style="display: none;"
      @loadedmetadata="handleLoadedMetadata"
      @timeupdate="handleTimeUpdate"
    ></video>
  </div>
</template>

<script setup>
import { usePlayerStore } from '../stores/player'
import { computed, nextTick, ref, watch } from 'vue'
import { Play as PlayIcon, Pause as PauseIcon } from 'lucide-vue-next'

const playerStore = usePlayerStore()
const currentTrack = computed(() => playerStore.currentTrack)
const isPlaying = computed(() => playerStore.isPlaying)
const currentMediaUrl = computed(() => playerStore.getTrackMediaUrl(currentTrack.value))
const mediaRef = ref(null)

const openFullScreen = () => {
  playerStore.toggleFullScreen()
}

const handleLoadedMetadata = (event) => {
  if (event.target.duration && Number.isFinite(event.target.duration)) {
    playerStore.duration = Math.floor(event.target.duration)
  }
}

const handleTimeUpdate = (event) => {
  playerStore.currentTime = event.target.currentTime
}

watch(
  () => currentTrack.value?.id,
  async () => {
    await nextTick()
    if (!mediaRef.value) {
      return
    }
    mediaRef.value.volume = playerStore.volume
    mediaRef.value.currentTime = 0
    if (playerStore.isPlaying) {
      mediaRef.value.play().catch(() => {
        playerStore.isPlaying = false
      })
    }
  },
  { immediate: true }
)

watch(
  () => currentMediaUrl.value,
  async () => {
    await nextTick()
    if (!mediaRef.value) {
      return
    }
    const keepTime = Number(playerStore.currentTime || 0)
    mediaRef.value.currentTime = keepTime
    if (playerStore.isPlaying) {
      mediaRef.value.play().catch(() => {
        playerStore.isPlaying = false
      })
    }
  }
)

watch(
  () => playerStore.isPlaying,
  async (playing) => {
    await nextTick()
    if (!mediaRef.value) {
      return
    }
    if (playing) {
      mediaRef.value.play().catch(() => {
        playerStore.isPlaying = false
      })
      return
    }
    mediaRef.value.pause()
  }
)

watch(
  () => playerStore.currentTime,
  (nextTime) => {
    if (!mediaRef.value) {
      return
    }
    // 避免拖动进度条时 UI 与媒体时间不同步。
    if (Math.abs(mediaRef.value.currentTime - nextTime) > 0.8) {
      mediaRef.value.currentTime = nextTime
    }
  }
)

watch(
  () => playerStore.volume,
  (nextVolume) => {
    if (!mediaRef.value) {
      return
    }
    mediaRef.value.volume = nextVolume
  },
  { immediate: true }
)
</script>

<style scoped>
.mini-player {
  position: fixed;
  bottom: var(--bottom-nav-height);
  left: 0;
  width: 100%;
  height: var(--mini-player-height);
  background: var(--player-bg);
  display: flex;
  align-items: center;
  padding: 0 16px;
  box-shadow: 0 -2px 10px rgba(0,0,0,0.05);
  z-index: 99;
  cursor: pointer;
  border-top: 1px solid var(--glass-border);
}

.mini-player.hidden {
  opacity: 0;
  pointer-events: none;
}

.cover-wrapper {
  position: relative;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  overflow: hidden;
  margin-right: 12px;
  box-shadow: 0 4px 8px rgba(0,0,0,0.2);
}

.cover {
  width: 100%;
  height: 100%;
  object-fit: cover;
  animation-play-state: paused;
}

.rotating {
  animation: spin 10s linear infinite;
}

@keyframes spin {
  100% { transform: rotate(360deg); }
}

.info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
}

.title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-main);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.artist {
  font-size: 12px;
  color: var(--text-secondary);
  margin-top: 2px;
}

.controls {
  display: flex;
  align-items: center;
}

.btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: var(--text-main);
}

.icon {
  width: 24px;
  height: 24px;
}
</style>
