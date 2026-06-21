/**
 * 团队管理模块
 */
const Team = (function () {
    let initialized = false;
    let teamList = [];

    const columns = [
        { key: 'name', title: '团队名称' },
        { key: 'description', title: '团队描述' },
        {
            key: 'leaderId', title: '负责人ID', width: '120px',
            render: (value) => value || '-'
        },
        {
            key: 'createdAt', title: '创建时间', width: '160px',
            render: (value) => App.formatDate(value)
        }
    ];

    async function loadList() {
        try {
            App.showLoading('team-table-container');
            teamList = await App.get(App.API_BASE + '/team/list');
            App.renderTable('team-table', columns, teamList, {
                onEdit: handleEdit,
                onDelete: handleDelete
            });
        } catch (error) {
            console.error('加载团队列表失败:', error);
        } finally {
            App.hideLoading('team-table-container');
        }
    }

    function handleAdd() {
        App.resetForm('team-form');
        document.getElementById('team-form-id').value = '';
        document.getElementById('team-modal-title').textContent = '新增团队';
        App.openModal('team-modal');
    }

    function handleEdit(id, team) {
        App.fillForm('team-form', team);
        document.getElementById('team-modal-title').textContent = '编辑团队';
        App.openModal('team-modal');
    }

    async function handleDelete(id) {
        const confirmed = await App.showConfirm('删除确认', '确定要删除该团队吗？删除后不可恢复。');
        if (!confirmed) return;

        try {
            await App.del(App.API_BASE + '/team/delete/' + id);
            App.showMessage('删除成功', 'success');
            loadList();
        } catch (error) {
            console.error('删除团队失败:', error);
        }
    }

    async function handleSave() {
        const formData = App.getFormData('team-form');

        if (!formData.name) {
            App.showMessage('请填写团队名称', 'warning');
            return;
        }

        if (formData.leaderId) {
            formData.leaderId = parseInt(formData.leaderId);
        }

        try {
            if (formData.id) {
                formData.id = parseInt(formData.id);
                await App.post(App.API_BASE + '/team/save', formData);
                App.showMessage('更新成功', 'success');
            } else {
                delete formData.id;
                await App.post(App.API_BASE + '/team/save', formData);
                App.showMessage('创建成功', 'success');
            }
            App.closeModal('team-modal');
            loadList();
        } catch (error) {
            console.error('保存团队失败:', error);
        }
    }

    async function loadLeaderOptions() {
        try {
            const users = await App.get(App.API_BASE + '/user/list');
            const options = (users || []).map(u => ({
                value: u.id,
                label: u.realName ? u.realName + ' (' + u.username + ')' : u.username
            }));
            App.renderSelectOptions('team-form-leaderId', options);
        } catch (error) {
            console.error('加载用户列表失败:', error);
        }
    }

    function initEventListeners() {
        const addBtn = document.getElementById('team-btn-add');
        if (addBtn) addBtn.addEventListener('click', handleAdd);

        const saveBtn = document.getElementById('team-btn-save');
        if (saveBtn) saveBtn.addEventListener('click', handleSave);

        const cancelBtn = document.getElementById('team-btn-cancel');
        if (cancelBtn) cancelBtn.addEventListener('click', () => App.closeModal('team-modal'));
    }

    function init() {
        if (initialized) return;
        initialized = true;
        initEventListeners();
        loadLeaderOptions();
        loadList();
    }

    return {
        init,
        loadList
    };
})();
