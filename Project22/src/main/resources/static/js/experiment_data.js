/**
 * 实验数据管理模块
 */
const ExperimentData = (function () {
    let initialized = false;
    let dataList = [];
    let currentExperimentId = null;

    const columns = [
        { key: 'parameterName', title: '参数名称' },
        { key: 'parameterValue', title: '参数值' },
        { key: 'unit', title: '单位', width: '100px' },
        {
            key: 'recordedAt', title: '记录时间', width: '160px',
            render: (value) => App.formatDate(value)
        },
        { key: 'remark', title: '备注' }
    ];

    function setCurrentExperiment(experimentId) {
        currentExperimentId = experimentId;
        if (initialized) {
            loadList();
        }
    }

    async function loadExperimentOptions() {
        try {
            const experiments = await App.get(App.API_BASE + '/experiment/list');
            const options = (experiments || []).map(e => ({ value: e.id, label: e.name }));
            App.renderSelectOptions('experimentData-select-experiment', options, currentExperimentId);

            const select = document.getElementById('experimentData-select-experiment');
            if (select) {
                select.addEventListener('change', () => {
                    currentExperimentId = select.value ? parseInt(select.value) : null;
                    loadList();
                });
            }
        } catch (error) {
            console.error('加载实验列表失败:', error);
        }
    }

    async function loadList() {
        if (!currentExperimentId) {
            const table = document.getElementById('experimentData-table');
            if (table) {
                const tbody = table.querySelector('tbody');
                if (tbody) {
                    tbody.innerHTML = '<tr><td colspan="6"><div class="empty-state"><div class="empty-icon">🔬</div><div class="empty-text">请先选择实验</div></div></td></tr>';
                }
            }
            return;
        }

        try {
            App.showLoading('experimentData-table-container');
            dataList = await App.get(App.API_BASE + '/experimentData/listByExperiment/' + currentExperimentId);
            App.renderTable('experimentData-table', columns, dataList, {
                onEdit: handleEdit,
                onDelete: handleDelete
            });
        } catch (error) {
            console.error('加载实验数据失败:', error);
        } finally {
            App.hideLoading('experimentData-table-container');
        }
    }

    function handleAdd() {
        if (!currentExperimentId) {
            App.showMessage('请先选择实验', 'warning');
            return;
        }
        App.resetForm('experimentData-form');
        document.getElementById('experimentData-form-id').value = '';
        document.getElementById('experimentData-form-experimentId').value = currentExperimentId;
        document.getElementById('experimentData-form-recordedAt').value = App.getToday() + 'T' + new Date().toTimeString().slice(0, 5);
        document.getElementById('experimentData-modal-title').textContent = '新增实验数据';
        App.openModal('experimentData-modal');
    }

    function handleEdit(id, data) {
        App.fillForm('experimentData-form', data);
        if (data.recordedAt) {
            document.getElementById('experimentData-form-recordedAt').value = data.recordedAt.replace(' ', 'T').slice(0, 16);
        }
        document.getElementById('experimentData-modal-title').textContent = '编辑实验数据';
        App.openModal('experimentData-modal');
    }

    async function handleDelete(id) {
        const confirmed = await App.showConfirm('删除确认', '确定要删除该实验数据吗？');
        if (!confirmed) return;

        try {
            await App.del(App.API_BASE + '/experimentData/delete/' + id);
            App.showMessage('删除成功', 'success');
            loadList();
        } catch (error) {
            console.error('删除实验数据失败:', error);
        }
    }

    async function handleSave() {
        const formData = App.getFormData('experimentData-form');

        if (!formData.parameterName) {
            App.showMessage('请填写参数名称', 'warning');
            return;
        }

        if (formData.experimentId) {
            formData.experimentId = parseInt(formData.experimentId);
        }

        if (formData.recordedAt) {
            formData.recordedAt = formData.recordedAt.replace('T', ' ') + ':00';
        }

        try {
            if (formData.id) {
                formData.id = parseInt(formData.id);
                await App.post(App.API_BASE + '/experimentData/save', formData);
                App.showMessage('更新成功', 'success');
            } else {
                delete formData.id;
                await App.post(App.API_BASE + '/experimentData/save', formData);
                App.showMessage('创建成功', 'success');
            }
            App.closeModal('experimentData-modal');
            loadList();
        } catch (error) {
            console.error('保存实验数据失败:', error);
        }
    }

    function handleExport() {
        if (!currentExperimentId) {
            App.showMessage('请先选择实验', 'warning');
            return;
        }
        App.exportExcel('/excel/export/experimentData/' + currentExperimentId);
    }

    function handleImport() {
        if (!currentExperimentId) {
            App.showMessage('请先选择实验', 'warning');
            return;
        }
        App.triggerImport('/excel/import/experimentData', { experimentId: currentExperimentId }, () => {
            loadList();
        });
    }

    function initEventListeners() {
        const addBtn = document.getElementById('experimentData-btn-add');
        if (addBtn) addBtn.addEventListener('click', handleAdd);

        const saveBtn = document.getElementById('experimentData-btn-save');
        if (saveBtn) saveBtn.addEventListener('click', handleSave);

        const cancelBtn = document.getElementById('experimentData-btn-cancel');
        if (cancelBtn) cancelBtn.addEventListener('click', () => App.closeModal('experimentData-modal'));

        const exportBtn = document.getElementById('experimentData-btn-export');
        if (exportBtn) exportBtn.addEventListener('click', handleExport);

        const importBtn = document.getElementById('experimentData-btn-import');
        if (importBtn) importBtn.addEventListener('click', handleImport);
    }

    function init() {
        if (initialized) return;
        initialized = true;
        initEventListeners();
        loadExperimentOptions();
        loadList();
    }

    return {
        init,
        loadList,
        setCurrentExperiment
    };
})();
