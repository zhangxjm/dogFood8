package handlers

import (
	"database/sql"
	"edge-gateway/internal/models"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

func (h *Handler) ListDevices(c *gin.Context) {
	nodeID := c.Query("node_id")
	status := c.Query("status")
	deviceType := c.Query("type")

	query := "SELECT id, name, device_type, node_id, status, protocol, last_seen, created_at FROM devices WHERE 1=1"
	args := []interface{}{}

	if nodeID != "" {
		query += " AND node_id = ?"
		args = append(args, nodeID)
	}
	if status != "" {
		query += " AND status = ?"
		args = append(args, status)
	}
	if deviceType != "" {
		query += " AND device_type = ?"
		args = append(args, deviceType)
	}
	query += " ORDER BY created_at DESC LIMIT 500"

	rows, err := h.db.Query(query, args...)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ApiResponse{Code: 500, Message: err.Error()})
		return
	}
	defer rows.Close()

	devices := []models.Device{}
	for rows.Next() {
		var d models.Device
		var lastSeen sql.NullTime
		rows.Scan(&d.ID, &d.Name, &d.DeviceType, &d.NodeID, &d.Status, &d.Protocol, &lastSeen, &d.CreatedAt)
		if lastSeen.Valid {
			d.LastSeen = lastSeen.Time
		}
		devices = append(devices, d)
	}

	c.JSON(http.StatusOK, models.ApiResponse{Code: 0, Message: "success", Data: devices})
}

func (h *Handler) GetDevice(c *gin.Context) {
	id := c.Param("id")
	var d models.Device
	var lastSeen sql.NullTime

	err := h.db.QueryRow(`
		SELECT id, name, device_type, node_id, status, protocol, last_seen, created_at
		FROM devices WHERE id = ?
	`, id).Scan(&d.ID, &d.Name, &d.DeviceType, &d.NodeID, &d.Status, &d.Protocol, &lastSeen, &d.CreatedAt)

	if err == sql.ErrNoRows {
		c.JSON(http.StatusNotFound, models.ApiResponse{Code: 404, Message: "设备不存在"})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ApiResponse{Code: 500, Message: err.Error()})
		return
	}
	if lastSeen.Valid {
		d.LastSeen = lastSeen.Time
	}

	c.JSON(http.StatusOK, models.ApiResponse{Code: 0, Message: "success", Data: d})
}

func (h *Handler) CreateDevice(c *gin.Context) {
	var req struct {
		Name       string `json:"name" binding:"required"`
		DeviceType string `json:"device_type" binding:"required"`
		NodeID     string `json:"node_id"`
		Protocol   string `json:"protocol"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ApiResponse{Code: 400, Message: err.Error()})
		return
	}

	id := uuid.New().String()
	protocol := req.Protocol
	if protocol == "" {
		protocol = "mqtt"
	}

	_, err := h.db.Exec(`
		INSERT INTO devices (id, name, device_type, node_id, status, protocol, created_at)
		VALUES (?, ?, ?, ?, 'offline', ?, ?)
	`, id, req.Name, req.DeviceType, req.NodeID, protocol, time.Now())

	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ApiResponse{Code: 500, Message: err.Error()})
		return
	}

	c.JSON(http.StatusOK, models.ApiResponse{Code: 0, Message: "创建设备成功", Data: gin.H{"id": id}})
}

func (h *Handler) UpdateDevice(c *gin.Context) {
	id := c.Param("id")
	var req struct {
		Name       string `json:"name"`
		DeviceType string `json:"device_type"`
		NodeID     string `json:"node_id"`
		Status     string `json:"status"`
		Protocol   string `json:"protocol"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ApiResponse{Code: 400, Message: err.Error()})
		return
	}

	now := time.Now()
	_, err := h.db.Exec(`
		UPDATE devices SET name=?, device_type=?, node_id=?, status=?, protocol=?, last_seen=? WHERE id=?
	`, req.Name, req.DeviceType, req.NodeID, req.Status, req.Protocol, now, id)

	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ApiResponse{Code: 500, Message: err.Error()})
		return
	}

	c.JSON(http.StatusOK, models.ApiResponse{Code: 0, Message: "更新成功"})
}

func (h *Handler) DeleteDevice(c *gin.Context) {
	id := c.Param("id")
	_, err := h.db.Exec("DELETE FROM devices WHERE id=?", id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ApiResponse{Code: 500, Message: err.Error()})
		return
	}
	c.JSON(http.StatusOK, models.ApiResponse{Code: 0, Message: "删除成功"})
}
