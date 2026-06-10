<template>
  <div class="collab-panel">
    <div class="users-section">
      <h4>👥 在线用户 ({{ users.length }})</h4>
      <div class="user-list">
        <div v-for="u in users" :key="u.socketId || u.sessionId" class="user-item">
          <span class="user-avatar" :style="{ background: u.color }">{{ u.userName?.charAt(0) || 'U' }}</span>
          <div class="user-info">
            <div class="user-name">{{ u.userName }}</div>
            <div class="user-view">{{ viewText(u.currentView) }} · {{ roleText(u.role) }}</div>
          </div>
          <span class="user-status online"></span>
        </div>
      </div>
    </div>

    <div class="chat-section">
      <h4>💬 协同通讯</h4>
      <div class="chat-messages" ref="chatRef">
        <div v-for="(msg, i) in messages" :key="i" class="chat-msg" :class="{ self: msg.socketId === currentSocketId }">
          <div class="msg-header">
            <span class="msg-name" :style="{ color: msg.color }">{{ msg.userName }}</span>
            <span class="msg-time">{{ formatTime(msg.timestamp) }}</span>
          </div>
          <div class="msg-body">{{ msg.message }}</div>
        </div>
        <div v-if="messages.length === 0" class="no-msg">暂无消息</div>
      </div>
      <div class="chat-input">
        <input
          v-model="inputMsg"
          @keyup.enter="send"
          placeholder="输入消息，回车发送..."
        />
        <button @click="send">发送</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue';

const props = defineProps({
  users: { type: Array, default: () => [] },
  messages: { type: Array, default: () => [] },
  currentUser: { type: Object, default: () => ({}) },
});

const emit = defineEmits(['send-message']);

const inputMsg = ref('');
const chatRef = ref(null);

const currentSocketId = ref('');

watch(() => props.currentUser, (u) => {
  if (u?.sessionId) {
    // socketId will be set from socket events
  }
}, { immediate: true });

watch(() => props.messages, () => {
  nextTick(() => {
    if (chatRef.value) {
      chatRef.value.scrollTop = chatRef.value.scrollHeight;
    }
  });
}, { deep: true });

function send() {
  if (!inputMsg.value.trim()) return;
  emit('send-message', inputMsg.value.trim());
  inputMsg.value = '';
}

function viewText(v) {
  return { overview: '全景', berth: '泊位', yard: '堆场', ship: '船舶', top: '俯视' }[v] || v || '全景';
}
function roleText(r) {
  return { admin: '管理员', operator: '操作员', dispatcher: '调度员', viewer: '观察员' }[r] || '观察员';
}
function formatTime(t) {
  if (!t) return '';
  const d = new Date(t);
  return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
}
</script>

<style scoped>
.collab-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
}
.users-section {
  margin-bottom: 12px;
}
.users-section h4, .chat-section h4 {
  font-size: 12px;
  color: #7ec8ff;
  margin-bottom: 8px;
}
.user-list {
  max-height: 160px;
  overflow-y: auto;
}
.user-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  background: rgba(0,0,0,0.2);
  border-radius: 6px;
  margin-bottom: 4px;
}
.user-avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
  color: #fff;
}
.user-info { flex: 1; }
.user-name {
  font-size: 12px;
  font-weight: 600;
  color: #fff;
}
.user-view {
  font-size: 10px;
  color: rgba(200,220,255,0.5);
}
.user-status {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}
.user-status.online {
  background: #50c878;
  box-shadow: 0 0 6px #50c878;
}
.chat-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}
.chat-messages {
  flex: 1;
  overflow-y: auto;
  background: rgba(0,0,0,0.2);
  border-radius: 6px;
  padding: 8px;
  min-height: 150px;
  margin-bottom: 8px;
}
.chat-msg {
  margin-bottom: 8px;
}
.chat-msg.self {
  text-align: right;
}
.msg-header {
  display: flex;
  gap: 8px;
  margin-bottom: 2px;
  font-size: 10px;
}
.chat-msg.self .msg-header {
  justify-content: flex-end;
}
.msg-name {
  font-weight: 600;
}
.msg-time {
  color: rgba(200,220,255,0.4);
}
.msg-body {
  font-size: 12px;
  color: rgba(255,255,255,0.85);
  background: rgba(100,150,255,0.12);
  padding: 6px 10px;
  border-radius: 4px;
  display: inline-block;
  max-width: 80%;
  word-break: break-word;
}
.chat-msg.self .msg-body {
  background: rgba(74,158,255,0.25);
}
.no-msg {
  text-align: center;
  padding: 20px;
  color: rgba(200,220,255,0.3);
  font-size: 11px;
}
.chat-input {
  display: flex;
  gap: 6px;
}
.chat-input input {
  flex: 1;
  background: rgba(0,0,0,0.4);
  border: 1px solid rgba(100,150,255,0.3);
  color: #fff;
  padding: 8px 10px;
  border-radius: 6px;
  font-size: 12px;
}
.chat-input button {
  background: linear-gradient(135deg, #4a9eff, #2a7edb);
  border: none;
  color: white;
  padding: 8px 14px;
  border-radius: 6px;
  font-size: 12px;
}
</style>
