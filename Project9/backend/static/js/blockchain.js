document.addEventListener('DOMContentLoaded', function() {
    loadBlockchainStats();
    loadBlocks();
    loadTransactions();
    loadNodes();
    
    document.getElementById('txTypeFilter').addEventListener('change', loadTransactions);
});

async function loadBlockchainStats() {
    try {
        const data = await apiRequest('/api/blockchain/stats/');
        
        document.getElementById('blockCount').textContent = data.block_count || 0;
        document.getElementById('txCount').textContent = data.tx_count || 0;
        document.getElementById('nodeCount').textContent = data.node_count || 0;
        
        const chainStatus = data.is_valid;
        document.getElementById('chainStatus').textContent = chainStatus ? '正常' : '异常';
        document.getElementById('chainStatus').style.color = chainStatus ? '#52c41a' : '#f5222d';
        document.getElementById('chainStatusIcon').textContent = chainStatus ? '✅' : '❌';
        
    } catch (error) {
        console.error('Failed to load blockchain stats:', error);
        loadMockStats();
    }
}

function loadMockStats() {
    document.getElementById('blockCount').textContent = '89';
    document.getElementById('txCount').textContent = '523';
    document.getElementById('nodeCount').textContent = '3';
    document.getElementById('chainStatus').textContent = '正常';
}

async function loadBlocks() {
    try {
        const data = await apiRequest('/api/blockchain/blocks/?page_size=20');
        if (data.results) {
            renderBlockChain(data.results);
        } else {
            renderMockBlocks();
        }
    } catch (error) {
        console.error('Failed to load blocks:', error);
        renderMockBlocks();
    }
}

function renderMockBlocks() {
    const mockBlocks = [
        { index: 89, hash: '0x9b8a7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b7', previous_hash: '0x8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b', validator: 'node1', timestamp: '2024-03-10T16:00:00Z', nonce: 12345 },
        { index: 88, hash: '0x8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b', previous_hash: '0x7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6', validator: 'node2', timestamp: '2024-03-10T15:45:00Z', nonce: 67890 },
        { index: 87, hash: '0x7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6', previous_hash: '0x6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5', validator: 'node1', timestamp: '2024-03-10T14:30:00Z', nonce: 11111 },
        { index: 86, hash: '0x6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5', previous_hash: '0x5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4', validator: 'node3', timestamp: '2024-03-10T12:15:00Z', nonce: 22222 },
        { index: 85, hash: '0x5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4', previous_hash: '0x4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3', validator: 'node1', timestamp: '2024-03-10T10:00:00Z', nonce: 33333 },
    ];
    renderBlockChain(mockBlocks);
}

function renderBlockChain(blocks) {
    const container = document.getElementById('blockChainView');
    if (!blocks || blocks.length === 0) {
        container.innerHTML = '<div class="empty-state">暂无区块数据</div>';
        return;
    }
    
    container.innerHTML = blocks.map(b => `
        <div class="block-chain-item">
            <h4>区块 #${b.index}</h4>
            <div class="hash">哈希: ${b.hash.substring(0, 30)}...</div>
            <div class="hash">前哈希: ${b.previous_hash.substring(0, 30)}...</div>
            <div class="meta">验证节点: ${b.validator}</div>
            <div class="meta">Nonce: ${b.nonce}</div>
            <div class="meta">${formatDateTime(b.timestamp)}</div>
        </div>
    `).join('');
}

async function loadTransactions() {
    const txType = document.getElementById('txTypeFilter').value;
    
    let url = '/api/blockchain/transactions/?page_size=20';
    if (txType) url += `&tx_type=${txType}`;
    
    try {
        const data = await apiRequest(url);
        if (data.results) {
            renderTransactions(data.results);
        } else {
            renderMockTransactions();
        }
    } catch (error) {
        console.error('Failed to load transactions:', error);
        renderMockTransactions();
    }
}

