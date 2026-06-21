/**
 * 试剂管理模块
 */
const Reagent = (function () {
    let initialized = false;
    let reagentList = [];

    const reagentTypeOptions = [
        { value: 'chemical', label: '化学试剂' },
        { value: 'biological', label: '生物试剂' },
        { value: 'consumable', label: '耗材' },
        { value: 'standard', label: '标准品' },
        { value: 'solvent', label: '溶剂' }
    ];

    const columns = [
        { key: 'code', title: '试剂编号', width: '120px' },
        { key: 'name', title: '试剂名称' },
        {
            key: 'type', title: '类型', width: '100px',
            render: (value) => {
                const opt = reagentTypeOptions.find(o => o.value === value);
                return opt ? opt.label : (value || '-');
            }
        },
        { key: 'specification', title: '规格', width: '120px' },
        {
            key: 'quantity', title: '库存', width: '100px',
            render: (value, row) => {
                if (value === null || value === undefined) return '-';
                let display = value;
                if (row.unit) display += ' ' + row.unit;
                const num = parseFloat(value);
                if (num <= 0) {
                    return '<span class="status-tag danger">' + display + '</span>';
                } else if (num < 10) {
                    return '<span class="status-tag warning">' + display + '</span>';
                }
                return display;
            }
        },
        { key: 'supplier', title: '供应商', width: '140px' },
        { key: 'batchNo', title: '批号', width: '120px' },
        {
            key: 'expireDate', title: '有效期', width: '120px',
            render: (value) => {
                if (!value) return '-';
                const date = new Date(value.replace(/-/g, '/'));
                const now = new Date();
                const diffDays = Math.ceil((date - now) / (1000 * 60 * 60 * 24));
                let cls = '';
                if (diffDays < 0) cls = 'danger';
                else if (diffDays < 90) cls = 'warning';
                return '<span class="status-tag ' + cls + '">' + App.formatDateOnly(value) + '</span>';
            }
        }
    ];

    async function loadList() {
        try {
            App.showLoading('reagent-table-container');
            reagentList = await App.get(App.API_BASE + '/reagent/list');
            App.renderTable('reagent-table', columns, reagentList, {
                onEdit: handleEdit,
                onDelete: handleDelete
            });
        } catch (error) {
            console.error('加载试剂列表失败:', error);
        } finally {
            App.hideLoading('reagent-table-container');
        }
    }

    function handleAdd() {
        App.resetForm('reagent-form');
        document.getElementById('reagent-form-id').value = '';
        document.getElementById('reagent-modal-title').textContent = '新增试剂';
        App.openModal('reagent-modal');
    }

    function handleEdit(id, reagent) {
        App.fillForm('reagent-form', reagent);
        document.getElementById('reagent-modal-title').textContent = '编辑试剂';
        App.openModal('reagent-modal');
    }

    async function handleDelete(id) {
        const confirmed = await App.showConfirm('删除确认', '确定要删除该试剂吗？');
        if (!confirmed) return;

        try {
            await App.del(App.API_BASE + '/reagent/delete/' + id);
            App.showMessage('删除成功', 'success');
            loadList();
        } catch (error) {
            console.error('删除试剂失败:', error);
        }
    }

    async function handleSave() {
        const formData = App.getFormData('reagent-form');

        if (!formData.name || !formData.code) {
            App.showMessage('请填写试剂名称和编号', 'warning');
            return;
        }

        if (formData.quantity) {
            formData.quantity = parseFloat(formData.quantity);
        }
        if (formData.teamId) {
            formData.teamId = parseInt(formData.teamId);
        }

        try {
            if (formData.id) {
                formData.id = parseInt(formData.id);
                await App.post(App.API_BASE + '/reagent/save', formData);
                App.showMessage('更新成功', 'success');
            } else {
                delete formData.id;
                await App.post(App.API_BASE + '/reagent/save', formData);
                App.showMessage('创建成功', 'success');
            }
            App.closeModal('reagent-modal');
            loadList();
        } catch (error) {
            console.error('保存试剂失败:', error);
        }
    }

    function handleExport() {
        App.exportExcel('/excel/export/reagent');
    }

    function handleImport() {
        App.triggerImport('/excel/import/reagent', {}, () => {
            loadList();
        });
    }

    async function loadTeamOptions() {
        try {
            const teams = await App.get(App.API_BASE + '/team/list');
            const options = (teams || []).map(t => ({ value: t.id, label: t.name }));
            App.renderSelectOptions('reagent-form-teamId', options);
        } catch (error) {
            console.error('加载团队列表失败:', error);
        }
    }

    function initEventListeners() {
        const addBtn = document.getElementById('reagent-btn-add');
        if (addBtn) addBtn.addEventListener('click', handleAdd);

        const saveBtn = document.getElementById('reagent-btn-save');
        if (saveBtn) saveBtn.addEventListener('click', handleSave);

        const cancelBtn = document.getElementById('reagent-btn-cancel');
        if (cancelBtn) cancelBtn.addEventListener('click', () => App.closeModal('reagent-modal'));

        const exportBtn = document.getElementById('reagent-btn-export');
        if (exportBtn) exportBtn.addEventListener('click', handleExport);

        const importBtn = document.getElementById('reagent-btn-import');
        if (importBtn) importBtn.addEventListener('click', handleImport);
    }

    function init() {
        if (initialized) return;
        initialized = true;

        App.renderSelectOptions('reagent-form-type', reagentTypeOptions);
        App.renderSelectOptions('reagent-search-type', reagentTypeOptions);

        initEventListeners();
        loadTeamOptions();
        loadList();
    }

    return {
        init,
        loadList
    };
})();
