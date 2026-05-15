<template>
  <div class="result-page" v-if="session">
    <header class="head">
      <h2>跟唱结果</h2>
      <p>{{ session.trackTitle }} · {{ session.artist }}</p>
    </header>

    <section class="summary glass-effect">
      <div class="score">{{ session.overallScore }}</div>
      <div class="grade">等级 {{ session.overallGrade }}</div>
      <div class="hint">系统根据咬字、音准和节奏给出综合评分，结果会自动沉淀到学习记录里。</div>
    </section>

    <section class="detail">
      <h3>唱段评分明细</h3>
      <div class="row" v-for="item in session.segments" :key="item.id">
        <div>{{ item.name }} · {{ item.role }}</div>
        <div class="val" v-if="session.segmentScores[item.id]">
          {{ session.segmentScores[item.id].grade }} ({{ session.segmentScores[item.id].average }})
        </div>
        <div class="val muted" v-else>未评分</div>
      </div>
    </section>

    <section class="audio-box" v-if="session.audioUrl">
      <h3>录音回放</h3>
      <audio :src="session.audioUrl" controls />
    </section>

    <section class="actions">
      <button class="primary" @click="publishToMoments">发布到我的动态</button>
      <button class="ghost" @click="saveLocal">保存到本地</button>
      <button class="ghost" @click="router.push('/learn')">返回学习中心</button>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useLearnStore } from '../stores/learn'
import { useSingStore } from '../stores/sing'
import { useSocialStore } from '../stores/social'

const route = useRoute()
const router = useRouter()
const learnStore = useLearnStore()
const singStore = useSingStore()
const socialStore = useSocialStore()

const sessionId = route.params.sessionId
const session = computed(() => singStore.sessions.find((item) => item.id === sessionId) || null)

onMounted(() => {
  if (session.value) {
    learnStore.ingestSessionResult(session.value.id)
  }
})

const publishToMoments = () => {
  if (!session.value) return
  const moment = singStore.publishSessionToMoments(session.value.id)
  if (moment) {
    socialStore.addMoment(moment)
    router.push('/moments')
  }
}

const saveLocal = () => {
  if (!session.value) return
  singStore.saveSessionToLocal(session.value.id)
}
</script>

<style scoped>
.result-page {
  padding: 16px;
}

.head h2 {
  margin: 0;
  font-size: 22px;
}

.head p {
  margin: 4px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
}

.summary {
  border-radius: 14px;
  padding: 14px;
  margin: 14px 0;
  text-align: center;
}

.score {
  font-size: 42px;
  font-weight: 800;
  color: var(--primary-color);
  line-height: 1;
}

.grade {
  margin-top: 6px;
  font-size: 18px;
  font-weight: 700;
}

.hint {
  margin-top: 8px;
  color: var(--text-secondary);
  font-size: 12px;
}

.detail,
.audio-box {
  background: var(--surface-color);
  border-radius: 12px;
  padding: 12px;
  margin-bottom: 12px;
}

.detail h3,
.audio-box h3 {
  margin: 0 0 8px;
  font-size: 16px;
}

.row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid var(--border-color);
  font-size: 13px;
}

.row:last-child {
  border-bottom: none;
}

.val {
  color: var(--primary-color);
  font-weight: 700;
}

.val.muted {
  color: var(--text-secondary);
}

audio {
  width: 100%;
}

.actions {
  display: grid;
  gap: 8px;
}

.primary,
.ghost {
  border-radius: 999px;
  padding: 9px 14px;
  font-size: 13px;
}

.primary {
  background: var(--primary-color);
  color: #fff;
}

.ghost {
  border: 1px solid var(--border-color);
}
</style>
