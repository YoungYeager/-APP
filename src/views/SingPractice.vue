<template>
  <div v-if="track && session" class="sing-page">
    <div class="sing-bg" :style="{ backgroundImage: `url(${track.cover})` }"></div>
    <div class="sing-mask"></div>

    <header class="top-bar">
      <button class="circle-btn" @click="handleBack">返回</button>
      <div class="title-box">
        <strong>{{ track.title }}</strong>
        <span>{{ track.artist }} · 跟唱模式</span>
      </div>
      <button class="circle-btn ghost" @click="goResult" :disabled="phase !== 'finished'">结果</button>
    </header>

    <main class="main-stage">
      <section v-if="currentSegment" class="segment-hero top-score-panel">
        <div class="score-panel-head integrated-head">
          <strong>段落评分</strong>
          <span>实时更新</span>
        </div>
        <div class="score-strip integrated-strip">
          <div v-for="item in session.segments" :key="item.id" class="score-pill">
            <span>{{ item.name }}</span>
            <strong v-if="session.segmentScores[item.id]">
              {{ session.segmentScores[item.id].grade }} {{ session.segmentScores[item.id].average }}
            </strong>
            <strong v-else>待评</strong>
          </div>
        </div>

        <div class="segment-divider"></div>

        <div class="segment-top">
          <span class="badge warm">当前段落</span>
          <span class="segment-name">{{ currentSegment.name }} · {{ currentSegment.role }}</span>
        </div>
        <p class="segment-lyric">{{ currentSegment.lyricText || '当前段落暂无歌词' }}</p>

        <div class="quick-row">
          <button class="chip" :class="{ active: bgmMode === 'original' }" @click="setBgmMode('original')">原唱</button>
          <button class="chip" :class="{ active: bgmMode === 'accompaniment' }" @click="setBgmMode('accompaniment')">
            伴奏
          </button>
          <button class="chip" @click="goPrevSegment">上一段</button>
          <button class="chip" @click="goNextSegment">下一段</button>
        </div>

        <div class="segment-progress">
          <div class="time-row">
            <span>{{ formatTime(currentSegment.start) }} - {{ formatTime(currentSegment.end) }}</span>
            <span>剩余 {{ formatTime(segmentRemaining) }}</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" :style="{ width: `${segmentPercent}%` }"></div>
          </div>
        </div>
      </section>

      <section class="lyrics-stage">
        <div class="lyrics-window" ref="lyricsContainerRef">
          <div
            v-for="(line, index) in track.lyrics"
            :key="`${track.id}-${index}`"
            :ref="(el) => setLyricLineRef(el, index)"
            class="lyric-line"
            :class="{ active: index === currentLyricIndex, nearby: Math.abs(index - currentLyricIndex) <= 1 }"
            @click="seekToLyric(line.time)"
          >
            {{ line.text }}
          </div>
        </div>
      </section>

      <section class="status-panel">
        <div class="status-main">
          <strong v-if="phase === 'ready'">准备开唱</strong>
          <strong v-else-if="phase === 'countdown'">倒计时 {{ countdown }}</strong>
          <strong v-else-if="phase === 'recording'">正在录唱</strong>
          <strong v-else-if="phase === 'paused'">已暂停</strong>
          <strong v-else>录唱完成</strong>

          <p v-if="phase === 'ready'">点击开始后会先预听，再进入录音。</p>
          <p v-else-if="phase === 'countdown'">把节奏和气口对准当前唱句。</p>
          <p v-else-if="phase === 'recording'">
            {{
              usingMockRecording
                ? '当前处于演示录唱模式，系统会模拟录音并逐段给出评分。'
                : '系统会按段落自动推进，并逐段生成评分。'
            }}
          </p>
          <p v-else-if="phase === 'paused'">你可以继续、重录，或者直接结束本次录唱。</p>
          <p v-else>可以查看评分结果，也可以回听录音后再发布。</p>
        </div>

        <transition name="fade-pop">
          <div v-if="liveFeedback" class="live-feedback">
            <span class="feedback-grade">{{ liveFeedback.grade }}</span>
            <div class="feedback-copy">
              <strong>{{ liveFeedback.name }}</strong>
              <span>{{ liveFeedback.label }}</span>
            </div>
          </div>
        </transition>

        <div v-if="usingMockRecording" class="mock-tip">
          当前浏览器没有可用麦克风权限，已自动切换为原型演示模式。
        </div>
      </section>
    </main>

    <footer class="control-dock">
      <div class="transport">
        <button
          class="icon-control"
          :class="{ playing: playerStore.isPlaying }"
          :aria-label="playerStore.isPlaying ? '暂停' : '播放'"
          :disabled="phase === 'countdown'"
          @click="toggleAccompaniment"
        >
          <span class="play-icon" aria-hidden="true"></span>
        </button>
        <div class="transport-meta">
          <span class="transport-mode">{{ bgmMode === 'accompaniment' ? '伴奏轨' : '原唱轨' }}</span>
          <span>{{ formatTime(playerStore.currentTime) }} / {{ formatTime(playerStore.duration) }}</span>
        </div>
      </div>

      <input
        v-model.number="seekValue"
        class="seek-slider"
        type="range"
        min="0"
        :max="Math.max(1, playerStore.duration)"
        step="0.1"
        :disabled="phase === 'countdown'"
      />

      <div class="record-actions">
        <button v-if="phase === 'ready' || phase === 'finished'" class="primary-btn large" @click="startWithCountdown">
          {{ phase === 'finished' ? '再录一次' : '开始跟唱' }}
        </button>
        <button v-else-if="phase === 'countdown'" class="ghost-btn large" disabled>准备中 {{ countdown }}s</button>

        <template v-else-if="phase === 'recording'">
          <button class="ghost-btn" @click="pauseRecording">暂停</button>
          <button class="ghost-btn" @click="restartRecording">重录</button>
          <button class="primary-btn" @click="finishRecording">结束</button>
        </template>

        <template v-else-if="phase === 'paused'">
          <button class="ghost-btn" @click="resumeRecording">继续</button>
          <button class="ghost-btn" @click="restartRecording">重录</button>
          <button class="primary-btn" @click="finishRecording">结束</button>
        </template>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePlayerStore } from '../stores/player'
