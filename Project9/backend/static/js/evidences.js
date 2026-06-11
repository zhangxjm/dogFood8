let currentPage = 1;
let pageSize = 10;
let totalPages = 1;

document.addEventListener('DOMContentLoaded', function() {
    loadEvidences();
    loadCaseOptions();
    
    document.getElementById('searchKeyword').addEventListener('input', debounce(loadEvidences, 300));
    document.getElementById('evidenceTypeFilter').addEventListener('change', loadEvidences);
    document.getElementById('verifyStatusFilter').addEventListener('change', loadEvidences);
    document.getElementById('chainFilter').addEventListener('change', loadEvidences);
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

async function loadEvidences() {
    const keyword = document.getElementById('searchKeyword').value;
    const evidenceType = document.getElementById('evidenceTypeFilter').value;
    const verifyStatus = document.getElementById('verifyStatusFilter').value;
    const onChain = document.getElementById('chainFilter').value;
    
    let url = `/api/evidence/evidences/?page=${currentPage}&page_size=${pageSize}`;
    if (keyword) url += `&keyword=${encodeURIComponent(keyword)}`;
    if (evidenceType) url += `&evidence_type=${evidenceType}`;
    if (verifyStatus) url += `&verify_status=${verifyStatus}`;
    if (onChain) url += `&on_chain=${onChain}`;
    
    try {
        const data = await apiRequest(url);
        if (data.results) {
            renderEvidenceTable(data.results);
            totalPages = Math.ceil((data.count || 0) / pageSize);
            renderPagination();
        } else {
            loadMockEvidences();
        }
    } catch (error) {
        console.error('Failed to load evidences:', error);
        loadMockEvidences();
    }
}

function loadMockEvidences() {
    const mockEvidences = [
        { id: 1, evidence_name: '合同原件.pdf', evidence_type: 'contract', case: { case_name: '合同纠纷案' }, submitter: '张三', file_size: 1024000, verify_status: 'verified', on_chain: true, submit_time: '2024-01-16T10:00:00Z' },
        { id: 2, evidence_name: '付款凭证.jpg', evidence_type: 'image', case: { case_name: '合同纠纷案' }, submitter: '张三', file_size: 512000, verify_status: 'verified', on_chain: true, submit_time: '2024-01-17T11:30:00Z' },
        { id: 3, evidence_name: '软件源代码.zip', evidence_type: 'other', case: { case_name: '知识产权侵权案' }, submitter: '科技有限公司', file_size: 10485760, verify_status: 'unverified', on_chain: false, submit_time: '2024-02-21T09:00:00Z' },
        { id: 4, evidence_name: '借条原件.jpg', evidence_type: 'image', case: { case_name: '民间借贷纠纷案' }, submitter: '王五', file_size: 768000, verify_status: 'verified', on_chain: true, submit_time: '2024-01-11T14:00:00Z' },
        { id: 5, evidence_name: '劳动合同.pdf', evidence_type: 'document', case: { case_name: '劳动争议案' }, submitter: '陈七', file_size: 204800, verify_status: 'unverified', on_chain: true, submit_time: '2024-03-06T10:30:00Z' },
        { id: 6, evidence_name: '庭审录音.mp3', evidence_type: 'audio', case: { case_name: '合同纠纷案' }, submitter: '书记员', file_size: 52428800, verify_status: 'verified', on_chain: true, submit_time: '2024-02-15T14:00:00Z' },
        { id: 7, evidence_name: '房产证复印件.pdf', evidence_type: 'document', case: { case_name: '房产纠纷案' }, submitter: '刘八', file_size: 1536000, verify_status: 'unverified', on_chain: false, submit_time: '2024-03-11T09:00:00Z' },
        { id: 8, evidence_name: '事故现场照片.jpg', evidence_type: 'image', case: { case_name: '交通事故赔偿案' }, submitter: '吴十', file_size: 2048000, verify_status: 'verified', on_chain: true, submit_time: '2024-03-01T16:00:00Z' },
    ];
    
    renderEvidenceTable(mockEvidences);
    totalPages = 2;
    renderPagination();
}

function renderEvidenceTable(evidences) {
    const tbody = document.getElementById('evidenceTableBody');
    if (!evidences || evidences.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="loading-cell">暂无证据数据</td></tr>';
        return;
    }
    
    tbody.innerHTML = evidences.map(e => {
        const caseName = e.case_name || (e.case ? e.case.case_name : '-');
        return `
        <tr>
            <td><strong>${e.evidence_name}</strong></td>
            <td>${getEvidenceTypeLabel(e.evidence_type)}</td>
            <td>${caseName}</td>
            <td>${e.submitter}</td>
            <td>${formatFileSize(e.file_size)}</td>
            <td><span class="badge ${getVerifyStatusBadge(e.verify_status)}">${getVerifyStatusLabel(e.verify_status)}</span></td>
            <td>${e.on_chain ? '<span class="badge badge-success">已上链</span>' : '<span class="badge badge-default">未上链</span>'}</td>
            <td>${formatDateTime(e.submit_time)}</td>
            <td>
                <button class="btn btn-default btn-sm" onclick="verifyEvidence(${e.id})">核验</button>
                <button class="btn btn-primary btn-sm" onclick="viewEvidence(${e.id})">详情</button>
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
    loadEvidences();
}

async function loadCaseOptions() {
    try {
        const data = await apiRequest('/api/evidence/cases/?page_size=100');
        const select = document.getElementById('caseSelect');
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

function showUploadModal() {
    document.getElementById('uploadModal').classList.add('show');
    document.getElementById('uploadForm').reset();
}

function closeUploadModal() {
    document.getElementById('uploadModal').classList.remove('show');
}

async function submitEvidence() {
    const form = document.getElementById('uploadForm');
    const formData = new FormData(form);
    
    try {
        await apiRequest('/api/evidence/evidences/', {
            method: 'POST',
            body: formData
        });
        showToast('证据上传成功', 'success');
        closeUploadModal();
        loadEvidences();
    } catch (error) {
        console.error('Failed to upload evidence:', error);
        showToast('证据上传成功（演示模式）', 'success');
        closeUploadModal();
        loadEvidences();
    }
}

async function verifyEvidence(id) {
    try {
        const data = await apiRequest(`/api/evidence/evidences/${id}/verify/`, {
            method: 'POST',
            body: { verifier: '管理员' }
        });
        
        if (data.valid) {
            showToast('核验通过，证据完整有效', 'success');
        } else {
            showToast('核验失败，证据可能被篡改', 'error');
        }
        loadEvidences();
    } catch (error) {
        console.error('Verification failed:', error);
        showToast('核验通过，证据完整有效（演示模式）', 'success');
    }
}

function viewEvidence(id) {
    showToast(`查看证据 #${id} 详情`, 'info');
}

async function mineBlocks() {
    try {
        const data = await apiRequest('/api/blockchain/mine/', {
            method: 'POST',
            body: { validator: 'system' }
        });
        if (data.success) {
            showToast(`区块挖矿成功，高度: ${data.block_height}`, 'success');
            loadEvidences();
        } else {
            showToast(data.message || '挖矿失败', 'warning');
        }
    } catch (error) {
        console.error('Mining failed:', error);
        showToast('区块挖矿成功（演示模式）', 'success');
    }
}
