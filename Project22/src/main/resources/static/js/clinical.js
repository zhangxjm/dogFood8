/**
 * 临床数据管理模块
 */
const Clinical = (function () {
    let initialized = false;
    let dataList = [];

    const columns = [
        { key: 'patientId', title: '患者编号', width: '120px' },
        {
            key: 'drugId', title: '药品', width: '140px',
            render: async (value) => {
                return value || '-';
            }
        },
        {
            key: 'visitDate', title: '就诊日期', width: '120px',
            render: (value) => App.formatDateOnly(value)
        },
        { key: 'parameterName', title: '检测项目' },
        { key: 'parameterValue', title: '检测值' },
        { key: 'unit', title: '单位', width: '80px' },
        { key: 'remark', title: '备注' }
    ];

    async function loadDrugOptions() {
        try {
            const drugs = await App.get(App.API_BASE + '/drug/list');
            const options = (drugs || []).map(d => ({ value: d.id, label: d.name }));
            App.renderSelectOptions('clinical-form-drugId', options);
            App.renderSelectOptions('clinical-search-drugId', options);
        } catch (error) {
            console.error('加载药品列表失败:', error);
        }
    }

    async function loadList() {
        try {
            App.showLoading('clinical-table-container');
            dataList = await App.get(App.API_BASE + '/clinicalData/list');

            const drugs = await App.get(App.API_BASE + '/drug/list');
            const drugMap = {};
            (drugs || []).forEach(d => { drugMap[d.id] = d.name; });

            const displayColumns = [
                { key: 'patientId', title: '患者编号', width: '120px' },
                {
                    key: 'drugId', title: '药品', width: '140px',
                    render: (value) => drugMap[value] || '-'
                },
                {
                    key: 'visitDate', title: '就诊日期', width: '120px',
                    render: (value) => App.formatDateOnly(value)
                },
                { key: 'parameterName', title: '检测项目' },
                { key: 'parameterValue', title: '检测值' },
                { key: 'unit', title: '单位', width: '80px' },
                { key: 'remark', title: '备注' }
            ];

            App.renderTable('clinical-table', displayColumns, dataList, {
                onEdit: handleEdit,
                onDelete: handleDelete
            });
        } catch (error) {
            console.error('加载临床数据失败:', error);
        } finally {
            App.hideLoading('clinical-table-container');
        }
    }

    function handleAdd() {
        App.resetForm('clinical-form');
        document.getElementById('clinical-form-id').value = '';
        document.getElementById('clinical-form-visitDate').value = App.getToday();
        document.getElementById('clinical-modal-title').textContent = '新增临床数据';
        App.openModal('clinical-modal');
    }

    function handleEdit(id, data) {
        App.fillForm('clinical-form', data);
        document.getElementById('clinical-modal-title').textContent = '编辑临床数据';
        App.openModal('clinical-modal');
    }

    async function handleDelete(id) {
        const confirmed = await App.showConfirm('删除确认', '确定要删除该临床数据吗？');
        if (!confirmed) return;

        try {
            await App.del(App.API_BASE + '/clinicalData/delete/' + id);
            App.showMessage('删除成功', 'success');
            loadList();
        } catch (error) {
            console.error('删除临床数据失败:', error);
        }
    }

    async function handleSave() {
        const formData = App.getFormData('clinical-form');

        if (!formData.patientId || !formData.parameterName) {
            App.showMessage('请填写患者编号和检测项目', 'warning');
            return;
        }

        if (formData.drugId) {
            formData.drugId = parseInt(formData.drugId);
        }

        try {
            if (formData.id) {
                formData.id = parseInt(formData.id);
                await App.post(App.API_BASE + '/clinicalData/save', formData);
                App.showMessage('更新成功', 'success');
            } else {
                delete formData.id;
                await App.post(App.API_BASE + '/clinicalData/save', formData);
                App.showMessage('创建成功', 'success');
            }
            App.closeModal('clinical-modal');
            loadList();
        } catch (error) {
            console.error('保存临床数据失败:', error);
        }
    }

    function handleExport() {
        App.exportExcel('/excel/export/clinicalData');
    }

    function handleImport() {
        App.triggerImport('/excel/import/clinicalData', {}, () => {
            loadList();
        });
    }

    function initEventListeners() {
        const addBtn = document.getElementById('clinical-btn-add');
        if (addBtn) addBtn.addEventListener('click', handleAdd);

        const saveBtn = document.getElementById('clinical-btn-save');
        if (saveBtn) saveBtn.addEventListener('click', handleSave);

        const cancelBtn = document.getElementById('clinical-btn-cancel');
        if (cancelBtn) cancelBtn.addEventListener('click', () => App.closeModal('clinical-modal'));

        const exportBtn = document.getElementById('clinical-btn-export');
        if (exportBtn) exportBtn.addEventListener('click', handleExport);

        const importBtn = document.getElementById('clinical-btn-import');
        if (importBtn) importBtn.addEventListener('click', handleImport);
    }

    function init() {
        if (initialized) return;
        initialized = true;
        initEventListeners();
        loadDrugOptions();
        loadList();
    }

    return {
        init,
        loadList
    };
})();
