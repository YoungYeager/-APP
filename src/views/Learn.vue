<template>
  <div class="learn-page">
    <section class="hero-card">
      <div>
        <p class="eyebrow">教学中心</p>
        <h1>把课程、练习、评分和复盘放进同一条学习主线里</h1>
        <p class="hero-copy">
          从今日任务开始，进入曲目学习详情，再进入跟唱训练和结果复盘，让练习真正形成闭环。
        </p>
      </div>
      <div class="hero-actions">
        <button class="primary-btn" @click="goToPractice">开始今日练习</button>
        <button v-if="learnStore.continueTrackSummary" class="ghost-btn" @click="openContinueTrack">
          继续上次进度
        </button>
      </div>
    </section>

    <section class="stats-row">
      <div class="stat-card">
        <strong>{{ playerStore.learnTrackList.length }}</strong>
        <span>学唱曲目</span>
      </div>
      <div class="stat-card">
        <strong>{{ learnStore.totalSegments }}</strong>
        <span>可练唱段</span>
      </div>
      <div class="stat-card">
        <strong>{{ learnStore.roleCount }}</strong>
        <span>角色维度</span>
      </div>
    </section>

    <section class="section-block">
      <div class="section-head">
        <h2>今日练习任务</h2>
        <span class="section-tip">完成任务会自动累积积分</span>
      </div>
      <div class="task-list">
        <article v-for="task in learnStore.todayTasks" :key="task.id" class="task-card">
          <div class="task-main">
            <strong>{{ task.title }}</strong>
            <p>进度 {{ task.currentValue }} / {{ task.targetValue }}</p>
          </div>
          <div class="task-side">
            <span class="task-points">+{{ task.rewardPoints }}</span>
            <span class="task-status" :class="{ done: task.status === 'completed' }">
              {{ task.status === 'completed' ? '已完成' : '进行中' }}
            </span>
          </div>
        </article>
      </div>
    </section>

    <section v-if="learnStore.continueTrackSummary" class="section-block">
      <div class="section-head">
        <h2>继续学习</h2>
        <span class="section-tip">{{ learnStore.continueTrackSummary.segmentName }}</span>
      </div>
      <button class="continue-card" @click="openContinueTrack">
        <div>
          <strong>{{ learnStore.continueTrackSummary.title }}</strong>
          <p>{{ learnStore.continueTrackSummary.subtitle }}</p>
        </div>
        <span>进入</span>
      </button>
    </section>

    <section class="section-block">
      <div class="section-head">
        <h2>成长概览</h2>
        <span class="section-tip">最近训练趋势</span>
      </div>
      <div class="overview-grid">
        <div class="overview-card">
          <strong>{{ learnStore.learningOverview.weeklyPracticeCount }}</strong>
          <span>本周练习</span>
        </div>
        <div class="overview-card">
          <strong>{{ learnStore.learningOverview.totalMinutes }}</strong>
          <span>累计分钟</span>
        </div>
        <div class="overview-card">
          <strong>{{ learnStore.learningOverview.averageScore }}</strong>
          <span>平均成绩</span>
        </div>
        <div class="overview-card">
          <strong>{{ learnStore.learningOverview.weakestDimension }}</strong>
          <span>当前薄弱项</span>
        </div>
      </div>
    </section>

    <section class="section-block">
      <div class="section-head">
        <h2>课程矩阵</h2>
        <span class="section-tip">录播课程 + 老师互动 + AI 训练</span>
      </div>
      <div class="course-list">
        <article v-for="course in learnStore.courseSeries" :key="course.id" class="course-card">
          <div class="card-top">
            <span class="tag">{{ course.level }}</span>
            <span class="tag alt">{{ course.lessons }} 节</span>
          </div>
          <h3>{{ course.title }}</h3>
          <p>{{ course.focus }}</p>
          <div class="meta">{{ course.teacher }} · {{ course.duration }}</div>
        </article>
      </div>
    </section>

    <section class="section-block dual-grid">
      <div class="panel-card">
        <div class="section-head compact">
          <h2>名师在线教学</h2>
        </div>
        <div class="stack-list">
          <div v-for="master in learnStore.masters" :key="master.id" class="stack-item">
            <div>
              <strong>{{ master.name }}</strong>
              <p>{{ master.specialty }}</p>
            </div>
            <div class="side">
              <span>{{ master.mode }}</span>
              <span>{{ master.time }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="panel-card">
        <div class="section-head compact">
          <h2>AI 针对性训练</h2>
        </div>
        <div class="stack-list">
          <div v-for="drill in learnStore.drills" :key="drill.id" class="stack-item">
            <div>
              <strong>{{ drill.title }}</strong>
              <p>{{ drill.description }}</p>
            </div>
            <div class="tag-row">
              <span v-for="tag in drill.tags" :key="tag" class="tag">{{ tag }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section-block">
      <div class="section-head">
        <h2>我的学唱目录</h2>
        <button class="text-btn" @click="router.push('/')">从首页继续加曲</button>
      </div>
      <div v-if="playerStore.learnTrackList.length" class="track-list">
        <article v-for="item in playerStore.learnTrackList" :key="item.id" class="track-card">
          <img :src="item.cover" :alt="item.title" class="cover" />
          <div class="track-main">
            <h3>{{ item.title }}</h3>
            <p>{{ item.artist }} · {{ item.category }}</p>
            <div class="tag-row">
              <span class="tag">分段 {{ item.segments.length }}</span>
              <span class="tag">{{ learnStore.getTrackRoles(item) }}</span>
              <span class="tag">{{ item.mediaType === 'video' ? '视频' : '音频' }}</span>
            </div>
            <div class="progress-row">
              <div class="progress-bar">
                <div class="progress-fill" :style="{ width: `${playerStore.getTrackProgress(item.id)}%` }" />
              </div>
              <span>{{ playerStore.getTrackProgress(item.id) }}%</span>
            </div>
          </div>
          <div class="actions">
            <button class="ghost-btn" @click="router.push(`/learn/track/${item.id}`)">查看详情</button>
            <button class="primary-btn small" @click="startPractice(item)">进入练习</button>
          </div>
        </article>
      </div>
      <div v-else class="empty-box">
        你还没有加入学唱曲目。首页里的“加入学唱”会自动把曲目放到这里，后续可以按角色和唱段继续练习。
      </div>
    </section>

    <section class="section-block">
      <div class="section-head">
        <h2>最近复盘记录</h2>
        <span class="section-tip">从结果页自动沉淀到这里</span>
      </div>
      <div v-if="learnStore.recentRecords.length" class="record-list">
        <article v-for="item in learnStore.recentRecords" :key="item.id" class="record-card">
          <div>
            <strong>{{ item.trackTitle }}</strong>
            <p>{{ item.segmentName }} · {{ item.role }}</p>
          </div>
          <div class="record-score">
            <span>{{ item.grade }}</span>
            <strong>{{ item.score }}</strong>
          </div>
        </article>
      </div>
      <div v-else class="empty-box">完成一次跟唱后，这里会自动生成最近的复盘记录。</div>
    </section>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useLearnStore } from '../stores/learn'
import { usePlayerStore } from '../stores/player'

const router = useRouter()
const playerStore = usePlayerStore()
const learnStore = useLearnStore()

const startPractice = (track) => {
  const ok = playerStore.playTrack(track)
  if (ok === false) {
    alert('当前正在跟唱练习，请先退出练习后再切换曲目。')
    return
  }
  playerStore.touchTrackPractice(track.id)
  router.push(`/sing-practice/${track.id}`)
}

const goToPractice = () => {
  const first = learnStore.continueTrack || playerStore.learnTrackList[0] || playerStore.mockOperaList[0]
  if (first) {
    startPractice(first)
  }
}

const openContinueTrack = () => {
  const summary = learnStore.continueTrackSummary
  if (!summary) return
  router.push(`/learn/track/${summary.trackId}`)
}
</script>

<style scoped>
.learn-page {
  padding: 20px 16px 120px;
}

.hero-card,
.stat-card,
.task-card,
.continue-card,
.course-card,
.panel-card,
.track-card,
.record-card,
.overview-card,
.empty-box {
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.hero-card {
  padding: 18px;
  margin-bottom: 16px;
  display: grid;
  gap: 16px;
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

.hero-copy,
.course-card p,
.stack-item p,
.track-main p,
.record-card p,
.continue-card p,
.task-card p {
  margin: 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.7;
}

.hero-actions,
.stats-row,
.task-list,
.course-list,
.track-list,
.stack-list,
.record-list,
.overview-grid {
  display: grid;
  gap: 10px;
}

.hero-actions {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.stats-row {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-bottom: 18px;
}

.stat-card,
.overview-card {
  padding: 14px 10px;
  text-align: center;
}

.stat-card strong,
.overview-card strong {
  display: block;
  font-size: 22px;
}

.stat-card span,
.overview-card span,
.section-tip,
.meta,
.side {
  color: var(--text-secondary);
  font-size: 12px;
}

.section-block {
  margin-bottom: 18px;
}

.section-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}

.section-head.compact {
  margin-bottom: 12px;
}

.section-head h2 {
  margin: 0;
  font-size: 18px;
}

.task-card,
.continue-card,
.course-card,
.panel-card,
.record-card {
  padding: 14px;
}

.task-card,
.continue-card,
.record-card {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  align-items: center;
}

.task-side,
.record-score {
  text-align: right;
}

.task-points,
.record-score span {
  color: var(--brand-red);
  font-size: 12px;
  font-weight: 700;
}

.task-status {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 56px;
  height: 26px;
  margin-top: 6px;
  border-radius: 999px;
  background: var(--panel-muted);
  font-size: 11px;
  color: var(--text-secondary);
}

.task-status.done {
  background: rgba(47, 133, 90, 0.14);
  color: var(--success-color);
}

.continue-card span {
  color: var(--brand-red);
  font-size: 13px;
  font-weight: 700;
}

.overview-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.dual-grid {
  display: grid;
  gap: 10px;
}

.card-top,
.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tag {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  background: var(--panel-muted);
  color: var(--text-secondary);
  font-size: 11px;
}

.tag.alt {
  background: rgba(47, 109, 98, 0.12);
  color: var(--brand-green);
}

.course-card h3,
.track-main h3 {
  margin: 8px 0 6px;
  font-size: 16px;
}

.stack-item {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding: 12px;
  border-radius: 12px;
  background: var(--panel-muted);
}

.side {
  text-align: right;
  line-height: 1.6;
}

.track-card {
  padding: 14px;
  display: grid;
  grid-template-columns: 64px 1fr;
  gap: 12px;
}

.cover {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  object-fit: cover;
}

.progress-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
  color: var(--text-secondary);
  font-size: 12px;
}

.progress-bar {
  flex: 1;
  height: 8px;
  background: var(--panel-muted);
  border-radius: 999px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--brand-red), var(--brand-gold));
}

.actions {
  grid-column: 1 / -1;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.record-score strong {
  display: block;
  font-size: 20px;
}

.primary-btn,
.ghost-btn,
.text-btn {
  border-radius: 999px;
  font-size: 13px;
}

.primary-btn {
  height: 40px;
  border: none;
  padding: 0 16px;
  background: var(--brand-red);
  color: #fff;
}

.primary-btn.small {
  height: 36px;
  font-size: 12px;
}

.ghost-btn {
  height: 40px;
  padding: 0 14px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  color: var(--text-main);
}

.text-btn {
  border: none;
  background: transparent;
  color: var(--brand-red);
}

.empty-box {
  padding: 18px 16px;
  color: var(--text-secondary);
  line-height: 1.8;
  font-size: 14px;
}
</style>
