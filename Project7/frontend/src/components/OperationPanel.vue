<template>
  <div class="op-panel">
    <div class="op-header">
      <h3>作业指令列表</h3>
      <button class="create-btn" @click="showCreate = true">+ 新建</button>
    </div>

    <div v-if="showCreate" class="create-form">
      <div class="form-row">
        <label>作业名称</label>
        <input v-model="newOp.name" placeholder="请输入作业名称" />
      </div>
      <div class="form-row">
        <label>作业类型</label>
        <select v-model="newOp.type">
          <option value="load">装船作业</option>
          <option value="unload">卸船作业</option>
          <option value="move">移箱作业</option>
          <option value="dock">船舶靠泊</option>
          <option value="undock">船舶离泊</option>
          <option value="inspect">查验作业</option>
        </select>
      </div>
      <div class="form-row">
        <label>优先级</label>
        <select v-model="newOp.priority">
          <option value="low">低</option>
          <option value="medium">中</option>
          <option value="high">高</option>
          <option value="urgent">紧急</option>
        </select>
      </div>
      <div class="form-row">
        <label>描述</label>
        <input v-model="newOp.description" placeholder="作业描述" />
      </div>
      <div class="form-actions">
        <button class="cancel-btn" @click="showCreate = false">取消</button>
        <button class="submit-btn" @click="submit">提交</button>
      </div>
    </div>

    <div class="filter-bar">
      <button
        v-for="f in filters"
        :key="f.key"
        :class="['filter-btn', { active: activeFilter === f.key }]"
        @click="activeFilter = f.key"
      >{{ f.label }} ({{ filterCount(f.key) }})</button>
    </div>

    <div class="op-list">
      <div
        v-for="op in filteredOps"
        :key="op.id"
        class="op-item"
        :class="'status-' + op.status"
      >
        <div class="op-top">
          <span class="op-name">{{ op.name }}</span>
          <span :class="['op-status', 'status-' + op.status]">{{ statusText(op.status) }}</span>
        </div>
        <div class="op-meta">
          <span :class="['priority', 'p-' + op.priority]">{{ priorityText(op.priority) }}</span>
          <span class="op-type">{{ typeText(op.type) }}</span>
          <span class="op-user">{{ op.assignedUser || '未分配' }}</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: op.progress + '%' }"></div>
        </div>
        <div class="op-info">
          <span>进度: {{ Math.round(op.progress || 0) }}%</span>
          <span v-if="op.estimatedDuration">预计: {{ op.estimatedDuration }}分钟</span>
        </div>
      </div>
      <div v-if="filteredOps.length === 0" class="empty">暂无作业指令</div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, reactive } from 'vue';

const props = defineProps({
  operations: { type: Array, default: () => [] },
});

const emit = defineEmits(['create-operation']);

const showCreate = ref(false);
const activeFilter = ref('all');
const newOp = reactive({
  name: '',
  type: 'move',
  priority: 'medium',
  description: '',
});

const filters = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待办' },
  { key: 'in_progress', label: '执行中' },
  { key: 'completed', label: '已完成' },
];

const filteredOps = computed(() => {
  if (activeFilter.value === 'all') return props.operations;
  return props.operations.filter(o => o.status === activeFilter.value);
});

function filterCount(key) {
  if (key === 'all') return props.operations.length;
  return props.operations.filter(o => o.status === key).length;
}

function statusText(s) {
  return { pending: '待办', in_progress: '执行中', completed: '已完成', cancelled: '已取消', failed: '失败' }[s] || s;
}
function typeText(t) {
  return { load: '装船', unload: '卸船', move: '移箱', dock: '靠泊', undock: '离泊', inspect: '查验' }[t] || t;
}
function priorityText(p) {
  return { low: '低', medium: '中', high: '高', urgent: '紧急' }[p] || p;
}

function submit() {
  if (!newOp.name) return;
  emit('create-operation', { ...newOp, status: 'pending' });
  newOp.name = '';
  newOp.description = '';
  showCreate.value = false;
}
</script>

