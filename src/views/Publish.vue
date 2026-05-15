<template>
  <div class="publish-page">
    <section class="hero-card">
      <div>
        <p class="eyebrow">创作与上架台</p>
        <h1>把作品发布升级成“内容上架 + 周边管理 + 运营联动”的创作中台</h1>
        <p class="hero-copy">
          保留音频导入、AI 识别和歌词校准，同时补上内容管理与周边商品联动，让创作者工作流更完整。
        </p>
      </div>
      <div class="hero-metrics">
        <div class="metric-card">
          <strong>{{ publishStore.drafts.length }}</strong>
          <span>作品草稿</span>
        </div>
        <div class="metric-card">
          <strong>{{ userStore.creatorGoods.length }}</strong>
          <span>周边商品</span>
        </div>
      </div>
    </section>

    <section class="panel-card">
      <h2>新建作品草稿</h2>
      <div class="form-grid">
        <input v-model="form.title" class="input" placeholder="曲目标题" />
        <input v-model="form.artist" class="input" placeholder="演唱者 / 发布者" />
        <input v-model="form.category" class="input" placeholder="剧种" />
        <input v-model="form.role" class="input" placeholder="主要角色" />
      </div>
      <input ref="fileRef" type="file" accept="audio/*" class="hidden-input" @change="handleFileChange" />
      <button class="primary-btn" @click="fileRef?.click()">导入音频并创建草稿</button>
    </section>

    <section v-if="draft" class="panel-card">
      <div class="section-head">
        <h2>草稿详情</h2>
        <select class="select" :value="publishStore.currentDraftId" @change="selectDraft">
          <option v-for="item in publishStore.drafts" :key="item.id" :value="item.id">
            {{ item.meta.title }}
          </option>
        </select>
      </div>
      <div class="draft-meta">
        <span>文件：{{ draft.media.fileName }}</span>
        <span>状态：{{ statusText }}</span>
        <span>识别置信度：{{ Math.round((draft.ai.confidence || 0) * 100) }}%</span>
      </div>
      <div class="action-row">
        <button class="primary-btn" :disabled="draft.status === 'processing'" @click="startAi">
          {{ draft.status === 'processing' ? 'AI 识别中...' : '启动 AI 识别与排词' }}
        </button>
        <div v-if="draft.status === 'processing' || draft.progress" class="progress">
          <div class="bar" :style="{ width: `${draft.progress || 0}%` }" />
        </div>
      </div>
    </section>

    <section v-if="draft && draft.timeline.lines.length" class="panel-card">
      <h2>句级歌词校准</h2>
      <div v-for="line in draft.timeline.lines" :key="line.id" class="line-editor">
        <input class="input text" :value="line.text" @input="updateLine(line.id, 'text', $event.target.value)" />
        <input
          class="input time"
          type="number"
          min="0"
          step="0.1"
          :value="line.start"
          @input="updateLine(line.id, 'start', Number($event.target.value))"
        />
        <input
          class="input time"
          type="number"
          min="0"
          step="0.1"
          :value="line.end"
          @input="updateLine(line.id, 'end', Number($event.target.value))"
        />
        <input class="input role" :value="line.role" @input="updateLine(line.id, 'role', $event.target.value)" />
      </div>
    </section>

    <section v-if="draft" class="panel-card">
      <h2>手动导入歌词文本</h2>
      <textarea
        v-model="calibrationText"
        class="textarea"
        placeholder="每行一句，系统会重建时间线用于原型演示"
      />
      <div class="action-row">
        <input ref="txtFileRef" type="file" accept=".txt,.lrc" class="hidden-input" @change="importTextFile" />
        <button class="ghost-btn" @click="txtFileRef?.click()">导入 txt / lrc</button>
        <button class="primary-btn" @click="applyCalibration">应用校准</button>
      </div>
    </section>

    <section v-if="draft && draft.timeline.lines.length" class="panel-card">
      <h2>发布预览</h2>
      <pre class="preview">{{ previewPayload }}</pre>
      <div class="action-row">
        <button class="primary-btn" @click="publishToLibrary">发布到听曲与学唱库</button>
        <button class="ghost-btn" @click="addPublishedToLearn">加入学唱目录</button>
      </div>
    </section>

    <section class="panel-card">
      <div class="section-head">
        <h2>周边商品管理</h2>
        <span class="section-tip">模拟创作者后台联动</span>
      </div>
      <div class="goods-list">
        <div v-for="item in userStore.creatorGoods" :key="item.id" class="goods-item">
          <div>
            <strong>{{ item.title }}</strong>
            <p>{{ item.status }} · 库存 {{ item.inventory }}</p>
          </div>
          <button class="ghost-btn" @click="userStore.toggleGoodsStatus(item.id)">
            {{ item.status === '已上架' ? '下架' : '上架' }}
          </button>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { usePublishStore } from '../stores/publish'
import { usePlayerStore } from '../stores/player'
import { useUserStore } from '../stores/user'

