import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

const randomConfidence = () => Number((0.82 + Math.random() * 0.16).toFixed(2))

const createTimelineFromText = (text = '', duration = 120) => {
  const cleanedLines = text
    .split(/\r?\n/)
    .map(item => item.trim())
    .filter(Boolean)

  const lines = (cleanedLines.length ? cleanedLines : ['暂无识别唱词，可手动录入。']).map((lineText, index, arr) => {
    const span = Math.max(2, Math.floor(duration / arr.length))
    const start = index * span
    const end = Math.min(duration, start + span)
    return {
      id: `line-${index + 1}`,
      text: lineText,
      start,
      end,
      role: '旦',
      confidence: randomConfidence()
    }
  })

  const tokens = []
  lines.forEach(line => {
    const chars = [...line.text]
    const unit = Math.max(0.15, (line.end - line.start) / Math.max(1, chars.length))
    chars.forEach((char, index) => {
      tokens.push({
        id: `${line.id}-t${index + 1}`,
        lineId: line.id,
        text: char,
        start: Number((line.start + unit * index).toFixed(2)),
        end: Number((line.start + unit * (index + 1)).toFixed(2)),
        confidence: randomConfidence()
      })
    })
  })

  return { lines, tokens }
}

export const usePublishStore = defineStore('publish', () => {
  const drafts = ref([])
  const currentDraftId = ref('')
  const aiTimer = ref(null)

  const currentDraft = computed(() => drafts.value.find(item => item.id === currentDraftId.value) || null)

  const createDraft = (file, meta) => {
    const draft = {
      id: `draft-${Date.now()}`,
      status: 'idle',
      progress: 0,
      meta: {
        title: meta.title || file.name.replace(/\.[^.]+$/, ''),
        artist: meta.artist || '匿名发布者',
        category: meta.category || '戏曲',
        role: meta.role || '旦',
        cover: '',
        tags: []
      },
      media: {
        fileName: file.name,
        audioUrl: URL.createObjectURL(file),
        duration: 120
      },
      ai: {
        engine: 'prototype-asr',
        confidence: 0
      },
      timeline: {
        lines: [],
        tokens: []
      },
      calibrationNote: ''
    }

    drafts.value.unshift(draft)
    currentDraftId.value = draft.id
    return draft
  }

  const startAiRecognition = (draftId) => {
    const target = drafts.value.find(item => item.id === draftId)
    if (!target) {
      return
    }

    if (aiTimer.value) {
      clearInterval(aiTimer.value)
      aiTimer.value = null
    }

    target.status = 'processing'
    target.progress = 0

    aiTimer.value = setInterval(() => {
      target.progress = Math.min(100, target.progress + 20)
      if (target.progress < 100) {
        return
      }

      clearInterval(aiTimer.value)
      aiTimer.value = null

      const demoText = [
        '猛听得金鼓响画角声震',
        '唤起我破天门壮志凌云',
        '想当年桃花马上威风凛凛',
        '敌血飞溅石榴裙'
      ].join('\n')

      const timeline = createTimelineFromText(demoText, target.media.duration)
      target.timeline.lines = timeline.lines.map(item => ({ ...item, role: target.meta.role || '旦' }))
      target.timeline.tokens = timeline.tokens
      target.ai.confidence = 0.87
      target.status = 'ready'
    }, 600)
  }

  const setCurrentDraft = (draftId) => {
    currentDraftId.value = draftId
  }

  const updateLine = (draftId, lineId, patch) => {
    const target = drafts.value.find(item => item.id === draftId)
    const line = target?.timeline?.lines?.find(item => item.id === lineId)
    if (!line) {
      return
    }
    Object.assign(line, patch)
  }

  const applyLyricCalibration = (draftId, lyricText) => {
    const target = drafts.value.find(item => item.id === draftId)
    if (!target) {
      return
    }
    const timeline = createTimelineFromText(lyricText, target.media.duration)
    target.timeline.lines = timeline.lines.map(item => ({ ...item, role: target.meta.role || '旦' }))
    target.timeline.tokens = timeline.tokens
    target.calibrationNote = '已通过手动导入字词完成校准。'
    target.status = 'ready'
  }

  const buildPublishedPayload = (draftId) => {
    const target = drafts.value.find(item => item.id === draftId)
    if (!target) {
      return null
    }
    return {
      title: target.meta.title,
      artist: target.meta.artist,
      category: `${target.meta.category}·发布`,
      mediaUrl: target.media.audioUrl,
      cover: target.meta.cover,
      lyrics: target.timeline.lines.map(item => ({ time: item.start, text: item.text })),
      segments: target.timeline.lines.map((item, index) => ({
        id: item.id,
        name: `第${index + 1}句`,
        start: item.start,
        end: item.end,
        role: item.role || target.meta.role || '旦',
        lyricText: item.text
      }))
    }
  }

  const markPublished = (draftId) => {
    const target = drafts.value.find(item => item.id === draftId)
    if (!target) {
      return
    }
    target.status = 'published'
  }

  const clearDrafts = () => {
    drafts.value = []
    currentDraftId.value = ''
    if (aiTimer.value) {
      clearInterval(aiTimer.value)
      aiTimer.value = null
    }
  }

  return {
    drafts,
    currentDraftId,
    currentDraft,
    createDraft,
    startAiRecognition,
    setCurrentDraft,
    updateLine,
    applyLyricCalibration,
    buildPublishedPayload,
    markPublished,
    clearDrafts
  }
})
