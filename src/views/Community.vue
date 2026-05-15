<template>
  <div class="community-page">
    <section class="page-hero">
      <div>
        <p class="eyebrow">互动社区</p>
        <h1>把演出讨论、跟唱作品和产品反馈汇到一个真实可用的社区里</h1>
        <p class="hero-copy">
          社区分为演出讨论和跟唱作品两条线，既能围绕场次交流，也能展示自己的练习成果。
        </p>
      </div>
      <div class="hero-metrics">
        <div class="metric-card">
          <span class="metric-value">{{ communityStore.posts.length }}</span>
          <span class="metric-label">演出讨论</span>
        </div>
        <div class="metric-card">
          <span class="metric-value">{{ communityStore.communityHeat }}</span>
          <span class="metric-label">社区热度</span>
        </div>
      </div>
    </section>

    <section class="tab-bar">
      <button
        class="tab-btn"
        :class="{ active: communityStore.activeTab === 'performance' }"
        @click="communityStore.activeTab = 'performance'"
      >
        演出讨论
      </button>
      <button
        class="tab-btn"
        :class="{ active: communityStore.activeTab === 'sing' }"
        @click="communityStore.activeTab = 'sing'"
      >
        跟唱作品
      </button>
    </section>

    <section v-if="communityStore.activeTab === 'performance'" class="section-block">
      <div class="section-head">
        <h2>场次讨论</h2>
        <span class="section-tip">围绕观演体验、演员评分和评论展开</span>
      </div>

      <article v-for="post in communityStore.performanceFeed" :key="post.id" class="discussion-card">
        <div class="card-top">
          <div>
            <h3>{{ post.title }}</h3>
            <p class="meta">{{ post.author }} · {{ communityStore.getPerformanceLabel(post.performanceId) }}</p>
          </div>
          <button class="action-chip" @click="communityStore.toggleLike(post.id)">
            <HeartIcon :size="16" />
            {{ post.likes }}
          </button>
        </div>

        <p class="content">{{ post.content }}</p>

        <div class="performer-grid">
          <div v-for="performer in post.performers" :key="performer.id" class="performer-card">
            <div>
              <strong>{{ performer.name }}</strong>
              <p>{{ performer.role }} · {{ performer.score }} 分 · {{ performer.votes }} 人评分</p>
            </div>
            <div class="score-actions">
              <button class="mini-btn" @click="communityStore.ratePerformer(post.id, performer.id, 5)">5 分</button>
              <button class="mini-btn" @click="communityStore.ratePerformer(post.id, performer.id, 4)">4 分</button>
            </div>
          </div>
        </div>

        <div class="comment-box">
          <div class="comment-head">
            <strong>观众评论</strong>
            <span>{{ post.comments.length }} 条</span>
          </div>
          <div class="comment-list">
            <div v-for="comment in post.comments" :key="comment.id" class="comment-item">
              <div class="comment-main">
                <strong>{{ comment.author }}</strong>
                <p>{{ comment.text }}</p>
              </div>
              <span class="comment-time">{{ comment.time }}</span>
            </div>
          </div>
          <div class="composer">
            <input
              v-model.trim="commentDrafts[post.id]"
              class="comment-input"
              placeholder="写下你对这场演出的看法"
            />
            <button class="primary-btn" @click="submitComment(post.id)">发布</button>
          </div>
        </div>
      </article>
    </section>

    <section v-else class="section-block">
      <div class="section-head">
        <h2>跟唱作品</h2>
        <span class="section-tip">来自结果页发布的跟唱动态</span>
      </div>

      <div v-if="communityStore.singFeed.length" class="share-list">
        <article v-for="item in communityStore.singFeed" :key="item.id" class="share-card">
          <div class="card-top">
            <div>
              <h3>{{ item.title }}</h3>
              <p class="meta">{{ item.author }} · {{ item.artist }}</p>
            </div>
            <span class="grade-badge">{{ item.grade }}</span>
          </div>
          <p class="content">{{ item.content }}</p>
          <div class="tag-row">
            <span class="tag">段落 {{ item.segmentCount }}</span>
            <span class="tag">{{ item.roleSummary }}</span>
            <span class="tag">成绩 {{ item.score }}</span>
          </div>
          <audio v-if="item.audioUrl" :src="item.audioUrl" controls />
        </article>
      </div>
      <div v-else class="empty-box">
        还没有跟唱作品动态。完成一次跟唱后，可以从结果页发布到这里。
      </div>
    </section>

    <section class="section-block">
      <div class="section-head">
        <h2>交流与建议</h2>
        <span class="section-tip">用户建议会直接沉淀到产品池</span>
      </div>

      <div class="suggestion-panel">
        <textarea
          v-model="suggestionText"
          class="suggestion-input"
          placeholder="例如：希望老师直播点评支持回看；希望票务页增加同伴拼座提醒"
        />
        <button class="primary-btn full" @click="submitSuggestion">提交建议</button>
      </div>

      <div class="suggestion-list">
        <div v-for="item in communityStore.suggestions" :key="item.id" class="suggestion-item">
          <div>
            <strong>{{ item.content }}</strong>
            <p>{{ item.createdAt }}</p>
          </div>
          <span class="status-tag">{{ item.status }}</span>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { Heart as HeartIcon } from 'lucide-vue-next'
