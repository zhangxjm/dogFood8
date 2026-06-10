<template>
  <div class="congestion-panel">
    <div class="header-section" :class="'level-' + (latest?.level || 'low')">
      <div class="level-badge">{{ levelText }}</div>
      <div class="score-block">
        <span class="score-value">{{ latest?.score || 0 }}</span>
        <span class="score-label">拥堵指数</span>
      </div>
    </div>

    <div class="info-section">
      <div class="info-grid">
        <div class="info-item">
          <span class="info-label">等待船舶</span>
          <span class="info-value">{{ latest?.waitingShips || 0 }} 艘</span>
        </div>
        <div class="info-item">
          <span class="info-label">作业吊机</span>
          <span class="info-value">{{ latest?.activeCranes || 0 }} 台</span>
        </div>
        <div class="info-item">
          <span class="info-label">待办作业</span>
          <span class="info-value">{{ latest?.pendingOperations || 0 }} 项</span>
        </div>
        <div class="info-item">
          <span class="info-label">堆存箱量</span>
          <span class="info-value">{{ latest?.stackedContainers || 0 }} 箱</span>
        </div>
      </div>
    </div>

    <div class="wait-section">
      <div class="wait-label">平均等待时间</div>
      <div class="wait-value">{{ latest?.averageWaitTime || 0 }} <span class="unit">分钟</span></div>
    </div>

    <div class="pred-section">
      <h4>🔮 拥堵预判</h4>
      <p class="pred-text">{{ latest?.prediction || '暂无预测数据' }}</p>
      <div class="pred-bars">
        <div v-for="p in predictions?.predictions || []" :key="p.offsetMinutes" class="pred-bar-item">
          <span class="pred-time">{{ p.offsetMinutes }}分钟</span>
          <div class="pred-track">
            <div
              class="pred-fill"
              :class="'level-' + p.predictedLevel"
              :style="{ width: p.predictedScore + '%' }"
            ></div>
          </div>
          <span class="pred-score">{{ p.predictedScore }}</span>
        </div>
      </div>
    </div>

    <div class="suggest-section">
      <h4>💡 调度建议</h4>
      <p class="suggest-text">{{ latest?.suggestions || '暂无建议' }}</p>
    </div>

    <div class="history-section">
      <h4>📈 历史趋势</h4>
      <div class="history-chart">
        <svg viewBox="0 0 300 80" preserveAspectRatio="none">
          <defs>
            <linearGradient id="grad" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stop-color="#4a9eff" stop-opacity="0.6"/>
              <stop offset="100%" stop-color="#4a9eff" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <path :d="areaPath" fill="url(#grad)"/>
          <path :d="linePath" fill="none" stroke="#4a9eff" stroke-width="1.5"/>
        </svg>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  latest: { type: Object, default: null },
  history: { type: Object, default: () => ({ timestamps: [], scores: [], levels: [] }) },
  predictions: { type: Object, default: null },
});

const levelText = computed(() => {
  const m = { low: '畅通', medium: '轻度拥堵', high: '中度拥堵', critical: '严重拥堵' };
  return m[props.latest?.level] || '畅通';
});

const linePath = computed(() => {
  const scores = props.history.scores || [];
  if (scores.length < 2) return '';
  const w = 300, h = 80;
  return scores.map((s, i) => {
    const x = (i / (scores.length - 1)) * w;
    const y = h - (s / 100) * h;
    return (i === 0 ? 'M' : 'L') + x.toFixed(1) + ',' + y.toFixed(1);
  }).join(' ');
});

const areaPath = computed(() => {
  const scores = props.history.scores || [];
  if (scores.length < 2) return '';
  const w = 300, h = 80;
  let d = scores.map((s, i) => {
    const x = (i / (scores.length - 1)) * w;
    const y = h - (s / 100) * h;
    return (i === 0 ? 'M' : 'L') + x.toFixed(1) + ',' + y.toFixed(1);
  }).join(' ');
  d += ` L${w},${h} L0,${h} Z`;
  return d;
});
</script>