import { useSingStore } from '../stores/sing'

const route = useRoute()
const router = useRouter()
const playerStore = usePlayerStore()
const singStore = useSingStore()

const trackId = Number(route.params.trackId)
const track = computed(() => playerStore.mockOperaList.find((item) => item.id === trackId) || null)

if (track.value) {
  playerStore.playTrack(track.value)
  playerStore.setPlayingMode('sing')
  playerStore.setPlaybackLock('sing-practice', track.value.id)
  playerStore.isPlaying = false
  playerStore.setSingBgmMode('original')
}

const resumeSession = singStore.sessions.find(
  (item) => item.id === singStore.currentSessionId && item.trackId === trackId && item.status !== 'finished'
)
const sessionToUse = resumeSession || (track.value ? singStore.createSession(track.value) : null)
if (sessionToUse) {
  singStore.setCurrentSession(sessionToUse.id)
  const targetSegmentId = String(route.query.segmentId || playerStore.selectedSegmentId || '')
  const targetSegment = sessionToUse.segments.find((item) => item.id === targetSegmentId)
  if (targetSegment) {
    singStore.setCurrentSegment(sessionToUse.id, targetSegment.id)
    playerStore.currentTime = Number(targetSegment.start || 0)
  }
}

const session = computed(() => singStore.currentSession)
const phase = ref('ready')
const countdown = ref(3)
const bgmMode = ref('original')
const mediaRecorder = ref(null)
const mediaStream = ref(null)
const audioChunks = ref([])
const currentLyricIndex = ref(0)
const lyricsContainerRef = ref(null)
const lyricLineRefs = ref([])
const liveFeedback = ref(null)
const usingMockRecording = ref(false)

let liveFeedbackTimer = null
let countdownTimer = null
let mockRecordingTimer = null

const currentSegment = computed(() => {
  if (!session.value) return null
  return session.value.segments.find((item) => item.id === session.value.currentSegmentId) || session.value.segments[0]
})

const segmentElapsed = computed(() => {
  if (!currentSegment.value) return 0
  const start = Number(currentSegment.value.start || 0)
  const end = Number(currentSegment.value.end || start)
  const now = Number(playerStore.currentTime || 0)
  const duration = Math.max(0, end - start)
  if (!duration) return 0
  return Math.min(duration, Math.max(0, now - start))
})

