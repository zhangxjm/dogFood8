<template>
  <div class="stats-panel">
    <div class="panel-section">
      <h3 class="section-title">📊 港口总览</h3>
      <div class="stat-row">
        <div class="stat-block">
          <div class="stat-num">{{ stats.shipCount || 0 }}</div>
          <div class="stat-name">船舶总数</div>
        </div>
        <div class="stat-block">
          <div class="stat-num blue">{{ stats.containerCount || 0 }}</div>
          <div class="stat-name">集装箱</div>
        </div>
      </div>
    </div>

    <div class="panel-section">
      <h3 class="section-title">🚢 船舶状态</h3>
      <div class="mini-stats">
        <div class="mini-item"><span class="dot green"></span>靠泊: {{ shipStats.docked || 0 }}</div>
        <div class="mini-item"><span class="dot yellow"></span>装货: {{ shipStats.loading || 0 }}</div>
        <div class="mini-item"><span class="dot orange"></span>卸货: {{ shipStats.unloading || 0 }}</div>
        <div class="mini-item"><span class="dot blue"></span>航行: {{ shipStats.approaching || 0 }}</div>
        <div class="mini-item"><span class="dot gray"></span>锚泊: {{ shipStats.anchored || 0 }}</div>
      </div>
    </div>

    <div class="panel-section">
      <h3 class="section-title">📦 集装箱</h3>
      <div class="mini-stats">
        <div class="mini-item">总: {{ containerStats.total || 0 }}</div>
        <div class="mini-item">堆存: {{ containerStats.stacked || 0 }}</div>
        <div class="mini-item">移动: {{ containerStats.moving || 0 }}</div>
      </div>
      <div class="size-bars">
        <div class="bar-row">
          <span class="bar-label">20尺</span>
          <div class="bar-track"><div class="bar-fill blue" :style="{ width: pct(containerStats.bySize?.['20ft'], containerStats.total) + '%' }"></div></div>
          <span class="bar-val">{{ containerStats.bySize?.['20ft'] || 0 }}</span>
        </div>
        <div class="bar-row">
          <span class="bar-label">40尺</span>
          <div class="bar-track"><div class="bar-fill orange" :style="{ width: pct(containerStats.bySize?.['40ft'], containerStats.total) + '%' }"></div></div>
          <span class="bar-val">{{ containerStats.bySize?.['40ft'] || 0 }}</span>
        </div>
        <div class="bar-row">
          <span class="bar-label">40HQ</span>
          <div class="bar-track"><div class="bar-fill purple" :style="{ width: pct(containerStats.bySize?.['40hc'], containerStats.total) + '%' }"></div></div>
          <span class="bar-val">{{ containerStats.bySize?.['40hc'] || 0 }}</span>
        </div>
      </div>
    </div>

    <div class="panel-section">
      <h3 class="section-title">🏗️ 龙门吊</h3>
      <div class="mini-stats">
        <div class="mini-item">总数: {{ craneStats.total || 0 }}</div>
        <div class="mini-item"><span class="dot green"></span>空闲: {{ craneStats.idle || 0 }}</div>
        <div class="mini-item"><span class="dot red"></span>作业: {{ (craneStats.loading || 0) + (craneStats.unloading || 0) }}</div>
      </div>
      <div class="type-bars">
        <div class="bar-row">
          <span class="bar-label">岸桥</span>
          <div class="bar-track"><div class="bar-fill cyan" :style="{ width: pct(craneStats.byType?.quay, craneStats.total) + '%' }"></div></div>
        </div>
        <div class="bar-row">
          <span class="bar-label">场桥</span>
          <div class="bar-track"><div class="bar-fill green" :style="{ width: pct(craneStats.byType?.yard, craneStats.total) + '%' }"></div></div>
        </div>
        <div class="bar-row">
          <span class="bar-label">轮胎吊</span>
          <div class="bar-track"><div class="bar-fill yellow" :style="{ width: pct(craneStats.byType?.rubber, craneStats.total) + '%' }"></div></div>
        </div>
      </div>
    </div>

    <div class="panel-section">
      <h3 class="section-title">📋 作业指令</h3>
      <div class="progress-ring">
        <div class="ring-center">
          <div class="ring-num">{{ opStats.completed || 0 }}</div>
          <div class="ring-label">已完成</div>
        </div>
      </div>
      <div class="mini-stats">
        <div class="mini-item">待办: {{ opStats.pending || 0 }}</div>
        <div class="mini-item">执行: {{ opStats.inProgress || 0 }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  stats: { type: Object, default: () => ({}) },
  shipStats: { type: Object, default: () => ({}) },
  containerStats: { type: Object, default: () => ({}) },
  craneStats: { type: Object, default: () => ({}) },
  opStats: { type: Object, default: () => ({}) },
});

