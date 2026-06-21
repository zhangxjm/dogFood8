/**
 * 实验管理模块
 */
const Experiment = (function () {
    let initialized = false;
    let experimentList = [];

    const experimentTypeOptions = [
        { value: 'in_vitro', label: '体外实验' },
        { value: 'in_vivo', label: '体内实验' },
        { value: 'clinical', label: '临床试验' },
        { value: 'toxicology', label: '毒理实验' },
        { value: 'pharmacology', label: '药理实验' }
    ];

    const experimentStatusMap = {
        'pending': { label: '待开始', type: 'default' },
        'in_progress': { label: '进行中', type: 'info' },
        'completed': { label: '已完成', type: 'success' },
        'delayed': { label: '已延期', type: 'danger' },
        'cancelled': { label: '已取消', type: 'warning' }
    };

    const columns = [
        { key: 'code', title: '实验编号', width: '120px' },
        { key: 'name', title: '实验名称' },
        {
            key: 'type', title: '实验类型', width: '120px',
            render: (value) => {
                const opt = experimentTypeOptions.find(o => o.value === value);
                return opt ? opt.label : (value || '-');
            }
        },
        {
            key: 'status', title: '状态', width: '100px',
            render: (value) => App.renderStatusTag(value, experimentStatusMap)
        },
        {
            key: 'progress', title: '进度', width: '160px',
            render: (value) => App.renderProgress(value || 0)
        },
        {
            key: 'startDate', title: '开始日期', width: '120px',
            render: (value) => App.formatDateOnly(value)
        },
        {
            key: 'endDate', title: '结束日期', width: '120px',
            render: (value) => App.formatDateOnly(value)
        }
    ];

    async function loadList() {
        try {
            App.showLoading('experiment-table-container');
            experimentList = await App.get(App.API_BASE + '/experiment/list');
            App.renderTable('experiment-table', columns, experimentList, {
                onEdit: handleEdit,
                onDelete: handleDelete
            });
        } catch (error) {
            console.error('加载实验列表失败:', error);
        } finally {
            App.hideLoading('experiment-table-container');
        }
    }

    function handleAdd() {
        App.resetForm('experiment-form');
        document.getElementById('experiment-form-id').value = '';
        document.getElementById('experiment-form-progress').value = 0;
        document.getElementById('experiment-modal-title').textContent = '新增实验';
        App.openModal('experiment-modal');
    }

    function handleEdit(id, experiment) {
        App.fillForm('experiment-form', experiment);
        document.getElementById('experiment-modal-title').textContent = '编辑实验';
        App.openModal('experiment-modal');
    }

    async function handleDelete(id) {
        const confirmed = await App.showConfirm('删除确认', '确定要删除该实验吗？删除后不可恢复。');
        if (!confirmed) return;

        try {
            await App.del(App.API_BASE + '/experiment/delete/' + id);
            App.showMessage('删除成功', 'success');
            loadList();
        } catch (error) {
            console.error('删除实验失败:', error);
        }
    }

    async function handleSave() {
        const formData = App.getFormData('experiment-form');

        if (!formData.name || !formData.code) {
            App.showMessage('请填写实验名称和编号', 'warning');
            return;
        }

        if (formData.drugId) formData.drugId = parseInt(formData.drugId);
        if (formData.teamId) formData.teamId = parseInt(formData.teamId);
        if (formData.progress) formData.progress = parseInt(formData.progress);

        try {
            if (formData.id) {
                formData.id = parseInt(formData.id);
                await App.post(App.API_BASE + '/experiment/save', formData);
                App.showMessage('更新成功', 'success');
            } else {
                delete formData.id;
                await App.post(App.API_BASE + '/experiment/save', formData);
                App.showMessage('创建成功', 'success');
            }
            App.closeModal('experiment-modal');
            loadList();
        } catch (error) {
            console.error('保存实验失败:', error);
        }
    }

    async function handleViewData(id) {
        App.navigateTo('experimentData');
        if (typeof ExperimentData !== 'undefined') {
            ExperimentData.setCurrentExperiment(id);
        }
    }

    async function loadDrugOptions() {
        try {
            const drugs = await App.get(App.API_BASE + '/drug/list');
            const options = (drugs || []).map(d => ({ value: d.id, label: d.name }));
            App.renderSelectOptions('experiment-form-drugId', options);
        } catch (error) {
            console.error('加载药品列表失败:', error);
        }
    }

    async function loadTeamOptions() {
        try {
            const teams = await App.get(App.API_BASE + '/team/list');
            const options = (teams || []).map(t => ({ value: t.id, label: t.name }));
            App.renderSelectOptions('experiment-form-teamId', options);
        } catch (error) {
            console.error('加载团队列表失败:', error);
        }
    }

    function initEventListeners() {
        const addBtn = document.getElementById('experiment-btn-add');
        if (addBtn) {
            addBtn.addEventListener('click', handleAdd);
        }

        const saveBtn = document.getElementById('experiment-btn-save');
        if (saveBtn) {
            saveBtn.addEventListener('click', handleSave);
        }

        const cancelBtn = document.getElementById('experiment-btn-cancel');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => App.closeModal('experiment-modal'));
        }

        const ganttBtn = document.getElementById('experiment-btn-gantt');
        if (ganttBtn) {
            ganttBtn.addEventListener('click', () => App.navigateTo('gantt'));
        }
    }

    function init() {
        if (initialized) return;
        initialized = true;

        App.renderSelectOptions('experiment-form-type', experimentTypeOptions);
        App.renderSelectOptions('experiment-form-status', [
            { value: 'pending', label: '待开始' },
            { value: 'in_progress', label: '进行中' },
            { value: 'completed', label: '已完成' },
            { value: 'delayed', label: '已延期' },
            { value: 'cancelled', label: '已取消' }
        ]);

        initEventListeners();
        loadDrugOptions();
        loadTeamOptions();
        loadList();
    }

    return {
        init,
        loadList
    };
})();