const segmentRemaining = computed(() => {
  if (!currentSegment.value) return 0
  const start = Number(currentSegment.value.start || 0)
  const end = Number(currentSegment.value.end || start)
  const now = Number(playerStore.currentTime || 0)
  return Math.max(0, end - Math.max(start, now))
})

const segmentPercent = computed(() => {
  if (!currentSegment.value) return 0
  const total = Math.max(0, Number(currentSegment.value.end || 0) - Number(currentSegment.value.start || 0))
  if (!total) return 0
  return Math.min(100, Math.max(0, (segmentElapsed.value / total) * 100))
})

const seekValue = computed({
  get: () => Number(playerStore.currentTime || 0),
  set: (value) => {
    const parsed = Number(value)
    if (Number.isFinite(parsed)) {
      playerStore.currentTime = Math.max(0, parsed)
    }
  }
})

const formatTime = (seconds = 0) => {
  const total = Math.max(0, Math.floor(seconds))
  const mm = String(Math.floor(total / 60)).padStart(2, '0')
  const ss = String(total % 60).padStart(2, '0')
  return `${mm}:${ss}`
}

const setBgmMode = (mode) => {
  bgmMode.value = mode === 'accompaniment' ? 'accompaniment' : 'original'
  playerStore.setSingBgmMode(bgmMode.value)
}

const setLyricLineRef = (element, index) => {
  lyricLineRefs.value[index] = element
}

const updateLyricIndex = () => {
  const lyrics = track.value?.lyrics || []
  const nextIndex = lyrics.findIndex(
    (line, index) =>
      line.time <= playerStore.currentTime &&
      (index === lyrics.length - 1 || lyrics[index + 1].time > playerStore.currentTime)
  )
  currentLyricIndex.value = nextIndex === -1 ? 0 : nextIndex
}

