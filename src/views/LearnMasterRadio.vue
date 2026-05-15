<template>
  <div class="radio-page">
    <header class="page-head">
      <button class="back-btn" @click="router.back()">返回</button>
      <div>
        <h1>名师教学电台</h1>
        <p>学员可收听电台、发送弹幕评论、申请连麦，教师可进行文字教学和语音沟通。</p>
      </div>
    </header>

    <section class="channel-list">
      <button
        v-for="master in learnStore.masters"
        :key="master.id"
        class="channel-card"
        :class="{ active: learnStore.activeMasterId === master.id }"
        @click="learnStore.setActiveMaster(master.id)"
      >
        <div>
          <strong>{{ master.name }}</strong>
          <p>{{ master.specialty }}</p>
        </div>
        <span>{{ learnStore.getMasterStatusText(master) }}</span>
      </button>
    </section>

    <section v-if="learnStore.activeMaster" class="radio-panel">
      <div class="radio-head">
        <div>
          <p class="eyebrow">{{ learnStore.activeMaster.mode }}</p>
          <h2>{{ learnStore.activeMaster.topic }}</h2>
          <p>{{ learnStore.activeMaster.description }}</p>
        </div>
        <span>{{ voiceStatusText }}</span>
      </div>

      <div class="info-grid">
        <div>
          <span>时间</span>
          <strong>{{ learnStore.activeMaster.time }}</strong>
        </div>
        <div>
          <span>频道</span>
          <strong>{{ learnStore.activeMaster.location }}</strong>
        </div>
        <div>
          <span>席位</span>
          <strong>{{ learnStore.activeMaster.quota }}</strong>
        </div>
        <div>
          <span>时长</span>
          <strong>{{ learnStore.activeMaster.duration }}</strong>
        </div>
      </div>

      <div class="tag-row">
        <span v-for="item in learnStore.activeMaster.interaction" :key="item" class="tag">{{ item }}</span>
      </div>

      <div class="actions">
        <button class="primary-btn" @click="bookActive">{{ learnStore.getMasterActionLabel(learnStore.activeMaster) }}</button>
        <button class="ghost-btn" @click="enterActive">收听电台</button>
        <button class="ghost-btn" @click="requestMic">申请连麦</button>
        <button class="ghost-btn" @click="teacherTip">教师文字教学</button>
      </div>

      <div class="danmu-wall">
        <span v-for="message in activeMessages.slice(-4)" :key="`wall-${message.id}`">
          {{ message.author }}：{{ message.text }}
        </span>
      </div>

      <div class="message-list">
        <article v-for="message in activeMessages" :key="message.id" class="message-card" :class="{ mine: message.role === 'student' }">
          <div>
            <strong>{{ message.author }}</strong>
            <p>{{ message.text }}</p>
          </div>
          <span>{{ message.createdAt }}</span>
        </article>
      </div>

      <div class="composer">
        <input v-model.trim="chatDraft" placeholder="发弹幕 / 评论 / 提问" />
        <button class="primary-btn" @click="sendMessage">发送</button>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useLearnStore } from '../stores/learn'

const router = useRouter()
const learnStore = useLearnStore()
const chatDraft = ref('')

const activeMessages = computed(() =>
  learnStore.activeMaster ? learnStore.getMasterMessages(learnStore.activeMaster.id) : []
)

const voiceStatusText = computed(() => {
  const status = learnStore.activeMaster ? learnStore.getVoiceStatus(learnStore.activeMaster.id) : 'idle'
  if (status === 'connected') return '语音连麦中'
  if (status === 'queued') return '连麦排队中'
  return '电台收听中'
})

watch(
  () => learnStore.activeMasterId,
  () => {
    chatDraft.value = ''
  }
)

const bookActive = () => alert(learnStore.bookMasterSession(learnStore.activeMaster.id).message)
const enterActive = () => alert(learnStore.enterMasterSession(learnStore.activeMaster.id).message)
const requestMic = () => alert(learnStore.requestMasterMic(learnStore.activeMaster.id).message)
const teacherTip = () => alert(learnStore.teacherSendTip(learnStore.activeMaster.id).message)
const sendMessage = () => {
  const result = learnStore.sendMasterMessage(learnStore.activeMaster.id, chatDraft.value)
  if (result.ok) chatDraft.value = ''
  alert(result.message)
}
</script>

<style scoped>
.radio-page {
  padding: 20px 16px 120px;
}

.page-head {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr);
  gap: 12px;
  align-items: start;
  margin-bottom: 16px;
}

.back-btn,
.channel-card,
.radio-panel,
.message-card {
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.back-btn {
  height: 40px;
  color: var(--text-main);
}

h1,
h2 {
  margin: 0;
}

h1 {
  font-size: 24px;
}

.page-head p,
.radio-head p,
.channel-card p,
.message-card p {
  margin: 8px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.7;
}

.channel-list,
.message-list {
  display: grid;
  gap: 10px;
}

.channel-list {
  margin-bottom: 12px;
}

.channel-card {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 14px;
  text-align: left;
}

.channel-card.active {
  border-color: rgba(159, 47, 36, 0.28);
}

.channel-card span,
.radio-head > span {
  color: var(--brand-green);
  font-size: 12px;
  white-space: nowrap;
}

.radio-panel {
  padding: 16px;
}

.radio-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: flex-start;
}

.eyebrow {
  margin: 0 0 8px;
  color: var(--brand-red);
  font-size: 12px;
  font-weight: 700;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: 12px;
}

.info-grid div {
  padding: 12px;
  border-radius: 12px;
  background: var(--panel-muted);
}

.info-grid span,
.tag,
.message-card > span {
  color: var(--text-secondary);
  font-size: 12px;
}

.info-grid strong {
  display: block;
  margin-top: 4px;
}

.tag-row,
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.tag {
  min-height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  background: var(--panel-muted);
}

.actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.danmu-wall {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-height: 56px;
  margin: 12px 0;
  padding: 10px;
  border-radius: 12px;
  background: #1f1a18;
}

.danmu-wall span {
  max-width: 100%;
  min-height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.1);
  color: #fff2df;
  font-size: 11px;
}

.message-card {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding: 12px;
  align-items: flex-start;
}

.message-card.mine {
  background: rgba(159, 47, 36, 0.08);
}

.composer {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 72px;
  gap: 8px;
  margin-top: 12px;
}

.composer input {
  min-width: 0;
  height: 40px;
  border-radius: 999px;
  border: 1px solid var(--border-color);
  padding: 0 14px;
  background: var(--surface-color);
  color: var(--text-main);
}

.primary-btn,
.ghost-btn {
  height: 40px;
  border-radius: 999px;
  padding: 0 12px;
  font-size: 13px;
}

.primary-btn {
  border: none;
  background: var(--brand-red);
  color: #fff;
}

.ghost-btn {
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  color: var(--text-main);
}
</style>
