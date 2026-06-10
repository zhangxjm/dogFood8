<template>
  <div class="detail-panel">
    <template v-if="selected">
      <div class="detail-header" :class="'type-' + (selected.type || '')">
        <div class="detail-icon">{{ typeIcon }}</div>
        <div class="detail-title">{{ selected.data?.name || selected.data?.code || '对象详情' }}</div>
      </div>

      <div class="detail-body">
        <div class="detail-row">
          <span class="row-label">类型</span>
          <span class="row-value">{{ typeText }}</span>
        </div>

        <template v-if="selected.type === 'ship'">
          <div class="detail-row"><span class="row-label">IMO编号</span><span class="row-value">{{ selected.data?.imoNumber || '-' }}</span></div>
          <div class="detail-row"><span class="row-label">当前状态</span><span class="row-value">{{ shipStatus(selected.data?.status) }}</span></div>
          <div class="detail-row"><span class="row-label">船长</span><span class="row-value">{{ selected.data?.length }} 米</span></div>
          <div class="detail-row"><span class="row-label">载重容量</span><span class="row-value">{{ selected.data?.capacity }} 箱</span></div>
          <div class="detail-row"><span class="row-label">在船箱量</span><span class="row-value">{{ selected.data?.containersOnBoard }} 箱</span></div>
          <div class="detail-row"><span class="row-label">船籍</span><span class="row-value">{{ selected.data?.flag || '-' }}</span></div>
          <div class="detail-row"><span class="row-label">代理</span><span class="row-value">{{ selected.data?.agent || '-' }}</span></div>
          <div class="detail-row"><span class="row-label">目的港</span><span class="row-value">{{ selected.data?.destination || '-' }}</span></div>
          <div class="detail-row"><span class="row-label">预计到港</span><span class="row-value">{{ selected.data?.eta || '-' }}</span></div>
          <div class="detail-row"><span class="row-label">预计离港</span><span class="row-value">{{ selected.data?.etd || '-' }}</span></div>
        </template>

        <template v-if="selected.type === 'container'">
          <div class="detail-row"><span class="row-label">箱号</span><span class="row-value">{{ selected.data?.code }}</span></div>
          <div class="detail-row"><span class="row-label">尺寸</span><span class="row-value">{{ selected.data?.size }}</span></div>
          <div class="detail-row"><span class="row-label">状态</span><span class="row-value">{{ containerStatus(selected.data?.status) }}</span></div>
          <div class="detail-row"><span class="row-label">货物</span><span class="row-value">{{ selected.data?.content || '-' }}</span></div>
          <div class="detail-row"><span class="row-label">重量</span><span class="row-value">{{ selected.data?.weight }} 吨</span></div>
          <div class="detail-row"><span class="row-label">堆场</span><span class="row-value">{{ selected.data?.stackYard || '-' }}</span></div>
          <div class="detail-row"><span class="row-label">位置</span><span class="row-value">B{{ selected.data?.bay }} / R{{ selected.data?.row }} / T{{ selected.data?.tier }}</span></div>
          <div class="detail-row"><span class="row-label">起运港</span><span class="row-value">{{ selected.data?.fromPort || '-' }}</span></div>
          <div class="detail-row"><span class="row-label">目的港</span><span class="row-value">{{ selected.data?.toPort || '-' }}</span></div>
          <div class="detail-row"><span class="row-label">承运人</span><span class="row-value">{{ selected.data?.carrier || '-' }}</span></div>
          <div class="detail-row"><span class="row-label">海关状态</span><span class="row-value">{{ selected.data?.customsStatus || '-' }}</span></div>
        </template>

        <template v-if="selected.type === 'crane'">
          <div class="detail-row"><span class="row-label">设备名称</span><span class="row-value">{{ selected.data?.name }}</span></div>
          <div class="detail-row"><span class="row-label">类型</span><span class="row-value">{{ craneType(selected.data?.type) }}</span></div>
          <div class="detail-row"><span class="row-label">状态</span><span class="row-value">{{ craneStatus(selected.data?.status) }}</span></div>
          <div class="detail-row"><span class="row-label">作业效率</span><span class="row-value">{{ selected.data?.efficiency }}%</span></div>
          <div class="detail-row"><span class="row-label">累计作业</span><span class="row-value">{{ selected.data?.totalMoves }} 次</span></div>
          <div class="detail-row"><span class="row-label">操作员</span><span class="row-value">{{ selected.data?.operatorName || '-' }}</span></div>
          <div class="detail-row"><span class="row-label">上次维保</span><span class="row-value">{{ selected.data?.lastMaintenance || '-' }}</span></div>
        </template>
      </div>

      <div class="detail-footer">
        <div class="pos-info">
          <span>位置: X{{ selected.data?.x?.toFixed(1) || 0 }}, Y{{ selected.data?.y?.toFixed(1) || 0 }}, Z{{ selected.data?.z?.toFixed(1) || 0 }}</span>
        </div>
      </div>
    </template>
    <template v-else>
      <div class="empty-detail">
      <div class="empty-icon">📋</div>
      <p>点击场景中的对象</p>
      <p class="sub">查看详细信息</p>
    </div>
    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  selected: { type: Object, default: null },
});

