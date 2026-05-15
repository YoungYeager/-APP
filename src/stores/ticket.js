import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { useUserStore } from './user'

const buildSeatMap = (rows, cols, sold = [], locked = [], basePrice = 180) =>
  Array.from({ length: rows }, (_, rowIndex) =>
    Array.from({ length: cols }, (_, colIndex) => {
      const code = `${String.fromCharCode(65 + rowIndex)}${colIndex + 1}`
      let status = 'available'
      if (sold.includes(code)) status = 'sold'
      if (locked.includes(code)) status = 'locked'
      return {
        code,
        row: rowIndex + 1,
        col: colIndex + 1,
        area: rowIndex < 2 ? 'VIP' : rowIndex < 4 ? 'A 区' : 'B 区',
        price: rowIndex < 2 ? basePrice + 200 : rowIndex < 4 ? basePrice + 100 : basePrice,
        status
      }
    })
  )

const availableSeatCount = (performance) => performance.seatMap.flat().filter((seat) => seat.status === 'available').length

const productImageMap = {
  文创作品: 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&q=80&w=900',
  戏曲周边: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&q=80&w=900'
}

const makeProduct = (item) => ({
  ownerId: 'merchant',
  points: Number(item.price || 0) * 10,
  sold: 0,
  inventory: 0,
  status: '已下架',
  auditStatus: '草稿',
  rating: 5,
  cover: productImageMap[item.type] || productImageMap.文创作品,
  gallery: [productImageMap[item.type] || productImageMap.文创作品],
  videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
  videoTitle: `${item.title || '商品'}介绍视频`,
  specs: [item.type || '文创作品', item.category || '新品'],
  reviews: [],
  ...item
})

const productsSeed = [
  makeProduct({
    id: 'prod-1',
    title: '牡丹亭人物书签礼盒',
    type: '文创作品',
    category: '文创礼盒',
    price: 68,
    points: 680,
    sold: 127,
    inventory: 58,
    status: '已上架',
    auditStatus: '已通过',
    rating: 4.8,
    summary: '以《牡丹亭》人物形象为灵感设计的书签礼盒，适合作为观演纪念和伴手礼。',
    detail: '礼盒包含杜丽娘、柳梦梅、春香三款人物书签，采用局部烫金和戏曲纹样底纹。'
  }),
  makeProduct({
    id: 'prod-2',
    title: '闽剧唱段练声卡',
    type: '戏曲周边',
    category: '学习辅助',
    price: 99,
    points: 990,
    sold: 83,
    inventory: 36,
    status: '已上架',
    auditStatus: '已通过',
    rating: 4.7,
    cover: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=900',
    gallery: ['https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=900'],
    summary: '面向闽剧入门用户的唱段练声卡，适合配合教学电台和 AI 训练使用。',
    detail: '每张卡片包含唱段提示、气口标记、节奏提醒和二维码练习入口。'
  })
]

const requestsSeed = [
  {
    id: 'req-1',
    productId: 'prod-1',
    action: '下架申请',
    reason: '库存低于安全线，申请临时下架补货。',
    status: '待审核',
    applicant: '水袖文创店',
    submittedAt: '5 月 11 日 15:40'
  }
]

const makePerformance = (item) => {
  const rows = item.rows || 6
  const cols = item.cols || 8
  const seatMap = item.seatMap || buildSeatMap(rows, cols, item.soldSeats || [], item.lockedSeats || [], item.priceFrom || 180)
  const performance = {
    id: item.id,
    title: item.title,
    date: item.date,
    venue: item.venue,
    rows,
    cols,
    priceFrom: Number(item.priceFrom || 180),
    seatsLeft: 0,
    linkedProducts: item.linkedProducts || [],
    cast: item.cast || [],
    description: item.description || '',
    status: item.status || 'on_sale',
    seatMap
  }
  performance.seatsLeft = availableSeatCount(performance)
  return performance
}

const performancesSeed = [
  makePerformance({
    id: 'show-1',
    title: '《牡丹亭》青春版专场',
    date: '5 月 18 日 19:30',
    venue: '福建艺院实验剧场',
    priceFrom: 180,
    rows: 6,
    cols: 8,
    soldSeats: ['A1', 'A2', 'B4', 'C5', 'D6'],
    lockedSeats: ['A3', 'A4'],
    linkedProducts: ['prod-1'],
    cast: ['杜丽娘', '柳梦梅', '春香'],
    description: '青春版《牡丹亭》精选折子戏专场，适合新观众入门。'
  }),
  makePerformance({
    id: 'show-2',
    title: '闽剧折子戏名家荟萃',
    date: '5 月 25 日 20:00',
    venue: '海峡戏曲中心小剧场',
    priceFrom: 120,
    rows: 5,
    cols: 7,
    soldSeats: ['A5', 'B1', 'B2'],
    lockedSeats: ['D3'],
    linkedProducts: ['prod-2'],
    cast: ['青衣', '小生', '老旦'],
    description: '聚焦经典闽剧折子戏，适合家庭与戏迷观演。'
  })
]

