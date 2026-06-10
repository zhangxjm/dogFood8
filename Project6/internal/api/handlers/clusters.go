package handlers

import (
	"database/sql"
	"edge-gateway/internal/models"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

func (h *Handler) ListClusters(c *gin.Context) {
	rows, err := h.db.Query(`
		SELECT id, name, region, description, status, created_at
		FROM clusters ORDER BY created_at DESC
	`)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ApiResponse{Code: 500, Message: err.Error()})
		return
	}
	defer rows.Close()

	clusters := []models.Cluster{}
	for rows.Next() {
		var c models.Cluster
		rows.Scan(&c.ID, &c.Name, &c.Region, &c.Description, &c.Status, &c.CreatedAt)
		clusters = append(clusters, c)
	}

	c.JSON(http.StatusOK, models.ApiResponse{Code: 0, Message: "success", Data: clusters})
}

func (h *Handler) GetCluster(c *gin.Context) {
	id := c.Param("id")
	var cl models.Cluster

	err := h.db.QueryRow(`
		SELECT id, name, region, description, status, created_at
		FROM clusters WHERE id = ?
	`, id).Scan(&cl.ID, &cl.Name, &cl.Region, &cl.Description, &cl.Status, &cl.CreatedAt)

	if err == sql.ErrNoRows {
		c.JSON(http.StatusNotFound, models.ApiResponse{Code: 404, Message: "集群不存在"})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ApiResponse{Code: 500, Message: err.Error()})
		return
	}

	c.JSON(http.StatusOK, models.ApiResponse{Code: 0, Message: "success", Data: cl})
}

func (h *Handler) CreateCluster(c *gin.Context) {
	var req struct {
		Name        string `json:"name" binding:"required"`
		Region      string `json:"region" binding:"required"`
		Description string `json:"description"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ApiResponse{Code: 400, Message: err.Error()})
		return
	}

	id := uuid.New().String()
	_, err := h.db.Exec(`
		INSERT INTO clusters (id, name, region, description, status, created_at)
		VALUES (?, ?, ?, ?, 'active', ?)
	`, id, req.Name, req.Region, req.Description, time.Now())

	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ApiResponse{Code: 500, Message: err.Error()})
		return
	}

	c.JSON(http.StatusOK, models.ApiResponse{Code: 0, Message: "创建集群成功", Data: gin.H{"id": id}})
}

func (h *Handler) UpdateCluster(c *gin.Context) {
	id := c.Param("id")
	var req struct {
		Name        string `json:"name"`
		Region      string `json:"region"`
		Description string `json:"description"`
		Status      string `json:"status"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, models.ApiResponse{Code: 400, Message: err.Error()})
		return
	}

	_, err := h.db.Exec(`
		UPDATE clusters SET name=?, region=?, description=?, status=? WHERE id=?
	`, req.Name, req.Region, req.Description, req.Status, id)

	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ApiResponse{Code: 500, Message: err.Error()})
		return
	}

	c.JSON(http.StatusOK, models.ApiResponse{Code: 0, Message: "更新成功"})
}

func (h *Handler) DeleteCluster(c *gin.Context) {
	id := c.Param("id")
	_, err := h.db.Exec("DELETE FROM clusters WHERE id=?", id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ApiResponse{Code: 500, Message: err.Error()})
		return
	}
	c.JSON(http.StatusOK, models.ApiResponse{Code: 0, Message: "删除成功"})
}
