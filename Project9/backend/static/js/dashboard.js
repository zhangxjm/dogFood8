document.addEventListener('DOMContentLoaded', function() {
    loadDashboardData();
});

async function loadDashboardData() {
    try {
        const data = await apiRequest('/api/analysis/dashboard/');
        
        if (data.overview) {
            document.getElementById('totalCases').textContent = data.overview.total_cases || 0;
            document.getElementById('totalEvidences').textContent = data.overview.total_evidences || 0;
            document.getElementById('totalBlocks').textContent = data.overview.total_blocks || 0;
            document.getElementById('verifiedCount').textContent = data.overview.verified_evidences || 0;
            document.getElementById('totalDocuments').textContent = data.overview.total_documents || 0;
            document.getElementById('totalContracts').textContent = data.overview.total_contracts || 0;
            document.getElementById('onChainCount').textContent = data.overview.on_chain_evidences || 0;
            document.getElementById('totalTxns').textContent = data.overview.total_transactions || 0;
            document.getElementById('nodeCount').textContent = '3 个';
            document.getElementById('currentHeight').textContent = data.overview.total_blocks || 0;
        }
        
        if (data.case_distribution && data.case_distribution.by_type) {
            renderCaseTypeChart(data.case_distribution.by_type);
        }
        
        if (data.evidence_statistics && data.evidence_statistics.by_type) {
            renderChainTrendChart(data.evidence_statistics);
        }
        
        if (data.recent_cases) {
            renderRecentCases(data.recent_cases);
        }
        
        renderRecentBlocks();
        
    } catch (error) {
        console.error('Failed to load dashboard data:', error);
        loadMockData();
    }
}

function loadMockData() {
    document.getElementById('totalCases').textContent = '128';
    document.getElementById('totalEvidences').textContent = '356';
    document.getElementById('totalBlocks').textContent = '89';
    document.getElementById('verifiedCount').textContent = '287';
    document.getElementById('totalDocuments').textContent = '156';
    document.getElementById('totalContracts').textContent = '98';
    document.getElementById('onChainCount').textContent = '312';
    document.getElementById('totalTxns').textContent = '523';
    document.getElementById('nodeCount').textContent = '3 个';
    document.getElementById('currentHeight').textContent = '89';
    
    renderCaseTypeChart({
        'civil': 45,
        'criminal': 12,
        'administrative': 8,
        'economic': 23,
        'intellectual': 15,
        'labor': 18,
        'real_estate': 7
    });
    
    renderChainTrendChart({ by_type: {}, on_chain_count: 312 });
    
    const mockCases = [
        { id: 1, case_number: 'AJ2024001', case_name: '合同纠纷案', case_type: 'civil', status: 'processing', created_at: '2024-01-15T10:00:00Z' },
        { id: 2, case_number: 'AJ2024002', case_name: '知识产权侵权案', case_type: 'intellectual', status: 'pending', created_at: '2024-02-20T14:30:00Z' },
        { id: 3, case_number: 'AJ2024003', case_name: '民间借贷纠纷案', case_type: 'civil', status: 'closed', created_at: '2024-01-10T09:00:00Z' },
        { id: 4, case_number: 'AJ2024004', case_name: '劳动争议案', case_type: 'labor', status: 'processing', created_at: '2024-03-05T11:20:00Z' },
        { id: 5, case_number: 'AJ2024005', case_name: '房产纠纷案', case_type: 'real_estate', status: 'pending', created_at: '2024-03-10T15:45:00Z' },
    ];
    renderRecentCases(mockCases);
    renderRecentBlocks();
}

function renderCaseTypeChart(data) {
    const ctx = document.getElementById('caseTypeChart');
    if (!ctx) return;
    
    const labels = Object.keys(data).map(key => getCaseTypeLabel(key));
    const values = Object.values(data);
    
    const colors = [
        '#667eea', '#f093fb', '#4facfe', '#43e97b',
        '#fa709a', '#fee140', '#a8edea'
    ];
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: colors.slice(0, labels.length),
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        boxWidth: 12,
                        padding: 12,
                        font: { size: 12 }
                    }
                }
            }
        }
    });
}

function renderChainTrendChart(data) {
    const ctx = document.getElementById('chainTrendChart');
    if (!ctx) return;
    
    const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
    const mockData = [12, 19, 25, 32, 28, 35, 42, 48, 55, 62, 70, 78];
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: months,
            datasets: [{
                label: '上链证据数',
                data: mockData,
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: '#f0f0f0'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

function renderRecentCases(cases) {
    const container = document.getElementById('recentCases');
    if (!container) return;
    
    if (!cases || cases.length === 0) {
        container.innerHTML = '<div class="empty-state">暂无案件数据</div>';
        return;
    }
    
    container.innerHTML = cases.slice(0, 5).map(c => `
        <div class="case-item">
            <div class="case-item-info">
                <h4>${c.case_number} - ${c.case_name}</h4>
                <p>${getCaseTypeLabel(c.case_type)} · ${formatDate(c.created_at)}</p>
            </div>
            <span class="case-item-status ${getStatusClass(c.status)}">${getStatusLabel(c.status)}</span>
        </div>
    `).join('');
}

function renderRecentBlocks() {
    const container = document.getElementById('recentBlocks');
    if (!container) return;
    
    const mockBlocks = [
        { index: 88, hash: '0x8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b', validator: 'node1', timestamp: '2024-03-10T15:45:00Z' },
        { index: 87, hash: '0x7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6', validator: 'node2', timestamp: '2024-03-10T14:30:00Z' },
        { index: 86, hash: '0x6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5', validator: 'node1', timestamp: '2024-03-10T12:15:00Z' },
        { index: 85, hash: '0x5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4', validator: 'node3', timestamp: '2024-03-10T10:00:00Z' },
    ];
    
    container.innerHTML = mockBlocks.map(b => `
        <div class="block-item">
            <div class="block-number">#${b.index}</div>
            <div class="block-info">
                <h4>${b.hash.substring(0, 18)}...</h4>
                <p>验证节点: ${b.validator} · ${formatDateTime(b.timestamp)}</p>
            </div>
        </div>
    `).join('');
}
