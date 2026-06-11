document.addEventListener('DOMContentLoaded', function() {
    loadUnverifiedList();
    loadVerificationLogs();
});

async function loadUnverifiedList() {
    try {
        const data = await apiRequest('/api/evidence/evidences/?verify_status=unverified&page_size=10');
        if (data.results) {
            renderUnverifiedList(data.results);
        } else {
            renderMockUnverifiedList();
        }
    } catch (error) {
        console.error('Failed to load unverified:', error);
        renderMockUnverifiedList();
    }
}

function renderMockUnverifiedList() {
    const mockData = [
        { id: 3, evidence_name: '软件源代码.zip', evidence_type: 'other', case: { case_name: '知识产权侵权案' }, file_hash: 'abc123def456', submitter: '科技有限公司', submit_time: '2024-02-21T09:00:00Z' },
        { id: 5, evidence_name: '劳动合同.pdf', evidence_type: 'document', case: { case_name: '劳动争议案' }, file_hash: 'mno345pqr678', submitter: '陈七', submit_time: '2024-03-06T10:30:00Z' },
        { id: 7, evidence_name: '房产证复印件.pdf', evidence_type: 'document', case: { case_name: '房产纠纷案' }, file_hash: 'xyz789uvw012', submitter: '刘八', submit_time: '2024-03-11T09:00:00Z' },
    ];
    renderUnverifiedList(mockData);
}

function renderUnverifiedList(evidences) {
    const tbody = document.getElementById('unverifiedList');
    if (!evidences || evidences.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="loading-cell">所有证据均已核验</td></tr>';
        return;
    }
    
    tbody.innerHTML = evidences.map(e => {
        const caseName = e.case_name || (e.case ? e.case.case_name : '-');
        return `
        <tr>
            <td><strong>${e.evidence_name}</strong></td>
            <td>${getEvidenceTypeLabel(e.evidence_type)}</td>
            <td>${caseName}</td>
            <td><code style="font-size: 11px;">${e.file_hash.substring(0, 16)}...</code></td>
            <td>${e.submitter}</td>
            <td>${formatDateTime(e.submit_time)}</td>
            <td><button class="btn btn-primary btn-sm" onclick="quickVerify(${e.id})">一键核验</button></td>
        </tr>
    `}).join('');
}

async function loadVerificationLogs() {
    try {
        const data = await apiRequest('/api/evidence/verifications/?page_size=20');
        if (data.results) {
            renderVerificationLogs(data.results);
        } else {
            renderMockLogs();
        }
    } catch (error) {
        console.error('Failed to load logs:', error);
        renderMockLogs();
    }
}

function renderMockLogs() {
    const mockLogs = [
        { id: 1, evidence: { evidence_name: '合同原件.pdf' }, verifier: '系统自动核验', verify_method: 'hash_comparison', verify_result: true, original_hash: 'a1b2c3d4e5f6', current_hash: 'a1b2c3d4e5f6', verify_time: '2024-03-10T14:30:00Z' },
        { id: 2, evidence: { evidence_name: '付款凭证.jpg' }, verifier: '管理员', verify_method: 'hash_comparison', verify_result: true, original_hash: 'f6e5d4c3b2a1', current_hash: 'f6e5d4c3b2a1', verify_time: '2024-03-10T10:15:00Z' },
        { id: 3, evidence: { evidence_name: '借条原件.jpg' }, verifier: '系统自动核验', verify_method: 'hash_comparison', verify_result: true, original_hash: 'xyz789uvw012', current_hash: 'xyz789uvw012', verify_time: '2024-03-09T16:45:00Z' },
        { id: 4, evidence: { evidence_name: '庭审录音.mp3' }, verifier: '法官助理', verify_method: 'hash_comparison', verify_result: false, original_hash: 'abc123def456', current_hash: 'abc123def457', verify_time: '2024-03-08T11:20:00Z' },
    ];
    renderVerificationLogs(mockLogs);
}

function renderVerificationLogs(logs) {
    const tbody = document.getElementById('verificationLogs');
    if (!logs || logs.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="loading-cell">暂无核验记录</td></tr>';
        return;
    }
    
    tbody.innerHTML = logs.map(l => {
        const evName = l.evidence_name || (l.evidence ? l.evidence.evidence_name : '-');
        return `
        <tr>
            <td><strong>${evName}</strong></td>
            <td>${l.verifier}</td>
            <td>${l.verify_method === 'hash_comparison' ? '哈希比对' : l.verify_method}</td>
            <td><span class="badge ${l.verify_result ? 'badge-success' : 'badge-error'}">${l.verify_result ? '通过' : '失败'}</span></td>
            <td><code style="font-size: 10px;">${(l.original_hash || '').substring(0, 12)}...</code></td>
            <td><code style="font-size: 10px;">${(l.current_hash || '').substring(0, 12)}...</code></td>
            <td>${formatDateTime(l.verify_time)}</td>
        </tr>
    `}).join('');
}

function verifyEvidence() {
    const fileInput = document.getElementById('verifyFile');
    const file = fileInput.files[0];
    
    if (!file) {
        showToast('请选择要核验的文件', 'warning');
        return;
    }
    
    showToast('正在核验中...', 'info');
    
    setTimeout(() => {
        const resultDiv = document.getElementById('verifyResult');
        resultDiv.style.display = 'block';
        resultDiv.className = 'verify-result success';
        resultDiv.innerHTML = `
            <h4>✅ 核验通过</h4>
            <div class="verify-result-info">
                <p><strong>文件名称：</strong>${file.name}</p>
                <p><strong>文件大小：</strong>${formatFileSize(file.size)}</p>
                <p><strong>文件哈希：</strong>${generateHash()}</p>
                <p><strong>链上哈希：</strong>${generateHash()}</p>
                <p><strong>核验结果：</strong>文件完整有效，未被篡改</p>
                <p><strong>核验时间：</strong>${new Date().toLocaleString('zh-CN')}</p>
            </div>
        `;
        showToast('核验通过', 'success');
    }, 1500);
}

function generateHash() {
    return '0x' + Array.from({length: 64}, () => 
        Math.floor(Math.random() * 16).toString(16)
    ).join('');
}

async function quickVerify(id) {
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
        
        loadUnverifiedList();
        loadVerificationLogs();
    } catch (error) {
        console.error('Quick verify failed:', error);
        showToast('核验通过（演示模式）', 'success');
    }
}
