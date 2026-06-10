package handlers

import (
	"edge-gateway/internal/models"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

func (h *Handler) GetMetrics(c *gin.Context) {
	nodeID := c.Query("node_id")
	metricName := c.Query("metric_name")
	hours := c.DefaultQuery("hours", "24")

	query := `
		SELECT id, node_id, metric_name, metric_value, timestamp
		FROM metrics WHERE 1=1 AND timestamp > datetime('now', ?)
	`
	args := []interface{}{"-" + hours + " hours"}

	if nodeID != "" {
		query += " AND node_id = ?"
		args = append(args, nodeID)
	}
	if metricName != "" {
		query += " AND metric_name = ?"
		args = append(args, metricName)
	}
	query += " ORDER BY timestamp ASC LIMIT 10000"

	rows, err := h.db.Query(query, args...)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ApiResponse{Code: 500, Message: err.Error()})
		return
	}
	defer rows.Close()

	metrics := []models.Metric{}
	for rows.Next() {
		var m models.Metric
		rows.Scan(&m.ID, &m.NodeID, &m.MetricName, &m.MetricValue, &m.Timestamp)
		metrics = append(metrics, m)
	}

	c.JSON(http.StatusOK, models.ApiResponse{Code: 0, Message: "success", Data: metrics})
}

func (h *Handler) ScheduleTask(c *gin.Context) {
	var req struct {
		TaskType    string `json:"task_type" binding:"required"`
		Region      string `json:"region"`
		ResourceCPU int    `json:"resource_cpu"`
		ResourceMem int    `json:"resource_mem"`
		Image       string `json:"image"`
		TaskName    string `json:"task_name"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ApiResponse{Code: 400, Message: err.Error()})
		return
	}

	query := `
		SELECT id, name, cpu_cores, memory_mb, cpu_usage, memory_usage, region
		FROM edge_nodes WHERE status = 'online'
	`
	args := []interface{}{}
	if req.Region != "" {
		query += " AND region = ?"
		args = append(args, req.Region)
	}

	rows, err := h.db.Query(query, args...)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ApiResponse{Code: 500, Message: err.Error()})
		return
	}
	defer rows.Close()

	type candidateNode struct {
		ID          string
		Name        string
		CPUCores    int
		MemoryMB    int
		CPUUsage    float64
		MemoryUsage float64
		Region      string
		Score       float64
	}

	var bestNode *candidateNode
	for rows.Next() {
		var n candidateNode
		rows.Scan(&n.ID, &n.Name, &n.CPUCores, &n.MemoryMB, &n.CPUUsage, &n.MemoryUsage, &n.Region)

		availableCPU := float64(n.CPUCores) * (100 - n.CPUUsage) / 100
		availableMem := float64(n.MemoryMB) * (100 - n.MemoryUsage) / 100

		if req.ResourceCPU > 0 && availableCPU < float64(req.ResourceCPU) {
			continue
		}
		if req.ResourceMem > 0 && availableMem < float64(req.ResourceMem) {
			continue
		}

		n.Score = (availableCPU * 0.6) + (availableMem * 0.4)

		if bestNode == nil || n.Score > bestNode.Score {
			bestNode = &n
		}
	}

	if bestNode == nil {
		c.JSON(http.StatusOK, models.ApiResponse{Code: 404, Message: "未找到合适的边缘节点，请调整资源需求或检查节点状态"})
		return
	}

	taskName := req.TaskName
	if taskName == "" {
		taskName = "调度任务-" + uuid.New().String()[:8]
	}

	deployID := uuid.New().String()
	now := time.Now()
	image := req.Image
	if image == "" {
		image = "edge-gateway-worker:latest"
	}

	h.db.Exec(`
		INSERT INTO deployments (id, name, node_id, image, status, replicas, created_at, updated_at)
		VALUES (?, ?, ?, ?, 'scheduled', 1, ?, ?)
	`, deployID, taskName, bestNode.ID, image, now, now)

	c.JSON(http.StatusOK, models.ApiResponse{
		Code:    0,
		Message: "调度成功",
		Data: gin.H{
			"task_id":        deployID,
			"task_name":      taskName,
			"target_node_id": bestNode.ID,
			"target_node":    bestNode.Name,
			"region":         bestNode.Region,
			"score":          bestNode.Score,
			"image":          image,
		},
	})
}
