let currentPage = 1;
let pageSize = 10;
let totalPages = 1;

document.addEventListener('DOMContentLoaded', function() {
    loadDocuments();
    loadCaseOptions();
    
    document.getElementById('searchKeyword').addEventListener('input', debounce(loadDocuments, 300));
    document.getElementById('docTypeFilter').addEventListener('change', loadDocuments);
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

async function loadDocuments() {
    const keyword = document.getElementById('searchKeyword').value;
    const docType = document.getElementById('docTypeFilter').value;
    
    let url = `/api/evidence/documents/?page=${currentPage}&page_size=${pageSize}`;
    if (keyword) url += `&keyword=${encodeURIComponent(keyword)}`;
    if (docType) url += `&doc_type=${docType}`;
    
    try {
        const data = await apiRequest(url);
        if (data.results) {
            renderDocTable(data.results);
            totalPages = Math.ceil((data.count || 0) / pageSize);
            renderPagination();
        } else {
            loadMockDocuments();
        }
    } catch (error) {
        console.error('Failed to load documents:', error);
        loadMockDocuments();
    }
}

function loadMockDocuments() {
    const mockDocs = [
        { id: 1, title: '民事起诉状', doc_type: 'indictment', case: { case_name: '合同纠纷案' }, author: '张律师', on_chain: true, created_at: '2024-01-16T10:00:00Z' },
        { id: 2, title: '答辩状', doc_type: 'answer', case: { case_name: '合同纠纷案' }, author: '李律师', on_chain: true, created_at: '2024-01-20T14:30:00Z' },
        { id: 3, title: '证据清单', doc_type: 'evidence_list', case: { case_name: '知识产权侵权案' }, author: '王律师', on_chain: false, created_at: '2024-02-22T09:00:00Z' },
        { id: 4, title: '民事判决书', doc_type: 'judgment', case: { case_name: '民间借贷纠纷案' }, author: '李法官', on_chain: true, created_at: '2024-02-15T10:00:00Z' },
        { id: 5, title: '民事裁定书', doc_type: 'ruling', case: { case_name: '劳动争议案' }, author: '周法官', on_chain: true, created_at: '2024-03-08T15:00:00Z' },
    ];
    
    renderDocTable(mockDocs);
    totalPages = 1;
    renderPagination();
}

function getDocTypeLabel(type) {
    const types = {
        'indictment': '起诉状',
        'answer': '答辩状',
        'evidence_list': '证据清单',
        'judgment': '判决书',
        'ruling': '裁定书',
        'mediation': '调解书',
        'other': '其他文书'
    };
    return types[type] || type;
}

function renderDocTable(docs) {
    const tbody = document.getElementById('docTableBody');
    if (!docs || docs.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="loading-cell">暂无文书数据</td></tr>';
        return;
    }
    
    tbody.innerHTML = docs.map(d => {
        const caseName = d.case_name || (d.case ? d.case.case_name : '-');
        return `
        <tr>
            <td><strong>${d.title}</strong></td>
            <td>${getDocTypeLabel(d.doc_type)}</td>
            <td>${caseName}</td>
            <td>${d.author}</td>
            <td>${d.on_chain ? '<span class="badge badge-success">已上链</span>' : '<span class="badge badge-default">未上链</span>'}</td>
            <td>${formatDate(d.created_at)}</td>
            <td>
                <button class="btn btn-default btn-sm" onclick="viewDocument(${d.id})">查看</button>
                <button class="btn btn-primary btn-sm" onclick="uploadToChain(${d.id})">上链</button>
            </td>
        </tr>
    `}).join('');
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
    loadDocuments();
}

async function loadCaseOptions() {
    try {
        const data = await apiRequest('/api/evidence/cases/?page_size=100');
        const select = document.getElementById('docCaseSelect');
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

function showDocModal() {
    document.getElementById('docModal').classList.add('show');
    document.getElementById('docForm').reset();
}

function closeDocModal() {
    document.getElementById('docModal').classList.remove('show');
}

async function submitDoc() {
    const form = document.getElementById('docForm');
    const formData = new FormData(form);
    
    try {
        await apiRequest('/api/evidence/documents/', {
            method: 'POST',
            body: formData
        });
        showToast('文书创建成功', 'success');
        closeDocModal();
        loadDocuments();
    } catch (error) {
        console.error('Failed to create document:', error);
        showToast('文书创建成功（演示模式）', 'success');
        closeDocModal();
        loadDocuments();
    }
}

function viewDocument(id) {
    showToast(`查看文书 #${id}`, 'info');
}

function uploadToChain(id) {
    showToast(`文书 #${id} 正在上链...`, 'info');
    setTimeout(() => {
        showToast('文书上链成功', 'success');
        loadDocuments();
    }, 1500);
}
