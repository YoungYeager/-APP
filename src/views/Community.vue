<template>
  <div class="community-page">
    <template v-if="!selectedPerformance">
      <header class="page-head">
        <p class="eyebrow">互动社区</p>
        <h1>按演出场次交流</h1>
        <p>围绕每场排班演出评论、给演员评分点赞，也可以提交戏迷交流和意见建议。</p>
      </header>

      <section class="show-list">
        <article v-for="show in enhancedPerformances" :key="show.id" class="show-card" @click="openPerformance(show.id)">
          <img :src="show.poster" :alt="show.title" />
          <div>
            <span class="tag">{{ show.date }}</span>
            <h2>{{ show.title }}</h2>
            <p>{{ show.venue }}</p>
            <div class="show-meta">
              <span>{{ getShowState(show.id).comments.length }} 条评论</span>
              <span>{{ getShowState(show.id).actors.length }} 位演员</span>
            </div>
          </div>
        </article>
      </section>

      <section class="section-card">
        <div class="section-head">
          <h2>戏迷建议</h2>
          <span>{{ suggestions.length }} 条</span>
        </div>
        <div class="composer vertical">
          <textarea v-model.trim="suggestionDraft" placeholder="写下对演出、剧场服务、互动功能的建议" />
          <button class="primary-btn" @click="submitSuggestion">提交建议</button>
        </div>
        <div class="suggestion-list">
          <div v-for="item in suggestions" :key="item.id" class="suggestion-item">
            <strong>{{ item.content }}</strong>
            <span>{{ item.status }} · {{ item.time }}</span>
          </div>
        </div>
      </section>
    </template>

    <template v-else>
      <header class="detail-head">
        <button class="back-btn" @click="selectedPerformanceId = ''">返回</button>
        <div>
          <span class="tag">{{ selectedPerformance.date }}</span>
          <h1>{{ selectedPerformance.title }}</h1>
          <p>{{ selectedPerformance.venue }}</p>
        </div>
      </header>

      <section class="media-grid">
        <article v-for="media in selectedState.media" :key="media.id" class="media-card">
          <img v-if="media.type === 'image'" :src="media.url" :alt="media.title" />
          <video v-else :src="media.url" controls />
          <strong>{{ media.title }}</strong>
        </article>
      </section>

      <section class="section-card">
        <div class="section-head">
          <h2>演出详情</h2>
          <button class="text-btn" @click="router.push('/tickets')">查看票务</button>
        </div>
        <p class="detail-copy">{{ selectedPerformance.description }}</p>
        <div class="show-meta wide">
          <span>余票 {{ selectedPerformance.seatsLeft }}</span>
          <span>起售价 ￥{{ selectedPerformance.priceFrom }}</span>
        </div>
      </section>

      <section class="section-card">
        <div class="section-head">
          <h2>演员互动</h2>
          <span>星级评分 / 点赞</span>
        </div>
        <div class="actor-list">
          <article v-for="actor in selectedState.actors" :key="actor.id" class="actor-card">
            <button class="avatar" @click="openPerson(actor.personId)">{{ actor.name.slice(0, 1) }}</button>
            <div class="actor-main" @click="openPerson(actor.personId)">
              <strong>{{ actor.name }}</strong>
              <p>{{ actor.role }} · {{ actor.avg.toFixed(1) }} 分 · {{ actor.votes }} 人评</p>
              <div class="stars">
                <button v-for="star in 5" :key="star" :class="{ active: star <= actor.myRating }" @click.stop="rateActor(actor.id, star)">
                  <StarIcon :size="17" :fill="star <= actor.myRating ? 'currentColor' : 'none'" />
                </button>
              </div>
            </div>
            <button class="like-btn" @click="likeActor(actor.id)">
              <HeartIcon :size="16" :fill="actor.liked ? 'currentColor' : 'none'" />
              {{ actor.likes }}
            </button>
          </article>
        </div>
      </section>

      <section class="section-card">
        <div class="section-head">
          <h2>用户评论</h2>
          <span>{{ selectedState.comments.length }} 条</span>
        </div>
        <div class="composer">
          <input v-model.trim="commentDraft" :placeholder="replyTarget ? `回复 ${replyTarget.author}` : '写下你对这场演出的看法'" />
          <button class="primary-btn" @click="submitComment">发布</button>
        </div>
        <button v-if="replyTarget" class="cancel-reply" @click="replyTarget = null">取消回复</button>

        <div class="comment-list">
          <article v-for="comment in selectedState.comments" :key="comment.id" class="comment-card">
            <button class="avatar" @click="startPrivateChat(comment.author)">{{ comment.author.slice(0, 1) }}</button>
            <div class="comment-main">
              <div class="comment-top">
                <strong>{{ comment.author }}</strong>
                <span>{{ comment.time }}</span>
              </div>
              <p>{{ comment.text }}</p>
              <div v-if="comment.replies.length" class="reply-list">
                <div v-for="reply in comment.replies" :key="reply.id">
                  <button @click="startPrivateChat(reply.author)">{{ reply.author }}</button>
                  <span>回复 {{ reply.to }}：{{ reply.text }}</span>
                </div>
              </div>
              <div class="comment-actions">
                <button @click="likeComment(comment.id)">
                  <HeartIcon :size="15" :fill="comment.liked ? 'currentColor' : 'none'" />
                  {{ comment.likes }}
                </button>
                <button @click="replyTarget = comment">
                  <MessageCircleIcon :size="15" />
                  回复
                </button>
                <button @click="startPrivateChat(comment.author)">私聊</button>
              </div>
            </div>
          </article>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Heart as HeartIcon, MessageCircle as MessageCircleIcon, Star as StarIcon } from 'lucide-vue-next'
