<template>
  <div v-if="person" class="person-page">
    <header class="page-head">
      <button class="back-btn" @click="router.back()">返回</button>
      <div>
        <h1>{{ person.name }}</h1>
        <p>{{ person.verifiedTitle }}</p>
      </div>
    </header>

    <section class="hero-card">
      <img :src="person.hero" :alt="person.name" />
      <div class="person-card">
        <img :src="person.avatar" :alt="person.name" />
        <div>
          <span class="verified">认证人员</span>
          <h2>{{ person.name }}</h2>
          <p>{{ person.bio }}</p>
        </div>
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>公开信息</h2>
        <span>百科介绍</span>
      </div>
      <div class="tag-row">
        <span v-for="tag in person.specialties" :key="tag" class="tag">{{ tag }}</span>
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>个人事迹</h2>
        <span>{{ person.achievements.length }} 项</span>
      </div>
      <div class="achievement-list">
        <article v-for="item in person.achievements" :key="item" class="achievement-card">
          {{ item }}
        </article>
      </div>
    </section>

    <section class="section-card">
      <div class="section-head">
        <h2>公开图片</h2>
        <span>演出 / 排练</span>
      </div>
      <div class="gallery">
        <img v-for="image in person.gallery" :key="image" :src="image" :alt="person.name" />
      </div>
    </section>
  </div>
  <div v-else class="person-page">
    <section class="section-card">未找到该认证人员信息。</section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getPersonById } from '../data/people'

const route = useRoute()
const router = useRouter()
const person = computed(() => getPersonById(route.params.id))
</script>

<style scoped>
.person-page {
  padding: 20px 16px 120px;
}

.page-head,
.hero-card,
.section-card,
.achievement-card {
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.page-head,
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
.person-card p {
  margin: 8px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.7;
}

.hero-card {
  overflow: hidden;
  margin-bottom: 16px;
}

.hero-card > img {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  display: block;
}

.person-card {
  display: grid;
  grid-template-columns: 76px minmax(0, 1fr);
  gap: 12px;
  padding: 16px;
}

.person-card > img {
  width: 76px;
  height: 76px;
  border-radius: 16px;
  object-fit: cover;
}

.verified {
  display: inline-flex;
  align-items: center;
  min-height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  background: rgba(47, 109, 98, 0.12);
  color: var(--brand-green);
  font-size: 11px;
  font-weight: 700;
}

.section-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  margin-bottom: 12px;
}

.section-head h2 {
  font-size: 18px;
}

.section-head span {
  color: var(--brand-red);
  font-size: 12px;
  font-weight: 700;
}

.tag-row,
.achievement-list,
.gallery {
  display: grid;
  gap: 10px;
}

.tag-row {
  grid-template-columns: repeat(auto-fit, minmax(72px, max-content));
}

.tag {
  min-height: 26px;
  padding: 0 10px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  background: var(--panel-muted);
  color: var(--brand-green);
  font-size: 12px;
  font-weight: 700;
}

.achievement-card {
  padding: 12px;
  color: var(--text-main);
  line-height: 1.7;
}

.gallery {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.gallery img {
  width: 100%;
  aspect-ratio: 1 / 1;
  border-radius: 14px;
  object-fit: cover;
}
</style>
