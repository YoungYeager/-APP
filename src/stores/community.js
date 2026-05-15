import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { useSocialStore } from './social'
import { useTicketStore } from './ticket'
import { useUserStore } from './user'

const nowLabel = () =>
  new Date().toLocaleString('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  })

export const useCommunityStore = defineStore('community', () => {
  const socialStore = useSocialStore()
  const ticketStore = useTicketStore()
  const userStore = useUserStore()

  const activeTab = ref('performance')
  const suggestions = ref([
    {
      id: 'sg-1',
      content: '希望跟唱页增加老师示范版和用户版波形对照。',
      status: '产品评估中',
      createdAt: '5 月 12 日 14:30'
    },
    {
      id: 'sg-2',
      content: '购票后如果能自动推荐同主题文创，会更方便。',
      status: '已纳入票务商城联动',
      createdAt: '5 月 10 日 20:18'
    }
  ])

  const posts = ref([
    {
      id: 'post-1',
      performanceId: 'show-1',
      title: '昨晚《牡丹亭》返场的水磨味太美了',
      author: '戏迷阿宁',
      content: '整体节奏很稳，杜丽娘的收腔尤其细。希望后续能加返场导赏。',
      likes: 46,
      comments: [
        { id: 'c1', author: '曲社同学', text: '同感，最后一折情绪非常到位。', time: '今天 09:20' }
      ],
      performers: [
        { id: 'p1', name: '杜丽娘', role: '旦', score: 4.8, votes: 136 },
        { id: 'p2', name: '柳梦梅', role: '生', score: 4.5, votes: 88 }
      ]
    },
    {
      id: 'post-2',
      performanceId: 'show-2',
      title: '折子戏拼盘适合新观众入坑',
      author: '小南班主',
      content: '一晚上看多个行当特别过瘾，建议增加节目单里的剧情提要。',
      likes: 29,
      comments: [
        { id: 'c2', author: '阿柚', text: '节目单太简略了，这个建议很实用。', time: '昨天 21:08' },
        { id: 'c3', author: '后台观众', text: '如果能同步商城周边会更完整。', time: '昨天 21:22' }
      ],
      performers: [
        { id: 'p3', name: '青衣主演', role: '旦', score: 4.7, votes: 102 },
        { id: 'p4', name: '小生主演', role: '生', score: 4.6, votes: 97 }
      ]
    }
  ])

  const performanceFeed = computed(() => posts.value)

  const singFeed = computed(() =>
    socialStore.sortedMoments.map((item) => ({
      id: item.id,
      type: 'sing-share',
      title: item.trackTitle,
      author: userStore.currentUser.name,
      content: `发布了跟唱作品，综合成绩 ${item.grade} ${item.score}`,
      createdAt: item.createdAt,
      score: item.score,
      grade: item.grade,
      artist: item.artist,
      roleSummary: item.roleSummary,
      segmentCount: item.segmentCount,
      audioUrl: item.audioUrl
    }))
  )

  const communityHeat = computed(() =>
    posts.value.reduce((sum, item) => sum + item.likes + item.comments.length * 3, 0) + singFeed.value.length * 8
  )

  const getPerformanceLabel = (performanceId) => {
    const show = ticketStore.performances.find((item) => item.id === performanceId)
    return show ? `${show.title} · ${show.date}` : '公开讨论'
  }

  const toggleLike = (postId) => {
    const target = posts.value.find((item) => item.id === postId)
    if (target) {
      target.likes += 1
    }
  }

  const addComment = (postId, text) => {
    const target = posts.value.find((item) => item.id === postId)
    const content = text.trim()
    if (!target || !content) return
    target.comments.unshift({
      id: `comment-${Date.now()}`,
      author: userStore.currentUser.name,
      text: content,
      time: nowLabel()
    })
  }

  const ratePerformer = (postId, performerId, score) => {
    const target = posts.value.find((item) => item.id === postId)
    const performer = target?.performers.find((item) => item.id === performerId)
    if (!performer) return
    const total = performer.score * performer.votes + score
    performer.votes += 1
    performer.score = Number((total / performer.votes).toFixed(1))
  }

  const submitSuggestion = (content) => {
    const text = content.trim()
    if (!text) return
    suggestions.value.unshift({
      id: `sg-${Date.now()}`,
      content: text,
      status: '已提交至产品池',
      createdAt: nowLabel()
    })
    userStore.grantPoints(30, '提交建议')
  }

  return {
    activeTab,
    suggestions,
    posts,
    performanceFeed,
    singFeed,
    communityHeat,
    getPerformanceLabel,
    toggleLike,
    addComment,
    ratePerformer,
    submitSuggestion
  }
})
