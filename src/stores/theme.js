import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

const STORAGE_KEY = 'xiqu-app-theme-v1'

const presets = [
  {
    id: 'light',
    name: '梨园雅韵',
    description: '暖白底色配戏曲朱红，适合日常浏览。',
    colors: ['#f6efe8', '#fffaf6', '#9f2f24', '#c79a5d']
  },
  {
    id: 'jade',
    name: '玉阶春声',
    description: '清润青玉色，整体更安静、轻盈。',
    colors: ['#f1f7f3', '#fbfefb', '#2f7868', '#8fbc9d']
  },
  {
    id: 'opera-blue',
    name: '水袖青影',
    description: '青蓝冷调，像舞台追光和水袖影。',
    colors: ['#edf4fa', '#f8fbff', '#2d5b88', '#86b6dc']
  },
  {
    id: 'plum',
    name: '梅台晓霞',
    description: '梅粉与朱砂红，偏柔和的晨光氛围。',
    colors: ['#fbf3f6', '#fffafd', '#a24d6f', '#d9a7bc']
  },
  {
    id: 'dark',
    name: '夜戏沉香',
    description: '深色舞台风格，适合夜间沉浸使用。',
    colors: ['#171110', '#211816', '#b94e40', '#d4a76a']
  }
]

export const useThemeStore = defineStore('theme', () => {
  const currentTheme = ref('light')

  const loadTheme = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved && presets.some((item) => item.id === saved)) currentTheme.value = saved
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
