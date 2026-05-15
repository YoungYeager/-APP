<template>
  <div class="courses-page">
    <header class="page-head">
      <button class="back-btn" @click="router.back()">返回</button>
      <div>
        <h1>课程矩阵</h1>
        <p>按课程名称或老师名称检索课程，进入详情后查看视频、章节、资料、评论和答疑。</p>
      </div>
    </header>

    <section class="search-card">
      <input v-model.trim="keyword" placeholder="搜索课程名称或老师名称" />
    </section>

    <section class="course-list">
      <button v-for="course in filteredCourses" :key="course.id" class="course-card" @click="router.push(`/learn/courses/${course.id}`)">
        <img :src="course.poster" :alt="course.title" />
        <div>
          <span class="tag">{{ course.category }}</span>
          <h2>{{ course.title }}</h2>
          <p>{{ course.summary }}</p>
          <div class="meta-row">
            <span>{{ course.teacher.name }}</span>
            <span>{{ course.lessonCount }} 章</span>
            <span>{{ course.duration }}</span>
          </div>
        </div>
      </button>
      <div v-if="!filteredCourses.length" class="empty-box">没有找到匹配课程，换个关键词试试。</div>
    </section>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { courses } from '../data/courses'

const router = useRouter()
const keyword = ref('')

const filteredCourses = computed(() => {
  const word = keyword.value.toLowerCase()
  if (!word) return courses
  return courses.filter((course) =>
    `${course.title}${course.teacher.name}${course.category}${course.level}`.toLowerCase().includes(word)
  )
})
</script>

<style scoped>
.courses-page {
  padding: 20px 16px 120px;
}

.page-head,
.search-card,
.course-card,
.empty-box {
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.page-head,
.search-card {
  padding: 16px;
  margin-bottom: 16px;
}

.page-head {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr);
  gap: 12px;
  align-items: start;
}

.back-btn {
  height: 38px;
  border-radius: 999px;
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
.course-card p,
.meta-row,
.empty-box {
  margin: 8px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.7;
}

.search-card input {
  width: 100%;
  height: 42px;
  border-radius: 999px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  color: var(--text-main);
  padding: 0 14px;
}

.course-list {
  display: grid;
  gap: 12px;
}

.course-card {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr);
  gap: 12px;
  padding: 12px;
  text-align: left;
}

.course-card img {
  width: 96px;
  height: 104px;
  border-radius: 12px;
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

.meta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.empty-box {
  padding: 16px;
}
</style>