function pct(a, b) {
  if (!b) return 0;
  return Math.min(100, Math.round((a || 0) / b * 100));
}
</script>

<style scoped>
.stats-panel {
  padding: 12px;
}
.panel-section {
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(100, 150, 255, 0.1);
}
.panel-section:last-child {
  border-bottom: none;
}
.section-title {
  font-size: 13px;
  color: #7ec8ff;
  margin-bottom: 10px;
  padding-left: 4px;
  border-left: 3px solid #4a9eff;
}
.stat-row {
  display: flex;
  gap: 10px;
}
.stat-block {
  flex: 1;
  background: rgba(100, 150, 255, 0.08);
  border-radius: 6px;
  padding: 10px;
  text-align: center;
}
.stat-num {
  font-size: 22px;
  font-weight: 700;
  color: #ffffff;
  font-family: 'Courier New', monospace;
}
.stat-num.blue { color: #7ec8ff; }
.stat-name {
  font-size: 11px;
  color: rgba(200, 220, 255, 0.6);
  margin-top: 2px;
}
.mini-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.mini-item {
  font-size: 11px;
  color: rgba(200, 220, 255, 0.7);
  background: rgba(0, 0, 0, 0.2);
  padding: 3px 8px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  gap: 4px;
}
.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}
.dot.green { background: #50c878; }
.dot.yellow { background: #ffcc00; }
.dot.orange { background: #ff8c00; }
.dot.blue { background: #4a9eff; }
.dot.gray { background: #888; }
.dot.red { background: #ff6b6b; }
.dot.cyan { background: #4ECDC4; }
.dot.purple { background: #9b59b6; }
.size-bars, .type-bars {
  margin-top: 8px;
}
.bar-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}
.bar-label {
  font-size: 11px;
  color: rgba(200, 220, 255, 0.6);
  width: 36px;
}
.bar-track {
  flex: 1;
  height: 6px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 3px;
  overflow: hidden;
}
.bar-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.3s;
}
.bar-fill.blue { background: linear-gradient(90deg, #4a9eff, #7ec8ff); }
.bar-fill.orange { background: linear-gradient(90deg, #ff8c00, #ffcc00); }
.bar-fill.purple { background: linear-gradient(90deg, #8e44ad, #9b59b6); }
.bar-fill.cyan { background: linear-gradient(90deg, #16a085, #4ECDC4); }
.bar-fill.green { background: linear-gradient(90deg, #27ae60, #50c878); }
.bar-fill.yellow { background: linear-gradient(90deg, #f1c40f, #ffcc00); }
.bar-val {
  font-size: 11px;
  color: rgba(200, 220, 255, 0.7);
  width: 20px;
  text-align: right;
}
.progress-ring {
  width: 80px;
  height: 80px;
  margin: 8px auto;
  border-radius: 50%;
  background: conic-gradient(#50c878 70%, rgba(0,0,0,0.3) 0);
  display: flex;
  align-items: center;
  justify-content: center;
}
.ring-center {
  width: 60px;
  height: 60px;
  background: rgba(15, 20, 45, 1);
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.ring-num {
  font-size: 18px;
  font-weight: 700;
  color: #50c878;
  font-family: 'Courier New', monospace;
}
.ring-label {
  font-size: 10px;
  color: rgba(200, 220, 255, 0.6);
}
</style>