const nowLabel = () =>
  new Date().toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })

export const useTicketStore = defineStore('ticket', () => {
  const userStore = useUserStore()
  const performances = ref(performancesSeed)
  const products = ref(productsSeed)
  const listingRequests = ref(requestsSeed)
  const selectedPerformanceId = ref(performances.value[0].id)
  const selectedSeats = ref([])
  const orders = ref([
    {
      id: 'order-1',
      type: 'ticket',
      performanceId: 'show-1',
      title: '《牡丹亭》青春版专场',
      detail: 'B5、B6 双人座',
      amount: 360,
      seats: ['B5', 'B6'],
      status: 'paid',
      createdAt: '5 月 1 日 18:20'
    }
  ])

  const currentPerformance = computed(() => performances.value.find((item) => item.id === selectedPerformanceId.value) || performances.value[0])
  const productCategories = computed(() => ['全部', ...new Set(products.value.map((item) => item.type))])
  const merchantProducts = computed(() => products.value.filter((item) => item.ownerId === 'merchant'))
  const creativeProducts = computed(() => products.value.filter((item) => item.type === '文创作品'))
  const peripheralProducts = computed(() => products.value.filter((item) => item.type === '戏曲周边'))
  const pendingRequests = computed(() => listingRequests.value.filter((item) => item.status === '待审核'))
  const linkedProducts = computed(() => {
    const ids = currentPerformance.value?.linkedProducts || []
    return products.value.filter((item) => ids.includes(item.id))
  })
  const walletGroups = computed(() => ({
    upcoming: orders.value.filter((item) => item.status === 'paid'),
    completed: orders.value.filter((item) => item.status === 'used'),
    refunded: orders.value.filter((item) => item.status === 'refunded')
  }))

  const refreshSeatsLeft = (performance) => {
    performance.seatsLeft = availableSeatCount(performance)
  }

  const getProductById = (id) => products.value.find((item) => item.id === id) || null
  const getProductRequests = (productId) => listingRequests.value.filter((item) => item.productId === productId)
  const hasPendingRequest = (productId, action = '') =>
    listingRequests.value.some((item) => item.productId === productId && item.status === '待审核' && (!action || item.action === action))

  const addProduct = (payload) => {
    const product = makeProduct({
      id: `prod-${Date.now()}`,
      title: payload.title || '未命名商品',
      type: payload.type || '文创作品',
      category: payload.category || (payload.type === '戏曲周边' ? '戏曲周边' : '文创新品'),
      price: Number(payload.price || 0),
      points: Number(payload.points || payload.price * 10 || 0),
      inventory: Number(payload.inventory || 0),
      summary: payload.summary || '商家新增商品，等待完善详情并提交上架申请。',
      detail: payload.detail || payload.summary || '暂无详情。'
    })
    products.value.unshift(product)
    return product
  }

  const submitListingRequest = (productId, action, reason = '') => {
    const product = getProductById(productId)
    if (!product) return { ok: false, message: '未找到商品。' }
    if (action === '上架申请' && product.status === '已上架') return { ok: false, message: '商品已经上架，无需重复申请。' }
    if (action === '下架申请' && product.status !== '已上架') return { ok: false, message: '商品未处于上架状态，暂不能申请下架。' }
    if (hasPendingRequest(productId, action)) return { ok: false, message: '该商品已有同类型待审核申请。' }
    const request = {
      id: `req-${Date.now()}`,
      productId,
      action,
      reason: reason || `${product.title} ${action}`,
      status: '待审核',
      applicant: '水袖文创店',
      submittedAt: nowLabel()
    }
    listingRequests.value.unshift(request)
    product.auditStatus = '审核中'
    return { ok: true, message: `${action}已提交，等待商城管理员审核。` }
  }

  const approveListingRequest = (requestId) => {
    const request = listingRequests.value.find((item) => item.id === requestId)
    if (!request || request.status !== '待审核') return { ok: false, message: '申请不可审核。' }
    const product = getProductById(request.productId)
    request.status = '已通过'
    request.reviewedAt = nowLabel()
    if (product) {
      if (request.action === '上架申请') product.status = product.inventory > 0 ? '已上架' : '库存不足'
      if (request.action === '下架申请') product.status = '已下架'
      product.auditStatus = '已通过'
    }
    return { ok: true, message: `${request.action}已通过。` }
  }

  const rejectListingRequest = (requestId) => {
    const request = listingRequests.value.find((item) => item.id === requestId)
    if (!request || request.status !== '待审核') return { ok: false, message: '申请不可驳回。' }
    const product = getProductById(request.productId)
    request.status = '已驳回'
    request.reviewedAt = nowLabel()
    if (product) product.auditStatus = '已驳回'
    return { ok: true, message: `${request.action}已驳回。` }
  }

  const cancelListingRequest = (requestId) => {
    const request = listingRequests.value.find((item) => item.id === requestId)
    if (!request || request.status !== '待审核') return { ok: false, message: '只能撤销待审核申请。' }
    const product = getProductById(request.productId)
    request.status = '已撤销'
    request.reviewedAt = nowLabel()
    if (product) product.auditStatus = product.status === '已上架' ? '已通过' : '草稿'
    return { ok: true, message: `${request.action}已撤销。` }
  }

  const adminSetProductStatus = (productId, status) => {
    const product = getProductById(productId)
    if (!product) return
    product.status = status
    product.auditStatus = '管理员处理'
  }

  const adjustInventory = (productId, delta) => {
    const product = getProductById(productId)
    if (!product) return
    product.inventory = Math.max(0, Number(product.inventory || 0) + delta)
    if (product.inventory === 0 && product.status === '已上架') product.status = '库存不足'
  }

  const addPerformance = (payload) => {
    const performance = makePerformance({
      id: `show-${Date.now()}`,
      title: payload.title || '未命名演出',
      date: payload.date || nowLabel(),
      venue: payload.venue || '待定剧场',
      priceFrom: Number(payload.priceFrom || 120),
      rows: Number(payload.rows || 5),
      cols: Number(payload.cols || 6),
      cast: payload.cast ? payload.cast.split(/[、,，]/).map((item) => item.trim()).filter(Boolean) : [],
      description: payload.description || '管理员新增排班。'
    })
    performances.value.unshift(performance)
    selectedPerformanceId.value = performance.id
    selectedSeats.value = []
    return performance
  }

  const updatePerformanceSettings = (performanceId, payload) => {
    const target = performances.value.find((item) => item.id === performanceId)
    if (!target) return
    target.title = payload.title ?? target.title
    target.date = payload.date ?? target.date
    target.venue = payload.venue ?? target.venue
    target.priceFrom = Number(payload.priceFrom || target.priceFrom)
    target.status = payload.status ?? target.status
    target.description = payload.description ?? target.description
    target.seatMap.flat().forEach((seat) => {
      const offset = seat.area === 'VIP' ? 200 : seat.area === 'A 区' ? 100 : 0
      seat.price = target.priceFrom + offset
    })
    refreshSeatsLeft(target)
  }

  const rebuildSeatMapForPerformance = (performanceId, rows, cols) => {
    const target = performances.value.find((item) => item.id === performanceId)
    if (!target) return
    target.rows = Number(rows || target.rows)
    target.cols = Number(cols || target.cols)
    target.seatMap = buildSeatMap(target.rows, target.cols, [], [], target.priceFrom)
    refreshSeatsLeft(target)
    selectedSeats.value = []
  }

  const setSeatStatus = (performanceId, seatCode, status) => {
    const target = performances.value.find((item) => item.id === performanceId)
    const seat = target?.seatMap.flat().find((item) => item.code === seatCode)
    if (!target || !seat) return
    seat.status = status
    refreshSeatsLeft(target)
    selectedSeats.value = selectedSeats.value.filter((code) => code !== seatCode)
  }

  const selectPerformance = (id) => {
    selectedPerformanceId.value = id
    selectedSeats.value = []
  }

  const toggleSeat = (code) => {
    const seat = currentPerformance.value?.seatMap.flat().find((item) => item.code === code)
    if (!seat || seat.status !== 'available') return
    selectedSeats.value = selectedSeats.value.includes(code)
      ? selectedSeats.value.filter((item) => item !== code)
      : [...selectedSeats.value, code].slice(0, 4)
  }

  const confirmTicketOrder = () => {
    if (!currentPerformance.value || !selectedSeats.value.length) return null
    const amount = selectedSeats.value.reduce((sum, code) => {
      const seat = currentPerformance.value.seatMap.flat().find((item) => item.code === code)
      return sum + Number(seat?.price || currentPerformance.value.priceFrom)
    }, 0)
    const order = {
      id: `order-${Date.now()}`,
      type: 'ticket',
      performanceId: currentPerformance.value.id,
      title: currentPerformance.value.title,
      detail: selectedSeats.value.join('、'),
      amount,
      seats: [...selectedSeats.value],
      status: 'paid',
      createdAt: nowLabel()
    }
    currentPerformance.value.seatMap.flat().forEach((seat) => {
      if (selectedSeats.value.includes(seat.code)) seat.status = 'sold'
    })
    refreshSeatsLeft(currentPerformance.value)
    orders.value.unshift(order)
    userStore.grantPoints(selectedSeats.value.length * 40, '票务下单')
    selectedSeats.value = []
    return order
  }

  return {
    performances,
    products,
    listingRequests,
    selectedPerformanceId,
    selectedSeats,
    orders,
    currentPerformance,
    productCategories,
    merchantProducts,
    creativeProducts,
    peripheralProducts,
    pendingRequests,
    linkedProducts,
    walletGroups,
    getProductById,
    getProductRequests,
    hasPendingRequest,
    addProduct,
    submitListingRequest,
    approveListingRequest,
    rejectListingRequest,
    cancelListingRequest,
    adminSetProductStatus,
    adjustInventory,
    addPerformance,
    updatePerformanceSettings,
    rebuildSeatMapForPerformance,
    setSeatStatus,
    selectPerformance,
    toggleSeat,
    confirmTicketOrder
  }
})
