<template>
  <div class="app-container">
    <header class="app-header">
      <div class="header-left">
        <div class="logo">⚓</div>
        <div class="title-group">
          <h1>数字孪生港口智能调度系统</h1>
          <p class="subtitle">Digital Twin Port Intelligent Scheduling Platform</p>
        </div>
      </div>
      <div class="header-center">
        <StatsBar :stats="globalStats" :congestion="latestCongestion" />
      </div>
      <div class="header-right">
        <div class="user-info">
          <span class="user-dot" :style="{ background: currentUser.color }"></span>
          <span class="user-name">{{ currentUser.userName }}</span>
          <span class="user-role">{{ roleText }}</span>
        </div>
        <div class="time-display">{{ currentTime }}</div>
      </div>
    </header>

    <main class="app-main">
      <aside class="sidebar-left">
        <StatsPanel :stats="globalStats" :shipStats="shipStats" :containerStats="containerStats" :craneStats="craneStats" :opStats="opStats" />
      </aside>

      <section class="scene-area">
        <PortScene
          ref="portSceneRef"
          :ships="ships"
          :containers="containers"
          :cranes="cranes"
          :operations="operations"
          :onlineUsers="onlineUsers"
          @object-select="handleObjectSelect"
          @cursor-move="handleCursorMove"
        />
        <SceneControls @view-change="handleViewChange" />
      </section>

      <aside class="sidebar-right">
        <div class="tabs">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            :class="['tab-btn', { active: activeTab === tab.key }]"
            @click="activeTab = tab.key"
          >{{ tab.label }}</button>
        </div>
        <div class="tab-content">
          <OperationPanel
            v-if="activeTab === 'operation'"
            :operations="operations"
            @create-operation="handleCreateOperation"
          />
          <CongestionPanel
            v-if="activeTab === 'congestion'"
            :latest="latestCongestion"
            :history="congestionHistory"
            :predictions="congestionPredictions"
          />
          <CollaborationPanel
            v-if="activeTab === 'collab'"
            :users="onlineUsers"
            :messages="chatMessages"
            :currentUser="currentUser"
            @send-message="handleSendMessage"
          />
          <DetailPanel
            v-if="activeTab === 'detail'"
            :selected="selectedObject"
          />
        </div>
      </aside>
    </main>
  </div>
</template>

<script setup>import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue';
import PortScene from './components/PortScene.vue';
import SceneControls from './components/SceneControls.vue';
import StatsBar from './components/StatsBar.vue';
import StatsPanel from './components/StatsPanel.vue';
import OperationPanel from './components/OperationPanel.vue';
import CongestionPanel from './components/CongestionPanel.vue';
import CollaborationPanel from './components/CollaborationPanel.vue';
import DetailPanel from './components/DetailPanel.vue';
import { api } from './services/api.js';
import { socket } from './services/socket.js';
const currentUser = reactive({
 sessionId: '',
 userId: '',
 userName: `调度员${Math.floor(Math.random() * 900 + 100)}`,
 role: 'dispatcher',
 color: '#4ECDC4',
});
const roleText = computed(() => {
 const map = { admin: '管理员', operator: '操作员', dispatcher: '调度员', viewer: '观察员' };
 return map[currentUser.role] || '观察员';
});
const currentTime = ref('');
const timer = setInterval(() => {
 const d = new Date();
 currentTime.value = d.toLocaleString('zh-CN');
}, 1000);
const activeTab = ref('operation');
const tabs = [
 { key: 'operation', label: '作业指令' },
 { key: 'congestion', label: '拥堵预警' },
 { key: 'collab', label: '协同操作' },
 { key: 'detail', label: '对象详情' },
];
const globalStats = reactive({
 shipCount: 0,
 dockedCount: 0,
 containerCount: 0,
 activeCraneCount: 0,
 pendingOps: 0,
 progressOps: 0,
 completedOps: 0,
});
const shipStats = reactive({ total: 0, docked: 0, loading: 0, unloading: 0, approaching: 0, anchored: 0, departing: 0 });
const containerStats = reactive({ total: 0, stacked: 0, moving: 0, onboard: 0, loading: 0, unloading: 0, bySize: { '20ft': 0, '40ft': 0, '40hc': 0 } });
const craneStats = reactive({ total: 0, idle: 0, loading: 0, unloading: 0, moving: 0, maintenance: 0, byType: { quay: 0, yard: 0, rubber: 0 } });
const opStats = reactive({ total: 0, pending: 0, inProgress: 0, completed: 0, cancelled: 0, failed: 0, byType: {}, byPriority: {} });
const ships = ref([]);
const containers = ref([]);
const cranes = ref([]);
const operations = ref([]);
const onlineUsers = ref([]);
const chatMessages = ref([]);
const latestCongestion = ref(null);
const congestionHistory = ref({ timestamps: [], scores: [], levels: [] });
const congestionPredictions = ref(null);
const selectedObject = ref(null);
const portSceneRef = ref(null);
async function loadAllData() {
 try {
 ships.value = await api.getShips();
 containers.value = await api.getContainers();
 cranes.value = await api.getCranes();
 operations.value = await api.getOperations();
 shipStats.value = await api.getShipStats();
 containerStats.value = await api.getContainerStats();
 craneStats.value = await api.getCraneStats();
 opStats.value = await api.getOpStats();
 latestCongestion.value = await api.getCongestionLatest();
 congestionHistory.value = await api.getCongestionHistory();
 congestionPredictions.value = await api.getCongestionPredictions();
 }
 catch (e) {
 console.warn('数据加载失败', e);
 }
}
function handleObjectSelect(obj) {
 selectedObject.value = obj;
 activeTab.value = 'detail';
}
function handleCursorMove(pos) {
 socket.emit('cursor:move', pos);
}
function handleViewChange(view) {
 socket.emit('view:change', { view });
 if (portSceneRef.value) {
 portSceneRef.value.setView(view);
 }
}
async function handleCreateOperation(data) {
 try {
 const op = await api.createOperation(data);
 socket.emit('operation:create', op);
 operations.value.unshift(op);
 }
 catch (e) {
 console.error(e);
 }
}
function handleSendMessage(message) {
 socket.emit('chat:message', { message });
}
onMounted(async () => {
 await loadAllData();
 socket.connect(currentUser.userName, currentUser.role);
 socket.on('session:init', (data) => {
 currentUser.sessionId = data.sessionId;
 Object.assign(currentUser, data.user);
 onlineUsers.value = data.userList;
 });
 socket.on('user:joined', (data) => {
 onlineUsers.value = data.userList;
 });
 socket.on('user:left', (data) => {
 onlineUsers.value = data.userList;
 });
 socket.on('ship:update', (data) => {
 for (const s of data.ships) {
 const idx = ships.value.findIndex(x => x.id === s.id);
 if (idx >= 0)
 ships.value[idx] = { ...ships.value[idx], ...s };
 else
 ships.value.push(s);
 }
 });
 socket.on('container:update', (data) => {
 for (const c of data.containers) {
 const idx = containers.value.findIndex(x => x.id === c.id);
 if (idx >= 0)
 containers.value[idx] = { ...containers.value[idx], ...c };
 }
 });
 socket.on('crane:update', (data) => {
 for (const c of data.cranes) {
 const idx = cranes.value.findIndex(x => x.id === c.id);
 if (idx >= 0)
 cranes.value[idx] = { ...cranes.value[idx], ...c };
 }
 });
 socket.on('operation:update', (data) => {
 for (const o of data.operations) {
 const idx = operations.value.findIndex(x => x.id === o.id);
 if (idx >= 0)
 operations.value[idx] = { ...operations.value[idx], ...o };
 }
 });
 socket.on('operation:created', (data) => {
 const idx = operations.value.findIndex(x => x.id === data.id);
 if (idx < 0)
 operations.value.unshift(data);
 });
 socket.on('port:update', (data) => {
 if (data.type === 'congestion')
 latestCongestion.value = data.data;
 });
 socket.on('congestion:alert', (data) => {
 latestCongestion.value = data;
 });
 socket.on('statistics:update', (data) => {
 Object.assign(globalStats, data);
 });
 socket.on('chat:new', (msg) => {
 chatMessages.value.push(msg);
 if (chatMessages.value.length > 100)
 chatMessages.value.shift();
 });
});
onBeforeUnmount(() => {
 clearInterval(timer);
 socket.disconnect();
});
</script>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: linear-gradient(180deg, #0a0e27 0%, #0f1636 100%);
}

