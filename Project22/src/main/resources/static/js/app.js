/**
 * 生物制药研发管理系统 - 通用工具和API调用方法
 */

const App = (function () {
    const API_BASE = '/api';

    /**
     * 通用HTTP请求封装
     * @param {string} url - 请求地址
     * @param {object} options - 请求配置
     * @returns {Promise} - 返回Promise对象
     */
    async function request(url, options = {}) {
        const defaultOptions = {
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'same-origin'
        };

        const finalOptions = { ...defaultOptions, ...options };

        if (finalOptions.body && typeof finalOptions.body === 'object' && !(finalOptions.body instanceof FormData)) {
            finalOptions.body = JSON.stringify(finalOptions.body);
        }

        if (finalOptions.body instanceof FormData) {
            delete finalOptions.headers['Content-Type'];
        }

        try {
            const response = await fetch(url, finalOptions);
            const result = await response.json();

            if (result.code === 200) {
                return result.data;
            } else {
                showMessage(result.message || '请求失败', 'error');
                throw new Error(result.message || '请求失败');
            }
        } catch (error) {
            if (error.message !== '请求失败') {
                showMessage('网络错误，请稍后重试', 'error');
            }
            throw error;
        }
    }

    /**
     * GET请求
     */
    function get(url, params = {}) {
        const queryString = Object.keys(params)
            .filter(key => params[key] !== undefined && params[key] !== null && params[key] !== '')
            .map(key => encodeURIComponent(key) + '=' + encodeURIComponent(params[key]))
            .join('&');
        const fullUrl = queryString ? url + '?' + queryString : url;
        return request(fullUrl, { method: 'GET' });
    }

    /**
     * POST请求
     */
    function post(url, data = {}) {
        return request(url, {
            method: 'POST',
            body: data
        });
    }

    /**
     * PUT请求
     */
    function put(url, data = {}) {
        return request(url, {
            method: 'PUT',
            body: data
        });
    }

    /**
     * DELETE请求
     */
    function del(url) {
        return request(url, { method: 'DELETE' });
    }

    /**
     * 显示消息提示
     * @param {string} message - 消息内容
     * @param {string} type - 消息类型：success、error、warning、info
     * @param {number} duration - 显示时长（毫秒）
     */
    function showMessage(message, type = 'info', duration = 3000) {
        const existingToast = document.querySelector('.message-toast');
        if (existingToast) {
            existingToast.remove();
        }

        const toast = document.createElement('div');
        toast.className = 'message-toast ' + type;

        const icons = {
            success: '✓',
            error: '✕',
            warning: '!',
            info: 'i'
        };

        toast.innerHTML = '<span>' + (icons[type] || 'i') + '</span><span>' + message + '</span>';
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.3s';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }

    /**
     * 显示确认对话框
     * @param {string} title - 标题
     * @param {string} message - 消息内容
     * @returns {Promise<boolean>} - 用户是否确认
     */
    function showConfirm(title, message) {
        return new Promise((resolve) => {
            const overlay = document.createElement('div');
            overlay.className = 'modal-overlay show';

            overlay.innerHTML = `
                <div class="modal" style="max-width: 440px;">
                    <div class="modal-header">
                        <span class="modal-title">${title}</span>
                        <button class="modal-close" data-action="cancel">×</button>
                    </div>
                    <div class="modal-body">
                        <div class="confirm-content">
                            <div class="confirm-icon">!</div>
                            <div class="confirm-message">
                                <div class="confirm-desc">${message}</div>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn" data-action="cancel">取消</button>
                        <button class="btn btn-primary" data-action="confirm">确认</button>
                    </div>
                </div>
            `;

            document.body.appendChild(overlay);

            function close(result) {
                overlay.classList.remove('show');
                setTimeout(() => {
                    overlay.remove();
                    resolve(result);
                }, 300);
            }

            overlay.addEventListener('click', (e) => {
                const action = e.target.getAttribute('data-action');
                if (action === 'confirm') {
                    close(true);
                } else if (action === 'cancel' || e.target === overlay) {
                    close(false);
                }
            });
        });
    }

    /**
     * 打开弹窗
     * @param {string} modalId - 弹窗ID
     */
    function openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('show');
        }
    }

    /**
     * 关闭弹窗
     * @param {string} modalId - 弹窗ID
     */
    function closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('show');
        }
    }

    /**
     * 关闭所有弹窗
     */
    function closeAllModals() {
        document.querySelectorAll('.modal-overlay.show').forEach(modal => {
            modal.classList.remove('show');
        });
    }

    /**
     * 初始化弹窗关闭事件
     */
    function initModals() {
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-close')) {
                const modal = e.target.closest('.modal-overlay');
                if (modal) {
                    modal.classList.remove('show');
                }
            }
            if (e.target.classList.contains('modal-overlay')) {
                e.target.classList.remove('show');
            }
            if (e.target.getAttribute('data-modal-close')) {
                const modalId = e.target.getAttribute('data-modal-close');
                closeModal(modalId);
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeAllModals();
            }
        });
    }

    /**
     * 通用表格渲染方法
     * @param {string} tableId - 表格ID
     * @param {Array} columns - 列配置 [{key, title, render, width}]
     * @param {Array} data - 数据数组
     * @param {object} options - 配置项
     */
    function renderTable(tableId, columns, data, options = {}) {
        const table = document.getElementById(tableId);
        if (!table) return;

        const thead = table.querySelector('thead');
        const tbody = table.querySelector('tbody');

        if (thead && thead.children.length === 0) {
            let headerHtml = '<tr>';
            columns.forEach(col => {
                const style = col.width ? 'style="width:' + col.width + '"' : '';
                headerHtml += '<th ' + style + '>' + col.title + '</th>';
            });
            if (options.showActions !== false && !columns.find(c => c.key === 'actions')) {
                headerHtml += '<th>操作</th>';
            }
            headerHtml += '</tr>';
            thead.innerHTML = headerHtml;
        }

        if (!tbody) return;

        if (!data || data.length === 0) {
            const colCount = columns.length + (options.showActions !== false ? 1 : 0);
            tbody.innerHTML = '<tr><td colspan="' + colCount + '"><div class="empty-state"><div class="empty-icon">📋</div><div class="empty-text">暂无数据</div></div></td></tr>';
            return;
        }

        let bodyHtml = '';
        data.forEach((row, rowIndex) => {
            bodyHtml += '<tr data-index="' + rowIndex + '">';
            columns.forEach(col => {
                let cellValue = row[col.key];
                if (col.render) {
                    cellValue = col.render(row[col.key], row, rowIndex);
                }
                if (cellValue === undefined || cellValue === null) {
                    cellValue = '';
                }
                const cellClass = col.key === 'actions' ? 'action-cell' : '';
                bodyHtml += '<td class="' + cellClass + '">' + cellValue + '</td>';
            });
            if (options.showActions !== false && !columns.find(c => c.key === 'actions')) {
                bodyHtml += '<td class="action-cell">';
                if (options.onEdit) {
                    bodyHtml += '<button class="btn-link" data-action="edit" data-id="' + row.id + '">编辑</button>';
                }
                if (options.onDelete) {
                    bodyHtml += '<button class="btn-link-danger" data-action="delete" data-id="' + row.id + '">删除</button>';
                }
                bodyHtml += '</td>';
            }
            bodyHtml += '</tr>';
        });
        tbody.innerHTML = bodyHtml;

        tbody.querySelectorAll('[data-action]').forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.getAttribute('data-action');
                const id = parseInt(btn.getAttribute('data-id'));
                if (action === 'edit' && options.onEdit) {
                    options.onEdit(id, data.find(d => d.id === id));
                } else if (action === 'delete' && options.onDelete) {
                    options.onDelete(id, data.find(d => d.id === id));
                }
            });
        });
    }

    /**
     * 日期格式化工具
     * @param {Date|string} date - 日期对象或日期字符串
     * @param {string} format - 格式化模板
     * @returns {string} - 格式化后的日期字符串
     */
    function formatDate(date, format = 'YYYY-MM-DD HH:mm:ss') {
        if (!date) return '';

        if (typeof date === 'string') {
            date = date.replace(/-/g, '/');
        }

        const d = new Date(date);
        if (isNaN(d.getTime())) return '';

        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');
        const seconds = String(d.getSeconds()).padStart(2, '0');

        return format
            .replace('YYYY', year)
            .replace('MM', month)
            .replace('DD', day)
            .replace('HH', hours)
            .replace('mm', minutes)
            .replace('ss', seconds);
    }

    /**
     * 日期格式化（仅日期）
     */
    function formatDateOnly(date) {
        return formatDate(date, 'YYYY-MM-DD');
    }

    /**
     * 获取今天日期字符串
     */
    function getToday() {
        return formatDate(new Date(), 'YYYY-MM-DD');
    }

    /**
     * 页面导航切换
     * @param {string} page - 页面名称
     */
    function navigateTo(page) {
        document.querySelectorAll('.menu-item').forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('data-page') === page) {
                item.classList.add('active');
            }
        });

        document.querySelectorAll('.page-section').forEach(section => {
            section.style.display = 'none';
            if (section.id === 'page-' + page) {
                section.style.display = 'block';
            }
        });

        const titles = {
            dashboard: '系统概览',
            drug: '药品管理',
            experiment: '实验管理',
            experimentData: '实验数据',
            reagent: '试剂管理',
            clinical: '临床数据',
            workflow: '实验流程',
            gantt: '项目甘特图',
            trace: '数据溯源',
            team: '团队管理',
            user: '用户管理'
        };

        const headerTitle = document.querySelector('.header-title');
        if (headerTitle) {
            headerTitle.textContent = titles[page] || '';
        }

        if (typeof window !== 'undefined') {
            if (page === 'dashboard' && typeof Dashboard !== 'undefined') {
                Dashboard.init();
            } else if (page === 'drug' && typeof Drug !== 'undefined') {
                Drug.init();
            } else if (page === 'experiment' && typeof Experiment !== 'undefined') {
                Experiment.init();
            } else if (page === 'experimentData' && typeof ExperimentData !== 'undefined') {
                ExperimentData.init();
            } else if (page === 'reagent' && typeof Reagent !== 'undefined') {
                Reagent.init();
            } else if (page === 'clinical' && typeof Clinical !== 'undefined') {
                Clinical.init();
            } else if (page === 'workflow' && typeof Workflow !== 'undefined') {
                Workflow.init();
            } else if (page === 'gantt' && typeof Gantt !== 'undefined') {
                Gantt.init();
            } else if (page === 'trace' && typeof Trace !== 'undefined') {
                Trace.init();
            } else if (page === 'team' && typeof Team !== 'undefined') {
                Team.init();
            } else if (page === 'user' && typeof User !== 'undefined') {
                User.init();
            }
        }
    }

    /**
     * 初始化导航菜单
     */
    function initNavigation() {
        document.querySelectorAll('.menu-item').forEach(item => {
            item.addEventListener('click', () => {
                const page = item.getAttribute('data-page');
                if (page) {
                    navigateTo(page);
                }
            });
        });
    }

    /**
     * 导出Excel
     * @param {string} url - 导出接口地址
     * @param {string} fileName - 下载文件名
     */
    function exportExcel(url, fileName) {
        window.location.href = API_BASE + url;
    }

    /**
     * 导入Excel
     * @param {string} url - 导入接口地址
     * @param {File} file - 文件对象
     * @param {object} extraData - 额外参数
     * @returns {Promise}
     */
    function importExcel(url, file, extraData = {}) {
        const formData = new FormData();
        formData.append('file', file);

        Object.keys(extraData).forEach(key => {
            if (extraData[key] !== undefined && extraData[key] !== null) {
                formData.append(key, extraData[key]);
            }
        });

        return request(API_BASE + url, {
            method: 'POST',
            body: formData,
            headers: {}
        });
    }

    /**
     * 触发文件选择并导入
     * @param {string} url - 导入接口地址
     * @param {object} extraData - 额外参数
     * @param {Function} callback - 成功回调
     */
    function triggerImport(url, extraData = {}, callback) {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.xlsx,.xls';

        input.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            try {
                const result = await importExcel(url, file, extraData);
                if (callback) callback(result);
                showMessage(result || '导入成功', 'success');
            } catch (error) {
                console.error('导入失败:', error);
            }
        });

        input.click();
    }

    /**
     * 登录认证
     * @param {string} username - 用户名
     * @param {string} password - 密码
     * @returns {Promise}
     */
    async function login(username, password) {
        try {
            const user = await post(API_BASE + '/user/login', {
                username: username,
                password: password
            });
            localStorage.setItem('currentUser', JSON.stringify(user));
            return user;
        } catch (error) {
            throw error;
        }
    }

    /**
     * 退出登录
     */
    function logout() {
        localStorage.removeItem('currentUser');
        window.location.href = '/';
    }

    /**
     * 获取当前登录用户
     * @returns {object|null}
     */
    function getCurrentUser() {
        const userStr = localStorage.getItem('currentUser');
        return userStr ? JSON.parse(userStr) : null;
    }

    /**
     * 检查登录状态
     * @returns {boolean}
     */
    function checkAuth() {
        const user = getCurrentUser();
        if (!user) {
            const path = window.location.pathname;
            if (path !== '/' && path !== '/index') {
                window.location.href = '/';
            }
            return false;
        }
        return true;
    }

    /**
     * 渲染用户信息
     */
    function renderUserInfo() {
        const user = getCurrentUser();
        if (!user) return;

        const userAvatar = document.querySelector('.user-avatar');
        const userName = document.querySelector('.user-name');

        if (userAvatar) {
            userAvatar.textContent = user.realName ? user.realName.charAt(0) : user.username.charAt(0).toUpperCase();
        }
        if (userName) {
            userName.textContent = user.realName || user.username;
        }
    }

    /**
     * 初始化退出按钮
     */
    function initLogout() {
        const logoutBtn = document.querySelector('#logoutBtn, .logout-btn, .btn-logout');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', async () => {
                const confirmed = await showConfirm('退出确认', '确定要退出登录吗？');
                if (confirmed) {
                    logout();
                }
            });
        }
    }

    /**
     * 渲染状态标签
     * @param {string} status - 状态值
     * @param {object} statusMap - 状态映射 { value: { label, type } }
     * @returns {string}
     */
    function renderStatusTag(status, statusMap) {
        const config = statusMap[status] || { label: status, type: 'default' };
        return '<span class="status-tag ' + config.type + '">' + config.label + '</span>';
    }

    /**
     * 渲染进度条
     * @param {number} progress - 进度值（0-100）
     * @returns {string}
     */
    function renderProgress(progress) {
        progress = progress || 0;
        let type = '';
        if (progress >= 100) type = 'success';
        else if (progress >= 60) type = '';
        else if (progress >= 30) type = 'warning';
        else type = 'danger';

        return `
            <div class="progress-bar">
                <div class="progress-bar-fill ${type}" style="width: ${Math.min(progress, 100)}%"></div>
            </div>
            <div class="progress-text">${progress}%</div>
        `;
    }

    /**
     * 填充表单数据
     * @param {string} formId - 表单ID
     * @param {object} data - 数据对象
     */
    function fillForm(formId, data) {
        const form = document.getElementById(formId);
        if (!form || !data) return;

        Object.keys(data).forEach(key => {
            const input = form.querySelector('[name="' + key + '"]');
            if (input) {
                if (input.type === 'checkbox') {
                    input.checked = !!data[key];
                } else {
                    input.value = data[key] !== undefined && data[key] !== null ? data[key] : '';
                }
            }
        });
    }

    /**
     * 获取表单数据
     * @param {string} formId - 表单ID
     * @returns {object}
     */
    function getFormData(formId) {
        const form = document.getElementById(formId);
        if (!form) return {};

        const formData = new FormData(form);
        const data = {};

        formData.forEach((value, key) => {
            data[key] = value;
        });

        return data;
    }

    /**
     * 重置表单
     * @param {string} formId - 表单ID
     */
    function resetForm(formId) {
        const form = document.getElementById(formId);
        if (form) {
            form.reset();
        }
    }

    /**
     * 渲染下拉选项
     * @param {string} selectId - 下拉框ID
     * @param {Array} options - 选项数组 [{value, label}]
     * @param {string|number} selectedValue - 选中值
     */
    function renderSelectOptions(selectId, options, selectedValue) {
        const select = document.getElementById(selectId);
        if (!select) return;

        let html = select.querySelector('option[value=""]') ? select.querySelector('option[value=""]').outerHTML : '';
        options.forEach(opt => {
            const selected = (opt.value !== undefined && String(opt.value) === String(selectedValue)) ? ' selected' : '';
            html += '<option value="' + opt.value + '"' + selected + '>' + opt.label + '</option>';
        });
        select.innerHTML = html;
    }

    /**
     * 显示加载状态
     * @param {string} containerId - 容器ID
     */
    function showLoading(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        let overlay = container.querySelector('.loading-overlay');
        if (!overlay) {
            container.style.position = 'relative';
            overlay = document.createElement('div');
            overlay.className = 'loading-overlay';
            overlay.innerHTML = '<div class="loading-spinner"></div>';
            container.appendChild(overlay);
        }
    }

    /**
     * 隐藏加载状态
     * @param {string} containerId - 容器ID
     */
    function hideLoading(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const overlay = container.querySelector('.loading-overlay');
        if (overlay) {
            overlay.remove();
        }
    }

    /**
     * 应用初始化
     */
    function init() {
        const path = window.location.pathname;
        if (path !== '/' && path !== '/index') {
            if (!checkAuth()) return;
            renderUserInfo();
            initLogout();
            initNavigation();
        }
        initModals();
    }

    document.addEventListener('DOMContentLoaded', init);

    return {
        API_BASE,
        request,
        get,
        post,
        put,
        del,
        showMessage,
        showConfirm,
        openModal,
        closeModal,
        closeAllModals,
        renderTable,
        formatDate,
        formatDateOnly,
        getToday,
        navigateTo,
        exportExcel,
        importExcel,
        triggerImport,
        login,
        logout,
        getCurrentUser,
        checkAuth,
        renderUserInfo,
        renderStatusTag,
        renderProgress,
        fillForm,
        getFormData,
        resetForm,
        renderSelectOptions,
        showLoading,
        hideLoading,
        init
    };
})();