import { useCommunityStore } from '../stores/community'

const communityStore = useCommunityStore()
const suggestionText = ref('')
const commentDrafts = reactive({})

const submitComment = (postId) => {
  communityStore.addComment(postId, commentDrafts[postId] || '')
  commentDrafts[postId] = ''
}

const submitSuggestion = () => {
  communityStore.submitSuggestion(suggestionText.value)
  suggestionText.value = ''
}
</script>

<style scoped>
.community-page {
  padding: 20px 16px 120px;
}

.page-hero,
.discussion-card,
.suggestion-panel,
.suggestion-item,
.share-card,
.empty-box {
  background: var(--surface-color);
  border: 1px solid var(--border-color);
  border-radius: 16px;
}

.page-hero {
  padding: 18px;
  display: grid;
  gap: 16px;
  margin-bottom: 18px;
}

.eyebrow {
  margin: 0 0 8px;
  color: var(--brand-red);
  font-size: 12px;
  font-weight: 700;
}

h1 {
  margin: 0;
  font-size: 24px;
  line-height: 1.35;
}

.hero-copy {
  margin: 10px 0 0;
  color: var(--text-secondary);
  font-size: 14px;
  line-height: 1.7;
}

.hero-metrics {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.metric-card {
  padding: 12px;
  border-radius: 14px;
  background: var(--panel-muted);
}

.metric-value {
  display: block;
  font-size: 22px;
  font-weight: 700;
  color: var(--text-main);
}

.metric-label {
  font-size: 12px;
  color: var(--text-secondary);
}

.tab-bar {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 18px;
}

.tab-btn {
  min-height: 42px;
  border-radius: 999px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  color: var(--text-main);
  font-size: 14px;
}

.tab-btn.active {
  background: var(--brand-red);
  color: #fff;
  border-color: var(--brand-red);
}

.section-block {
  margin-bottom: 18px;
}

.section-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 12px;
  margin-bottom: 10px;
}

.section-head h2 {
  margin: 0;
  font-size: 18px;
}

.section-tip {
  color: var(--text-secondary);
  font-size: 12px;
  text-align: right;
}

.discussion-card,
.share-card {
  padding: 14px;
  margin-bottom: 12px;
}

.card-top {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.card-top h3 {
  margin: 0 0 4px;
  font-size: 16px;
}

.meta,
.content,
.performer-card p,
.comment-item p,
.suggestion-item p {
  margin: 0;
  color: var(--text-secondary);
}

.meta,
.performer-card p,
.comment-item p,
.suggestion-item p {
  font-size: 12px;
}

.content {
  margin-top: 10px;
  line-height: 1.7;
  font-size: 14px;
}

.action-chip,
.mini-btn,
.primary-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border-radius: 999px;
}

.action-chip {
  min-width: 74px;
  height: 34px;
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
  background: var(--surface-color);
}

.performer-grid,
.suggestion-list,
.share-list {
  display: grid;
  gap: 10px;
  margin-top: 12px;
}

.performer-card {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding: 12px;
  border-radius: 12px;
  background: var(--panel-muted);
}

.score-actions {
  display: flex;
  gap: 8px;
}

.mini-btn {
  width: 52px;
  height: 30px;
  border: 1px solid var(--border-color);
  font-size: 12px;
  color: var(--text-main);
  background: var(--surface-color);
}

.comment-box {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--border-color);
}

.comment-head,
.comment-item {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.comment-head {
  margin-bottom: 8px;
  font-size: 13px;
}

.comment-list {
  display: grid;
  gap: 10px;
}

.comment-item {
  padding: 10px 0;
  border-bottom: 1px solid var(--border-color);
}

.comment-item:last-child {
  border-bottom: none;
}

.comment-main {
  display: grid;
  gap: 4px;
}

.comment-time {
  flex-shrink: 0;
  color: var(--text-tertiary);
  font-size: 11px;
}

.composer {
  display: grid;
  grid-template-columns: 1fr 72px;
  gap: 8px;
  margin-top: 12px;
}

.comment-input,
.suggestion-input {
  width: 100%;
  border: 1px solid var(--border-color);
  border-radius: 12px;
  background: var(--surface-color);
  color: var(--text-main);
  padding: 10px 12px;
  font-size: 14px;
}

.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 12px 0;
}

.tag {
  display: inline-flex;
  align-items: center;
  min-height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  background: var(--panel-muted);
  color: var(--text-secondary);
  font-size: 11px;
}

.grade-badge {
  min-width: 42px;
  height: 32px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--brand-red);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
}

.suggestion-panel {
  padding: 14px;
}

.suggestion-input {
  min-height: 96px;
  resize: vertical;
}

.primary-btn {
  height: 40px;
  border: none;
  background: var(--brand-red);
  color: #fff;
  font-size: 13px;
}

.primary-btn.full {
  width: 100%;
  margin-top: 10px;
}

.suggestion-item {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding: 12px;
}

.status-tag {
  flex-shrink: 0;
  align-self: flex-start;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(126, 87, 194, 0.12);
  color: #6b46c1;
  font-size: 11px;
}

.empty-box {
  padding: 18px;
  color: var(--text-secondary);
  line-height: 1.8;
}

audio {
  width: 100%;
}
</style>
