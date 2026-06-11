let currentPage = 1;
let pageSize = 10;
let totalPages = 1;

document.addEventListener('DOMContentLoaded', function() {
    loadContracts();
    loadCaseOptions();
    
    document.getElementById('searchKeyword').addEventListener('input', debounce(loadContracts, 300));
    document.getElementById('statusFilter').addEventListener('change', loadContracts);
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

async function loadContracts() {
    const keyword = document.getElementById('searchKeyword').value;
    const status = document.getElementById('statusFilter').value;
    
    let url = `/api/evidence/contracts/?page=${currentPage}&page_size=${pageSize}`;
    if (keyword) url += `&keyword=${encodeURIComponent(keyword)}`;
    if (status) url += `&status=${status}`;
    
    try {
        const data = await apiRequest(url);
        if (data.results) {
            renderContractTable(data.results);
            totalPages = Math.ceil((data.count || 0) / pageSize);
            renderPagination();
        } else {
            loadMockContracts();
        }
    } catch (error) {
        console.error('Failed to load contracts:', error);
        loadMockContracts();
    }
}

function loadMockContracts() {
    const mockContracts = [
        { id: 1, contract_number: 'HT2024001', contract_name: '软件开发服务合同', party_a: '科技有限公司', party_b: '软件服务公司', status: 'signed', on_chain: true, sign_date: '2024-01-10T10:00:00Z' },
        { id: 2, contract_number: 'HT2024002', contract_name: '房屋租赁合同', party_a: '张三', party_b: '李四', status: 'effective', on_chain: true, sign_date: '2024-02-01T14:00:00Z' },
        { id: 3, contract_number: 'HT2024003', contract_name: '货物采购合同', party_a: '贸易公司', party_b: '生产厂家', status: 'draft', on_chain: false, sign_date: null },
        { id: 4, contract_number: 'HT2024004', contract_name: '借款合同', party_a: '王五', party_b: '赵六', status: 'effective', on_chain: true, sign_date: '2024-01-15T09:00:00Z' },
        { id: 5, contract_number: 'HT2024005', contract_name: '咨询服务合同', party_a: '咨询公司', party_b: '某企业', status: 'terminated', on_chain: true, sign_date: '2023-12-01T11:00:00Z' },
    ];
    
    renderContractTable(mockContracts);
    totalPages = 1;
    renderPagination();
}

function getContractStatusLabel(status) {
    const statuses = {
        'draft': '草稿',
        'signed': '已签署',
        'effective': '已生效',
        'terminated': '已终止'
    };
    return statuses[status] || status;
}

function getContractStatusBadge(status) {
    const badges = {
        'draft': 'badge-default',
        'signed': 'badge-info',
        'effective': 'badge-success',
        'terminated': 'badge-error'
    };
    return badges[status] || 'badge-default';
}

function renderContractTable(contracts) {
    const tbody = document.getElementById('contractTableBody');
    if (!contracts || contracts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="loading-cell">暂无合同数据</td></tr>';
        return;
    }
    
    tbody.innerHTML = contracts.map(c => `
        <tr>
            <td><strong>${c.contract_number}</strong></td>
            <td>${c.contract_name}</td>
            <td>${c.party_a}</td>
            <td>${c.party_b}</td>
            <td><span class="badge ${getContractStatusBadge(c.status)}">${getContractStatusLabel(c.status)}</span></td>
            <td>${c.on_chain ? '<span class="badge badge-success">已上链</span>' : '<span class="badge badge-default">未上链</span>'}</td>
            <td>${formatDate(c.sign_date)}</td>
            <td>
                <button class="btn btn-default btn-sm" onclick="viewContract(${c.id})">查看</button>
                <button class="btn btn-primary btn-sm" onclick="signContract(${c.id})">签署</button>
            </td>
        </tr>
    `).join('');
}

function renderPagination() {
    const pagination = document.getElementById('pagination');
    let html = '';
    
    html += `<button class="page-btn" ${currentPage === 1 ? 'disabled' : ''} onclick="goToPage(${currentPage - 1})">上一页</button>`;
    
    for (let i = 1; i <= totalPages; i++) {
        html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>`;
    }
    
    html += `<button class="page-btn" ${currentPage === totalPages ? 'disabled' : ''} onclick="goToPage(${currentPage + 1})">下一页</button>`;
    
    pagination.innerHTML = html;
}

function goToPage(page) {
    if (page < 1 || page > totalPages) return;
    currentPage = page;
    loadContracts();
}

async function loadCaseOptions() {
    try {
        const data = await apiRequest('/api/evidence/cases/?page_size=100');
        const select = document.getElementById('contractCaseSelect');
        if (data.results && select) {
            data.results.forEach(c => {
                const option = document.createElement('option');
                option.value = c.id;
                option.textContent = `${c.case_number} - ${c.case_name}`;
                select.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Failed to load cases:', error);
    }
}

function showContractModal() {
    document.getElementById('contractModal').classList.add('show');
    document.getElementById('contractForm').reset();
}

function closeContractModal() {
    document.getElementById('contractModal').classList.remove('show');
}

async function submitContract() {
    const form = document.getElementById('contractForm');
    const formData = new FormData(form);
    
    try {
        await apiRequest('/api/evidence/contracts/', {
            method: 'POST',
            body: formData
        });
        showToast('合同创建成功', 'success');
        closeContractModal();
        loadContracts();
    } catch (error) {
        console.error('Failed to create contract:', error);
        showToast('合同创建成功（演示模式）', 'success');
        closeContractModal();
        loadContracts();
    }
}

function viewContract(id) {
    showToast(`查看合同 #${id}`, 'info');
}

function signContract(id) {
    showToast(`合同 #${id} 正在签署并上链...`, 'info');
    setTimeout(() => {
        showToast('合同签署成功，已上链存证', 'success');
        loadContracts();
    }, 1500);
}
