/**
 * 实验流程管理模块
 */
const Workflow = (function () {
    let initialized = false;
    let workflowList = [];

    const columns = [
        { key: 'name', title: '流程名称' },
        { key: 'description', title: '描述' },
        {
            key: 'steps', title: '步骤数', width: '100px',
            render: (value) => {
                try {
                    const steps = value ? JSON.parse(value) : [];
                    return steps.length + ' 步';
                } catch (e) {
                    return '0 步';
                }
            }
        },
        {
            key: 'createdAt', title: '创建时间', width: '160px',
            render: (value) => App.formatDate(value)
        }
    ];

    async function loadList() {
        try {
            App.showLoading('workflow-table-container');
            workflowList = await App.get(App.API_BASE + '/workflow/list');
            App.renderTable('workflow-table', columns, workflowList, {
                onEdit: handleEdit,
                onDelete: handleDelete
            });
        } catch (error) {
            console.error('加载流程列表失败:', error);
        } finally {
            App.hideLoading('workflow-table-container');
        }
    }

    function handleAdd() {
        App.resetForm('workflow-form');
        document.getElementById('workflow-form-id').value = '';
        document.getElementById('workflow-form-steps').value = '[]';
        document.getElementById('workflow-modal-title').textContent = '新增实验流程';
        renderStepsEditor([]);
        App.openModal('workflow-modal');
    }

    function handleEdit(id, workflow) {
        App.fillForm('workflow-form', workflow);
        document.getElementById('workflow-modal-title').textContent = '编辑实验流程';

        let steps = [];
        try {
            steps = workflow.steps ? JSON.parse(workflow.steps) : [];
        } catch (e) {
            steps = [];
        }
        document.getElementById('workflow-form-steps').value = JSON.stringify(steps);
        renderStepsEditor(steps);
        App.openModal('workflow-modal');
    }

    async function handleDelete(id) {
        const confirmed = await App.showConfirm('删除确认', '确定要删除该实验流程吗？');
        if (!confirmed) return;

        try {
            await App.del(App.API_BASE + '/workflow/delete/' + id);
            App.showMessage('删除成功', 'success');
            loadList();
        } catch (error) {
            console.error('删除流程失败:', error);
        }
    }

    function renderStepsEditor(steps) {
        const container = document.getElementById('workflow-steps-container');
        if (!container) return;

        if (steps.length === 0) {
            container.innerHTML = '<div class="empty-state" style="padding: 30px 20px;"><div class="empty-text">暂无步骤，点击下方按钮添加</div></div>';
            return;
        }

        let html = '<div class="workflow-steps">';
        steps.forEach((step, index) => {
            html += `
                <div class="workflow-step" data-index="${index}">
                    <div class="step-circle">${index + 1}</div>
                    <div class="step-name">${step.name || '步骤' + (index + 1)}</div>
                    ${step.assignee ? '<div class="step-info">负责人: ' + step.assignee + '</div>' : ''}
                    <div class="step-actions">
                        <button class="btn-link btn-sm" data-action="edit-step" data-index="${index}">编辑</button>
                        <button class="btn-link-danger btn-sm" data-action="delete-step" data-index="${index}">删除</button>
                    </div>
                </div>
            `;
        });
        html += '</div>';
        container.innerHTML = html;

        container.querySelectorAll('[data-action]').forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.getAttribute('data-action');
                const index = parseInt(btn.getAttribute('data-index'));
                if (action === 'edit-step') {
                    editStep(index);
                } else if (action === 'delete-step') {
                    deleteStep(index);
                }
            });
        });
    }

    function addStep() {
        const stepsInput = document.getElementById('workflow-form-steps');
        let steps = [];
        try {
            steps = stepsInput.value ? JSON.parse(stepsInput.value) : [];
        } catch (e) {
            steps = [];
        }

        const stepName = prompt('请输入步骤名称:', '步骤' + (steps.length + 1));
        if (!stepName) return;

        steps.push({
            name: stepName,
            assignee: '',
            duration: 1
        });

        stepsInput.value = JSON.stringify(steps);
        renderStepsEditor(steps);
    }

    function editStep(index) {
        const stepsInput = document.getElementById('workflow-form-steps');
        let steps = [];
        try {
            steps = stepsInput.value ? JSON.parse(stepsInput.value) : [];
        } catch (e) {
            steps = [];
        }

        if (!steps[index]) return;

        const stepName = prompt('请输入步骤名称:', steps[index].name);
        if (!stepName) return;

        steps[index].name = stepName;
        stepsInput.value = JSON.stringify(steps);
        renderStepsEditor(steps);
    }

    function deleteStep(index) {
        const stepsInput = document.getElementById('workflow-form-steps');
        let steps = [];
        try {
            steps = stepsInput.value ? JSON.parse(stepsInput.value) : [];
        } catch (e) {
            steps = [];
        }

        steps.splice(index, 1);
        stepsInput.value = JSON.stringify(steps);
        renderStepsEditor(steps);
    }

    async function handleSave() {
        const formData = App.getFormData('workflow-form');

        if (!formData.name) {
            App.showMessage('请填写流程名称', 'warning');
            return;
        }

        if (formData.teamId) {
            formData.teamId = parseInt(formData.teamId);
        }

        try {
            let steps = [];
            try {
                steps = formData.steps ? JSON.parse(formData.steps) : [];
            } catch (e) {
                steps = [];
            }
            formData.steps = JSON.stringify(steps);

            if (formData.id) {
                formData.id = parseInt(formData.id);
                await App.post(App.API_BASE + '/workflow/save', formData);
                App.showMessage('更新成功', 'success');
            } else {
                delete formData.id;
                await App.post(App.API_BASE + '/workflow/save', formData);
                App.showMessage('创建成功', 'success');
            }
            App.closeModal('workflow-modal');
            loadList();
        } catch (error) {
            console.error('保存流程失败:', error);
        }
    }

    async function loadTeamOptions() {
        try {
            const teams = await App.get(App.API_BASE + '/team/list');
            const options = (teams || []).map(t => ({ value: t.id, label: t.name }));
            App.renderSelectOptions('workflow-form-teamId', options);
        } catch (error) {
            console.error('加载团队列表失败:', error);
        }
    }

    function initEventListeners() {
        const addBtn = document.getElementById('workflow-btn-add');
        if (addBtn) addBtn.addEventListener('click', handleAdd);

        const saveBtn = document.getElementById('workflow-btn-save');
        if (saveBtn) saveBtn.addEventListener('click', handleSave);

        const cancelBtn = document.getElementById('workflow-btn-cancel');
        if (cancelBtn) cancelBtn.addEventListener('click', () => App.closeModal('workflow-modal'));

        const addStepBtn = document.getElementById('workflow-btn-add-step');
        if (addStepBtn) addStepBtn.addEventListener('click', addStep);
    }

    function init() {
        if (initialized) return;
        initialized = true;
        initEventListeners();
        loadTeamOptions();
        loadList();
    }

    return {
        init,
        loadList
    };
})();
