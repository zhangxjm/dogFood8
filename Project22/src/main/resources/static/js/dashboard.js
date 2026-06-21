/**
 * 仪表盘模块
 */
const Dashboard = (function () {
    let initialized = false;

    async function loadStats() {
        try {
            const [drugs, experiments, reagents, clinicalData] = await Promise.all([
                App.get(App.API_BASE + '/drug/list'),
                App.get(App.API_BASE + '/experiment/list'),
                App.get(App.API_BASE + '/reagent/list'),
                App.get(App.API_BASE + '/clinicalData/list')
            ]);

            renderStatCard('stat-drugs', drugs ? drugs.length : 0);
            renderStatCard('stat-experiments', experiments ? experiments.length : 0);
            renderStatCard('stat-reagents', reagents ? reagents.length : 0);
            renderStatCard('stat-clinical', clinicalData ? clinicalData.length : 0);

            renderExperimentStatusChart(experiments || []);
            renderDrugStageChart(drugs || []);
        } catch (error) {
            console.error('加载仪表盘数据失败:', error);
        }
    }

    function renderStatCard(id, value) {
        const card = document.getElementById(id);
        if (!card) return;
        const valueEl = card.querySelector('.stat-card-value');
        if (valueEl) {
            valueEl.textContent = value;
        }
    }

    function renderExperimentStatusChart(experiments) {
        const container = document.getElementById('chart-experiment-status');
        if (!container) return;

        const statusCount = {
            pending: 0,
            in_progress: 0,
            completed: 0,
            delayed: 0
        };

        const statusLabels = {
            pending: { label: '待开始', type: 'default' },
            in_progress: { label: '进行中', type: 'info' },
            completed: { label: '已完成', type: 'success' },
            delayed: { label: '已延期', type: 'danger' }
        };

        experiments.forEach(exp => {
            const status = exp.status || 'pending';
            if (statusCount[status] !== undefined) {
                statusCount[status]++;
            }
        });

        const colors = {
            pending: '#8c8c8c',
            in_progress: '#1890ff',
            completed: '#52c41a',
            delayed: '#ff4d4f'
        };

        let legendHtml = '';
        Object.keys(statusCount).forEach(key => {
            const count = statusCount[key];
            const label = statusLabels[key] ? statusLabels[key].label : key;
            legendHtml += `
                <div class="legend-item">
                    <span class="legend-label">
                        <span class="legend-color" style="background: ${colors[key]}"></span>
                        ${label}
                    </span>
                    <span class="legend-value">${count}</span>
                </div>
            `;
        });

        container.innerHTML = `
            <div class="pie-chart">
                <div style="position: relative; width: 160px; height: 160px;">
                    ${renderSimplePie(statusCount, colors)}
                </div>
                <div class="pie-legend">${legendHtml}</div>
            </div>
        `;
    }

    function renderSimplePie(data, colors) {
        const total = Object.values(data).reduce((a, b) => a + b, 0);
        if (total === 0) {
            return '<div style="width:100%;height:100%;border-radius:50%;background:#f0f0f0;display:flex;align-items:center;justify-content:center;font-size:14px;color:#8c8c8c;">暂无数据</div>';
        }

        let cumulativePercent = 0;
        const gradients = [];

        Object.keys(data).forEach(key => {
            const percent = (data[key] / total) * 100;
            if (percent > 0) {
                const startAngle = cumulativePercent * 3.6;
                const endAngle = (cumulativePercent + percent) * 3.6;
                gradients.push(`${colors[key]} ${startAngle}deg ${endAngle}deg`);
            }
            cumulativePercent += percent;
        });

        return `<div style="width:100%;height:100%;border-radius:50%;background: conic-gradient(${gradients.join(', ')});
                    display:flex;align-items:center;justify-content:center;">
                    <div style="width:100px;height:100px;border-radius:50%;background:#fff;display:flex;
                    align-items:center;justify-content:center;flex-direction:column;">
                        <div style="font-size:24px;font-weight:600;color:#262626;">${total}</div>
                        <div style="font-size:12px;color:#8c8c8c;">实验总数</div>
                    </div>
                </div>`;
    }

    function renderDrugStageChart(drugs) {
        const container = document.getElementById('chart-drug-stage');
        if (!container) return;

        const stageCount = {};
        const stageLabels = {
            'preclinical': '临床前',
            'phase1': 'I期临床',
            'phase2': 'II期临床',
            'phase3': 'III期临床',
            'nda': '新药申请',
            'approved': '已批准'
        };

        drugs.forEach(drug => {
            const stage = drug.stage || 'unknown';
            stageCount[stage] = (stageCount[stage] || 0) + 1;
        });

        const stages = Object.keys(stageCount);
        if (stages.length === 0) {
            container.innerHTML = '<div class="empty-state"><div class="empty-icon">📊</div><div class="empty-text">暂无数据</div></div>';
            return;
        }

        const maxCount = Math.max(...Object.values(stageCount));
        const stageColors = {
            'preclinical': '#1890ff',
            'phase1': '#52c41a',
            'phase2': '#faad14',
            'phase3': '#eb2f96',
            'nda': '#722ed1',
            'approved': '#13c2c2',
            'unknown': '#8c8c8c'
        };

        let chartHtml = '<div class="bar-chart">';
        stages.forEach(stage => {
            const count = stageCount[stage];
            const percent = maxCount > 0 ? (count / maxCount) * 100 : 0;
            const label = stageLabels[stage] || stage;
            const color = stageColors[stage] || '#1890ff';

            chartHtml += `
                <div class="bar-item">
                    <span class="bar-label">${label}</span>
                    <div class="bar-track" style="flex:1;height:24px;background:#f0f2f5;border-radius:4px;overflow:hidden;position:relative;">
                        <div class="bar-fill" style="width:${percent}%;background:${color};height:100%;border-radius:4px;
                            display:flex;align-items:center;justify-content:flex-end;padding-right:8px;transition:width 0.5s ease;">
                            <span class="bar-value" style="font-size:12px;color:#fff;font-weight:500;">${count}</span>
                        </div>
                    </div>
                </div>
            `;
        });
        chartHtml += '</div>';

        container.innerHTML = chartHtml;
    }

    function init() {
        if (initialized) return;
        initialized = true;
        loadStats();
    }

    return {
        init
    };
})();
