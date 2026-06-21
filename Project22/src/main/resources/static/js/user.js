/**
 * 用户管理模块
 */
const User = (function () {
    let initialized = false;
    let userList = [];

    const roleOptions = [
        { value: 'admin', label: '系统管理员' },
        { value: 'manager', label: '项目经理' },
        { value: 'researcher', label: '研究员' },
        { value: 'viewer', label: '访客' }
    ];

    const roleStatusMap = {
        'admin': { label: '系统管理员', type: 'danger' },
        'manager': { label: '项目经理', type: 'warning' },
        'researcher': { label: '研究员', type: 'info' },
        'viewer': { label: '访客', type: 'default' }
    };

    const columns = [
        { key: 'username', title: '用户名', width: '120px' },
        { key: 'realName', title: '姓名', width: '100px' },
        {
            key: 'role', title: '角色', width: '120px',
            render: (value) => App.renderStatusTag(value, roleStatusMap)
        },
        {
            key: 'teamId', title: '所属团队', width: '140px',
            render: (value) => value || '-'
        },
        { key: 'email', title: '邮箱' },
        { key: 'phone', title: '电话', width: '120px' },
        {
            key: 'createdAt', title: '创建时间', width: '160px',
            render: (value) => App.formatDate(value)
        }
    ];

    async function loadList() {
        try {
            App.showLoading('user-table-container');
            userList = await App.get(App.API_BASE + '/user/list');

            const teams = await App.get(App.API_BASE + '/team/list');
            const teamMap = {};
            (teams || []).forEach(t => { teamMap[t.id] = t.name; });

            const displayColumns = [
                { key: 'username', title: '用户名', width: '120px' },
                { key: 'realName', title: '姓名', width: '100px' },
                {
                    key: 'role', title: '角色', width: '120px',
                    render: (value) => App.renderStatusTag(value, roleStatusMap)
                },
                {
                    key: 'teamId', title: '所属团队', width: '140px',
                    render: (value) => teamMap[value] || '-'
                },
                { key: 'email', title: '邮箱' },
                { key: 'phone', title: '电话', width: '120px' },
                {
                    key: 'createdAt', title: '创建时间', width: '160px',
                    render: (value) => App.formatDate(value)
                }
            ];

            App.renderTable('user-table', displayColumns, userList, {
                onEdit: handleEdit,
                onDelete: handleDelete
            });
        } catch (error) {
            console.error('加载用户列表失败:', error);
        } finally {
            App.hideLoading('user-table-container');
        }
    }

    function handleAdd() {
        App.resetForm('user-form');
        document.getElementById('user-form-id').value = '';
        document.getElementById('user-form-password').disabled = false;
        document.getElementById('user-form-password').required = true;
        document.getElementById('user-modal-title').textContent = '新增用户';
        App.openModal('user-modal');
    }

    function handleEdit(id, user) {
        App.fillForm('user-form', user);
        document.getElementById('user-form-password').value = '';
        document.getElementById('user-form-password').disabled = true;
        document.getElementById('user-form-password').required = false;
        document.getElementById('user-modal-title').textContent = '编辑用户';
        App.openModal('user-modal');
    }

    async function handleDelete(id) {
        const confirmed = await App.showConfirm('删除确认', '确定要删除该用户吗？删除后不可恢复。');
        if (!confirmed) return;

        try {
            await App.del(App.API_BASE + '/user/delete/' + id);
            App.showMessage('删除成功', 'success');
            loadList();
        } catch (error) {
            console.error('删除用户失败:', error);
        }
    }

    async function handleSave() {
        const formData = App.getFormData('user-form');

        if (!formData.username) {
            App.showMessage('请填写用户名', 'warning');
            return;
        }

        if (formData.id) {
            if (!formData.password) {
                delete formData.password;
            }
        } else {
            if (!formData.password) {
                App.showMessage('请填写密码', 'warning');
                return;
            }
        }

        if (formData.teamId) {
            formData.teamId = parseInt(formData.teamId);
        }

        try {
            if (formData.id) {
                formData.id = parseInt(formData.id);
                await App.post(App.API_BASE + '/user/save', formData);
                App.showMessage('更新成功', 'success');
            } else {
                delete formData.id;
                await App.post(App.API_BASE + '/user/save', formData);
                App.showMessage('创建成功', 'success');
            }
            App.closeModal('user-modal');
            loadList();
        } catch (error) {
            console.error('保存用户失败:', error);
        }
    }

    function handleResetPassword(id) {
        const newPassword = prompt('请输入新密码:');
        if (!newPassword) return;

        if (newPassword.length < 6) {
            App.showMessage('密码长度不能少于6位', 'warning');
            return;
        }

        App.get(App.API_BASE + '/user/get/' + id).then(user => {
            if (user) {
                user.password = newPassword;
                App.post(App.API_BASE + '/user/save', user).then(() => {
                    App.showMessage('密码重置成功', 'success');
                }).catch(err => {
                    console.error('重置密码失败:', err);
                });
            }
        });
    }

    async function loadTeamOptions() {
        try {
            const teams = await App.get(App.API_BASE + '/team/list');
            const options = (teams || []).map(t => ({ value: t.id, label: t.name }));
            App.renderSelectOptions('user-form-teamId', options);
        } catch (error) {
            console.error('加载团队列表失败:', error);
        }
    }

    function initEventListeners() {
        const addBtn = document.getElementById('user-btn-add');
        if (addBtn) addBtn.addEventListener('click', handleAdd);

        const saveBtn = document.getElementById('user-btn-save');
        if (saveBtn) saveBtn.addEventListener('click', handleSave);

        const cancelBtn = document.getElementById('user-btn-cancel');
        if (cancelBtn) cancelBtn.addEventListener('click', () => App.closeModal('user-modal'));
    }

    function init() {
        if (initialized) return;
        initialized = true;

        App.renderSelectOptions('user-form-role', roleOptions);
        App.renderSelectOptions('user-search-role', roleOptions);

        initEventListeners();
        loadTeamOptions();
        loadList();
    }

    return {
        init,
        loadList
    };
})();