import { useTicketStore } from '../stores/ticket'

const router = useRouter()
const ticketStore = useTicketStore()
const selectedPerformanceId = ref('')
const commentDraft = ref('')
const suggestionDraft = ref('')
const replyTarget = ref(null)

const cleanShows = {
  'show-1': {
    title: '《牡丹亭》青春版专场',
    date: '5月18日 19:30',
    venue: '福建艺术院实验剧场',
    description: '青春版《牡丹亭》精选折子戏专场，适合新观众入门，也适合戏迷复看水磨腔和身段细节。',
    poster: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&q=80&w=900'
  },
  'show-2': {
    title: '闽剧折子戏名家荟萃',
    date: '5月25日 20:00',
    venue: '海峡戏曲中心小剧场',
    description: '聚焦经典闽剧折子戏，多行当同台展示，适合家庭观演和戏迷交流。',
    poster: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&q=80&w=900'
  }
}

const defaultMedia = [
  {
    id: 'm1',
    type: 'image',
    title: '舞台剧照',
    url: 'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&q=80&w=900'
  },
  {
    id: 'm2',
    type: 'image',
    title: '演员排练',
    url: 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?auto=format&fit=crop&q=80&w=900'
  },
  {
    id: 'm3',
    type: 'video',
    title: '宣发短片',
    url: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4'
  }
]

const interactionByShow = reactive({
  'show-1': {
    actors: [
      { id: 'a1', personId: 'du-li-niang', name: '杜丽娘', role: '旦', avg: 4.8, votes: 136, likes: 88, liked: false, myRating: 0 },
      { id: 'a2', personId: 'liu-meng-mei', name: '柳梦梅', role: '生', avg: 4.6, votes: 98, likes: 63, liked: false, myRating: 0 },
      { id: 'a3', personId: 'chun-xiang', name: '春香', role: '贴旦', avg: 4.7, votes: 76, likes: 51, liked: false, myRating: 0 }
    ],
    comments: [
      {
        id: 'c1',
        author: '戏迷阿宁',
        text: '昨晚返场的水磨腔太美了，杜丽娘收腔特别细。',
        time: '今天 09:20',
        likes: 46,
        liked: false,
        replies: [{ id: 'r1', author: '曲社同学', to: '戏迷阿宁', text: '同感，最后一折情绪很稳。' }]
      }
    ],
    media: defaultMedia
  },
  'show-2': {
    actors: [
      { id: 'a4', personId: 'qing-yi', name: '青衣主演', role: '旦', avg: 4.7, votes: 102, likes: 74, liked: false, myRating: 0 },
      { id: 'a5', personId: 'xiao-sheng', name: '小生主演', role: '生', avg: 4.6, votes: 97, likes: 69, liked: false, myRating: 0 },
      { id: 'a6', personId: 'lao-dan', name: '老旦主演', role: '老旦', avg: 4.5, votes: 80, likes: 54, liked: false, myRating: 0 }
    ],
    comments: [
      {
        id: 'c2',
        author: '小南班主',
        text: '折子戏拼盘很适合新观众，但节目单可以再详细一点。',
        time: '昨天 21:08',
        likes: 29,
        liked: false,
        replies: []
      }
    ],
    media: defaultMedia
  }
})

