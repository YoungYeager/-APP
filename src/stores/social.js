import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export const useSocialStore = defineStore('social', () => {
  const myMoments = ref([])

  const sortedMoments = computed(() =>
    [...myMoments.value].sort((a, b) => {
      const ta = new Date(a.createdAt).getTime() || 0
      const tb = new Date(b.createdAt).getTime() || 0
      return tb - ta
    })
  )

  const addMoment = (moment) => {
    myMoments.value.unshift(moment)
  }

  const clearMoments = () => {
    myMoments.value = []
  }

  return {
    myMoments,
    sortedMoments,
    addMoment,
    clearMoments
  }
})
