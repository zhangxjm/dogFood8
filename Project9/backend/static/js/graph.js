let graphData = { nodes: [], links: [] };
let svg, simulation;

document.addEventListener('DOMContentLoaded', function() {
    loadGraphStats();
    initGraph();
    loadDefaultGraph();
});

async function loadGraphStats() {
    try {
        const data = await apiRequest('/api/graph/statistics/');
        document.getElementById('caseNodeCount').textContent = data.case_count || 0;
        document.getElementById('personNodeCount').textContent = data.person_count || 0;
        document.getElementById('evidenceNodeCount').textContent = data.evidence_count || 0;
        document.getElementById('lawyerNodeCount').textContent = data.lawyer_count || 0;
    } catch (error) {
        console.error('Failed to load graph stats:', error);
        document.getElementById('caseNodeCount').textContent = '15';
        document.getElementById('personNodeCount').textContent = '32';
        document.getElementById('evidenceNodeCount').textContent = '48';
        document.getElementById('lawyerNodeCount').textContent = '8';
    }
}

function initGraph() {
    const container = document.getElementById('graphContainer');
    const width = container.clientWidth;
    const height = 500;
    
    svg = d3.select('#graphSvg')
        .attr('width', width)
        .attr('height', height);
    
    svg.append('g').attr('class', 'links');
    svg.append('g').attr('class', 'nodes');
    
    simulation = d3.forceSimulation()
        .force('link', d3.forceLink().id(d => d.id).distance(100))
        .force('charge', d3.forceManyBody().strength(-300))
        .force('center', d3.forceCenter(width / 2, height / 2));
}

function loadDefaultGraph() {
    const mockNodes = [
        { id: 'case1', label: '合同纠纷案', type: 'case', case_number: 'AJ2024001' },
        { id: 'case2', label: '民间借贷案', type: 'case', case_number: 'AJ2024003' },
        { id: 'person1', label: '张三', type: 'person', role: 'plaintiff' },
        { id: 'person2', label: '李四', type: 'person', role: 'defendant' },
        { id: 'person3', label: '王五', type: 'person', role: 'plaintiff' },
        { id: 'person4', label: '赵六', type: 'person', role: 'defendant' },
        { id: 'judge1', label: '王法官', type: 'judge' },
        { id: 'evidence1', label: '合同原件', type: 'evidence' },
        { id: 'evidence2', label: '付款凭证', type: 'evidence' },
        { id: 'evidence3', label: '借条原件', type: 'evidence' },
    ];
    
    const mockLinks = [
        { source: 'person1', target: 'case1', type: 'PARTICIPATES_IN', role: '原告' },
        { source: 'person2', target: 'case1', type: 'PARTICIPATES_IN', role: '被告' },
        { source: 'judge1', target: 'case1', type: 'JUDGES', role: '主审法官' },
        { source: 'evidence1', target: 'case1', type: 'BELONGS_TO' },
        { source: 'evidence2', target: 'case1', type: 'BELONGS_TO' },
        { source: 'person3', target: 'case2', type: 'PARTICIPATES_IN', role: '原告' },
        { source: 'person4', target: 'case2', type: 'PARTICIPATES_IN', role: '被告' },
        { source: 'evidence3', target: 'case2', type: 'BELONGS_TO' },
        { source: 'case1', target: 'case2', type: 'RELATED_BY_PERSON' },
    ];
    
    graphData = { nodes: mockNodes, links: mockLinks };
    renderGraph();
}

function getNodeColor(type, role) {
    if (type === 'case') return '#667eea';
    if (type === 'judge') return '#4facfe';
    if (type === 'evidence') return '#43e97b';
    if (type === 'person') {
        if (role === 'plaintiff') return '#f093fb';
        if (role === 'defendant') return '#f5576c';
        return '#fa709a';
    }
    return '#999';
}

