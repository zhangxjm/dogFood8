<template>
  <div class="controls-bar">
    <button
      v-for="v in views"
      :key="v.key"
      :class="['view-btn', { active: currentView === v.key }]"
      @click="select(v.key)"
    >
      <span class="btn-icon">{{ v.icon }}</span>
      <span class="btn-label">{{ v.label }}</span>
    </button>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const emit = defineEmits(['view-change']);
const currentView = ref('overview');

const views = [
  { key: 'overview', icon: '🌐', label: '全景' },
  { key: 'berth', icon: '⚓', label: '泊位' },
  { key: 'yard', icon: '📦', label: '堆场' },
  { key: 'ship', icon: '🚢', label: '船舶' },
  { key: 'top', icon: '🔝', label: '俯视' },
];

function select(key) {
  currentView.value = key;
  emit('view-change', key);
}
</script>

<style scoped>
.controls-bar {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
  background: rgba(10, 20, 50, 0.9);
  padding: 8px;
  border-radius: 10px;
  border: 1px solid rgba(100, 150, 255, 0.3);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
  z-index: 10;
}
.view-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  background: transparent;
  border: 1px solid transparent;
  color: rgba(200, 220, 255, 0.7);
  padding: 8px 14px;
  border-radius: 6px;
  transition: all 0.2s;
  min-width: 64px;
}
.view-btn:hover {
  background: rgba(100, 150, 255, 0.15);
  color: #aaccff;
}
.view-btn.active {
  background: rgba(100, 150, 255, 0.3);
  border-color: #4a9eff;
  color: #ffffff;
}
.btn-icon {
  font-size: 18px;
}
.btn-label {
  font-size: 11px;
}
</style>