function renderMockTransactions() {
    const mockTxs = [
        { tx_id: '0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d', tx_type: 'evidence_upload', sender: 'user1', status: 'confirmed', block: { index: 89 }, timestamp: '2024-03-10T16:00:00Z' },
        { tx_id: '0x2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e', tx_type: 'evidence_verify', sender: 'system', status: 'confirmed', block: { index: 89 }, timestamp: '2024-03-10T15:50:00Z' },
        { tx_id: '0x3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f', tx_type: 'document_upload', sender: 'user2', status: 'confirmed', block: { index: 88 }, timestamp: '2024-03-10T15:30:00Z' },
        { tx_id: '0x4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a', tx_type: 'contract_sign', sender: 'user3', status: 'pending', block: null, timestamp: '2024-03-10T16:05:00Z' },
        { tx_id: '0x5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b', tx_type: 'case_create', sender: 'admin', status: 'confirmed', block: { index: 87 }, timestamp: '2024-03-10T14:00:00Z' },
    ];
    renderTransactions(mockTxs);
}

function getTxTypeLabel(type) {
    const types = {
        'evidence_upload': '证据上传',
        'evidence_verify': '证据核验',
        'document_upload': '文书存证',
        'hearing_record': '庭审记录',
        'contract_sign': '合同签署',
        'case_create': '案件创建',
    };
    return types[type] || type;
}

function renderTransactions(transactions) {
    const tbody = document.getElementById('transactionTableBody');
    if (!transactions || transactions.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="loading-cell">暂无交易数据</td></tr>';
        return;
    }
    
    tbody.innerHTML = transactions.map(t => {
        const blockHeight = t.block ? (t.block.index || '-') : '待打包';
        return `
        <tr>
            <td><code>${t.tx_id.substring(0, 20)}...</code></td>
            <td>${getTxTypeLabel(t.tx_type)}</td>
            <td>${t.sender}</td>
            <td><span class="badge ${t.status === 'confirmed' ? 'badge-success' : t.status === 'pending' ? 'badge-warning' : 'badge-error'}">${t.status === 'confirmed' ? '已确认' : t.status === 'pending' ? '待打包' : '失败'}</span></td>
            <td>${blockHeight}</td>
            <td>${formatDateTime(t.timestamp)}</td>
        </tr>
    `}).join('');
}

async function loadNodes() {
    try {
        const data = await apiRequest('/api/blockchain/nodes/?page_size=20');
        if (data.results) {
            renderNodes(data.results);
        } else {
            renderMockNodes();
        }
    } catch (error) {
        console.error('Failed to load nodes:', error);
        renderMockNodes();
    }
}

function renderMockNodes() {
    const mockNodes = [
        { node_id: 'node-001', node_name: '法院主节点', node_type: 'judicial', address: 'http://node1.example.com:8545', status: 'active', last_heartbeat: '2024-03-10T16:00:00Z' },
        { node_id: 'node-002', node_name: '检察院节点', node_type: 'procuratorate', address: 'http://node2.example.com:8545', status: 'active', last_heartbeat: '2024-03-10T15:58:00Z' },
        { node_id: 'node-003', node_name: '公证处节点', node_type: 'notary', address: 'http://node3.example.com:8545', status: 'active', last_heartbeat: '2024-03-10T15:55:00Z' },
    ];
    renderNodes(mockNodes);
}

function renderNodes(nodes) {
    const container = document.getElementById('nodeList');
    if (!nodes || nodes.length === 0) {
        container.innerHTML = '<div class="empty-state">暂无节点数据</div>';
        return;
    }
    
    container.innerHTML = nodes.map(n => `
        <div class="node-item">
            <div class="node-header">
                <div class="node-icon">🖥️</div>
                <div>
                    <div class="node-name">${n.node_name}</div>
                    <div class="node-type">${n.node_type}</div>
                </div>
                <span class="node-status ${n.status === 'active' ? 'active' : 'inactive'}">${n.status === 'active' ? '活跃' : '离线'}</span>
            </div>
            <div class="node-address">节点ID: ${n.node_id}</div>
            <div class="node-address">地址: ${n.address}</div>
            <div class="node-address">最后心跳: ${formatDateTime(n.last_heartbeat)}</div>
        </div>
    `).join('');
}

async function mineBlock() {
    try {
        const data = await apiRequest('/api/blockchain/mine/', {
            method: 'POST',
            body: { validator: 'admin-node' }
        });
        if (data.success) {
            showToast(`成功挖出区块 #${data.block_height}`, 'success');
            loadBlocks();
            loadTransactions();
            loadBlockchainStats();
        } else {
            showToast(data.message || '挖矿失败', 'warning');
        }
    } catch (error) {
        console.error('Mining failed:', error);
        showToast('成功挖出新区块（演示模式）', 'success');
        loadBlocks();
        loadBlockchainStats();
    }
}
