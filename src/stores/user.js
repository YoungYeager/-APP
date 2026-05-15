import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { useFavoritesStore } from './favorites'
import { usePlayerStore } from './player'
import { usePublishStore } from './publish'
import { useSettingsStore } from './settings'
import { useSingStore } from './sing'

const creatorGoodsSeed = [
  { id: 'goods-1', title: '越剧台历', status: '已上架', inventory: 36 },
  { id: 'goods-2', title: '闽剧人物帆布袋', status: '待审核', inventory: 20 }
]

const boughtGoodsSeed = [
  { id: 'bought-1', title: '牡丹亭人物书签礼盒', status: '待收货', amount: 68 },
  { id: 'bought-2', title: '闽剧唱段练声卡', status: '已完成', amount: 99 }
]

const favoriteGoodsSeed = [
  { id: 'fav-good-1', title: '戏服纹样丝巾', price: 168 },
  { id: 'fav-good-2', title: '角色脸谱徽章套装', price: 49 }
]

export const useUserStore = defineStore('user', () => {
  const settingsStore = useSettingsStore()
  const playerStore = usePlayerStore()
  const favoritesStore = useFavoritesStore()
  const publishStore = usePublishStore()
  const singStore = useSingStore()

  const points = ref(2860)
  const creatorGoods = ref(creatorGoodsSeed)
  const boughtGoods = ref(boughtGoodsSeed)
  const favoriteGoods = ref(favoriteGoodsSeed)

  const grantPoints = (amount, _reason = '') => {
    points.value += Number(amount || 0)
  }

  const currentUser = computed(() => ({
    id: settingsStore.currentAccount.id,
    name: settingsStore.currentAccount.name,
    role: settingsStore.currentAccount.role,
    avatar: settingsStore.currentAccount.avatar
  }))

  const creatorOverview = computed(() => ({
    goodsCount: creatorGoods.value.length,
    draftCount: creatorGoods.value.filter((item) => item.status !== '已上架').length,
    publishedCount: creatorGoods.value.filter((item) => item.status === '已上架').length
  }))

  const userAssetSummary = computed(() => ({
    points: points.value,
    favoriteCount: favoritesStore.count,
    recentPlayCount: playerStore.recentTracks.length,
    practiceCount: singStore.mySungSessions.length,
    draftCount: publishStore.drafts.length
  }))

  const growthSummary = computed(() => {
    const sessions = singStore.mySungSessions
    const totalPracticeCount = sessions.length
    const bestScore = sessions.reduce((max, item) => Math.max(max, Number(item.overallScore || 0)), 0)
    const averageScore = totalPracticeCount
      ? Math.round(sessions.reduce((sum, item) => sum + Number(item.overallScore || 0), 0) / totalPracticeCount)
      : 0
    return {
      totalPracticeCount,
      bestScore,
      averageScore,
      segmentPracticeCount: singStore.segmentPracticeCount
    }
  })

  const toggleGoodsStatus = (id) => {
    const target = creatorGoods.value.find((item) => item.id === id)
    if (!target) return
    target.status = target.status === '已上架' ? '已下架' : '已上架'
  }

  return {
    points,
    creatorGoods,
    boughtGoods,
    favoriteGoods,
    currentUser,
    creatorOverview,
    userAssetSummary,
    growthSummary,
    grantPoints,
    toggleGoodsStatus
  }
})
