import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

const buildSeatMap = (rows, cols, sold = [], locked = []) =>
  Array.from({ length: rows }, (_, rowIndex) =>
    Array.from({ length: cols }, (_, colIndex) => {
      const code = `${String.fromCharCode(65 + rowIndex)}${colIndex + 1}`
      let status = 'available'
      if (sold.includes(code)) status = 'sold'
      if (locked.includes(code)) status = 'locked'
      return { code, row: rowIndex + 1, col: colIndex + 1, status }
    })
  )

const nowLabel = () =>
  new Date().toLocaleString('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  })

export const useEcosystemStore = defineStore('ecosystem', () => {
  const courseSeries = ref([
    {
      id: 'course-1',
      title: '录播戏曲教学课程',
      level: '基础入门',
      lessons: 18,
      duration: '6周',
      focus: '身段启蒙、唱腔拆句、节奏起板',
      teacher: '省院青年教师组'
    },
    {
      id: 'course-2',
      title: '经典折子戏干音精练',
      level: '针对训练',
      lessons: 12,
      duration: '14天',
      focus: '招标要求中的经典折段干音训练',
      teacher: '名家工作室'
    },
    {
      id: 'course-3',
      title: '角色跟唱进阶营',
      level: '提高强化',
      lessons: 10,
      duration: '4周',
      focus: '按生、旦、净、丑进行角色化练习',
      teacher: '表演与声腔联合教研组'
    }
  ])

  const masters = ref([
    {
      id: 'master-1',
      name: '林岚',
      specialty: '闽剧唱腔与行当表达',
      time: '周六 19:30',
      mode: '直播答疑',
      quota: '剩余12席'
    },
    {
      id: 'master-2',
      name: '陈越',
      specialty: '越剧流派拆解与示范',
      time: '周日 20:00',
      mode: '连麦点评',
      quota: '已满，可预约候补'
    }
  ])

  const drills = ref([
    {
      id: 'drill-1',
      title: '干音对位训练',
      description: '抽取经典折段原始干音，按句头、拖腔、收韵逐句比对。',
      tags: ['招标要求', 'AI对位', '逐句纠偏']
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
      tags: ['评分报告', '弱项定位', '成长曲线']
    }
  ])

  const performances = ref([
    {
      id: 'show-1',
      title: '《牡丹亭》青春版专场',
      date: '5月18日 19:30',
      venue: '福建艺院实验剧场',
      priceFrom: 180,
      seatsLeft: 26,
      linkedProducts: ['prod-1', 'prod-3'],
      cast: ['杜丽娘', '柳梦梅', '春香'],
      seatMap: buildSeatMap(6, 8, ['A1', 'A2', 'B4', 'C5', 'D6'], ['A3', 'A4'])
    },
    {
      id: 'show-2',
      title: '闽剧折子戏名家荟萃',
      date: '5月25日 20:00',
      venue: '海峡戏曲中心小剧场',
      priceFrom: 120,
      seatsLeft: 34,
      linkedProducts: ['prod-2', 'prod-4'],
      cast: ['青衣', '小生', '老旦'],
      seatMap: buildSeatMap(6, 8, ['A5', 'B1', 'B2', 'C7'], ['D3'])
    }
  ])

  const products = ref([
    { id: 'prod-1', title: '牡丹亭人物书签礼盒', type: '文创作品', price: 68, points: 680, sold: 127 },
    { id: 'prod-2', title: '闽剧唱段练声杯', type: '戏曲周边', price: 99, points: 990, sold: 83 },
    { id: 'prod-3', title: '戏服纹样丝巾', type: '文创作品', price: 168, points: 1680, sold: 52 },
    { id: 'prod-4', title: '角色脸谱徽章套装', type: '戏曲周边', price: 49, points: 490, sold: 206 }
  ])

  const creatorGoods = ref([
    { id: 'goods-1', title: '越剧台历', status: '已上架', inventory: 36 },
    { id: 'goods-2', title: '闽剧人物帆布袋', status: '待审核', inventory: 20 }
  ])

  const posts = ref([
    {
      id: 'post-1',
      performanceId: 'show-1',
      title: '昨晚《牡丹亭》返场的水磨味太美了',
      author: '戏迷阿宁',
      content: '整体节奏很稳，杜丽娘的收腔尤其细。希望后续能加返场导赏。',
      likes: 46,
      comments: [{ id: 'c1', author: '曲社同学', text: '同感，最后一折情绪非常到位。', time: '今天 09:20' }],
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

  const suggestions = ref([
    { id: 'sg-1', content: '希望跟唱页增加老师示范版和用户版波形对照。', status: '产品评估中', createdAt: '5月12日 14:30' },
    { id: 'sg-2', content: '购票后如果能自动推荐同主题文创，会更方便。', status: '已纳入票务商城联动', createdAt: '5月10日 20:18' }
  ])

  const orders = ref([
    { id: 'order-1', type: 'ticket', title: '《牡丹亭》青春版专场', detail: 'B5、B6 双人座', amount: 360, createdAt: '5月11日 18:20' }
  ])

  const points = ref(2860)
  const selectedPerformanceId = ref(performances.value[0].id)
  const selectedSeats = ref([])

  const currentPerformance = computed(
    () => performances.value.find((item) => item.id === selectedPerformanceId.value) || performances.value[0]
  )

  const linkedProducts = computed(() => {
    const ids = currentPerformance.value?.linkedProducts || []
    return products.value.filter((item) => ids.includes(item.id))
  })

  const communityHeat = computed(() =>
    posts.value.reduce((sum, item) => sum + item.likes + item.comments.length * 3, 0)
  )

  const creatorOverview = computed(() => ({
    goodsCount: creatorGoods.value.length,
    draftCount: creatorGoods.value.filter((item) => item.status !== '已上架').length,
    publishedCount: creatorGoods.value.filter((item) => item.status === '已上架').length
  }))

  const selectPerformance = (id) => {
    if (selectedPerformanceId.value === id) return
    selectedPerformanceId.value = id
    selectedSeats.value = []
  }

  const toggleSeat = (code) => {
    const seat = currentPerformance.value?.seatMap.flat().find((item) => item.code === code)
    if (!seat || seat.status !== 'available') return
    if (selectedSeats.value.includes(code)) {
      selectedSeats.value = selectedSeats.value.filter((item) => item !== code)
      return
    }
    selectedSeats.value = [...selectedSeats.value, code]
  }

  const confirmTicketOrder = () => {
    if (!currentPerformance.value || !selectedSeats.value.length) return null
    const total = selectedSeats.value.length * currentPerformance.value.priceFrom
    const order = {
      id: `order-${Date.now()}`,
      type: 'ticket',
      title: currentPerformance.value.title,
      detail: selectedSeats.value.join('、'),
      amount: total,
      createdAt: nowLabel()
    }
    currentPerformance.value.seatMap.flat().forEach((seat) => {
      if (selectedSeats.value.includes(seat.code)) {
        seat.status = 'sold'
      }
    })
    currentPerformance.value.seatsLeft = Math.max(0, currentPerformance.value.seatsLeft - selectedSeats.value.length)
    orders.value.unshift(order)
    points.value += selectedSeats.value.length * 40
    selectedSeats.value = []
    return order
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
      author: '你',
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
    points.value += 30
  }

  const toggleGoodsStatus = (id) => {
    const target = creatorGoods.value.find((item) => item.id === id)
    if (!target) return
    target.status = target.status === '已上架' ? '已下架' : '已上架'
  }

  return {
    courseSeries,
    masters,
    drills,
    performances,
    products,
    creatorGoods,
    posts,
    suggestions,
    orders,
    points,
    selectedPerformanceId,
    selectedSeats,
    currentPerformance,
    linkedProducts,
    communityHeat,
    creatorOverview,
    selectPerformance,
    toggleSeat,
    confirmTicketOrder,
    toggleLike,
    addComment,
    ratePerformer,
    submitSuggestion,
    toggleGoodsStatus
  }
})
