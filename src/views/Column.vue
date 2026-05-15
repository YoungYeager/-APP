<template>
  <div class="column-page">
    <header class="column-header">
      <p class="eyebrow">专题教学栏目</p>
      <h1>{{ column.title }}</h1>
      <p class="desc">{{ column.desc }}</p>
    </header>

    <section class="section-block">
      <h2>栏目内容</h2>
      <div class="lesson-list">
        <article v-for="item in column.lessons" :key="item.id" class="lesson-item">
          <div class="top">
            <strong>{{ item.title }}</strong>
            <span>{{ item.duration }}</span>
          </div>
          <p>{{ item.level }} · {{ item.desc }}</p>
          <button class="go-btn" @click="router.push('/learn')">进入教学页</button>
        </article>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const columnMap = {
  master: {
    title: '名家经典折子戏精讲',
    desc: '围绕经典唱段做句法、咬字、情绪与身段的综合拆解。',
    lessons: [
      { id: 'm1', title: '《穆桂英挂帅》起句拆解', level: '进阶', duration: '12分钟', desc: '重点训练起腔、收韵和人物气势。' },
      { id: 'm2', title: '昆曲慢板节奏训练', level: '中级', duration: '15分钟', desc: '通过慢板稳定板眼、字头和气口。' }
    ]
  },
  newbie: {
    title: '新手入门跟唱栏目',
    desc: '从听曲、分段、选角色到第一次完整跟唱，建立基础路径。',
    lessons: [
      { id: 'n1', title: '入门发声与换气', level: '初级', duration: '8分钟', desc: '熟悉基础气息和句间换气。' },
      { id: 'n2', title: '第一次分段跟唱', level: '初级', duration: '10分钟', desc: '学会按句练习和按角色筛选。' }
    ]
  }
}

const column = computed(() => columnMap[route.params.id] || columnMap.master)
</script>

<style scoped>
.column-page {
  padding: 20px 16px 120px;
}

.column-header,
.lesson-item {
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.column-header {
  padding: 18px;
  margin-bottom: 18px;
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
}

h2 {
  font-size: 18px;
  margin-bottom: 10px;
}

.desc,
.lesson-item p {
  margin: 10px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.7;
}

.lesson-list {
  display: grid;
  gap: 10px;
}

.lesson-item {
  padding: 14px;
}

.top {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  align-items: center;
}

.top span {
  color: var(--text-secondary);
  font-size: 12px;
}

.go-btn {
  margin-top: 10px;
  height: 36px;
  padding: 0 14px;
  border: none;
  border-radius: 999px;
  background: var(--brand-red);
  color: #fff;
  font-size: 12px;
}
</style>