const scrollToActiveLyric = () => {
  const active = lyricLineRefs.value[currentLyricIndex.value]
  if (!active || !lyricsContainerRef.value) return
  active.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

const syncSegmentByCurrentTime = () => {
  if (!session.value?.segments?.length) return
  const list = session.value.segments
  const now = Number(playerStore.currentTime || 0)
  const last = list[list.length - 1]
  const target = list.find((item) => now >= item.start && now < item.end) || (now >= last.end ? last : list[0])
  if (target && target.id !== session.value.currentSegmentId) {
    singStore.setCurrentSegment(session.value.id, target.id)
  }
}

const seekToLyric = (time) => {
  if (phase.value === 'recording' || phase.value === 'countdown') return
  playerStore.currentTime = Math.max(0, Number(time || 0))
  syncSegmentByCurrentTime()
}

const jumpToSegmentStart = () => {
  if (!currentSegment.value) return
  playerStore.currentTime = Number(currentSegment.value.start || 0)
  updateLyricIndex()
  scrollToActiveLyric()
}

const goPrevSegment = () => {
  if (!session.value?.segments?.length) return
  const list = session.value.segments
  const currentIndex = list.findIndex((item) => item.id === session.value.currentSegmentId)
  const target = currentIndex <= 0 ? list[list.length - 1] : list[currentIndex - 1]
  singStore.setCurrentSegment(session.value.id, target.id)
  jumpToSegmentStart()
}

const goNextSegment = () => {
  if (!session.value?.segments?.length) return
  const list = session.value.segments
  const currentIndex = list.findIndex((item) => item.id === session.value.currentSegmentId)
  const target = currentIndex === -1 || currentIndex === list.length - 1 ? list[0] : list[currentIndex + 1]
  singStore.setCurrentSegment(session.value.id, target.id)
  jumpToSegmentStart()
}

const feedbackLabelFromScore = (average) => {
  if (average >= 90) return '咬字、节奏都很稳'
  if (average >= 80) return '状态很好，继续保持'
  if (average >= 70) return '节奏基本对上了'
  return '可以再练一遍这一句'
}

const showLiveFeedback = (segment, score) => {
  if (!segment || !score) return
  if (liveFeedbackTimer) clearTimeout(liveFeedbackTimer)
  liveFeedback.value = {
    name: segment.name,
    grade: score.grade,
    label: feedbackLabelFromScore(score.average)
  }
  liveFeedbackTimer = setTimeout(() => {
    liveFeedback.value = null
    liveFeedbackTimer = null
  }, 1800)
}

const createMockAudioDataUrl = () => {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="640" height="220" viewBox="0 0 640 220">
    <rect width="640" height="220" rx="24" fill="#1a1417"/>
    <text x="320" y="88" text-anchor="middle" font-size="28" fill="#ffe6bf" font-family="Arial, sans-serif">演示录唱</text>
    <text x="320" y="126" text-anchor="middle" font-size="18" fill="#c9b7a4" font-family="Arial, sans-serif">当前环境未启用麦克风，已自动切换到原型演示模式</text>
  </svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

const stopMockRecordingPlayback = () => {
  if (mockRecordingTimer) {
    clearInterval(mockRecordingTimer)
    mockRecordingTimer = null
  }
}

const startMockRecordingPlayback = () => {
  stopMockRecordingPlayback()
  mockRecordingTimer = setInterval(() => {
    if (phase.value !== 'recording') return
    playerStore.currentTime += 0.25
    if (playerStore.currentTime >= playerStore.duration) {
      finishRecording()
    }
  }, 250)
}

const getPrerollStart = (anchorTime) => {
  const safeAnchor = Math.max(0, Number(anchorTime || 0))
  const prerollSeconds = Math.min(3, safeAnchor)
  return {
    safeAnchor,
    prerollStart: Math.max(0, safeAnchor - prerollSeconds)
  }
}

const toggleAccompaniment = () => {
  if (phase.value === 'recording') {
    pauseRecording()
    return
  }
  if (phase.value === 'paused') {
    resumeRecording()
    return
  }
  playerStore.togglePlay()
}

const beginCountdown = ({ anchorTime, onFinish }) => {
  const { safeAnchor, prerollStart } = getPrerollStart(anchorTime)
  playerStore.currentTime = prerollStart
  playerStore.isPlaying = true
  phase.value = 'countdown'
  countdown.value = 3
  singStore.updateSessionStatus(session.value.id, 'countdown')

  if (countdownTimer) clearInterval(countdownTimer)
  countdownTimer = setInterval(() => {
    countdown.value -= 1
    if (countdown.value > 0) return
    clearInterval(countdownTimer)
    countdownTimer = null
    onFinish?.(safeAnchor)
  }, 1000)
}

const ensureRecorder = async () => {
  if (mediaRecorder.value) return
  if (!navigator?.mediaDevices?.getUserMedia) {
    throw new Error('UNSUPPORTED_MEDIA_DEVICES')
  }

  mediaStream.value = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true
    }
  })

  if (typeof MediaRecorder === 'undefined') {
    throw new Error('UNSUPPORTED_MEDIA_RECORDER')
  }

  mediaRecorder.value = new MediaRecorder(mediaStream.value)
  mediaRecorder.value.ondataavailable = (event) => {
    if (event.data?.size) {
      audioChunks.value.push(event.data)
    }
  }
}

const startWithCountdown = async () => {
  const anchorTime = Math.max(currentSegment.value?.start || 0, playerStore.currentTime || 0)
  try {
    await ensureRecorder()
    usingMockRecording.value = false
    beginCountdown({
      anchorTime,
      onFinish: (safeAnchor) => {
        playerStore.currentTime = safeAnchor
        playerStore.isPlaying = true
        mediaRecorder.value.start()
        phase.value = 'recording'
        singStore.updateSessionStatus(session.value.id, 'recording')
      }
    })
  } catch {
    usingMockRecording.value = true
    beginCountdown({
      anchorTime,
      onFinish: (safeAnchor) => {
        playerStore.currentTime = safeAnchor
        playerStore.isPlaying = true
        phase.value = 'recording'
        singStore.updateSessionStatus(session.value.id, 'recording')
        startMockRecordingPlayback()
      }
    })
  }
}

const pauseRecording = () => {
  if (usingMockRecording.value) {
    stopMockRecordingPlayback()
    playerStore.isPlaying = false
    phase.value = 'paused'
    singStore.updateSessionStatus(session.value.id, 'paused')
    return
  }
  if (!mediaRecorder.value || mediaRecorder.value.state !== 'recording') return
  mediaRecorder.value.pause()
  playerStore.isPlaying = false
  phase.value = 'paused'
  singStore.updateSessionStatus(session.value.id, 'paused')
}