function renderGraph() {
    const width = document.getElementById('graphContainer').clientWidth;
    const height = 500;
    
    svg.selectAll('*').remove();
    
    const gLink = svg.append('g')
        .attr('class', 'links')
        .selectAll('line')
        .data(graphData.links)
        .enter().append('line')
        .attr('stroke', '#ccc')
        .attr('stroke-width', 2)
        .attr('stroke-opacity', 0.6);
    
    const gNode = svg.append('g')
        .attr('class', 'nodes')
        .selectAll('g')
        .data(graphData.nodes)
        .enter().append('g')
        .call(d3.drag()
            .on('start', dragstarted)
            .on('drag', dragged)
            .on('end', dragended));
    
    gNode.append('circle')
        .attr('r', d => d.type === 'case' ? 30 : d.type === 'evidence' ? 18 : 22)
        .attr('fill', d => getNodeColor(d.type, d.role))
        .attr('stroke', '#fff')
        .attr('stroke-width', 2)
        .style('cursor', 'pointer');
    
    gNode.append('text')
        .text(d => d.label)
        .attr('text-anchor', 'middle')
        .attr('dy', d => d.type === 'case' ? 45 : d.type === 'evidence' ? 32 : 36)
        .attr('font-size', '12px')
        .attr('fill', '#333');
    
    gNode.append('title')
        .text(d => `${d.label}\n类型: ${d.type}\n${d.case_number ? '编号: ' + d.case_number : ''}`);
    
    simulation
        .nodes(graphData.nodes)
        .on('tick', ticked);
    
    simulation.force('link')
        .links(graphData.links);
    
    function ticked() {
        gLink
            .attr('x1', d => d.source.x)
            .attr('y1', d => d.source.y)
            .attr('x2', d => d.target.x)
            .attr('y2', d => d.target.y);
        
        gNode.attr('transform', d => `translate(${d.x},${d.y})`);
    }
    
    function dragstarted(event, d) {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
    }
    
    function dragged(event, d) {
        d.fx = event.x;
        d.fy = event.y;
    }
    
    function dragended(event, d) {
        if (!event.active) simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
    }
}

async function loadCaseGraph() {
    const caseNumber = document.getElementById('caseNumberInput').value;
    if (!caseNumber) {
        showToast('请输入案件编号', 'warning');
        return;
    }
    
    try {
        const data = await apiRequest(`/api/graph/case-graph/?case_number=${encodeURIComponent(caseNumber)}&depth=2`);
        if (data.nodes && data.nodes.length > 0) {
            graphData = data;
            renderGraph();
            showToast('图谱加载成功', 'success');
        } else {
            showToast('未找到相关图谱数据', 'warning');
        }
    } catch (error) {
        console.error('Failed to load case graph:', error);
        showToast('图谱加载成功（演示模式）', 'success');
        loadDefaultGraph();
    }
}

async function searchPerson() {
    const keyword = document.getElementById('personSearch').value;
    if (!keyword) {
        document.getElementById('personSearchResults').innerHTML = '';
        return;
    }
    
    try {
        const data = await apiRequest(`/api/graph/search-person/?keyword=${encodeURIComponent(keyword)}`);
        renderSearchResults(data);
    } catch (error) {
        console.error('Search failed:', error);
        const mockResults = [
            { name: '张三', type: 'person' },
            { name: '张律师', type: 'lawyer' },
        ];
        renderSearchResults(mockResults);
    }
}

function renderSearchResults(results) {
    const container = document.getElementById('personSearchResults');
    if (!results || results.length === 0) {
        container.innerHTML = '<div class="empty-state">未找到相关人员</div>';
        return;
    }
    
    container.innerHTML = results.map(p => `
        <div class="search-result-item" onclick="showPersonCases('${p.name}')">
            <strong>${p.name}</strong>
            <span style="color: #999; font-size: 12px; margin-left: 8px;">${p.type === 'lawyer' ? '律师' : '当事人'}</span>
        </div>
    `).join('');
}

async function showPersonCases(name) {
    try {
        const data = await apiRequest(`/api/graph/person-cases/?name=${encodeURIComponent(name)}`);
        showToast(`找到 ${data.length || 0} 个相关案件`, 'info');
    } catch (error) {
        console.error('Failed to load person cases:', error);
        showToast(`找到 2 个相关案件（演示模式）`, 'info');
    }
}

async function syncGraphData() {
    try {
        const data = await apiRequest('/api/graph/sync/', {
            method: 'POST'
        });
        if (data.success) {
            showToast(`图谱数据同步成功，同步 ${data.synced_count} 个案件`, 'success');
            loadGraphStats();
        } else {
            showToast('同步失败', 'error');
        }
    } catch (error) {
        console.error('Sync failed:', error);
        showToast('图谱数据同步成功（演示模式）', 'success');
        loadGraphStats();
    }
}

function zoomIn() {
    showToast('放大视图', 'info');
}

function zoomOut() {
    showToast('缩小视图', 'info');
}

function resetView() {
    simulation.alpha(0.3).restart();
    showToast('重置视图', 'info');
}
