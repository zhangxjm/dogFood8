/**
 * 甘特图渲染模块
 */
const Gantt = (function () {
    let initialized = false;
    let experimentList = [];

    const CELL_WIDTH = 60;
    const DAY_MILLISECONDS = 24 * 60 * 60 * 1000;

    function getDateRange(experiments) {
        if (!experiments || experiments.length === 0) {
            const today = new Date();
            const start = new Date(today);
            start.setDate(start.getDate() - 7);
            const end = new Date(today);
            end.setDate(end.getDate() + 30);
            return { start, end };
        }

        let minDate = null;
        let maxDate = null;

        experiments.forEach(exp => {
            if (exp.startDate) {
                const d = new Date(exp.startDate.replace(/-/g, '/'));
                if (!minDate || d < minDate) minDate = d;
            }
            if (exp.endDate) {
                const d = new Date(exp.endDate.replace(/-/g, '/'));
                if (!maxDate || d > maxDate) maxDate = d;
            }
        });

        if (!minDate) minDate = new Date();
        if (!maxDate) maxDate = new Date();

        minDate = new Date(minDate);
        minDate.setDate(minDate.getDate() - 3);

        maxDate = new Date(maxDate);
        maxDate.setDate(maxDate.getDate() + 3);

        return { start: minDate, end: maxDate };
    }

    function generateDateHeaders(start, end) {
        const headers = [];
        const current = new Date(start);

        while (current <= end) {
            headers.push({
                date: new Date(current),
                label: (current.getMonth() + 1) + '/' + current.getDate(),
                isWeekend: current.getDay() === 0 || current.getDay() === 6
            });
            current.setDate(current.getDate() + 1);
        }

        return headers;
    }

    function getDaysBetween(start, end) {
        const s = new Date(start);
        s.setHours(0, 0, 0, 0);
        const e = new Date(end);
        e.setHours(0, 0, 0, 0);
        return Math.round((e - s) / DAY_MILLISECONDS);
    }

    function calculateBarPosition(expStart, expEnd, rangeStart, totalDays) {
        const startDate = new Date(expStart ? expStart.replace(/-/g, '/') : rangeStart);
        const endDate = new Date(expEnd ? expEnd.replace(/-/g, '/') : rangeStart);

        const offsetDays = getDaysBetween(rangeStart, startDate);
        const durationDays = Math.max(getDaysBetween(startDate, endDate), 1);

        const leftPercent = (offsetDays / totalDays) * 100;
        const widthPercent = (durationDays / totalDays) * 100;

        return {
            left: Math.max(0, leftPercent) + '%',
            width: Math.min(100 - Math.max(0, leftPercent), widthPercent) + '%'
        };
    }

    function getBarClass(experiment) {
        if (experiment.status === 'completed') return 'completed';
        if (experiment.status === 'delayed') return 'delayed';
        if (experiment.status === 'in_progress') return 'in-progress';
        return '';
    }

    async function loadExperiments() {
        try {
            experimentList = await App.get(App.API_BASE + '/experiment/list');
            renderGantt();
        } catch (error) {
            console.error('加载实验数据失败:', error);
        }
    }

    function renderGantt() {
        const container = document.getElementById('gantt-chart');
        if (!container) return;

        if (!experimentList || experimentList.length === 0) {
            container.innerHTML = '<div class="empty-state"><div class="empty-icon">📅</div><div class="empty-text">暂无实验数据</div></div>';
            return;
        }

        const { start, end } = getDateRange(experimentList);
        const headers = generateDateHeaders(start, end);
        const totalDays = headers.length;

        let html = '<div class="gantt-container"><div class="gantt-chart">';

        html += '<div class="gantt-header">';
        html += '<div class="gantt-header-left">实验名称</div>';
        html += '<div class="gantt-header-right">';
        headers.forEach(h => {
            html += '<div class="gantt-header-cell' + (h.isWeekend ? ' weekend' : '') + '">' + h.label + '</div>';
        });
        html += '</div></div>';

        html += '<div class="gantt-body">';

        experimentList.forEach(exp => {
            const pos = calculateBarPosition(exp.startDate, exp.endDate, start, totalDays);
            const barClass = getBarClass(exp);
            const progress = exp.progress || 0;

            html += '<div class="gantt-row">';
            html += '<div class="gantt-row-left">';
            html += '<div class="gantt-task-name">' + (exp.name || '-') + '</div>';
            html += '<div class="gantt-task-info">' + (exp.code || '') + '</div>';
            html += '</div>';
            html += '<div class="gantt-row-right">';

            headers.forEach(h => {
                html += '<div class="gantt-cell' + (h.isWeekend ? ' weekend' : '') + '"></div>';
            });

            html += '<div class="gantt-bar ' + barClass + '" style="left:' + pos.left + ';width:' + pos.width + ';" title="' + (exp.name || '') + '">';
            html += '<div class="gantt-bar-progress" style="width:' + Math.min(progress, 100) + '%"></div>';
            html += '<span>' + progress + '%</span>';
            html += '</div>';

            html += '</div></div>';
        });

        html += '</div></div></div>';

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (today >= start && today <= end) {
            const todayOffset = getDaysBetween(start, today);
            const todayPercent = (todayOffset / totalDays) * 100;
            const insertPos = html.indexOf('</div></div></div>');
            if (insertPos > 0) {
                html = html.slice(0, html.lastIndexOf('</div></div></div>')) +
                    '<div class="gantt-today" style="left:' + todayPercent + '%"></div>' +
                    html.slice(html.lastIndexOf('</div></div></div>'));
            }
        }

        container.innerHTML = html;
    }

    function renderLegend() {
        const container = document.getElementById('gantt-legend');
        if (!container) return;

        container.innerHTML = `
            <div style="display: flex; gap: 20px; flex-wrap: wrap;">
                <div style="display: flex; align-items: center; gap: 8px;">
                    <span style="display: inline-block; width: 16px; height: 16px; background: var(--primary-color); border-radius: 3px;"></span>
                    <span style="font-size: 13px; color: var(--text-secondary);">未开始</span>
                </div>
                <div style="display: flex; align-items: center; gap: 8px;">
                    <span style="display: inline-block; width: 16px; height: 16px; background: var(--warning-color); border-radius: 3px;"></span>
                    <span style="font-size: 13px; color: var(--text-secondary);">进行中</span>
                </div>
                <div style="display: flex; align-items: center; gap: 8px;">
                    <span style="display: inline-block; width: 16px; height: 16px; background: var(--success-color); border-radius: 3px;"></span>
                    <span style="font-size: 13px; color: var(--text-secondary);">已完成</span>
                </div>
                <div style="display: flex; align-items: center; gap: 8px;">
                    <span style="display: inline-block; width: 16px; height: 16px; background: var(--danger-color); border-radius: 3px;"></span>
                    <span style="font-size: 13px; color: var(--text-secondary);">已延期</span>
                </div>
                <div style="display: flex; align-items: center; gap: 8px;">
                    <span style="display: inline-block; width: 2px; height: 16px; background: var(--danger-color);"></span>
                    <span style="font-size: 13px; color: var(--text-secondary);">今天</span>
                </div>
            </div>
        `;
    }

    function init() {
        if (initialized) return;
        initialized = true;
        renderLegend();
        loadExperiments();
    }

    return {
        init
    };
})();