const resumeRecording = () => {
  const anchorTime = Number(playerStore.currentTime || 0)
  if (usingMockRecording.value) {
    beginCountdown({
      anchorTime,
      onFinish: (safeAnchor) => {
        playerStore.currentTime = safeAnchor
        playerStore.isPlaying = true
        phase.value = 'recording'
        singStore.updateSessionStatus(session.value.id, 'recording')
        startMockRecordingPlayback()
      }
    })
    return
  }
  if (!mediaRecorder.value || mediaRecorder.value.state !== 'paused') return
  beginCountdown({
    anchorTime,
    onFinish: (safeAnchor) => {
      playerStore.currentTime = safeAnchor
      playerStore.isPlaying = true
      mediaRecorder.value.resume()
      phase.value = 'recording'
      singStore.updateSessionStatus(session.value.id, 'recording')
    }
  })
}

const restartRecording = async () => {
  if (!session.value) return
  if (countdownTimer) {
    clearInterval(countdownTimer)
    countdownTimer = null
  }
  stopMockRecordingPlayback()

  if (!usingMockRecording.value && (mediaRecorder.value?.state === 'recording' || mediaRecorder.value?.state === 'paused')) {
    mediaRecorder.value.stop()
    await new Promise((resolve) => setTimeout(resolve, 80))
  }

  audioChunks.value = []
  session.value.segmentScores = {}
  session.value.overallScore = 0
  session.value.overallGrade = 'C'
  const firstSegmentId = session.value.segments?.[0]?.id || ''
  singStore.setCurrentSegment(session.value.id, firstSegmentId)
  playerStore.currentTime = Number(session.value.segments?.[0]?.start || 0)
  phase.value = 'ready'
  singStore.updateSessionStatus(session.value.id, 'ready')

  await startWithCountdown()
}

const finalizeAudio = () => {
  if (usingMockRecording.value) {
    singStore.attachSessionAudio(session.value.id, createMockAudioDataUrl(), 'image/svg+xml')
    return
  }
  const blob = new Blob(audioChunks.value, { type: mediaRecorder.value?.mimeType || 'audio/webm' })
  const audioUrl = URL.createObjectURL(blob)
  singStore.attachSessionAudio(session.value.id, audioUrl, mediaRecorder.value?.mimeType || 'audio/webm')
}

const scoreAllSegments = () => {
  session.value.segments.forEach((item) => {
    singStore.evaluateSegment(session.value.id, item.id)
  })
  singStore.finishSession(session.value.id)
}

const finishRecording = () => {
  if (!usingMockRecording.value && !mediaRecorder.value) return
  stopMockRecordingPlayback()
  if (!usingMockRecording.value && mediaRecorder.value.state !== 'inactive') {
    mediaRecorder.value.stop()
  }
  playerStore.isPlaying = false
  phase.value = 'finished'
  singStore.updateSessionStatus(session.value.id, 'finished')
  setTimeout(() => {
    finalizeAudio()
    scoreAllSegments()
  }, 200)
}

const goResult = () => {
  if (session.value?.id) {
    router.push(`/sing-result/${session.value.id}`)
  }
}

const abortPractice = () => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
    countdownTimer = null
  }
  if (liveFeedbackTimer) {
    clearTimeout(liveFeedbackTimer)
    liveFeedbackTimer = null
  }
  stopMockRecordingPlayback()
  if (mediaRecorder.value?.state === 'recording' || mediaRecorder.value?.state === 'paused') {
    try {
      mediaRecorder.value.stop()
    } catch {
      /* ignore */
    }
  }
  mediaStream.value?.getTracks()?.forEach((item) => item.stop())
  playerStore.isPlaying = false
  playerStore.currentTime = 0
  playerStore.setSingBgmMode('original')
  playerStore.setPlaybackLock('none', null)
  singStore.updateSessionStatus(session.value.id, 'aborted')
}

const handleBack = () => {
  if (phase.value === 'recording' || phase.value === 'paused' || phase.value === 'countdown') {
    const confirmed = window.confirm('当前跟唱仍在进行中，返回会结束录制并停止伴奏，确认返回吗？')
    if (!confirmed) return
  }
  abortPractice()
  router.back()
}

