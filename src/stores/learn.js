import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { usePlayerStore } from './player'
import { useSingStore } from './sing'
import { useUserStore } from './user'

const TASK_STORAGE_KEY = 'xiqu-learn-tasks-v1'
const RECORD_STORAGE_KEY = 'xiqu-learn-records-v1'
const MASTER_STORAGE_KEY = 'xiqu-master-bookings-v1'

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
    mode: '教学电台',
    quota: '剩余 12 席',
    status: 'upcoming',
    topic: '闽剧旦角开嗓与气口控制电台',
    description: '教师以电台形式讲解旦角常见起腔、收音和拖腔处理，学员可发弹幕、评论并申请连麦。',
    location: '名师电台频道 A',
    duration: '60 分钟',
    interaction: ['电台收听', '弹幕评论', '申请连麦', '语音沟通']
  },
  {
    id: 'master-2',
    name: '陈越',
    specialty: '越剧流派拆解与示范',
    time: '周日 20:00',
    mode: '点评电台',
    quota: '已满，可预约候补',
    status: 'waitlist',
    topic: '越剧对唱角色切换点评电台',
    description: '教师围绕双角色对唱片段进行语音讲解，学员可通过评论提交问题，候补后排队连麦点评。',
    location: '名师电台频道 B',
    duration: '90 分钟',
    interaction: ['候补预约', '弹幕提问', '连麦点评', '语音反馈']
  },
  {
    id: 'master-3',
    name: '顾佩秋',
    specialty: '昆曲水磨腔与经典折子戏示范',
    time: '周三 20:30',
    mode: '示范电台',
    quota: '剩余 6 席',
    status: 'upcoming',
    topic: '《牡丹亭》水磨腔句法示范电台',
    description: '教师以语音电台方式逐句示范，学员可在聊天室参与文字教学互动，并申请上麦沟通。',
    location: '名师电台频道 C',
    duration: '45 分钟',
    interaction: ['电台收听', '教师文字教学', '申请上麦', '语音沟通']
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

const loadJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

const makeDefaultTasks = () => {
  const today = new Date().toISOString().slice(0, 10)
  return [
    { id: `task-segment-${today}`, type: 'segment_count', title: '完成 2 个唱段练习', targetValue: 2, currentValue: 0, rewardPoints: 20, status: 'pending', date: today },
    { id: `task-duration-${today}`, type: 'duration', title: '今日练唱满 15 分钟', targetValue: 15, currentValue: 0, rewardPoints: 30, status: 'pending', date: today },
    { id: `task-score-${today}`, type: 'score_target', title: '获得一次 A 级以上成绩', targetValue: 1, currentValue: 0, rewardPoints: 25, status: 'pending', date: today }
  ]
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
  const masterBookings = ref(loadJson(MASTER_STORAGE_KEY, []))
  const activeMasterId = ref(mastersSeed[0].id)
  const masterMessages = ref([
    { id: 'msg-1', masterId: 'master-1', author: '林岚', role: 'teacher', text: '今天先听我讲“起腔要轻、气口要稳”，有问题可以直接发弹幕。', createdAt: '19:20' },
    { id: 'msg-2', masterId: 'master-1', author: '学员小陈', role: 'student', text: '老师，拖腔的时候气不够用怎么办？', createdAt: '19:22' },
    { id: 'msg-3', masterId: 'master-2', author: '陈越', role: 'teacher', text: '本场会先讲角色转换，再开放连麦点评，候补同学也可以先发评论。', createdAt: '20:05' }
  ])
  const micRequests = ref([])
  const voiceRooms = ref({})

  const save = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* ignore */
    }
  }

  const ensureTodayTasks = () => {
    const today = new Date().toISOString().slice(0, 10)
    if (!practiceTasks.value.some((item) => item.date === today)) {
      practiceTasks.value = makeDefaultTasks()
      save(TASK_STORAGE_KEY, practiceTasks.value)
    }
  }

  ensureTodayTasks()

  const todayTasks = computed(() => {
    const today = new Date().toISOString().slice(0, 10)
    return practiceTasks.value.filter((item) => item.date === today)
  })

  const totalSegments = computed(() =>
    playerStore.learnTrackList.reduce((sum, item) => sum + (item.segments?.length || 0), 0)
  )

  const roleCount = computed(() => {
    const roles = playerStore.learnTrackList.flatMap((item) => item.segments.map((segment) => segment.role))
    return new Set(roles.filter(Boolean)).size
  })

  const recentRecords = computed(() =>
    [...practiceRecords.value].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 6)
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
    const labels = { pronunciation: '咬字', pitch: '音准', rhythm: '节奏', emotion: '情感' }
    const weakestKey = Object.entries(sums).sort((a, b) => a[1] - b[1])[0]?.[0] || 'rhythm'
    return labels[weakestKey]
  })

  const learningOverview = computed(() => {
    const totalPracticeCount = practiceRecords.value.length
    const totalMinutes = practiceRecords.value.reduce((sum, item) => sum + Number(item.duration || 0), 0)
    const averageScore = totalPracticeCount
      ? Math.round(practiceRecords.value.reduce((sum, item) => sum + Number(item.score || 0), 0) / totalPracticeCount)
      : 0
    const weeklyPracticeCount = practiceRecords.value.filter((item) => Date.now() - Number(item.createdAt || 0) <= 7 * 24 * 60 * 60 * 1000).length
    return { totalPracticeCount, totalMinutes, averageScore, weeklyPracticeCount, weakestDimension: weakestDimension.value }
  })

  const continueTrack = computed(() => {
    const latest = recentRecords.value[0]
    if (!latest) return playerStore.learnTrackList[0] || playerStore.mockOperaList[0] || null
    return playerStore.mockOperaList.find((item) => item.id === latest.trackId) || null
  })

  const continueTrackSummary = computed(() => {
    const latest = recentRecords.value[0]
    const track = latest
      ? playerStore.mockOperaList.find((item) => item.id === latest.trackId)
      : continueTrack.value
    if (!track) return null
    return {
      trackId: track.id,
      title: track.title,
      subtitle: latest ? `${track.artist} · 上次成绩 ${latest.grade} ${latest.score}` : `${track.artist} · 从第一段开始`,
      segmentName: latest?.segmentName || track.segments?.[0]?.name || '起始段落'
    }
  })

  const activeMaster = computed(() => masters.value.find((item) => item.id === activeMasterId.value) || null)
  const reservedMasters = computed(() =>
    masterBookings.value
      .map((booking) => {
        const master = masters.value.find((item) => item.id === booking.masterId)
        return master ? { ...master, bookingStatus: booking.status, bookedAt: booking.bookedAt } : null
      })
      .filter(Boolean)
  )
  const masterOverview = computed(() => ({
    total: masters.value.length,
    bookedCount: reservedMasters.value.length,
    micCount: micRequests.value.length,
    speakingCount: Object.values(voiceRooms.value).filter((item) => item === 'connected').length
  }))

  const getTrackRoles = (track) => {
    const roles = [...new Set((track?.segments || []).map((segment) => segment.role).filter(Boolean))]
    return roles.join(' / ') || '未分角色'
  }

  const getMasterBooking = (masterId) => masterBookings.value.find((item) => item.masterId === masterId) || null
  const getMasterActionLabel = (master) => {
    const booking = getMasterBooking(master.id)
    if (booking?.status === 'reserved') return '已预约'
    if (booking?.status === 'waitlist') return '已候补'
    return master.status === 'waitlist' ? '预约候补' : '预约收听'
  }
  const getMasterStatusText = (master) => {
    const booking = getMasterBooking(master.id)
    if (booking?.status === 'reserved') return '已预约'
    if (booking?.status === 'waitlist') return '候补中'
    return master.status === 'waitlist' ? '候补开放' : '可预约'
  }
  const setActiveMaster = (masterId) => {
    activeMasterId.value = masterId
  }

  const bookMasterSession = (masterId) => {
    const master = masters.value.find((item) => item.id === masterId)
    if (!master) return { ok: false, message: '未找到对应教学电台。' }
    const existing = getMasterBooking(masterId)
    if (existing) return { ok: true, message: `${master.name} 的教学电台已在你的日程中。` }
    const status = master.status === 'waitlist' ? 'waitlist' : 'reserved'
    masterBookings.value.unshift({ masterId, status, bookedAt: new Date().toLocaleString('zh-CN', { hour12: false }) })
    save(MASTER_STORAGE_KEY, masterBookings.value)
    userStore.grantPoints(10, '名师电台预约')
    return { ok: true, message: status === 'waitlist' ? `已加入 ${master.name} 的候补队列。` : `已预约 ${master.name} 的教学电台。` }
  }

  const enterMasterSession = (masterId) => {
    const master = masters.value.find((item) => item.id === masterId)
    if (!master) return { ok: false, message: '未找到对应教学电台。' }
    if (!getMasterBooking(masterId)) return { ok: false, message: '请先预约该频道后再进入教学电台。' }
    return { ok: true, message: `${master.name} · ${master.topic}\n频道位置：${master.location}\n互动方式：${master.interaction.join('、')}` }
  }

  const getMasterMessages = (masterId) => masterMessages.value.filter((item) => item.masterId === masterId)
  const sendMasterMessage = (masterId, text) => {
    const master = masters.value.find((item) => item.id === masterId)
    const content = text.trim()
    if (!master || !content) return { ok: false, message: '请输入要发送的弹幕或评论。' }
    if (!getMasterBooking(masterId)) return { ok: false, message: '请先预约该频道后再发弹幕。' }
    masterMessages.value.push({
      id: `msg-${Date.now()}`,
      masterId,
      author: userStore.currentUser.name,
      role: 'student',
      text: content,
      createdAt: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })
    })
    return { ok: true, message: '内容已发送到电台弹幕区。' }
  }

  const requestMasterMic = (masterId) => {
    const master = masters.value.find((item) => item.id === masterId)
    if (!master) return { ok: false, message: '未找到对应教学电台。' }
    if (!getMasterBooking(masterId)) return { ok: false, message: '请先预约该频道后再申请连麦。' }
    const existing = micRequests.value.find((item) => item.masterId === masterId)
    if (existing) return { ok: true, message: `你已在 ${master.name} 的连麦队列中，当前排队第 ${existing.queueNo} 位。` }
    const queueNo = micRequests.value.filter((item) => item.masterId === masterId).length + 1
    micRequests.value.push({ id: `mic-${Date.now()}`, masterId, queueNo, status: queueNo === 1 ? 'connected' : 'queued' })
    voiceRooms.value[masterId] = queueNo === 1 ? 'connected' : 'queued'
    return { ok: true, message: queueNo === 1 ? `已接入 ${master.name} 的语音沟通席位。` : `已申请连麦，当前排队第 ${queueNo} 位。` }
  }

  const getVoiceStatus = (masterId) => voiceRooms.value[masterId] || 'idle'
  const teacherSendTip = (masterId) => {
    const master = masters.value.find((item) => item.id === masterId)
    if (!master) return { ok: false, message: '未找到对应教学电台。' }
    masterMessages.value.push({
      id: `teacher-${Date.now()}`,
      masterId,
      author: master.name,
      role: 'teacher',
      text: '老师提示：先稳住节奏，再处理拖腔，唱句末尾不要急着收气。',
      createdAt: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })
    })
    return { ok: true, message: '教师文字教学已更新到聊天室。' }
  }

  const incrementTask = (type, delta) => {
    let rewarded = 0
    practiceTasks.value = practiceTasks.value.map((item) => {
      if (item.type !== type || item.status === 'completed') return item
      const currentValue = Math.min(item.targetValue, Number(item.currentValue || 0) + delta)
      const completed = currentValue >= item.targetValue
      if (completed) rewarded += Number(item.rewardPoints || 0)
      return { ...item, currentValue, status: completed ? 'completed' : 'pending' }
    })
    if (rewarded) userStore.grantPoints(rewarded, '学习任务完成')
    save(TASK_STORAGE_KEY, practiceTasks.value)
  }

  const addPracticeRecord = (record) => {
    practiceRecords.value.unshift(record)
    save(RECORD_STORAGE_KEY, practiceRecords.value)
    incrementTask('segment_count', 1)
    incrementTask('duration', Number(record.duration || 0))
    if (['S', 'A'].includes(record.grade)) incrementTask('score_target', 1)
  }

  const ingestSessionResult = (sessionId) => {
    const session = singStore.sessions.find((item) => item.id === sessionId)
    if (!session || practiceRecords.value.some((item) => item.sessionId === sessionId)) return
    session.segments.forEach((segment) => {
      const score = session.segmentScores?.[segment.id]
      if (!score) return
      addPracticeRecord({
        id: `record-${sessionId}-${segment.id}`,
        sessionId,
        trackId: session.trackId,
        trackTitle: session.trackTitle,
        segmentId: segment.id,
        segmentName: segment.name,
        role: segment.role,
        score: score.average,
        grade: score.grade,
        dimensions: { pronunciation: score.word, pitch: score.tone, rhythm: score.rhythm, emotion: Math.round((score.word + score.tone) / 2) },
        duration: Math.max(1, Math.round((Number(segment.end || 0) - Number(segment.start || 0)) / 60)),
        createdAt: session.createdAt || Date.now()
      })
    })
  }

  const getTrackHistory = (trackId) =>
    practiceRecords.value.filter((item) => Number(item.trackId) === Number(trackId)).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))

  const getTrackAverageScore = (trackId) => {
    const records = getTrackHistory(trackId)
    return records.length ? Math.round(records.reduce((sum, item) => sum + Number(item.score || 0), 0) / records.length) : 0
  }

  return {
    courseSeries,
    masters,
    drills,
    practiceTasks,
    practiceRecords,
    masterBookings,
    masterMessages,
    micRequests,
    voiceRooms,
    activeMasterId,
    todayTasks,
    recentRecords,
    weakestDimension,
    learningOverview,
    totalSegments,
    roleCount,
    continueTrack,
    continueTrackSummary,
    activeMaster,
    reservedMasters,
    masterOverview,
    getTrackRoles,
    getMasterActionLabel,
    getMasterStatusText,
    setActiveMaster,
    bookMasterSession,
    enterMasterSession,
    getMasterMessages,
    sendMasterMessage,
    requestMasterMic,
    getVoiceStatus,
    teacherSendTip,
    ensureTodayTasks,
    addPracticeRecord,
    ingestSessionResult,
    getTrackHistory,
    getTrackAverageScore
  }
})