const publishStore = usePublishStore()
const playerStore = usePlayerStore()
const userStore = useUserStore()

const fileRef = ref(null)
const txtFileRef = ref(null)
const calibrationText = ref('')
const lastPublishedTrackId = ref(0)
const form = ref({
  title: '',
  artist: '',
  category: '闽剧',
  role: '旦'
})

const draft = computed(() => publishStore.currentDraft)

const statusText = computed(() => {
  if (!draft.value) return '-'
  if (draft.value.status === 'idle') return '待识别'
  if (draft.value.status === 'processing') return `识别中 ${draft.value.progress}%`
  if (draft.value.status === 'ready') return '可发布'
  if (draft.value.status === 'published') return '已发布'
  return draft.value.status
})

const previewPayload = computed(() => {
  if (!draft.value) return '{}'
  return JSON.stringify(publishStore.buildPublishedPayload(draft.value.id), null, 2)
})

const handleFileChange = (event) => {
  const file = event.target.files?.[0]
  if (!file) return
  const created = publishStore.createDraft(file, form.value)
  publishStore.setCurrentDraft(created.id)
  event.target.value = null
}

const selectDraft = (event) => {
  publishStore.setCurrentDraft(event.target.value)
}

const startAi = () => {
  if (draft.value) {
    publishStore.startAiRecognition(draft.value.id)
  }
}

const updateLine = (lineId, key, value) => {
  if (draft.value) {
    publishStore.updateLine(draft.value.id, lineId, { [key]: value })
  }
}

const importTextFile = async (event) => {
  const file = event.target.files?.[0]
  if (!file) return
  calibrationText.value = await file.text()
  event.target.value = null
}

const applyCalibration = () => {
  if (draft.value && calibrationText.value.trim()) {
    publishStore.applyLyricCalibration(draft.value.id, calibrationText.value)
  }
}

const publishToLibrary = () => {
  if (!draft.value) return
  const payload = publishStore.buildPublishedPayload(draft.value.id)
  if (!payload) return
  const track = playerStore.addPublishedTrack(payload)
  lastPublishedTrackId.value = track.id
  publishStore.markPublished(draft.value.id)
}

const addPublishedToLearn = () => {
  if (lastPublishedTrackId.value) {
    playerStore.addTrackToLearn(lastPublishedTrackId.value)
  }
}
</script>

<style scoped>
.publish-page {
  padding: 20px 16px 120px;
  display: grid;
  gap: 12px;
}

.hero-card,
.panel-card,
.metric-card,
.goods-item {
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.hero-card,
.panel-card {
  padding: 16px;
}

.eyebrow {
  margin: 0 0 8px;
  color: var(--brand-red);
  font-size: 12px;
  font-weight: 700;
}

h1,
h2 {
  margin: 0;
}

h1 {
  font-size: 24px;
  line-height: 1.35;
}

h2 {
  font-size: 18px;
}

.hero-copy,
.draft-meta,
.goods-item p,
.section-tip {
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.7;
}

.hero-copy {
  margin: 10px 0 0;
}

.hero-metrics,
.form-grid,
.goods-list {
  display: grid;
  gap: 10px;
}

.hero-metrics {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin-top: 14px;
}

.metric-card {
  padding: 12px;
}

.metric-card strong {
  display: block;
  font-size: 20px;
}

.metric-card span {
  color: var(--text-secondary);
  font-size: 12px;
}

.form-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin: 12px 0;
}

.input,
.select,
.textarea {
  width: 100%;
  border: 1px solid var(--border-color);
  border-radius: 12px;
  background: var(--surface-color);
  color: var(--text-main);
  padding: 10px 12px;
  font-size: 14px;
}

.textarea {
  min-height: 104px;
  resize: vertical;
}

.hidden-input {
  display: none;
}

.section-head,
.action-row,
.goods-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.draft-meta {
  display: grid;
  gap: 4px;
  margin: 12px 0;
}

.line-editor {
  display: grid;
  grid-template-columns: 1fr 88px 88px 72px;
  gap: 8px;
  margin-top: 10px;
}

.preview {
  margin: 12px 0 0;
  max-height: 240px;
  overflow: auto;
  border-radius: 12px;
  padding: 12px;
  background: #1f1a18;
  color: #f7efe8;
  font-size: 11px;
}

.primary-btn,
.ghost-btn {
  height: 40px;
  border-radius: 999px;
  font-size: 13px;
}

.primary-btn {
  border: none;
  padding: 0 16px;
  background: var(--brand-red);
  color: #fff;
}

.ghost-btn {
  border: 1px solid var(--border-color);
  padding: 0 16px;
  background: var(--surface-color);
  color: var(--text-main);
}

.progress {
  flex: 1;
  height: 8px;
  border-radius: 999px;
  background: var(--panel-muted);
  overflow: hidden;
}

.bar {
  height: 100%;
  background: linear-gradient(90deg, var(--brand-red), var(--brand-gold));
}
</style>