const suggestions = ref([
  { id: 's1', content: '希望演出详情页增加演员采访短片。', status: '已记录', time: '5月12日 14:30' },
  { id: 's2', content: '评论区可以增加按热度排序。', status: '评估中', time: '5月10日 20:18' }
])

const enhancedPerformances = computed(() =>
  ticketStore.performances.map((show) => ({
    ...show,
    ...(cleanShows[show.id] || {}),
    poster:
      cleanShows[show.id]?.poster ||
      'https://images.unsplash.com/photo-1518709268805-4e9042af2176?auto=format&fit=crop&q=80&w=900'
  }))
)

const selectedPerformance = computed(() => enhancedPerformances.value.find((item) => item.id === selectedPerformanceId.value) || null)
const selectedState = computed(() => getShowState(selectedPerformanceId.value))

const nowLabel = () =>
  new Date().toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })

const makeDefaultState = (show) => ({
  actors: (show.cast?.length ? show.cast : ['主演', '配演']).map((name, index) => ({
    id: `${show.id}-actor-${index}`,
    personId: '',
    name,
    role: index === 0 ? '主演' : '演员',
    avg: 4.5,
    votes: 12,
    likes: 8,
    liked: false,
    myRating: 0
  })),
  comments: [],
  media: defaultMedia
})

const getShowState = (showId) => {
  if (!showId) return { actors: [], comments: [], media: [] }
  if (!interactionByShow[showId]) {
    const show = enhancedPerformances.value.find((item) => item.id === showId)
    interactionByShow[showId] = makeDefaultState(show || { id: showId, cast: [] })
  }
  return interactionByShow[showId]
}

const openPerformance = (showId) => {
  getShowState(showId)
  selectedPerformanceId.value = showId
  commentDraft.value = ''
  replyTarget.value = null
}

const rateActor = (actorId, score) => {
  const actor = selectedState.value.actors.find((item) => item.id === actorId)
  if (!actor) return
  const total = actor.avg * actor.votes + score
  actor.votes += 1
  actor.avg = Number((total / actor.votes).toFixed(1))
  actor.myRating = score
}

const likeActor = (actorId) => {
  const actor = selectedState.value.actors.find((item) => item.id === actorId)
  if (!actor) return
  actor.liked = !actor.liked
  actor.likes += actor.liked ? 1 : -1
}

const likeComment = (commentId) => {
  const comment = selectedState.value.comments.find((item) => item.id === commentId)
  if (!comment) return
  comment.liked = !comment.liked
  comment.likes += comment.liked ? 1 : -1
}

const openPerson = (personId) => {
  if (!personId) return
  router.push(`/people/${personId}`)
}

const submitComment = () => {
  const text = commentDraft.value.trim()
  if (!text) return
  if (replyTarget.value) {
    replyTarget.value.replies.push({
      id: `reply-${Date.now()}`,
      author: '我',
      to: replyTarget.value.author,
      text
    })
    replyTarget.value = null
  } else {
    selectedState.value.comments.unshift({
      id: `comment-${Date.now()}`,
      author: '我',
      text,
      time: nowLabel(),
      likes: 0,
      liked: false,
      replies: []
    })
  }
  commentDraft.value = ''
}

const submitSuggestion = () => {
  const text = suggestionDraft.value.trim()
  if (!text) return
  suggestions.value.unshift({ id: `suggestion-${Date.now()}`, content: text, status: '已提交', time: nowLabel() })
  suggestionDraft.value = ''
}

const startPrivateChat = (name) => {
  alert(`已打开与 ${name} 的私聊入口（原型演示）`)
}
</script>