.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 20px;
  background: linear-gradient(90deg, rgba(20,40,80,0.95), rgba(30,60,120,0.9));
  border-bottom: 1px solid rgba(100,150,255,0.3);
  box-shadow: 0 2px 20px rgba(0,0,0,0.5);
  height: 64px;
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}
.logo {
  font-size: 32px;
  filter: drop-shadow(0 0 8px rgba(100,180,255,0.8));
}
.title-group h1 {
  font-size: 20px;
  font-weight: 700;
  background: linear-gradient(90deg, #7ec8ff, #ffffff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  letter-spacing: 2px;
}
.title-group .subtitle {
  font-size: 11px;
  color: rgba(200,220,255,0.6);
  letter-spacing: 1px;
}

.header-center {
  flex: 1;
  display: flex;
  justify-content: center;
  padding: 0 20px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}
.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(0,0,0,0.3);
  padding: 6px 14px;
  border-radius: 20px;
  border: 1px solid rgba(100,150,255,0.3);
}
.user-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  box-shadow: 0 0 8px currentColor;
}
.user-name {
  font-size: 13px;
  font-weight: 600;
}
.user-role {
  font-size: 11px;
  color: rgba(150,200,255,0.8);
  background: rgba(100,150,255,0.15);
  padding: 2px 8px;
  border-radius: 10px;
}
.time-display {
  font-size: 13px;
  color: #8ab4ff;
  font-family: 'Courier New', monospace;
  background: rgba(0,0,0,0.3);
  padding: 6px 14px;
  border-radius: 6px;
  border: 1px solid rgba(100,150,255,0.2);
}

.app-main {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.sidebar-left {
  width: 260px;
  flex-shrink: 0;
  background: rgba(15,20,45,0.85);
  border-right: 1px solid rgba(100,150,255,0.2);
  overflow-y: auto;
}

.scene-area {
  flex: 1;
  position: relative;
  overflow: hidden;
}

.sidebar-right {
  width: 340px;
  flex-shrink: 0;
  background: rgba(15,20,45,0.85);
  border-left: 1px solid rgba(100,150,255,0.2);
  display: flex;
  flex-direction: column;
}

.tabs {
  display: flex;
  border-bottom: 1px solid rgba(100,150,255,0.2);
  background: rgba(0,0,0,0.3);
}
.tab-btn {
  flex: 1;
  padding: 12px 8px;
  background: transparent;
  border: none;
  color: rgba(200,220,255,0.6);
  font-size: 13px;
  transition: all 0.2s;
  border-bottom: 2px solid transparent;
}
.tab-btn:hover {
  color: #a8c8ff;
  background: rgba(100,150,255,0.08);
}
.tab-btn.active {
  color: #7ec8ff;
  background: rgba(100,150,255,0.15);
  border-bottom: 2px solid #4a9eff;
}

.tab-content {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}
</style>
