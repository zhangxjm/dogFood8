package handlers

import (
	"database/sql"
	"edge-gateway/internal/models"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

func (h *Handler) ListCache(c *gin.Context) {
	nodeID := c.Query("node_id")
	synced := c.Query("synced")

	query := "SELECT id, node_id, device_id, data_type, payload, timestamp, synced FROM data_cache WHERE 1=1"
	args := []interface{}{}

	if nodeID != "" {
		query += " AND node_id = ?"
		args = append(args, nodeID)
	}
	if synced != "" {
		query += " AND synced = ?"
		if synced == "true" || synced == "1" {
			args = append(args, 1)
		} else {
			args = append(args, 0)
		}
	}
	query += " ORDER BY timestamp DESC LIMIT 500"

	rows, err := h.db.Query(query, args...)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ApiResponse{Code: 500, Message: err.Error()})
		return
	}
	defer rows.Close()

	caches := []models.DataCache{}
	for rows.Next() {
		var dc models.DataCache
		var deviceID sql.NullString
		var syncedInt int
		rows.Scan(&dc.ID, &dc.NodeID, &deviceID, &dc.DataType, &dc.Payload, &dc.Timestamp, &syncedInt)
		if deviceID.Valid {
			dc.DeviceID = deviceID.String
		}
		dc.Synced = syncedInt == 1
		caches = append(caches, dc)
	}

	c.JSON(http.StatusOK, models.ApiResponse{Code: 0, Message: "success", Data: caches})
}

func (h *Handler) SyncCache(c *gin.Context) {
	var req struct {
		NodeID string `json:"node_id"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ApiResponse{Code: 400, Message: err.Error()})
		return
	}

	query := "UPDATE data_cache SET synced=1 WHERE synced=0"
	args := []interface{}{}
	if req.NodeID != "" {
		query += " AND node_id = ?"
		args = append(args, req.NodeID)
	}

	result, err := h.db.Exec(query, args...)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ApiResponse{Code: 500, Message: err.Error()})
		return
	}

	rows, _ := result.RowsAffected()
	c.JSON(http.StatusOK, models.ApiResponse{Code: 0, Message: "同步完成", Data: gin.H{"synced_count": rows}})
}

func (h *Handler) UploadData(c *gin.Context) {
	var req struct {
		NodeID   string `json:"node_id" binding:"required"`
		DeviceID string `json:"device_id"`
		DataType string `json:"data_type" binding:"required"`
		Payload  string `json:"payload" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ApiResponse{Code: 400, Message: err.Error()})
		return
	}

	id := uuid.New().String()
	now := time.Now()

	_, err := h.db.Exec(`
		INSERT INTO data_cache (id, node_id, device_id, data_type, payload, timestamp, synced)
		VALUES (?, ?, ?, ?, ?, ?, 0)
	`, id, req.NodeID, req.DeviceID, req.DataType, req.Payload, now)

	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ApiResponse{Code: 500, Message: err.Error()})
		return
	}

	c.JSON(http.StatusOK, models.ApiResponse{Code: 0, Message: "数据上传成功", Data: gin.H{"id": id}})
}