const typeText = computed(() => (
  { ship: '船舶', container: '集装箱', crane: '龙门吊' }[props.selected?.type] || '未知'
));

const typeIcon = computed(() => (
  { ship: '🚢', container: '📦', crane: '🏗️' }[props.selected?.type] || '📋'
));

function shipStatus(s) {
  return { approaching: '航行中', docked: '已靠泊', loading: '装货中', unloading: '卸货中', departing: '离泊中', anchored: '锚泊中' }[s] || s;
}
function containerStatus(s) {
  return { stacked: '堆存中', loading: '装船中', unloading: '卸船中', moving: '移动中', transit: '运输中', onboard: '在船上', empty: '空箱' }[s] || s;
}
function craneType(t) {
  return { quay: '岸桥', yard: '场桥', rubber: '轮胎吊' }[t] || t;
}
function craneStatus(s) {
  return { idle: '空闲', loading: '装船作业', unloading: '卸船作业', moving: '移动中', maintenance: '维护中' }[s] || s;
}
</script>

<style scoped>
.detail-panel { }
.detail-header {
  display: flex;
  align-items: center;
  gap: 10px;
  background: linear-gradient(135deg, rgba(74,158,255,0.3), rgba(74,158,255,0.05));
  border: 1px solid rgba(74,158,255,0.4);
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 12px;
}
.detail-header.type-container {
  background: linear-gradient(135deg, rgba(52,152,219,0.25), rgba(52,152,219,0.05));
  border-color: rgba(52,152,219,0.4);
}
.detail-header.type-crane {
  background: linear-gradient(135deg, rgba(231,76,60,0.25), rgba(231,76,60,0.05));
  border-color: rgba(231,76,60,0.4);
}
.detail-icon { font-size: 28px; }
.detail-title {
  font-size: 15px;
  font-weight: 700;
  color: #fff;
}
.detail-body {
  background: rgba(0,0,0,0.2);
  border-radius: 6px;
  padding: 4px 10px;
  margin-bottom: 10px;
}
.detail-row {
  display: flex;
  justify-content: space-between;
  padding: 7px 0;
  border-bottom: 1px solid rgba(100,150,255,0.06);
  font-size: 12px;
}
.detail-row:last-child { border-bottom: none; }
.row-label {
  color: rgba(200,220,255,0.55);
}
.row-value {
  color: #e0e6ff;
  font-weight: 500;
}
.detail-footer {
  background: rgba(0,0,0,0.15);
  border-radius: 6px;
  padding: 8px 10px;
}
.pos-info {
  font-size: 11px;
  color: rgba(200,220,255,0.6);
  font-family: 'Courier New', monospace;
}
.empty-detail {
  text-align: center;
  padding: 60px 20px;
}
.empty-icon {
  font-size: 48px;
  opacity: 0.4;
  margin-bottom: 12px;
}
.empty-detail p {
  color: rgba(200,220,255,0.5);
  font-size: 13px;
}
.empty-detail .sub {
  font-size: 11px;
  color: rgba(200,220,255,0.3);
  margin-top: 4px;
}
</style>
