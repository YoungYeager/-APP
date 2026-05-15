import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { usePlayerStore } from './player'
import { useSingStore } from './sing'
import { useUserStore } from './user'

const TASK_STORAGE_KEY = 'xiqu-learn-tasks-v1'
const RECORD_STORAGE_KEY = 'xiqu-learn-records-v1'

const courseSeriesSeed = [
  {
    id: 'course-1',
    title: '戏曲跟唱入门课',
    level: '基础入门',
    lessons: 18,
    duration: '6 周',
    focus: '身段启蒙、唱腔拆句、节奏起落',
    teacher: '省院青年教师组'
  },
  {
    id: 'course-2',
    title: '经典唱段干音精练',
    level: '针对训练',
    lessons: 12,
    duration: '14 天',
    focus: '围绕经典折子戏开展逐句干音训练',
    teacher: '名家工作室'
  },
  {
    id: 'course-3',
    title: '角色化跟唱进阶营',
    level: '提升强化',
    lessons: 10,
    duration: '4 周',
    focus: '按生、旦、净、丑四大角色进行角色化练习',
    teacher: '表演与声腔联合教研组'
  }
]

const mastersSeed = [
  {
    id: 'master-1',
    name: '林岚',
    specialty: '闽剧唱腔与行当表达',
    time: '周六 19:30',
    mode: '直播答疑',
    quota: '剩余 12 席'
  },
  {
    id: 'master-2',
    name: '陈越',
    specialty: '越剧流派拆解与示范',
    time: '周日 20:00',
    mode: '连麦点评',
    quota: '已满，可预约候补'
  }
]

const drillsSeed = [
  {
    id: 'drill-1',
    title: '干音对位训练',
    description: '抽取经典唱段原始干音，按句头、拖腔、收音逐句比对。',
    tags: ['经典唱段', 'AI 对位', '逐句纠偏']
  },
  {
    id: 'drill-2',
    title: '角色切换跟唱',
    description: '同一唱段内支持选曲、选段、选角色切换，提升对戏能力。',
    tags: ['双角色', '换行当', '循环练习']
  },
  {
    id: 'drill-3',
    title: '多维评分复盘',
    description: '围绕咬字、音准、节奏、情感四个维度生成训练复盘。',
    tags: ['评分报告', '薄弱定位', '成长曲线']
  }
]

const makeDefaultTasks = () => {
  const today = new Date().toISOString().slice(0, 10)
  return [
    {
      id: `task-segment-${today}`,
      type: 'segment_count',
      title: '完成 2 个唱段练习',
      targetValue: 2,
      currentValue: 0,
      rewardPoints: 20,
      status: 'pending',
      date: today
    },
    {
      id: `task-duration-${today}`,
      type: 'duration',
      title: '今日练唱满 15 分钟',
      targetValue: 15,
      currentValue: 0,
      rewardPoints: 30,
      status: 'pending',
      date: today
    },
    {
      id: `task-score-${today}`,
      type: 'score_target',
      title: '获得一次 A 级以上成绩',
      targetValue: 1,
      currentValue: 0,
      rewardPoints: 25,
      status: 'pending',
      date: today
    }
  ]
}

const loadJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export const useLearnStore = defineStore('learn', () => {
  const playerStore = usePlayerStore()
  const singStore = useSingStore()
  const userStore = useUserStore()

  const courseSeries = ref(courseSeriesSeed)
  const masters = ref(mastersSeed)
  const drills = ref(drillsSeed)
  const practiceTasks = ref(loadJson(TASK_STORAGE_KEY, makeDefaultTasks()))
  const practiceRecords = ref(loadJson(RECORD_STORAGE_KEY, []))

  const persistTasks = () => {
    try {
      localStorage.setItem(TASK_STORAGE_KEY, JSON.stringify(practiceTasks.value))
    } catch {
      /* ignore */
    }
  }

  const persistRecords = () => {
    try {
      localStorage.setItem(RECORD_STORAGE_KEY, JSON.stringify(practiceRecords.value))
    } catch {
      /* ignore */
    }
  }

  const ensureTodayTasks = () => {
    const today = new Date().toISOString().slice(0, 10)
    const hasToday = practiceTasks.value.some((item) => item.date === today)
    if (!hasToday) {
      practiceTasks.value = makeDefaultTasks()
      persistTasks()
    }
  }

  ensureTodayTasks()

  const totalSegments = computed(() =>
    playerStore.learnTrackList.reduce((sum, item) => sum + (item.segments?.length || 0), 0)
  )

  const roleCount = computed(() => {
    const roles = playerStore.learnTrackList.flatMap((item) => item.segments.map((segment) => segment.role))
    return new Set(roles.filter(Boolean)).size
  })

  const todayTasks = computed(() => {
    const today = new Date().toISOString().slice(0, 10)
    return practiceTasks.value.filter((item) => item.date === today)
  })

  const recentRecords = computed(() =>
    [...practiceRecords.value]
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
      .slice(0, 6)
  )

  const weakestDimension = computed(() => {
    if (!practiceRecords.value.length) return '节奏'
    const sums = { pronunciation: 0, pitch: 0, rhythm: 0, emotion: 0 }
    practiceRecords.value.forEach((item) => {
      sums.pronunciation += Number(item.dimensions?.pronunciation || 0)
      sums.pitch += Number(item.dimensions?.pitch || 0)
      sums.rhythm += Number(item.dimensions?.rhythm || 0)
      sums.emotion += Number(item.dimensions?.emotion || 0)
    })
    const labels = {
      pronunciation: '咬字',
      pitch: '音准',
      rhythm: '节奏',
      emotion: '情感'
    }
    const weakestKey = Object.entries(sums).sort((a, b) => a[1] - b[1])[0]?.[0] || 'rhythm'
    return labels[weakestKey]
  })

  const learningOverview = computed(() => {
    const totalPracticeCount = practiceRecords.value.length
    const totalMinutes = practiceRecords.value.reduce((sum, item) => sum + Number(item.duration || 0), 0)
    const averageScore = totalPracticeCount
      ? Math.round(practiceRecords.value.reduce((sum, item) => sum + Number(item.score || 0), 0) / totalPracticeCount)
      : 0
    const weeklyPracticeCount = practiceRecords.value.filter((item) => {
      const diff = Date.now() - Number(item.createdAt || 0)
      return diff <= 7 * 24 * 60 * 60 * 1000
    }).length
    return {
      totalPracticeCount,
      totalMinutes,
      averageScore,
      weeklyPracticeCount,
      weakestDimension: weakestDimension.value
    }
  })

  const continueTrack = computed(() => {
    const latest = recentRecords.value[0]
    if (!latest) return playerStore.learnTrackList[0] || playerStore.mockOperaList[0] || null
    return playerStore.mockOperaList.find((item) => item.id === latest.trackId) || null
  })

  const continueTrackSummary = computed(() => {
    const latest = recentRecords.value[0]
    if (!latest) {
      const fallback = continueTrack.value
      if (!fallback) return null
      return {
        trackId: fallback.id,
        title: fallback.title,
        subtitle: `${fallback.artist} · 从第一段开始`,
        segmentName: fallback.segments?.[0]?.name || '起始段落'
      }
    }
    const track = playerStore.mockOperaList.find((item) => item.id === latest.trackId)
    if (!track) return null
    return {
      trackId: track.id,
      title: track.title,
      subtitle: `${track.artist} · 上次成绩 ${latest.grade} ${latest.score}`,
      segmentName: latest.segmentName || '最近练习段落'
    }
  })

  const getTrackRoles = (track) => {
    const roles = [...new Set((track?.segments || []).map((segment) => segment.role).filter(Boolean))]
    return roles.join(' / ') || '未分角色'
  }

  const incrementTask = (type, delta, predicate = () => true) => {
    let rewarded = 0
    practiceTasks.value = practiceTasks.value.map((item) => {
      if (item.type !== type || item.status === 'completed' || !predicate(item)) return item
      const next = Math.min(item.targetValue, Number(item.currentValue || 0) + delta)
      const completed = next >= item.targetValue
      if (completed && item.status !== 'completed') {
        rewarded += Number(item.rewardPoints || 0)
      }
      return {
        ...item,
        currentValue: next,
        status: completed ? 'completed' : 'pending'
      }
    })
    if (rewarded) {
      userStore.grantPoints(rewarded, '学习任务完成')
    }
    persistTasks()
  }

  const addPracticeRecord = (record) => {
    practiceRecords.value.unshift(record)
    persistRecords()
    incrementTask('segment_count', 1)
    incrementTask('duration', Number(record.duration || 0))
    if (['S', 'A'].includes(record.grade)) {
      incrementTask('score_target', 1)
    }
  }

  const ingestSessionResult = (sessionId) => {
    const session = singStore.sessions.find((item) => item.id === sessionId)
    if (!session || !session.segments?.length) return
    const existing = practiceRecords.value.some((item) => item.sessionId === sessionId)
    if (existing) return
    const segmentEntries = session.segments
      .map((segment) => {
        const score = session.segmentScores?.[segment.id]
        if (!score) return null
        return {
          id: `record-${sessionId}-${segment.id}`,
          sessionId,
          trackId: session.trackId,
          trackTitle: session.trackTitle,
          segmentId: segment.id,
          segmentName: segment.name,
          role: segment.role,
          score: score.average,
          grade: score.grade,
          dimensions: {
            pronunciation: score.word,
            pitch: score.tone,
            rhythm: score.rhythm,
            emotion: Math.max(60, Math.min(99, Math.round((score.word + score.tone) / 2)))
          },
          duration: Math.max(1, Math.round((Number(segment.end || 0) - Number(segment.start || 0)) / 60)),
          createdAt: session.createdAt || Date.now()
        }
      })
      .filter(Boolean)

    segmentEntries.forEach((item) => addPracticeRecord(item))
  }

  const getTrackHistory = (trackId) =>
    practiceRecords.value
      .filter((item) => Number(item.trackId) === Number(trackId))
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))

  const getTrackAverageScore = (trackId) => {
    const records = getTrackHistory(trackId)
    if (!records.length) return 0
    return Math.round(records.reduce((sum, item) => sum + Number(item.score || 0), 0) / records.length)
  }

  return {
    courseSeries,
    masters,
    drills,
    practiceTasks,
    practiceRecords,
    todayTasks,
    recentRecords,
    weakestDimension,
    learningOverview,
    totalSegments,
    roleCount,
    continueTrack,
    continueTrackSummary,
    getTrackRoles,
    ensureTodayTasks,
    addPracticeRecord,
    ingestSessionResult,
    getTrackHistory,
    getTrackAverageScore
  }
})
