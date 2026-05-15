<template>
  <div class="detail-page">
    <header class="page-head">
      <button class="back-btn" @click="router.back()">返回</button>
      <div>
        <h1>{{ course.title }}</h1>
        <p>{{ course.teacher.name }} · {{ course.level }} · {{ course.lessonCount }} 章</p>
      </div>
    </header>

    <section class="video-card">
      <video :src="activeChapter?.videoUrl || course.introVideoUrl" controls playsinline :poster="course.poster"></video>
      <div class="video-info">
        <span class="tag">{{ activeChapter ? '章节视频' : '课程导读' }}</span>
        <h2>{{ activeChapter?.title || '课程导读视频' }}</h2>
        <p>{{ activeChapter?.text || course.summary }}</p>
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>课程介绍</h2>
        <span>{{ course.duration }}</span>
      </div>
      <p>{{ course.description }}</p>
      <div class="info-grid">
        <div>
          <strong>{{ course.students }}</strong>
          <span>学习人数</span>
        </div>
        <div>
          <strong>{{ course.updateText }}</strong>
          <span>更新状态</span>
        </div>
        <div>
          <strong>{{ course.certificate }}</strong>
          <span>结课权益</span>
        </div>
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>课程章节</h2>
        <span>点击播放</span>
      </div>
      <div class="chapter-list">
        <button
          v-for="(chapter, index) in course.chapters"
          :key="chapter.id"
          class="chapter-row"
          :class="{ active: activeChapterId === chapter.id }"
          @click="activeChapterId = chapter.id"
        >
          <span>{{ String(index + 1).padStart(2, '0') }}</span>
          <div>
            <strong>{{ chapter.title }}</strong>
            <p>{{ chapter.duration }} · {{ chapter.text }}</p>
          </div>
        </button>
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>课件资料</h2>
        <span>{{ course.materials.length }} 份</span>
      </div>
      <div class="material-list">
        <button v-for="material in course.materials" :key="material.id" class="material-row" @click="openMaterial(material)">
          <div class="pdf-icon">课件</div>
          <div>
            <strong>{{ material.title }}</strong>
            <p>{{ material.size }} · {{ material.desc }}</p>
          </div>
        </button>
      </div>
    </section>

    <section class="section-card teacher-card" role="button" tabindex="0" @click="openTeacherProfile" @keyup.enter="openTeacherProfile">
      <img :src="course.teacher.avatar" :alt="course.teacher.name" />
      <div>
        <div class="section-head compact">
          <h2>{{ course.teacher.name }}</h2>
          <span>{{ course.teacher.title }}</span>
        </div>
        <p>{{ course.teacher.bio }}</p>
        <div class="tag-row">
          <span v-for="tag in course.teacher.tags" :key="tag" class="tag">{{ tag }}</span>
        </div>
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>学员评论</h2>
        <span>{{ course.comments.length }} 条</span>
      </div>
      <div class="comment-list">
        <article v-for="comment in course.comments" :key="comment.id" class="comment-row">
          <strong>{{ comment.user }}</strong>
          <p>{{ comment.text }}</p>
          <span>{{ comment.time }}</span>
        </article>
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>答疑区</h2>
        <span>{{ course.questions.length }} 个问题</span>
      </div>
      <div class="qa-list">
        <article v-for="item in course.questions" :key="item.id" class="qa-row">
          <strong>问：{{ item.question }}</strong>
          <p>答：{{ item.answer }}</p>
          <span>{{ item.user }}</span>
        </article>
      </div>
      <div class="ask-box">
        <input v-model.trim="questionText" placeholder="输入想问老师的问题" />
        <button class="primary-btn" @click="askQuestion">提问</button>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getCourseById } from '../data/courses'

const route = useRoute()
const router = useRouter()
const course = computed(() => getCourseById(route.params.id))
const activeChapterId = ref('')
const questionText = ref('')

