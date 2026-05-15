<template>
  <nav class="bottom-nav">
    <button class="nav-item" :class="{ active: route.path === '/' }" @click="go('/')">
      <HomeIcon class="icon" />
      <span>首页</span>
    </button>
    <button class="nav-item" :class="{ active: route.path.startsWith('/learn') }" @click="go('/learn')">
      <MicIcon class="icon" />
      <span>教学</span>
    </button>
    <button class="nav-item" :class="{ active: route.path === '/community' }" @click="go('/community')">
      <MessageSquareIcon class="icon" />
      <span>互动</span>
    </button>
    <button class="nav-item" :class="{ active: route.path.startsWith('/tickets') || route.path === '/ticket-wallet' }" @click="go('/tickets')">
      <TicketIcon class="icon" />
      <span>票务</span>
    </button>
    <button class="nav-item" :class="{ active: route.path === '/shop' }" @click="go('/shop')">
      <ShoppingBagIcon class="icon" />
      <span>商城</span>
    </button>
    <button class="nav-item" :class="{ active: route.path === '/profile' }" @click="go('/profile')">
      <UserIcon class="icon" />
      <span>我的</span>
    </button>
  </nav>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router'
import {
  Home as HomeIcon,
  MessageSquare as MessageSquareIcon,
  Mic as MicIcon,
  ShoppingBag as ShoppingBagIcon,
  Ticket as TicketIcon,
  User as UserIcon
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()

const go = (path) => {
  if (route.path !== path) {
    router.push(path)
  }
}
</script>

<style scoped>
.bottom-nav {
  position: fixed;
  left: 10px;
  right: 10px;
  bottom: 12px;
  height: var(--bottom-nav-height);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 4px;
  background: rgba(255, 250, 245, 0.94);
  border: 1px solid rgba(192, 160, 125, 0.28);
  border-radius: 18px;
  box-shadow: 0 18px 36px rgba(46, 28, 16, 0.16);
  backdrop-filter: blur(16px);
  z-index: 100;
}

.nav-item {
  flex: 1 1 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  color: var(--text-secondary);
  font-size: 10px;
  border: none;
  background: transparent;
  transition: color 0.2s ease, transform 0.2s ease;
}

.nav-item.active {
  color: var(--brand-red);
  font-weight: 700;
}

.nav-item:active {
  transform: scale(0.97);
}

.icon {
  width: 19px;
  height: 19px;
}
</style>