<style scoped>
.community-page {
  padding: 20px 16px 120px;
}

.page-head,
.show-card,
.section-card,
.media-card,
.actor-card,
.comment-card,
.suggestion-item {
  border-radius: 16px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
}

.page-head,
.section-card {
  padding: 16px;
  margin-bottom: 16px;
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

.page-head p,
.detail-head p,
.show-card p,
.detail-copy,
.actor-main p,
.comment-main p {
  margin: 8px 0 0;
  color: var(--text-secondary);
  font-size: 13px;
  line-height: 1.7;
}

.actor-main {
  cursor: pointer;
}

.show-list,
.media-grid,
.actor-list,
.comment-list,
.suggestion-list {
  display: grid;
  gap: 12px;
}

.show-list {
  margin-bottom: 16px;
}

.show-card {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr);
  gap: 12px;
  padding: 12px;
}

.show-card img {
  width: 96px;
  height: 112px;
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
  font-size: 11px;
  font-weight: 700;
}

.show-card h2 {
  margin-top: 8px;
  font-size: 18px;
}

.show-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.show-meta span {
  min-height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  background: rgba(47, 109, 98, 0.1);
  color: var(--brand-green);
  font-size: 11px;
}

.detail-head {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr);
  gap: 12px;
  align-items: start;
  margin-bottom: 16px;
}

.back-btn {
  height: 38px;
  border-radius: 999px;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  color: var(--text-main);
}

.media-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin-bottom: 16px;
}

.media-card {
  overflow: hidden;
}

.media-card:first-child {
  grid-column: 1 / -1;
}

.media-card img,
.media-card video {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  display: block;
}

.media-card strong {
  display: block;
  padding: 10px 12px;
  font-size: 13px;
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

.section-head span,
.text-btn {
  color: var(--brand-green);
  font-size: 12px;
}

.text-btn {
  border: none;
  background: transparent;
}

.actor-card,
.comment-card {
  display: grid;
  grid-template-columns: 42px minmax(0, 1fr) auto;
  gap: 10px;
  padding: 12px;
  align-items: start;
}

.avatar {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  border: none;
  background: rgba(159, 47, 36, 0.12);
  color: var(--brand-red);
  font-weight: 800;
}

.stars {
  display: flex;
  gap: 2px;
  margin-top: 8px;
}

.stars button,
.like-btn,
.comment-actions button {
  border: none;
  background: transparent;
  color: var(--text-secondary);
}

.stars button.active,
.like-btn {
  color: var(--brand-red);
}

.like-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding-top: 4px;
}

.composer {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 72px;
  gap: 8px;
}

.composer.vertical {
  display: grid;
  grid-template-columns: 1fr;
}

.composer input,
.composer textarea {
  width: 100%;
  border: 1px solid var(--border-color);
  border-radius: 12px;
  background: var(--surface-color);
  color: var(--text-main);
  padding: 10px 12px;
}

.composer textarea {
  min-height: 82px;
  resize: vertical;
}

.primary-btn {
  height: 40px;
  border: none;
  border-radius: 999px;
  background: var(--brand-red);
  color: #fff;
}

.cancel-reply {
  margin-top: 8px;
  border: none;
  background: transparent;
  color: var(--brand-red);
  font-size: 12px;
}

.comment-list {
  margin-top: 12px;
}

.comment-card {
  grid-template-columns: 42px minmax(0, 1fr);
}

.comment-top,
.comment-actions {
  display: flex;
  justify-content: space-between;
  gap: 8px;
}

.comment-top span {
  color: var(--text-tertiary);
  font-size: 11px;
}

.reply-list {
  display: grid;
  gap: 6px;
  margin-top: 10px;
  padding: 10px;
  border-radius: 12px;
  background: var(--panel-muted);
  color: var(--text-secondary);
  font-size: 12px;
}

.reply-list button {
  border: none;
  background: transparent;
  color: var(--brand-green);
  padding: 0;
}

.comment-actions {
  justify-content: flex-start;
  margin-top: 10px;
}

.comment-actions button {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.suggestion-item {
  padding: 12px;
}

.suggestion-item span {
  display: block;
  margin-top: 6px;
  color: var(--text-secondary);
  font-size: 12px;
}
</style>
