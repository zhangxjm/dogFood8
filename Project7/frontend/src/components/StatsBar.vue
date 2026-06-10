<template>
  <div class="stats-bar">
    <div class="stat-item">
      <span class="stat-icon">🚢</span>
      <span class="stat-value">{{ stats.dockedCount }}/{{ stats.shipCount }}</span>
      <span class="stat-label">船舶在港</span>
    </div>
    <div class="stat-divider"></div>
    <div class="stat-item">
      <span class="stat-icon">📦</span>
      <span class="stat-value">{{ stats.containerCount }}</span>
      <span class="stat-label">集装箱</span>
    </div>
    <div class="stat-divider"></div>
    <div class="stat-item">
      <span class="stat-icon">🏗️</span>
      <span class="stat-value">{{ stats.activeCraneCount }}</span>
      <span class="stat-label">作业吊机</span>
    </div>
    <div class="stat-divider"></div>
    <div class="stat-item">
      <span class="stat-icon">📋</span>
      <span class="stat-value">{{ stats.pendingOps }}</span>
      <span class="stat-label">待办指令</span>
    </div>
    <div class="stat-divider"></div>
    <div class="stat-item">
      <span class="stat-icon">⚙️</span>
      <span class="stat-value">{{ stats.progressOps }}</span>
      <span class="stat-label">进行中</span>
    </div>
    <div class="stat-divider"></div>
    <div class="stat-item congestion" :class="congestionLevel">
      <span class="stat-icon">⚠️</span>
      <span class="stat-value">{{ congestion ? congestion.score : 0 }}分</span>
      <span class="stat-label">{{ congestionText }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  stats: { type: Object, default: () => ({}) },
  congestion: { type: Object, default: null },
});

const congestionLevel = computed(() => props.congestion?.level || 'low');
const congestionText = computed(() => {
  const m = { low: '畅通', medium: '轻度拥堵', high: '中度拥堵', critical: '严重拥堵' };
  return m[congestionLevel.value] || '畅通';
});
</script>

<style scoped>
.stats-bar {
  display: flex;
  align-items: center;
  gap: 16px;
  background: rgba(0, 0, 0, 0.35);
  padding: 6px 20px;
  border-radius: 24px;
  border: 1px solid rgba(100, 150, 255, 0.25);
}
.stat-item {
  display: flex;
  align-items: center;
  gap: 6px;
}
.stat-icon {
  font-size: 16px;
}
.stat-value {
  font-size: 15px;
  font-weight: 700;
  color: #7ec8ff;
  font-family: 'Courier New', monospace;
}
.stat-label {
  font-size: 11px;
  color: rgba(200, 220, 255, 0.6);
}
.stat-divider {
  width: 1px;
  height: 20px;
  background: rgba(100, 150, 255, 0.2);
}
.congestion.low .stat-value { color: #50c878; }
.congestion.medium .stat-value { color: #ffcc00; }
.congestion.high .stat-value { color: #ff8c00; }
.congestion.critical .stat-value { color: #ff4444; animation: blink 1s infinite; }
@keyframes blink {
  50% { opacity: 0.4; }
}
</style>
