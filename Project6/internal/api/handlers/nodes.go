package handlers

import (
	"database/sql"
	"edge-gateway/internal/models"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

func (h *Handler) ListNodes(c *gin.Context) {
	region := c.Query("region")
	status := c.Query("status")

	query := "SELECT id, name, region, status, ip_address, cpu_cores, memory_mb, disk_gb, cpu_usage, memory_usage, last_heartbeat, created_at, updated_at FROM edge_nodes WHERE 1=1"
	args := []interface{}{}

	if region != "" {
		query += " AND region = ?"
		args = append(args, region)
	}
	if status != "" {
		query += " AND status = ?"
		args = append(args, status)
	}
	query += " ORDER BY created_at DESC"

	rows, err := h.db.Query(query, args...)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ApiResponse{Code: 500, Message: err.Error()})
		return
	}
	defer rows.Close()

	nodes := []models.EdgeNode{}
	for rows.Next() {
		var n models.EdgeNode
		var lastHeartbeat sql.NullTime
		rows.Scan(&n.ID, &n.Name, &n.Region, &n.Status, &n.IPAddress, &n.CPUCores, &n.MemoryMB, &n.DiskGB, &n.CPUUsage, &n.MemoryUsage, &lastHeartbeat, &n.CreatedAt, &n.UpdatedAt)
		if lastHeartbeat.Valid {
			n.LastHeartbeat = lastHeartbeat.Time
		}
		nodes = append(nodes, n)
	}

	c.JSON(http.StatusOK, models.ApiResponse{Code: 0, Message: "success", Data: nodes})
}

func (h *Handler) GetNode(c *gin.Context) {
	id := c.Param("id")
	var n models.EdgeNode
	var lastHeartbeat sql.NullTime

	err := h.db.QueryRow(`
		SELECT id, name, region, status, ip_address, cpu_cores, memory_mb, disk_gb, cpu_usage, memory_usage, last_heartbeat, created_at, updated_at
		FROM edge_nodes WHERE id = ?
	`, id).Scan(&n.ID, &n.Name, &n.Region, &n.Status, &n.IPAddress, &n.CPUCores, &n.MemoryMB, &n.DiskGB, &n.CPUUsage, &n.MemoryUsage, &lastHeartbeat, &n.CreatedAt, &n.UpdatedAt)

	if err == sql.ErrNoRows {
		c.JSON(http.StatusNotFound, models.ApiResponse{Code: 404, Message: "节点不存在"})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ApiResponse{Code: 500, Message: err.Error()})
		return
	}
	if lastHeartbeat.Valid {
		n.LastHeartbeat = lastHeartbeat.Time
	}

	c.JSON(http.StatusOK, models.ApiResponse{Code: 0, Message: "success", Data: n})
}

func (h *Handler) CreateNode(c *gin.Context) {
	var req struct {
		Name      string `json:"name" binding:"required"`
		Region    string `json:"region" binding:"required"`
		IPAddress string `json:"ip_address"`
		CPUCores  int    `json:"cpu_cores"`
		MemoryMB  int    `json:"memory_mb"`
		DiskGB    int    `json:"disk_gb"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ApiResponse{Code: 400, Message: err.Error()})
		return
	}

	id := uuid.New().String()
	now := time.Now()

	_, err := h.db.Exec(`
		INSERT INTO edge_nodes (id, name, region, status, ip_address, cpu_cores, memory_mb, disk_gb, cpu_usage, memory_usage, created_at, updated_at)
		VALUES (?, ?, ?, 'offline', ?, ?, ?, ?, 0, 0, ?, ?)
	`, id, req.Name, req.Region, req.IPAddress, req.CPUCores, req.MemoryMB, req.DiskGB, now, now)

	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ApiResponse{Code: 500, Message: err.Error()})
		return
	}

	c.JSON(http.StatusOK, models.ApiResponse{Code: 0, Message: "创建成功", Data: gin.H{"id": id}})
}

func (h *Handler) UpdateNode(c *gin.Context) {
	id := c.Param("id")
	var req struct {
		Name        string  `json:"name"`
		Region      string  `json:"region"`
		Status      string  `json:"status"`
		IPAddress   string  `json:"ip_address"`
		CPUCores    int     `json:"cpu_cores"`
		MemoryMB    int     `json:"memory_mb"`
		DiskGB      int     `json:"disk_gb"`
		CPUUsage    float64 `json:"cpu_usage"`
		MemoryUsage float64 `json:"memory_usage"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ApiResponse{Code: 400, Message: err.Error()})
		return
	}

	now := time.Now()
	_, err := h.db.Exec(`
		UPDATE edge_nodes SET name=?, region=?, status=?, ip_address=?, cpu_cores=?, memory_mb=?, disk_gb=?, cpu_usage=?, memory_usage=?, updated_at=?
		WHERE id=?
	`, req.Name, req.Region, req.Status, req.IPAddress, req.CPUCores, req.MemoryMB, req.DiskGB, req.CPUUsage, req.MemoryUsage, now, id)

	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ApiResponse{Code: 500, Message: err.Error()})
		return
	}

	c.JSON(http.StatusOK, models.ApiResponse{Code: 0, Message: "更新成功"})
}

