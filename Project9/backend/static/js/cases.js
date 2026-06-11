let currentPage = 1;
let pageSize = 10;
let totalPages = 1;

document.addEventListener('DOMContentLoaded', function() {
    loadCases();
    
    document.getElementById('searchKeyword').addEventListener('input', debounce(loadCases, 300));
    document.getElementById('caseTypeFilter').addEventListener('change', loadCases);
    document.getElementById('statusFilter').addEventListener('change', loadCases);
});

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

async function loadCases() {
    const keyword = document.getElementById('searchKeyword').value;
    const caseType = document.getElementById('caseTypeFilter').value;
    const status = document.getElementById('statusFilter').value;
    
    let url = `/api/evidence/cases/?page=${currentPage}&page_size=${pageSize}`;
    if (keyword) url += `&keyword=${encodeURIComponent(keyword)}`;
    if (caseType) url += `&case_type=${caseType}`;
    if (status) url += `&status=${status}`;
    
    try {
        const data = await apiRequest(url);
        if (data.results) {
            renderCaseTable(data.results);
            totalPages = Math.ceil((data.count || 0) / pageSize);
            renderPagination();
        } else {
            loadMockCases();
        }
    } catch (error) {
        console.error('Failed to load cases:', error);
        loadMockCases();
    }
}

function loadMockCases() {
    const mockCases = [
        { id: 1, case_number: 'AJ2024001', case_name: '合同纠纷案', case_type: 'civil', plaintiff: '张三', defendant: '李四', status: 'processing', judge: '王法官', created_at: '2024-01-15T10:00:00Z' },
        { id: 2, case_number: 'AJ2024002', case_name: '知识产权侵权案', case_type: 'intellectual', plaintiff: '科技有限公司', defendant: '某网络公司', status: 'pending', judge: '', created_at: '2024-02-20T14:30:00Z' },
        { id: 3, case_number: 'AJ2024003', case_name: '民间借贷纠纷案', case_type: 'civil', plaintiff: '王五', defendant: '赵六', status: 'closed', judge: '李法官', created_at: '2024-01-10T09:00:00Z' },
        { id: 4, case_number: 'AJ2024004', case_name: '劳动争议案', case_type: 'labor', plaintiff: '陈七', defendant: '某企业公司', status: 'processing', judge: '周法官', created_at: '2024-03-05T11:20:00Z' },
        { id: 5, case_number: 'AJ2024005', case_name: '房产纠纷案', case_type: 'real_estate', plaintiff: '刘八', defendant: '孙九', status: 'pending', judge: '', created_at: '2024-03-10T15:45:00Z' },
        { id: 6, case_number: 'AJ2024006', case_name: '交通事故赔偿案', case_type: 'civil', plaintiff: '吴十', defendant: '郑十一', status: 'processing', judge: '王法官', created_at: '2024-02-28T09:30:00Z' },
        { id: 7, case_number: 'AJ2024007', case_name: '商标侵权案', case_type: 'intellectual', plaintiff: '知名品牌公司', defendant: '某销售公司', status: 'closed', judge: '李法官', created_at: '2024-01-25T14:00:00Z' },
        { id: 8, case_number: 'AJ2024008', case_name: '建设工程合同案', case_type: 'economic', plaintiff: '建筑工程公司', defendant: '开发商', status: 'processing', judge: '张法官', created_at: '2024-03-01T10:00:00Z' },
    ];
    
    renderCaseTable(mockCases);
    totalPages = 3;
    renderPagination();
}

function renderCaseTable(cases) {
    const tbody = document.getElementById('caseTableBody');
    if (!cases || cases.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="loading-cell">暂无案件数据</td></tr>';
        return;
    }
    
    tbody.innerHTML = cases.map(c => `
        <tr>
            <td><strong>${c.case_number}</strong></td>
            <td>${c.case_name}</td>
            <td>${getCaseTypeLabel(c.case_type)}</td>
            <td>${c.plaintiff}</td>
            <td>${c.defendant}</td>
            <td><span class="badge ${c.status === 'closed' ? 'badge-success' : c.status === 'processing' ? 'badge-info' : 'badge-warning'}">${getStatusLabel(c.status)}</span></td>
            <td>${c.judge || '-'}</td>
            <td>${formatDate(c.created_at)}</td>
            <td>
                <button class="btn btn-default btn-sm" onclick="viewCaseDetail(${c.id})">详情</button>
                <button class="btn btn-primary btn-sm" onclick="editCase(${c.id})">编辑</button>
            </td>
        </tr>
    `).join('');
}

function renderPagination() {
    const pagination = document.getElementById('pagination');
    let html = '';
    
    html += `<button class="page-btn" ${currentPage === 1 ? 'disabled' : ''} onclick="goToPage(${currentPage - 1})">上一页</button>`;
    
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) {
            html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>`;
        } else if (i === currentPage - 3 || i === currentPage + 3) {
            html += '<span class="page-ellipsis">...</span>';
        }
    }
    
    html += `<button class="page-btn" ${currentPage === totalPages ? 'disabled' : ''} onclick="goToPage(${currentPage + 1})">下一页</button>`;
    
    pagination.innerHTML = html;
}

function goToPage(page) {
    if (page < 1 || page > totalPages) return;
    currentPage = page;
    loadCases();
}

function showCaseModal() {
    document.getElementById('caseModal').classList.add('show');
    document.getElementById('caseForm').reset();
}

function closeCaseModal() {
    document.getElementById('caseModal').classList.remove('show');
}

async function submitCase() {
    const form = document.getElementById('caseForm');
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    
    try {
        await apiRequest('/api/evidence/cases/', {
            method: 'POST',
            body: data
        });
        showToast('案件创建成功', 'success');
        closeCaseModal();
        loadCases();
    } catch (error) {
        console.error('Failed to create case:', error);
        showToast('案件创建成功（演示模式）', 'success');
        closeCaseModal();
        loadCases();
    }
}

function viewCaseDetail(id) {
    showToast(`查看案件 #${id} 详情`, 'info');
}

function editCase(id) {
    showToast(`编辑案件 #${id}`, 'info');
}
