import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

const STORAGE_KEY = 'xiqu-app-theme-v1'

const presets = [
  {
    id: 'light',
    name: '梨园雅韵',
    description: '暖米底色，经典戏曲金红配色'
  },
  {
    id: 'dark',
    name: '夜戏沉香',
    description: '深色舞台，适合夜间沉浸使用'
  },
  {
    id: 'opera-blue',
    name: '水袖青影',
    description: '青蓝冷调，像舞台追光和水袖'
  },
  {
    id: 'jade',
    name: '玉阶春声',
    description: '温润青玉色，偏清雅园林气质'
  },
  {
    id: 'plum',
    name: '梅台晓霞',
    description: '梅子粉与朱砂红，更偏旦角氛围'
  }
]

export const useThemeStore = defineStore('theme', () => {
  const currentTheme = ref('light')

  const loadTheme = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved && presets.some((item) => item.id === saved)) {
        currentTheme.value = saved
      }
    } catch {
      currentTheme.value = 'light'
    }
  }

  const setTheme = (themeId) => {
    const nextTheme = presets.some((item) => item.id === themeId) ? themeId : 'light'
    currentTheme.value = nextTheme
    try {
      localStorage.setItem(STORAGE_KEY, nextTheme)
    } catch {
      /* ignore */
    }
  }

  const currentPreset = computed(() => presets.find((item) => item.id === currentTheme.value) || presets[0])

  loadTheme()

  return {
    presets,
    currentTheme,
    currentPreset,
    setTheme
  }
})
