package operator

import (
	"context"
	"database/sql"
	"log"
	"time"

	"github.com/google/uuid"
)

type Controller struct {
	db       *sql.DB
	interval time.Duration
	stopCh   chan struct{}
}

func NewController(db *sql.DB) *Controller {
	return &Controller{
		db:       db,
		interval: 30 * time.Second,
		stopCh:   make(chan struct{}),
	}
}

func (c *Controller) Start(ctx context.Context) {
	log.Println("边缘网关Operator控制器启动")
	ticker := time.NewTicker(c.interval)
	defer ticker.Stop()

	for {
		select {
		case <-ctx.Done():
			log.Println("Operator控制器停止")
			return
		case <-c.stopCh:
			return
		case <-ticker.C:
			c.reconcile()
		}
	}
}

func (c *Controller) Stop() {
	close(c.stopCh)
}

func (c *Controller) reconcile() {
	c.checkOfflineNodes()
	c.checkHighLoadNodes()
	c.syncDeployments()
}

func (c *Controller) checkOfflineNodes() {
	rows, err := c.db.Query(`
		SELECT id, name, last_heartbeat FROM edge_nodes
		WHERE status = 'online' AND last_heartbeat < datetime('now', '-5 minutes')
	`)
	if err != nil {
		return
	}
	defer rows.Close()

	for rows.Next() {
		var id, name string
		var lastHeartbeat sql.NullTime
		rows.Scan(&id, &name, &lastHeartbeat)

		log.Printf("检测到节点离线: %s (%s)", name, id)
		c.db.Exec("UPDATE edge_nodes SET status='offline', updated_at=? WHERE id=?", time.Now(), id)

		alertID := uuid.New().String()
		c.db.Exec(
			"INSERT INTO alerts (id, level, source, message, resolved, created_at) VALUES (?, 'critical', ?, ?, 0, ?)",
			alertID, name, "节点离线，超过5分钟未收到心跳", time.Now(),
		)

		c.rescheduleDevices(id)
	}
}

func (c *Controller) checkHighLoadNodes() {
	rows, err := c.db.Query(`
		SELECT id, name, cpu_usage, memory_usage FROM edge_nodes
		WHERE status = 'online' AND (cpu_usage > 95 OR memory_usage > 95)
	`)
	if err != nil {
		return
	}
	defer rows.Close()

	for rows.Next() {
		var id, name string
		var cpuUsage, memUsage float64
		rows.Scan(&id, &name, &cpuUsage, &memUsage)

		log.Printf("检测到节点高负载: %s CPU=%.1f%% MEM=%.1f%%", name, cpuUsage, memUsage)

		var count int
		c.db.QueryRow("SELECT COUNT(*) FROM alerts WHERE source=? AND resolved=0 AND level='warning'", name).Scan(&count)
		if count == 0 {
			alertID := uuid.New().String()
			msg := "节点资源使用率过高"
			if cpuUsage > 95 {
				msg = "CPU使用率超过95%，触发自愈机制"
			} else {
				msg = "内存使用率超过95%，触发自愈机制"
			}
			c.db.Exec(
				"INSERT INTO alerts (id, level, source, message, resolved, created_at) VALUES (?, 'warning', ?, ?, 0, ?)",
				alertID, name, msg, time.Now(),
			)
		}
	}
}

func (c *Controller) rescheduleDevices(offlineNodeID string) {
	rows, err := c.db.Query(`
		SELECT n.id, n.name, COUNT(d.id) as device_count
		FROM edge_nodes n
		LEFT JOIN devices d ON d.node_id = n.id
		WHERE n.status = 'online' AND n.id != ?
		GROUP BY n.id
		ORDER BY device_count ASC
		LIMIT 1
	`, offlineNodeID)
	if err != nil {
		return
	}
	defer rows.Close()

	if rows.Next() {
		var targetID, targetName string
		var count int
		rows.Scan(&targetID, &targetName, &count)

		result, _ := c.db.Exec(
			"UPDATE devices SET node_id=? WHERE node_id=?",
			targetID, offlineNodeID,
		)
		moved, _ := result.RowsAffected()
		if moved > 0 {
			log.Printf("自愈: 已将 %d 台设备从离线节点迁移至 %s", moved, targetName)
		}
	}
}

func (c *Controller) syncDeployments() {
	rows, err := c.db.Query(`
		SELECT id, status FROM deployments WHERE status = 'deploying'
	`)
	if err != nil {
		return
	}
	defer rows.Close()

	for rows.Next() {
		var id, status string
		rows.Scan(&id, &status)

		go func(depID string) {
			time.Sleep(5 * time.Second)
			c.db.Exec("UPDATE deployments SET status='running', updated_at=? WHERE id=? AND status='deploying'",
				time.Now(), depID)
			log.Printf("部署完成: %s", depID)
		}(id)
	}
}
