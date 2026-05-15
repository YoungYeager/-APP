import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { useUserStore } from './user'

const buildSeatMap = (rows, cols, sold = [], locked = []) =>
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
        price: rowIndex < 2 ? 380 : rowIndex < 4 ? 280 : 180,
        status
      }
    })
  )

const performancesSeed = [
  {
    id: 'show-1',
    title: '《牡丹亭》青春版专场',
    date: '5 月 18 日 19:30',
    venue: '福建艺院实验剧场',
    priceFrom: 180,
    seatsLeft: 26,
    linkedProducts: ['prod-1', 'prod-3'],
    cast: ['杜丽娘', '柳梦梅', '春香'],
    description: '青春版《牡丹亭》精选折子戏专场，适合新观众入门。',
    status: 'on_sale',
    seatMap: buildSeatMap(6, 8, ['A1', 'A2', 'B4', 'C5', 'D6'], ['A3', 'A4'])
  },
  {
    id: 'show-2',
    title: '闽剧折子戏名家荟萃',
    date: '5 月 25 日 20:00',
    venue: '海峡戏曲中心小剧场',
    priceFrom: 120,
    seatsLeft: 34,
    linkedProducts: ['prod-2', 'prod-4'],
    cast: ['青衣', '小生', '老旦'],
    description: '聚焦经典闽剧折子戏，适合家庭与戏迷观演。',
    status: 'on_sale',
    seatMap: buildSeatMap(6, 8, ['A5', 'B1', 'B2', 'C7'], ['D3'])
  }
]

const productsSeed = [
  { id: 'prod-1', title: '牡丹亭人物书签礼盒', type: '文创作品', price: 68, points: 680, sold: 127 },
  { id: 'prod-2', title: '闽剧唱段练声卡', type: '戏曲周边', price: 99, points: 990, sold: 83 },
  { id: 'prod-3', title: '戏服纹样丝巾', type: '文创作品', price: 168, points: 1680, sold: 52 },
  { id: 'prod-4', title: '角色脸谱徽章套装', type: '戏曲周边', price: 49, points: 490, sold: 206 }
]

const nowLabel = () =>
  new Date().toLocaleString('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  })

export const useTicketStore = defineStore('ticket', () => {
  const userStore = useUserStore()
  const performances = ref(performancesSeed)
  const products = ref(productsSeed)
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

  const currentPerformance = computed(
    () => performances.value.find((item) => item.id === selectedPerformanceId.value) || performances.value[0]
  )

  const linkedProducts = computed(() => {
    const ids = currentPerformance.value?.linkedProducts || []
    return products.value.filter((item) => ids.includes(item.id))
  })

  const walletGroups = computed(() => ({
    upcoming: orders.value.filter((item) => item.status === 'paid'),
    completed: orders.value.filter((item) => item.status === 'used'),
    refunded: orders.value.filter((item) => item.status === 'refunded')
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
    if (selectedSeats.value.length >= 4) return
    selectedSeats.value = [...selectedSeats.value, code]
  }

  const confirmTicketOrder = () => {
    if (!currentPerformance.value || !selectedSeats.value.length) return null
    const total = selectedSeats.value.reduce((sum, code) => {
      const seat = currentPerformance.value.seatMap.flat().find((item) => item.code === code)
      return sum + Number(seat?.price || currentPerformance.value.priceFrom)
    }, 0)
    const order = {
      id: `order-${Date.now()}`,
      type: 'ticket',
      performanceId: currentPerformance.value.id,
      title: currentPerformance.value.title,
      detail: selectedSeats.value.join('、'),
      amount: total,
      seats: [...selectedSeats.value],
      status: 'paid',
      createdAt: nowLabel()
    }
    currentPerformance.value.seatMap.flat().forEach((seat) => {
      if (selectedSeats.value.includes(seat.code)) {
        seat.status = 'sold'
      }
    })
    currentPerformance.value.seatsLeft = Math.max(0, currentPerformance.value.seatsLeft - selectedSeats.value.length)
    orders.value.unshift(order)
    userStore.grantPoints(selectedSeats.value.length * 40, '票务下单')
    selectedSeats.value = []
    return order
  }

  return {
    performances,
    products,
    selectedPerformanceId,
    selectedSeats,
    orders,
    currentPerformance,
    linkedProducts,
    walletGroups,
    selectPerformance,
    toggleSeat,
    confirmTicketOrder
  }
})
