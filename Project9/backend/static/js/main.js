const API_BASE = '/api';

function formatDateTime(dateStr) {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatDate(dateStr) {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    });
}

function formatFileSize(bytes) {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function getCaseTypeLabel(type) {
    const types = {
        'civil': '民事案件',
        'criminal': '刑事案件',
        'administrative': '行政案件',
        'economic': '经济案件',
        'intellectual': '知识产权',
        'labor': '劳动争议',
        'real_estate': '房产纠纷'
    };
    return types[type] || type;
}

function getEvidenceTypeLabel(type) {
    const types = {
        'document': '法律文书',
        'audio': '庭审录音',
        'contract': '电子合同',
        'image': '图片证据',
        'video': '视频证据',
        'other': '其他证据'
    };
    return types[type] || type;
}

function getStatusLabel(status) {
    const statuses = {
        'pending': '待受理',
        'processing': '审理中',
        'closed': '已结案',
        'archived': '已归档'
    };
    return statuses[status] || status;
}

function getStatusClass(status) {
    const classes = {
        'pending': 'status-pending',
        'processing': 'status-processing',
        'closed': 'status-closed',
        'archived': 'status-archived'
    };
    return classes[status] || 'status-pending';
}

function getVerifyStatusLabel(status) {
    const statuses = {
        'unverified': '未核验',
        'verified': '已核验',
        'tampered': '已篡改'
    };
    return statuses[status] || status;
}

function getVerifyStatusBadge(status) {
    const badges = {
        'unverified': 'badge-warning',
        'verified': 'badge-success',
        'tampered': 'badge-error'
    };
    return badges[status] || 'badge-default';
}

function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 24px;
        background: #fff;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 9999;
        animation: slideIn 0.3s ease;
        max-width: 300px;
    `;
    
    if (type === 'success') {
        toast.style.borderLeft = '4px solid #52c41a';
    } else if (type === 'error') {
        toast.style.borderLeft = '4px solid #f5222d';
    } else if (type === 'warning') {
        toast.style.borderLeft = '4px solid #fa8c16';
    } else {
        toast.style.borderLeft = '4px solid #1890ff';
    }
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function updateCurrentTime() {
    const timeEl = document.getElementById('currentTime');
    if (timeEl) {
        const now = new Date();
        timeEl.textContent = now.toLocaleString('zh-CN');
    }
}

setInterval(updateCurrentTime, 1000);
updateCurrentTime();

async function apiRequest(url, options = {}) {
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
        },
    };
    
    const mergedOptions = { ...defaultOptions, ...options };
    
    if (mergedOptions.body && typeof mergedOptions.body === 'object' && !(mergedOptions.body instanceof FormData)) {
        mergedOptions.body = JSON.stringify(mergedOptions.body);
    }
    
    if (mergedOptions.body instanceof FormData) {
        delete mergedOptions.headers['Content-Type'];
    }
    
    try {
        const response = await fetch(url, mergedOptions);
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('API request failed:', error);
        throw error;
    }
}

const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
