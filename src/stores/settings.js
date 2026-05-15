import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

const ACCOUNT_STORAGE_KEY = 'xiqu-current-account-v1'

const accounts = [
  {
    id: 'opera-fan',
    name: '梨园听客',
    role: '戏迷账号',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120&h=120'
  },
  {
    id: 'creator',
    name: '水袖小馆',
    role: '创作者账号',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=120&h=120'
  },
  {
    id: 'teacher',
    name: '戏曲教习',
    role: '教学账号',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=120&h=120'
  }
]

export const useSettingsStore = defineStore('settings', () => {
  const currentAccountId = ref('opera-fan')

  const loadAccount = () => {
    try {
      const saved = localStorage.getItem(ACCOUNT_STORAGE_KEY)
      if (saved && accounts.some((item) => item.id === saved)) {
        currentAccountId.value = saved
      }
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

  loadAccount()

  return {
    accounts,
    currentAccountId,
    currentAccount,
    appName: '戏曲 APP 原型',
    appVersion: '1.0.0',
    setCurrentAccount
  }
})
