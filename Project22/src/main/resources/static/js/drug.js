/**
 * 药品管理模块
 */
const Drug = (function () {
    let initialized = false;
    let drugList = [];

    const drugTypeOptions = [
        { value: 'small_molecule', label: '小分子药物' },
        { value: 'biologic', label: '生物制剂' },
        { value: 'vaccine', label: '疫苗' },
        { value: 'gene_therapy', label: '基因治疗' },
        { value: 'cell_therapy', label: '细胞治疗' }
    ];

    const drugStageOptions = [
        { value: 'preclinical', label: '临床前' },
        { value: 'phase1', label: 'I期临床' },
        { value: 'phase2', label: 'II期临床' },
        { value: 'phase3', label: 'III期临床' },
        { value: 'nda', label: '新药申请' },
        { value: 'approved', label: '已批准' }
    ];

    const stageStatusMap = {
        'preclinical': { label: '临床前', type: 'info' },
        'phase1': { label: 'I期临床', type: 'warning' },
        'phase2': { label: 'II期临床', type: 'warning' },
        'phase3': { label: 'III期临床', type: 'warning' },
        'nda': { label: '新药申请', type: 'info' },
        'approved': { label: '已批准', type: 'success' }
    };

    const columns = [
        { key: 'code', title: '药品编号', width: '120px' },
        { key: 'name', title: '药品名称' },
        {
            key: 'type', title: '药品类型', width: '120px',
            render: (value) => {
                const opt = drugTypeOptions.find(o => o.value === value);
                return opt ? opt.label : (value || '-');
            }
        },
        {
            key: 'stage', title: '研发阶段', width: '120px',
            render: (value) => App.renderStatusTag(value, stageStatusMap)
        },
        { key: 'description', title: '描述' },
        {
            key: 'createdAt', title: '创建时间', width: '160px',
            render: (value) => App.formatDate(value)
        }
    ];

    async function loadList() {
        try {
            App.showLoading('drug-table-container');
            drugList = await App.get(App.API_BASE + '/drug/list');
            App.renderTable('drug-table', columns, drugList, {
                onEdit: handleEdit,
                onDelete: handleDelete
            });
        } catch (error) {
            console.error('加载药品列表失败:', error);
        } finally {
            App.hideLoading('drug-table-container');
        }
    }

    function handleAdd() {
        App.resetForm('drug-form');
        document.getElementById('drug-form-id').value = '';
        document.getElementById('drug-modal-title').textContent = '新增药品';
        App.openModal('drug-modal');
    }

    function handleEdit(id, drug) {
        App.fillForm('drug-form', drug);
        document.getElementById('drug-modal-title').textContent = '编辑药品';
        App.openModal('drug-modal');
    }

    async function handleDelete(id) {
        const confirmed = await App.showConfirm('删除确认', '确定要删除该药品吗？删除后不可恢复。');
        if (!confirmed) return;

        try {
            await App.del(App.API_BASE + '/drug/delete/' + id);
            App.showMessage('删除成功', 'success');
            loadList();
        } catch (error) {
            console.error('删除药品失败:', error);
        }
    }

    async function handleSave() {
        const formData = App.getFormData('drug-form');

        if (!formData.name || !formData.code) {
            App.showMessage('请填写药品名称和编号', 'warning');
            return;
        }

        if (formData.teamId) {
            formData.teamId = parseInt(formData.teamId);
        }

        try {
            if (formData.id) {
                formData.id = parseInt(formData.id);
                await App.post(App.API_BASE + '/drug/save', formData);
                App.showMessage('更新成功', 'success');
            } else {
                delete formData.id;
                await App.post(App.API_BASE + '/drug/save', formData);
                App.showMessage('创建成功', 'success');
            }
            App.closeModal('drug-modal');
            loadList();
        } catch (error) {
            console.error('保存药品失败:', error);
        }
    }

    function initEventListeners() {
        const addBtn = document.getElementById('drug-btn-add');
        if (addBtn) {
            addBtn.addEventListener('click', handleAdd);
        }

        const saveBtn = document.getElementById('drug-btn-save');
        if (saveBtn) {
            saveBtn.addEventListener('click', handleSave);
        }

        const cancelBtn = document.getElementById('drug-btn-cancel');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => App.closeModal('drug-modal'));
        }
    }

    async function loadTeamOptions() {
        try {
            const teams = await App.get(App.API_BASE + '/team/list');
            const options = (teams || []).map(t => ({ value: t.id, label: t.name }));
            App.renderSelectOptions('drug-form-teamId', options);
        } catch (error) {
            console.error('加载团队列表失败:', error);
        }
    }

    function init() {
        if (initialized) return;
        initialized = true;

        App.renderSelectOptions('drug-form-type', drugTypeOptions);
        App.renderSelectOptions('drug-form-stage', drugStageOptions);
        App.renderSelectOptions('drug-search-type', drugTypeOptions);
        App.renderSelectOptions('drug-search-stage', drugStageOptions);

        initEventListeners();
        loadTeamOptions();
        loadList();
    }

    return {
        init,
        loadList
    };
})();