const activeChapter = computed(() => course.value.chapters.find((chapter) => chapter.id === activeChapterId.value) || null)
const teacherPersonId = computed(() => {
  const map = {
    'course-1': 'lin-lan',
    'course-2': 'chen-yue',
    'course-3': 'gu-peiqiu'
  }
  return map[course.value.id] || ''
})

const openTeacherProfile = () => {
  if (!teacherPersonId.value) return
  router.push(`/people/${teacherPersonId.value}`)
}

const openMaterial = (material) => {
  alert(`${material.title}\n当前为原型演示，正式版本可在这里打开或下载课件资料。`)
}

const askQuestion = () => {
  if (!questionText.value) {
    alert('请先输入问题。')
    return
  }
  alert('问题已提交到答疑区，等待老师回复。')
  questionText.value = ''
}
</script>

<style scoped>
.detail-page {
  padding: 20px 16px 120px;
}

.page-head,
.video-card,
.section-card,
.chapter-row,
.material-row,
.comment-row,
.qa-row {
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.page-head,
.video-card,
.section-card {
  padding: 16px;
  margin-bottom: 16px;
}

.page-head {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr);
  gap: 12px;
  align-items: start;
}

.back-btn,
.primary-btn {
  height: 38px;
  border-radius: 999px;
}

.back-btn {
  border: 1px solid var(--border-color);
  background: var(--surface-color);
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
.video-info p,
.section-card p,
.chapter-row p,
.material-row p,
.comment-row span,
.qa-row span,
.info-grid span {
  margin: 8px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.7;
}

.video-card {
  overflow: hidden;
  padding: 0;
}

video {
  width: 100%;
  aspect-ratio: 16 / 9;
  display: block;
  background: #111;
}

.video-info {
  padding: 16px;
}

.section-head,
.chapter-row,
.material-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
}

.section-head {
  margin-bottom: 12px;
}

.section-head.compact {
  margin-bottom: 8px;
}

.section-head h2 {
  font-size: 18px;
}

.section-head span {
  color: var(--brand-red);
  font-size: 12px;
  font-weight: 700;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-top: 14px;
}

.info-grid div {
  border-radius: 12px;
  background: var(--panel-muted);
  padding: 12px 8px;
  text-align: center;
}

.chapter-list,
.material-list,
.comment-list,
.qa-list,
.tag-row {
  display: grid;
  gap: 10px;
}

.chapter-row,
.material-row {
  width: 100%;
  padding: 12px;
  text-align: left;
}

.chapter-row.active {
  border-color: var(--brand-red);
  background: rgba(159, 47, 36, 0.08);
}

.chapter-row > span,
.pdf-icon {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  background: rgba(159, 47, 36, 0.1);
  color: var(--brand-red);
  font-weight: 800;
}

.chapter-row div,
.material-row div:nth-child(2) {
  flex: 1;
  min-width: 0;
}

.pdf-icon {
  background: rgba(48, 117, 100, 0.12);
  color: var(--brand-green);
  font-size: 12px;
}

.teacher-card {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr);
  gap: 12px;
  cursor: pointer;
}

.teacher-card img {
  width: 72px;
  height: 72px;
  border-radius: 14px;
  object-fit: cover;
}

.tag {
  min-height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  background: var(--panel-muted);
  color: var(--brand-green);
  font-size: 12px;
  font-weight: 700;
}

.tag-row {
  grid-template-columns: repeat(auto-fit, minmax(72px, max-content));
  margin-top: 12px;
}

.comment-row,
.qa-row {
  padding: 12px;
}

.comment-row span,
.qa-row span {
  display: block;
}

.ask-box {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 76px;
  gap: 8px;
  margin-top: 12px;
}

.ask-box input {
  height: 38px;
  border-radius: 999px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  color: var(--text-main);
  padding: 0 12px;
}

.primary-btn {
  border: none;
  background: var(--brand-red);
  color: #fff;
}
</style>