<style scoped>
.congestion-panel { }
.header-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(135deg, rgba(80,200,120,0.2), rgba(80,200,120,0.05));
  border: 1px solid rgba(80,200,120,0.4);
  border-radius: 8px;
  padding: 14px;
  margin-bottom: 12px;
}
.header-section.level-medium {
  background: linear-gradient(135deg, rgba(255,204,0,0.2), rgba(255,204,0,0.05));
  border-color: rgba(255,204,0,0.4);
}
.header-section.level-high {
  background: linear-gradient(135deg, rgba(255,140,0,0.2), rgba(255,140,0,0.05));
  border-color: rgba(255,140,0,0.4);
}
.header-section.level-critical {
  background: linear-gradient(135deg, rgba(255,68,68,0.25), rgba(255,68,68,0.05));
  border-color: rgba(255,68,68,0.5);
}
.level-badge {
  font-size: 14px;
  font-weight: 700;
  color: #fff;
  background: rgba(0,0,0,0.3);
  padding: 4px 12px;
  border-radius: 6px;
}
.score-block {
  text-align: right;
}
.score-value {
  font-size: 28px;
  font-weight: 700;
  color: #fff;
  font-family: 'Courier New', monospace;
}
.score-label {
  font-size: 10px;
  color: rgba(255,255,255,0.6);
  display: block;
}
.info-section {
  background: rgba(0,0,0,0.2);
  border-radius: 6px;
  padding: 10px;
  margin-bottom: 10px;
}
.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.info-item {
  display: flex;
  justify-content: space-between;
  padding: 4px 0;
  border-bottom: 1px solid rgba(100,150,255,0.08);
}
.info-item:last-child, .info-item:nth-last-child(2) { border-bottom: none; }
.info-label {
  font-size: 11px;
  color: rgba(200,220,255,0.6);
}
.info-value {
  font-size: 12px;
  color: #7ec8ff;
  font-weight: 600;
}
.wait-section {
  background: rgba(74,158,255,0.1);
  border: 1px solid rgba(74,158,255,0.3);
  border-radius: 6px;
  padding: 10px;
  text-align: center;
  margin-bottom: 10px;
}
.wait-label {
  font-size: 11px;
  color: rgba(200,220,255,0.6);
  margin-bottom: 4px;
}
.wait-value {
  font-size: 22px;
  font-weight: 700;
  color: #7ec8ff;
  font-family: 'Courier New', monospace;
}
.wait-value .unit {
  font-size: 12px;
  font-weight: normal;
  color: rgba(200,220,255,0.6);
}
.pred-section, .suggest-section, .history-section {
  margin-bottom: 12px;
}
.pred-section h4, .suggest-section h4, .history-section h4 {
  font-size: 12px;
  color: #7ec8ff;
  margin-bottom: 8px;
}
.pred-text {
  font-size: 12px;
  color: rgba(200,220,255,0.8);
  background: rgba(0,0,0,0.2);
  padding: 8px;
  border-radius: 4px;
  margin-bottom: 8px;
}
.pred-bars {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.pred-bar-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 10px;
}
.pred-time {
  width: 50px;
  color: rgba(200,220,255,0.6);
}
.pred-track {
  flex: 1;
  height: 6px;
  background: rgba(0,0,0,0.3);
  border-radius: 3px;
  overflow: hidden;
}
.pred-fill {
  height: 100%;
  border-radius: 3px;
}
.pred-fill.level-low { background: #50c878; }
.pred-fill.level-medium { background: #ffcc00; }
.pred-fill.level-high { background: #ff8c00; }
.pred-fill.level-critical { background: #ff4444; }
.pred-score {
  width: 24px;
  text-align: right;
  color: rgba(200,220,255,0.7);
}
.suggest-text {
  font-size: 12px;
  color: #aaddaa;
  background: rgba(80,200,120,0.08);
  border-left: 3px solid #50c878;
  padding: 8px 10px;
  border-radius: 0 4px 4px 0;
}
.history-chart {
  background: rgba(0,0,0,0.2);
  border-radius: 4px;
  padding: 8px;
  height: 90px;
}
.history-chart svg {
  width: 100%;
  height: 100%;
}
</style>
