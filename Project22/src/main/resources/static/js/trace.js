/**
 * 数据溯源模块
 */
const Trace = (function () {
    let initialized = false;
    let traceList = [];

    const tableNameOptions = [
        { value: 'drug', label: '药品' },
        { value: 'experiment', label: '实验' },
        { value: 'experiment_data', label: '实验数据' },
        { value: 'reagent', label: '试剂' },
        { value: 'clinical_data', label: '临床数据' },
        { value: 'experiment_workflow', label: '实验流程' },
        { value: 'experiment_task', label: '实验任务' },
        { value: 'sys_user', label: '用户' },
        { value: 'sys_team', label: '团队' }
    ];

    const operationTypeMap = {
        'CREATE': { label: '新增', type: 'create' },
        'UPDATE': { label: '修改', type: 'update' },
        'DELETE': { label: '删除', type: 'delete' }
    };

    const columns = [
        {
            key: 'tableName', title: '数据表', width: '140px',
            render: (value) => {
                const opt = tableNameOptions.find(o => o.value === value);
                return opt ? opt.label : (value || '-');
            }
        },
        { key: 'recordId', title: '记录ID', width: '100px' },
        {
            key: 'operationType', title: '操作类型', width: '100px',
            render: (value) => {
                const config = operationTypeMap[value] || { label: value, type: 'default' };
                return '<span class="status-tag ' + (config.type === 'create' ? 'success' : config.type === 'update' ? 'warning' : config.type === 'delete' ? 'danger' : 'default') + '">' + config.label + '</span>';
            }
        },
        {
            key: 'operationTime', title: '操作时间', width: '160px',
            render: (value) => App.formatDate(value)
        },
        { key: 'remark', title: '备注' }
    ];

    async function loadList() {
        try {
            App.showLoading('trace-table-container');
            traceList = await App.get(App.API_BASE + '/trace/list');
            App.renderTable('trace-table', columns, traceList, {
                showActions: false
            });

            const tbody = document.querySelector('#trace-table tbody');
            if (tbody) {
                tbody.querySelectorAll('tr').forEach((tr, index) => {
                    tr.style.cursor = 'pointer';
                    tr.addEventListener('click', () => {
                        showTraceDetail(traceList[index]);
                    });
                });
            }
        } catch (error) {
            console.error('加载溯源数据失败:', error);
        } finally {
            App.hideLoading('trace-table-container');
        }
    }

    function formatJson(data) {
        if (!data) return '-';
        try {
            const obj = typeof data === 'string' ? JSON.parse(data) : data;
            return JSON.stringify(obj, null, 2);
        } catch (e) {
            return data;
        }
    }

    function showTraceDetail(trace) {
        const modal = document.getElementById('trace-detail-modal');
        if (!modal) return;

        const tableLabel = tableNameOptions.find(o => o.value === trace.tableName);
        const opConfig = operationTypeMap[trace.operationType] || { label: trace.operationType, type: 'default' };

        const hasBefore = trace.beforeData && trace.beforeData !== 'null' && trace.beforeData !== '{}';
        const hasAfter = trace.afterData && trace.afterData !== 'null' && trace.afterData !== '{}';

        let dataHtml = '';
        if (hasBefore && hasAfter) {
            dataHtml = `
                <div class="trace-data-compare">
                    <div>
                        <div class="trace-data-label">修改前</div>
                        <div class="trace-data">${formatJson(trace.beforeData)}</div>
                    </div>
                    <div>
                        <div class="trace-data-label">修改后</div>
                        <div class="trace-data">${formatJson(trace.afterData)}</div>
                    </div>
                </div>
            `;
        } else if (hasAfter) {
            dataHtml = `
                <div class="trace-data-label">数据内容</div>
                <div class="trace-data">${formatJson(trace.afterData)}</div>
            `;
        } else if (hasBefore) {
            dataHtml = `
                <div class="trace-data-label">数据内容</div>
                <div class="trace-data">${formatJson(trace.beforeData)}</div>
            `;
        } else {
            dataHtml = '<div class="trace-data">无数据内容</div>';
        }

        const body = modal.querySelector('.modal-body');
        if (body) {
            body.innerHTML = `
                <div class="trace-timeline">
                    <div class="trace-item ${opConfig.type}">
                        <div class="trace-header">
                            <span class="trace-operation ${opConfig.type}">${opConfig.label}</span>
                            <span class="trace-time">${App.formatDate(trace.operationTime)}</span>
                        </div>
                        <div class="trace-operator">
                            数据表: ${tableLabel ? tableLabel.label : trace.tableName} | 
                            记录ID: ${trace.recordId}
                            ${trace.operatorId ? ' | 操作人ID: ' + trace.operatorId : ''}
                        </div>
                        ${trace.remark ? '<div class="trace-operator">备注: ' + trace.remark + '</div>' : ''}
                        ${dataHtml}
                    </div>
                </div>
            `;
        }

        App.openModal('trace-detail-modal');
    }

    function initEventListeners() {
        const queryBtn = document.getElementById('trace-btn-query');
        if (queryBtn) {
            queryBtn.addEventListener('click', async () => {
                const tableName = document.getElementById('trace-search-tableName').value;
                const recordId = document.getElementById('trace-search-recordId').value;

                if (tableName && recordId) {
                    try {
                        traceList = await App.get(App.API_BASE + '/trace/listByRecord/' + tableName + '/' + recordId);
                        App.renderTable('trace-table', columns, traceList, { showActions: false });
                    } catch (error) {
                        console.error('查询溯源数据失败:', error);
                    }
                } else {
                    loadList();
                }
            });
        }

        const resetBtn = document.getElementById('trace-btn-reset');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                App.resetForm('trace-search-form');
                loadList();
            });
        }

        const closeBtn = document.getElementById('trace-detail-btn-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => App.closeModal('trace-detail-modal'));
        }
    }

    function init() {
        if (initialized) return;
        initialized = true;

        App.renderSelectOptions('trace-search-tableName', tableNameOptions);

        initEventListeners();
        loadList();
    }

    return {
        init,
        loadList
    };
})();
