import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { usePlayerStore } from './player'

const SESSIONS_STORAGE_KEY = 'xiqu-sing-sessions-v1'

const gradeFromScore = (score) => {
  if (score >= 90) return 'S'
  if (score >= 80) return 'A'
  if (score >= 70) return 'B'
  return 'C'
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

export const useSingStore = defineStore('sing', () => {
  const sessions = ref([])
  const currentSessionId = ref('')

  const loadSessionsFromStorage = () => {
    try {
      const raw = localStorage.getItem(SESSIONS_STORAGE_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        sessions.value = parsed
      }
    } catch {
      sessions.value = []
    }
  }

  const persistSessions = () => {
    try {
      localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions.value))
    } catch {
      /* ignore */
    }
  }

  loadSessionsFromStorage()
  watch(sessions, persistSessions, { deep: true })

  const currentSession = computed(() => sessions.value.find((item) => item.id === currentSessionId.value) || null)

  const mySungSessions = computed(() =>
    [...sessions.value].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
  )

  const segmentPracticeCount = computed(() =>
    sessions.value.reduce((count, item) => count + Object.keys(item.segmentScores || {}).length, 0)
  )

  const createSession = (track) => {
    const segments = (track?.segments || []).map((item) => ({
      id: item.id,
      name: item.name,
      role: item.role || '未分角色',
      start: Number(item.start) || 0,
      end: Number(item.end) || 0,
      lyricText: item.lyricText || ''
    }))

    const session = {
      id: `sing-${Date.now()}`,
      trackId: track?.id,
      trackTitle: track?.title || '未命名曲目',
      artist: track?.artist || '未知演唱者',
      createdAt: Date.now(),
      status: 'ready',
      segmentScores: {},
      overallScore: 0,
      overallGrade: 'C',
      currentSegmentId: segments[0]?.id || '',
      segments,
      audioUrl: '',
      mimeType: ''
    }

    sessions.value.unshift(session)
    currentSessionId.value = session.id
    return session
  }

  const setCurrentSession = (sessionId) => {
    currentSessionId.value = sessionId
  }

  const updateSessionStatus = (sessionId, status) => {
    const target = sessions.value.find((item) => item.id === sessionId)
    if (!target) return
    target.status = status
  }

  const setCurrentSegment = (sessionId, segmentId) => {
    const target = sessions.value.find((item) => item.id === sessionId)
    if (!target) return
    target.currentSegmentId = segmentId
  }

  const pickRandomSegment = (sessionId) => {
    const target = sessions.value.find((item) => item.id === sessionId)
    if (!target || !target.segments.length) return null
    const random = target.segments[Math.floor(Math.random() * target.segments.length)]
    target.currentSegmentId = random.id
    return random
  }

  const evaluateSegment = (sessionId, segmentId) => {
    const target = sessions.value.find((item) => item.id === sessionId)
    if (!target) return null
    const word = clamp(Math.round(68 + Math.random() * 30), 60, 99)
    const tone = clamp(Math.round(66 + Math.random() * 32), 60, 99)
    const rhythm = clamp(Math.round(65 + Math.random() * 33), 60, 99)
    const average = Math.round((word + tone + rhythm) / 3)
    const score = {
      word,
      tone,
      rhythm,
      average,
      grade: gradeFromScore(average)
    }
    target.segmentScores[segmentId] = score
    return score
  }

  const finishSession = (sessionId) => {
    const target = sessions.value.find((item) => item.id === sessionId)
    if (!target) return
    const values = Object.values(target.segmentScores)
    if (!values.length) {
      target.overallScore = 0
      target.overallGrade = 'C'
      target.status = 'finished'
      return
    }
    const total = values.reduce((sum, item) => sum + item.average, 0)
    const overall = Math.round(total / values.length)
    target.overallScore = overall
    target.overallGrade = gradeFromScore(overall)
    target.status = 'finished'
  }

  const attachSessionAudio = (sessionId, audioUrl, mimeType = 'audio/webm') => {
    const target = sessions.value.find((item) => item.id === sessionId)
    if (!target) return
    target.audioUrl = audioUrl
    target.mimeType = mimeType
  }

  const saveSessionToLocal = (sessionId) => {
    const target = sessions.value.find((item) => item.id === sessionId)
    if (!target?.audioUrl) return
    const a = document.createElement('a')
    a.href = target.audioUrl
    a.download = `${target.trackTitle || '跟唱录音'}.webm`
    a.click()
  }

  const removeSession = (sessionId) => {
    const target = sessions.value.find((item) => item.id === sessionId)
    if (target?.audioUrl?.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(target.audioUrl)
      } catch {
        /* ignore */
      }
    }
    sessions.value = sessions.value.filter((item) => item.id !== sessionId)
    if (currentSessionId.value === sessionId) {
      currentSessionId.value = sessions.value[0]?.id || ''
    }
  }

  const publishSessionToMoments = (sessionId) => {
    const target = sessions.value.find((item) => item.id === sessionId)
    if (!target) return null
    const playerStore = usePlayerStore()
    return {
      id: `moment-${Date.now()}`,
      sessionId: target.id,
      trackTitle: target.trackTitle,
      artist: target.artist,
      score: target.overallScore,
      grade: target.overallGrade,
      createdAt: new Date().toLocaleString('zh-CN', { hour12: false }),
      audioUrl: target.audioUrl,
      segmentCount: target.segments.length,
      fromTrackId: target.trackId,
      roleSummary: [...new Set(target.segments.map((item) => item.role))].join(' / '),
      source: playerStore.currentTrack?.sourceType || 'practice'
    }
  }

  return {
    sessions,
    currentSessionId,
    currentSession,
    mySungSessions,
    segmentPracticeCount,
    createSession,
    setCurrentSession,
    updateSessionStatus,
    setCurrentSegment,
    pickRandomSegment,
    evaluateSegment,
    finishSession,
    attachSessionAudio,
    saveSessionToLocal,
    publishSessionToMoments,
    removeSession
  }
})