<style scoped>
.op-panel { }
.op-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}
.op-header h3 {
  font-size: 14px;
  color: #7ec8ff;
}
.create-btn {
  background: linear-gradient(135deg, #4a9eff, #2a7edb);
  border: none;
  color: white;
  padding: 5px 12px;
  border-radius: 4px;
  font-size: 12px;
}
.create-form {
  background: rgba(0, 0, 0, 0.3);
  padding: 12px;
  border-radius: 6px;
  margin-bottom: 12px;
  border: 1px solid rgba(100, 150, 255, 0.2);
}
.form-row {
  margin-bottom: 8px;
}
.form-row label {
  display: block;
  font-size: 11px;
  color: rgba(200, 220, 255, 0.6);
  margin-bottom: 3px;
}
.form-row input,
.form-row select {
  width: 100%;
  background: rgba(0, 0, 0, 0.4);
  border: 1px solid rgba(100, 150, 255, 0.3);
  color: #fff;
  padding: 6px 8px;
  border-radius: 4px;
  font-size: 12px;
}
.form-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-top: 8px;
}
.cancel-btn {
  background: rgba(255, 255, 255, 0.1);
  border: none;
  color: rgba(255, 255, 255, 0.7);
  padding: 5px 12px;
  border-radius: 4px;
  font-size: 12px;
}
.submit-btn {
  background: linear-gradient(135deg, #50c878, #27ae60);
  border: none;
  color: white;
  padding: 5px 14px;
  border-radius: 4px;
  font-size: 12px;
}
.filter-bar {
  display: flex;
  gap: 4px;
  margin-bottom: 10px;
}
.filter-btn {
  flex: 1;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(100, 150, 255, 0.2);
  color: rgba(200, 220, 255, 0.7);
  padding: 5px;
  border-radius: 4px;
  font-size: 11px;
  transition: all 0.2s;
}
.filter-btn.active {
  background: rgba(74, 158, 255, 0.3);
  border-color: #4a9eff;
  color: #7ec8ff;
}
.op-list {
  max-height: calc(100vh - 260px);
  overflow-y: auto;
}
.op-item {
  background: rgba(0, 0, 0, 0.25);
  border-left: 3px solid #4a9eff;
  border-radius: 4px;
  padding: 10px;
  margin-bottom: 8px;
}
.op-item.status-pending { border-left-color: #ffcc00; }
.op-item.status-in_progress { border-left-color: #4a9eff; }
.op-item.status-completed { border-left-color: #50c878; }
.op-item.status-failed { border-left-color: #ff4444; }
.op-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}
.op-name {
  font-size: 13px;
  font-weight: 600;
  color: #fff;
}
.op-status {
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 10px;
}
.op-status.status-pending { background: rgba(255,204,0,0.2); color: #ffcc00; }
.op-status.status-in_progress { background: rgba(74,158,255,0.2); color: #7ec8ff; }
.op-status.status-completed { background: rgba(80,200,120,0.2); color: #50c878; }
.op-status.status-failed { background: rgba(255,68,68,0.2); color: #ff4444; }
.op-meta {
  display: flex;
  gap: 6px;
  margin-bottom: 6px;
}
.op-meta > span {
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 8px;
  background: rgba(100, 150, 255, 0.1);
  color: rgba(200, 220, 255, 0.7);
}
.priority.p-low { background: rgba(80,200,120,0.15); color: #50c878; }
.priority.p-medium { background: rgba(74,158,255,0.15); color: #7ec8ff; }
.priority.p-high { background: rgba(255,140,0,0.15); color: #ff8c00; }
.priority.p-urgent { background: rgba(255,68,68,0.15); color: #ff4444; }
.progress-bar {
  height: 4px;
  background: rgba(0, 0, 0, 0.4);
  border-radius: 2px;
  overflow: hidden;
  margin-bottom: 4px;
}
.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #4a9eff, #7ec8ff);
  transition: width 0.3s;
}
.op-info {
  display: flex;
  justify-content: space-between;
  font-size: 10px;
  color: rgba(200, 220, 255, 0.5);
}
.empty {
  text-align: center;
  padding: 30px;
  color: rgba(200, 220, 255, 0.4);
  font-size: 12px;
}
</style>
