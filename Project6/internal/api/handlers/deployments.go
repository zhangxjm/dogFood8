package handlers

import (
	"database/sql"
	"edge-gateway/internal/models"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

func (h *Handler) ListDeployments(c *gin.Context) {
	nodeID := c.Query("node_id")
	status := c.Query("status")

	query := "SELECT id, name, node_id, image, status, replicas, created_at, updated_at FROM deployments WHERE 1=1"
	args := []interface{}{}

	if nodeID != "" {
		query += " AND node_id = ?"
		args = append(args, nodeID)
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

	deployments := []models.Deployment{}
	for rows.Next() {
		var d models.Deployment
		rows.Scan(&d.ID, &d.Name, &d.NodeID, &d.Image, &d.Status, &d.Replicas, &d.CreatedAt, &d.UpdatedAt)
		deployments = append(deployments, d)
	}

	c.JSON(http.StatusOK, models.ApiResponse{Code: 0, Message: "success", Data: deployments})
}

func (h *Handler) GetDeployment(c *gin.Context) {
	id := c.Param("id")
	var d models.Deployment

	err := h.db.QueryRow(`
		SELECT id, name, node_id, image, status, replicas, created_at, updated_at
		FROM deployments WHERE id = ?
	`, id).Scan(&d.ID, &d.Name, &d.NodeID, &d.Image, &d.Status, &d.Replicas, &d.CreatedAt, &d.UpdatedAt)

	if err == sql.ErrNoRows {
		c.JSON(http.StatusNotFound, models.ApiResponse{Code: 404, Message: "部署不存在"})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ApiResponse{Code: 500, Message: err.Error()})
		return
	}

	c.JSON(http.StatusOK, models.ApiResponse{Code: 0, Message: "success", Data: d})
}

func (h *Handler) CreateDeployment(c *gin.Context) {
	var req struct {
		Name     string `json:"name" binding:"required"`
		NodeID   string `json:"node_id" binding:"required"`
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
	`, id, req.Name, req.NodeID, req.Image, req.Replicas, now, now)

	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ApiResponse{Code: 500, Message: err.Error()})
		return
	}

	go func() {
		time.Sleep(3 * time.Second)
		h.db.Exec("UPDATE deployments SET status='running', updated_at=? WHERE id=?", time.Now(), id)
	}()

	c.JSON(http.StatusOK, models.ApiResponse{Code: 0, Message: "部署已创建", Data: gin.H{"id": id}})
}

func (h *Handler) DeleteDeployment(c *gin.Context) {
	id := c.Param("id")
	_, err := h.db.Exec("DELETE FROM deployments WHERE id=?", id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ApiResponse{Code: 500, Message: err.Error()})
		return
	}
	c.JSON(http.StatusOK, models.ApiResponse{Code: 0, Message: "删除成功"})
}
