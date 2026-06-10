package handlers

import (
	"database/sql"
	"edge-gateway/internal/models"
	"net/http"

	"github.com/gin-gonic/gin"
)

func (h *Handler) GetDashboard(c *gin.Context) {
	db := h.db
	stats := &models.DashboardStats{}

	db.QueryRow("SELECT COUNT(*) FROM edge_nodes").Scan(&stats.TotalNodes)
	db.QueryRow("SELECT COUNT(*) FROM edge_nodes WHERE status = 'online'").Scan(&stats.OnlineNodes)
	db.QueryRow("SELECT COUNT(*) FROM devices").Scan(&stats.TotalDevices)
	db.QueryRow("SELECT COUNT(*) FROM devices WHERE status = 'online'").Scan(&stats.OnlineDevices)
	db.QueryRow("SELECT COUNT(*) FROM clusters").Scan(&stats.TotalClusters)
	db.QueryRow("SELECT COUNT(*) FROM alerts WHERE resolved = 0").Scan(&stats.ActiveAlerts)
	db.QueryRow("SELECT COUNT(*) FROM deployments").Scan(&stats.Deployments)
	db.QueryRow("SELECT COUNT(*) FROM data_cache WHERE synced = 0").Scan(&stats.PendingData)

	rows, err := db.Query(`
		SELECT 
			en.region,
			COUNT(DISTINCT en.id) as node_count,
			COUNT(DISTINCT d.id) as device_count,
			AVG(en.cpu_usage) as avg_cpu,
			AVG(en.memory_usage) as avg_mem
		FROM edge_nodes en
		LEFT JOIN devices d ON d.node_id = en.id
		GROUP BY en.region
	`)
	if err == nil {
		defer rows.Close()
		for rows.Next() {
			var rs models.RegionStat
			rows.Scan(&rs.Region, &rs.NodeCount, &rs.DeviceCount, &rs.AvgCPUUsage, &rs.AvgMemoryUsage)
			stats.RegionStats = append(stats.RegionStats, rs)
		}
	}

	alertRows, err := db.Query(`
		SELECT id, level, source, message, resolved, created_at, resolved_at
		FROM alerts ORDER BY created_at DESC LIMIT 10
	`)
	if err == nil {
		defer alertRows.Close()
		for alertRows.Next() {
			var a models.Alert
			var resolvedAt sql.NullTime
			alertRows.Scan(&a.ID, &a.Level, &a.Source, &a.Message, &a.Resolved, &a.CreatedAt, &resolvedAt)
			if resolvedAt.Valid {
				a.ResolvedAt = &resolvedAt.Time
			}
			stats.RecentAlerts = append(stats.RecentAlerts, a)
		}
	}

	c.JSON(http.StatusOK, models.ApiResponse{
		Code:    0,
		Message: "success",
		Data:    stats,
	})
}
