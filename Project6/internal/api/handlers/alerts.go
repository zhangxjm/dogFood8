package handlers

import (
	"database/sql"
	"edge-gateway/internal/models"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
)

func (h *Handler) ListAlerts(c *gin.Context) {
	resolved := c.Query("resolved")
	level := c.Query("level")

	query := "SELECT id, level, source, message, resolved, created_at, resolved_at FROM alerts WHERE 1=1"
	args := []interface{}{}

	if resolved != "" {
		query += " AND resolved = ?"
		if resolved == "true" || resolved == "1" {
			args = append(args, 1)
		} else {
			args = append(args, 0)
		}
	}
	if level != "" {
		query += " AND level = ?"
		args = append(args, level)
	}
	query += " ORDER BY created_at DESC LIMIT 200"

	rows, err := h.db.Query(query, args...)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ApiResponse{Code: 500, Message: err.Error()})
		return
	}
	defer rows.Close()

	alerts := []models.Alert{}
	for rows.Next() {
		var a models.Alert
		var resolvedAt sql.NullTime
		rows.Scan(&a.ID, &a.Level, &a.Source, &a.Message, &a.Resolved, &a.CreatedAt, &resolvedAt)
		if resolvedAt.Valid {
			a.ResolvedAt = &resolvedAt.Time
		}
		alerts = append(alerts, a)
	}

	c.JSON(http.StatusOK, models.ApiResponse{Code: 0, Message: "success", Data: alerts})
}

func (h *Handler) ResolveAlert(c *gin.Context) {
	id := c.Param("id")
	now := time.Now()

	_, err := h.db.Exec("UPDATE alerts SET resolved=1, resolved_at=? WHERE id=?", now, id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ApiResponse{Code: 500, Message: err.Error()})
		return
	}

	c.JSON(http.StatusOK, models.ApiResponse{Code: 0, Message: "告警已解决"})
}

func (h *Handler) DeleteAlert(c *gin.Context) {
	id := c.Param("id")
	_, err := h.db.Exec("DELETE FROM alerts WHERE id=?", id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, models.ApiResponse{Code: 500, Message: err.Error()})
		return
	}
	c.JSON(http.StatusOK, models.ApiResponse{Code: 0, Message: "删除成功"})
}
