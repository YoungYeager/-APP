import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

const ACCOUNT_STORAGE_KEY = 'xiqu-current-account-v1'

const accounts = [
  {
    id: 'opera-fan',
    name: '梨园听客',
    role: '普通用户',
    roleType: 'consumer',
    description: '面向戏迷用户，侧重商品浏览、积分兑换、购票和学习。',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120&h=120'
  },
  {
    id: 'merchant',
    name: '水袖文创店',
    role: '商家账号',
    roleType: 'merchant',
    description: '面向文创商家和创作者，可管理商品并提交上下架申请。',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=120&h=120'
  },
  {
    id: 'admin',
    name: '平台运营员',
    role: '系统管理员',
    roleType: 'admin',
    description: '面向平台运营，可管理商城、票务排班、座位和积分制度。',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=120&h=120'
  },
  {
    id: 'teacher',
    name: '戏曲教习',
    role: '教学账号',
    roleType: 'teacher',
    description: '面向教学场景，可参与课程、电台和学员互动。',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=120&h=120'
  }
]

export const useSettingsStore = defineStore('settings', () => {
  const currentAccountId = ref('opera-fan')

  const loadAccount = () => {
    try {
      const saved = localStorage.getItem(ACCOUNT_STORAGE_KEY)
      if (saved && accounts.some((item) => item.id === saved)) currentAccountId.value = saved
    } catch {
      currentAccountId.value = 'opera-fan'
    }
  }

  const setCurrentAccount = (accountId) => {
    const nextId = accounts.some((item) => item.id === accountId) ? accountId : 'opera-fan'
    currentAccountId.value = nextId
    try {
      localStorage.setItem(ACCOUNT_STORAGE_KEY, nextId)
    } catch {
      /* ignore */
    }
  }

  const currentAccount = computed(() => accounts.find((item) => item.id === currentAccountId.value) || accounts[0])
  const isConsumer = computed(() => currentAccount.value.roleType === 'consumer')
  const isMerchant = computed(() => currentAccount.value.roleType === 'merchant')
  const isAdmin = computed(() => currentAccount.value.roleType === 'admin')
  const canManageShop = computed(() => ['merchant', 'admin'].includes(currentAccount.value.roleType))
  const canManageTickets = computed(() => currentAccount.value.roleType === 'admin')
  const canConfigurePoints = computed(() => currentAccount.value.roleType === 'admin')

  loadAccount()

  return {
    accounts,
    currentAccountId,
    currentAccount,
    isConsumer,
    isMerchant,
    isAdmin,
    canManageShop,
    canManageTickets,
    canConfigurePoints,
    appName: '戏曲 APP 原型',
    appVersion: '1.0.0',
    setCurrentAccount
  }
})
