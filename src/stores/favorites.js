import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { usePlayerStore } from './player'

const STORAGE_KEY = 'xiqu-favorites-v1'

const cloneTrack = (track) => JSON.parse(JSON.stringify(track))

export const useFavoritesStore = defineStore('favorites', () => {
  const entries = ref([])

  const loadFromStorage = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) {
        return
      }
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        entries.value = parsed.filter(
          (item) => item && typeof item.id === 'number' && item.snapshot && typeof item.addedAt === 'number'
        )
      }
    } catch {
      entries.value = []
    }
  }

  const persist = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.value))
    } catch {
      /* 原型环境忽略配额等错误 */
    }
  }

  loadFromStorage()

  const resolveTrack = (entry) => {
    const playerStore = usePlayerStore()
    const live = playerStore.mockOperaList.find((t) => t.id === entry.id)
    return live || entry.snapshot
  }

  const favoritesList = computed(() =>
    [...entries.value]
      .sort((a, b) => b.addedAt - a.addedAt)
      .map((entry) => resolveTrack(entry))
  )

  const count = computed(() => entries.value.length)

  const isFavorite = (trackId) => entries.value.some((e) => e.id === Number(trackId))

  const addFavorite = (track) => {
    if (!track?.id) {
      return
    }
    const id = Number(track.id)
    if (entries.value.some((e) => e.id === id)) {
      return
    }
    entries.value.push({
      id,
      addedAt: Date.now(),
      snapshot: cloneTrack(track)
    })
    persist()
  }

  const removeFavorite = (trackId) => {
    const id = Number(trackId)
    entries.value = entries.value.filter((e) => e.id !== id)
    persist()
  }

  const toggleFavorite = (track) => {
    if (!track?.id) {
      return
    }
    const id = Number(track.id)
    if (entries.value.some((e) => e.id === id)) {
      removeFavorite(id)
      return
    }
    addFavorite(track)
  }

  return {
    entries,
    favoritesList,
    count,
    isFavorite,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    loadFromStorage
  }
})