func (h *Handler) DeleteNode(c *gin.Context) {
	id := c.Param("id")
	_, err := h.db.Exec("DELETE FROM edge_nodes WHERE id=?", id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ApiResponse{Code: 500, Message: err.Error()})
		return
	}
	c.JSON(http.StatusOK, models.ApiResponse{Code: 0, Message: "删除成功"})
}

func (h *Handler) NodeHeartbeat(c *gin.Context) {
	id := c.Param("id")
	var req struct {
		CPUUsage    float64 `json:"cpu_usage"`
		MemoryUsage float64 `json:"memory_usage"`
		Status      string  `json:"status"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ApiResponse{Code: 400, Message: err.Error()})
		return
	}

	status := req.Status
	if status == "" {
		status = "online"
	}

	now := time.Now()
	_, err := h.db.Exec(`
		UPDATE edge_nodes SET status=?, cpu_usage=?, memory_usage=?, last_heartbeat=?, updated_at=?
		WHERE id=?
	`, status, req.CPUUsage, req.MemoryUsage, now, now, id)

	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ApiResponse{Code: 500, Message: err.Error()})
		return
	}

	if req.CPUUsage > 90 || req.MemoryUsage > 90 {
		alertID := uuid.New().String()
		msg := "节点资源使用率过高"
		if req.CPUUsage > 90 {
			msg = "CPU使用率超过90%"
		} else {
			msg = "内存使用率超过90%"
		}
		h.db.Exec("INSERT INTO alerts (id, level, source, message, resolved, created_at) VALUES (?, 'warning', ?, ?, 0, ?)",
			alertID, id, msg, now)
	}

	c.JSON(http.StatusOK, models.ApiResponse{Code: 0, Message: "心跳接收成功"})
}

func (h *Handler) DeployToNode(c *gin.Context) {
	nodeID := c.Param("id")
	var req struct {
		Name     string `json:"name" binding:"required"`
		Image    string `json:"image" binding:"required"`
		Replicas int    `json:"replicas"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ApiResponse{Code: 400, Message: err.Error()})
		return
	}

	if req.Replicas <= 0 {
		req.Replicas = 1
	}

	id := uuid.New().String()
	now := time.Now()

	_, err := h.db.Exec(`
		INSERT INTO deployments (id, name, node_id, image, status, replicas, created_at, updated_at)
		VALUES (?, ?, ?, ?, 'deploying', ?, ?, ?)
	`, id, req.Name, nodeID, req.Image, req.Replicas, now, now)

	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ApiResponse{Code: 500, Message: err.Error()})
		return
	}

	go func() {
		time.Sleep(3 * time.Second)
		h.db.Exec("UPDATE deployments SET status='running', updated_at=? WHERE id=?", time.Now(), id)
	}()

	c.JSON(http.StatusOK, models.ApiResponse{Code: 0, Message: "部署已启动", Data: gin.H{"deployment_id": id}})
}