onBeforeUnmount(() => {
  if (countdownTimer) clearInterval(countdownTimer)
  if (liveFeedbackTimer) clearTimeout(liveFeedbackTimer)
  stopMockRecordingPlayback()
  mediaStream.value?.getTracks()?.forEach((item) => item.stop())
  playerStore.isPlaying = false
  playerStore.currentTime = 0
  playerStore.setSingBgmMode('original')
  playerStore.setPlaybackLock('none', null)
})

watch(
  () => playerStore.currentTime,
  () => {
    updateLyricIndex()
    scrollToActiveLyric()

    if (phase.value !== 'recording') {
      syncSegmentByCurrentTime()
      return
    }

    if (currentSegment.value && playerStore.currentTime >= currentSegment.value.end) {
      const score = singStore.evaluateSegment(session.value.id, currentSegment.value.id)
      showLiveFeedback(currentSegment.value, score)
      goNextSegment()
    }
  },
  { immediate: true }
)
</script>

<style scoped>
.sing-page {
  position: relative;
  min-height: 100vh;
  padding: 0 0 0;
  color: #fff;
  background: linear-gradient(180deg, #1f1210, #42231f 60%, #140e12);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.sing-bg,
.sing-mask {
  position: absolute;
  inset: 0;
}

.sing-bg {
  background-size: cover;
  background-position: center;
  filter: blur(36px) saturate(1.2);
  opacity: 0.26;
}

.sing-mask {
  background: linear-gradient(180deg, rgba(8, 8, 12, 0.24), rgba(8, 8, 12, 0.82));
}

.top-bar,
.main-stage,
.control-dock {
  position: relative;
  z-index: 1;
}

.top-bar {
  padding: 18px 16px 10px;
  display: grid;
  grid-template-columns: 56px 1fr 56px;
  gap: 10px;
  align-items: center;
}

.circle-btn {
  height: 34px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  font-size: 12px;
}

.circle-btn.ghost:disabled {
  opacity: 0.5;
}

.title-box {
  text-align: center;
  min-width: 0;
}

.title-box strong,
.title-box span {
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.title-box strong {
  font-size: 16px;
}

.title-box span {
  margin-top: 4px;
  color: rgba(255, 255, 255, 0.72);
  font-size: 12px;
}

.main-stage {
  padding: 8px 16px 0;
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding-bottom: 420px;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
  touch-action: pan-y;
}

.segment-hero,
.status-panel,
.score-panel {
  border-radius: 20px;
  padding: 14px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(14px);
}

.segment-hero {
  margin-top: 6px;
}

.segment-top,
.time-row,
.transport,
.score-strip {
  display: flex;
  align-items: center;
}

.segment-top,
.time-row,
.transport {
  justify-content: space-between;
  gap: 10px;
}

.badge,
.chip,
.score-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.badge {
  height: 26px;
  padding: 0 10px;
  border-radius: 999px;
  font-size: 11px;
}

.badge.warm {
  background: rgba(255, 209, 153, 0.18);
  color: #ffdcb3;
}

.segment-name {
  color: rgba(255, 255, 255, 0.84);
  font-size: 13px;
}

.segment-lyric {
  margin: 10px 0 0;
  font-size: 15px;
  line-height: 1.7;
  color: #fff0dc;
}

.quick-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.chip {
  height: 32px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.78);
  font-size: 12px;
}

.chip.active {
  background: rgba(255, 214, 164, 0.18);
  color: #ffe6bf;
}

.segment-progress {
  margin-top: 12px;
}

.time-row {
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
}

.progress-track {
  margin-top: 8px;
  height: 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #ffb986, #ffe6bf);
}

.lyrics-stage {
  min-height: 280px;
  margin-top: 14px;
}

.lyrics-window {
  height: 100%;
  overflow-y: auto;
  text-align: center;
  padding: 20px 8px 36px;
  scrollbar-width: none;
}

.lyrics-window::-webkit-scrollbar {
  display: none;
}

.lyric-line {
  margin: 14px 0;
  color: rgba(255, 255, 255, 0.34);
  font-size: 16px;
  line-height: 1.8;
  transition: all 0.22s ease;
}

.lyric-line.nearby {
  color: rgba(255, 255, 255, 0.62);
}

.lyric-line.active {
  color: #fff3df;
  font-size: 25px;
  font-weight: 700;
}

.status-panel {
  margin-top: 8px;
  margin-bottom: 20px;
}

.status-main strong {
  display: block;
  font-size: 18px;
}

.status-main p {
  margin: 6px 0 0;
  color: rgba(255, 255, 255, 0.72);
  font-size: 13px;
  line-height: 1.6;
}

.live-feedback {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 12px;
  padding: 12px;
  border-radius: 16px;
  background: rgba(255, 214, 164, 0.12);
  border: 1px solid rgba(255, 214, 164, 0.18);
}

.feedback-grade {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(180deg, #fff1dd, #ffd5a4);
  color: #5a2b1a;
  font-size: 18px;
  font-weight: 800;
}

.feedback-copy {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.feedback-copy strong {
  font-size: 14px;
  color: #fff2dd;
}

.feedback-copy span {
  color: rgba(255, 255, 255, 0.72);
  font-size: 12px;
}

.mock-tip {
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 14px;
  background: rgba(96, 165, 250, 0.14);
  border: 1px solid rgba(96, 165, 250, 0.22);
  color: #d7e8ff;
  font-size: 12px;
  line-height: 1.6;
}

.top-score-panel {
  margin-top: 10px;
}

.integrated-head {
  margin-bottom: 12px;
}

.integrated-strip {
  margin-top: 0;
}

.segment-divider {
  height: 1px;
  margin: 14px 0;
  background: rgba(255, 255, 255, 0.08);
}

.score-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
}

.score-panel-head strong {
  font-size: 16px;
  color: #fff2dd;
}

.score-panel-head span {
  color: rgba(255, 255, 255, 0.62);
  font-size: 12px;
}

.score-strip {
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 4px;
}

.score-pill {
  flex-direction: column;
  min-width: 84px;
  padding: 10px 12px;
  border-radius: 14px;
  background: rgba(0, 0, 0, 0.18);
  color: rgba(255, 255, 255, 0.86);
  font-size: 11px;
  gap: 6px;
}

.score-pill strong {
  color: #ffe0b4;
  font-size: 13px;
}

.control-dock {
  position: fixed;
  left: 12px;
  right: 12px;
  bottom: 0;
  z-index: 5;
  padding: 12px 14px 10px;
  background: rgba(12, 10, 16, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-bottom: none;
  border-top-left-radius: 22px;
  border-top-right-radius: 22px;
  backdrop-filter: blur(18px);
  box-shadow: 0 -12px 30px rgba(0, 0, 0, 0.18);
}

.transport-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  color: rgba(255, 255, 255, 0.78);
  font-size: 12px;
}

.transport-mode {
  color: #ffe0b4;
}

.icon-control {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  display: grid;
  place-items: center;
}

.play-icon {
  width: 0;
  height: 0;
  border-top: 9px solid transparent;
  border-bottom: 9px solid transparent;
  border-left: 14px solid currentColor;
  margin-left: 3px;
}

.icon-control.playing .play-icon {
  width: 14px;
  height: 18px;
  border: none;
  margin-left: 0;
  position: relative;
}

.icon-control.playing .play-icon::before,
.icon-control.playing .play-icon::after {
  content: '';
  position: absolute;
  top: 0;
  width: 5px;
  height: 18px;
  border-radius: 2px;
  background: currentColor;
}

.icon-control.playing .play-icon::before {
  left: 0;
}

.icon-control.playing .play-icon::after {
  right: 0;
}

.seek-slider {
  width: 100%;
  margin: 10px 0 12px;
  accent-color: #ffd3a0;
}

.record-actions {
  display: flex;
  justify-content: center;
  gap: 8px;
}

.primary-btn,
.ghost-btn {
  height: 42px;
  padding: 0 16px;
  border-radius: 999px;
  font-size: 13px;
}

.primary-btn {
  border: none;
  background: linear-gradient(180deg, #fff0dc, #ffd6a5);
  color: #5a2b1a;
}

.primary-btn.large {
  min-width: 148px;
}

.ghost-btn {
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
}

.ghost-btn:disabled {
  opacity: 0.72;
}

.fade-pop-enter-active,
.fade-pop-leave-active {
  transition: opacity 0.22s ease, transform 0.22s ease;
}

.fade-pop-enter-from,
.fade-pop-leave-to {
  opacity: 0;
  transform: translateY(8px);
}
</style>
