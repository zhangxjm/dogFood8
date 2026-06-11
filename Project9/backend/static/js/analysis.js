document.addEventListener('DOMContentLoaded', function() {
    loadAnalysisData();
});

async function loadAnalysisData() {
    try {
        const data = await apiRequest('/api/analysis/dashboard/');
        renderAnalysisData(data);
    } catch (error) {
        console.error('Failed to load analysis data:', error);
        loadMockAnalysisData();
    }
}

function loadMockAnalysisData() {
    const mockData = {
        overview: {
            total_cases: 128,
            total_evidences: 356,
            on_chain_evidences: 312,
            verified_evidences: 287,
        },
        case_distribution: {
            by_type: {
                'civil': 45,
                'criminal': 12,
                'administrative': 8,
                'economic': 23,
                'intellectual': 15,
                'labor': 18,
                'real_estate': 7
            },
            by_status: {
                'pending': 32,
                'processing': 58,
                'closed': 30,
                'archived': 8
            },
            by_month: {
                '1': 8,
                '2': 12,
                '3': 15,
                '4': 10,
                '5': 14,
                '6': 18,
                '7': 12,
                '8': 16,
                '9': 11,
                '10': 14,
                '11': 10,
                '12': 8
            },
            total: 128
        },
        evidence_statistics: {
            by_type: {
                'document': 89,
                'audio': 34,
                'contract': 56,
                'image': 102,
                'video': 45,
                'other': 30
            },
            by_verify_status: {
                'verified': 287,
                'unverified': 60,
                'tampered': 9
            },
            on_chain_count: 312,
            total_file_size: 10737418240,
            avg_file_size: 30161284
        }
    };
    renderAnalysisData(mockData);
}

function renderAnalysisData(data) {
    const overview = data.overview || {};
    const caseDist = data.case_distribution || {};
    const evStats = data.evidence_statistics || {};
    
    document.getElementById('totalCases').textContent = overview.total_cases || 0;
    document.getElementById('totalEvidences').textContent = overview.total_evidences || 0;
    
    const verifyRate = overview.total_evidences ? 
        ((overview.verified_evidences || 0) / overview.total_evidences * 100).toFixed(1) + '%' : '0%';
    const onChainRate = overview.total_evidences ? 
        ((overview.on_chain_evidences || 0) / overview.total_evidences * 100).toFixed(1) + '%' : '0%';
    
    document.getElementById('verifyRate').textContent = verifyRate;
    document.getElementById('onChainRate').textContent = onChainRate;
    
    if (caseDist.by_type) {
        renderCaseTypeChart(caseDist.by_type);
    }
    
    if (caseDist.by_status) {
        renderCaseStatusChart(caseDist.by_status);
    }
    
    if (caseDist.by_month) {
        renderMonthlyCaseChart(caseDist.by_month);
    }
    
    if (evStats.by_type) {
        renderEvidenceTypeChart(evStats.by_type);
    }
    
    if (evStats.by_verify_status) {
        renderVerificationStats(evStats.by_verify_status);
    }
}

function renderCaseTypeChart(data) {
    const ctx = document.getElementById('caseTypeChart');
    if (!ctx) return;
    
    const labels = Object.keys(data).map(key => getCaseTypeLabel(key));
    const values = Object.values(data);
    
    const colors = ['#667eea', '#f093fb', '#4facfe', '#43e97b', '#fa709a', '#fee140', '#a8edea'];
    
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
                    labels: { boxWidth: 12, padding: 10, font: { size: 11 } }
                }
            }
        }
    });
}

function renderCaseStatusChart(data) {
    const ctx = document.getElementById('caseStatusChart');
    if (!ctx) return;
    
    const labels = Object.keys(data).map(key => getStatusLabel(key));
    const values = Object.values(data);
    
    const colors = ['#fa8c16', '#1890ff', '#52c41a', '#999'];
    
    new Chart(ctx, {
        type: 'pie',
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
                    labels: { boxWidth: 12, padding: 10, font: { size: 11 } }
                }
            }
        }
    });
}

function renderMonthlyCaseChart(data) {
    const ctx = document.getElementById('monthlyCaseChart');
    if (!ctx) return;
    
    const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
    const values = months.map((_, i) => data[i + 1] || 0);
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: months,
            datasets: [{
                label: '案件数量',
                data: values,
                backgroundColor: 'rgba(102, 126, 234, 0.7)',
                borderColor: '#667eea',
                borderWidth: 1,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: { beginAtZero: true, grid: { color: '#f0f0f0' } },
                x: { grid: { display: false } }
            }
        }
    });
}

function renderEvidenceTypeChart(data) {
    const ctx = document.getElementById('evidenceTypeChart');
    if (!ctx) return;
    
    const labels = Object.keys(data).map(key => getEvidenceTypeLabel(key));
    const values = Object.values(data);
    
    const colors = ['#667eea', '#f093fb', '#4facfe', '#43e97b', '#fa709a', '#fee140'];
    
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
                    labels: { boxWidth: 12, padding: 10, font: { size: 11 } }
                }
            }
        }
    });
}

function renderVerificationStats(data) {
    const total = (data.verified || 0) + (data.unverified || 0) + (data.tampered || 0);
    
    document.getElementById('verifiedCount').textContent = data.verified || 0;
    document.getElementById('unverifiedCount').textContent = data.unverified || 0;
    document.getElementById('tamperedCount').textContent = data.tampered || 0;
    
    if (total > 0) {
        document.getElementById('verifiedBar').style.width = ((data.verified || 0) / total * 100) + '%';
        document.getElementById('unverifiedBar').style.width = ((data.unverified || 0) / total * 100) + '%';
        document.getElementById('tamperedBar').style.width = ((data.tampered || 0) / total * 100) + '%';
    }
}

async function cleanData() {
    const dataType = document.getElementById('cleanDataType').value;
    
    if (!confirm('确定要执行数据清洗吗？此操作不可恢复。')) {
        return;
    }
    
    try {
        const data = await apiRequest('/api/analysis/clean-data/', {
            method: 'POST',
            body: { data_type: dataType }
        });
        showToast(`数据清洗完成，清理了 ${data.cleaned_count} 条数据`, 'success');
        loadAnalysisData();
    } catch (error) {
        console.error('Clean data failed:', error);
        showToast('数据清洗完成（演示模式）', 'success');
    }
}
