package selfhealing

import (
	"context"
	"database/sql"
	"log"
	"time"

	"github.com/google/uuid"
)

type SelfHealer struct {
	db       *sql.DB
	interval time.Duration
	stopCh   chan struct{}
}

func NewSelfHealer(db *sql.DB) *SelfHealer {
	return &SelfHealer{
		db:       db,
		interval: 60 * time.Second,
		stopCh:   make(chan struct{}),
	}
}

func (s *SelfHealer) Start(ctx context.Context) {
	log.Println("异常自愈模块启动")
	ticker := time.NewTicker(s.interval)
	defer ticker.Stop()

	for {
		select {
		case <-ctx.Done():
			return
		case <-s.stopCh:
			return
		case <-ticker.C:
			s.performHealing()
		}
	}
}

func (s *SelfHealer) Stop() {
	close(s.stopCh)
}

func (s *SelfHealer) performHealing() {
	s.healOfflineNodes()
	s.healFailedDeployments()
	s.healStuckDevices()
	s.cleanOldAlerts()
}

func (s *SelfHealer) healOfflineNodes() {
	rows, err := s.db.Query(`
		SELECT id, name FROM edge_nodes
		WHERE status = 'offline' AND updated_at < datetime('now', '-30 minutes')
	`)
	if err != nil {
		return
	}
	defer rows.Close()

	for rows.Next() {
		var id, name string
		rows.Scan(&id, &name)

		var alertCount int
		s.db.QueryRow("SELECT COUNT(*) FROM alerts WHERE source=? AND resolved=0", name).Scan(&alertCount)
		if alertCount == 0 {
			alertID := uuid.New().String()
			s.db.Exec(
				"INSERT INTO alerts (id, level, source, message, resolved, created_at) VALUES (?, 'critical', ?, ?, 0, ?)",
				alertID, name, "节点长时间离线，建议检查硬件或网络连接", time.Now(),
			)
			log.Printf("自愈告警: 节点 %s 长时间离线", name)
		}
	}
}

func (s *SelfHealer) healFailedDeployments() {
	result, err := s.db.Exec(`
		UPDATE deployments SET status='retrying', updated_at=?
		WHERE status = 'failed' AND updated_at < datetime('now', '-10 minutes')
	`, time.Now())
	if err != nil {
		return
	}
	rows, _ := result.RowsAffected()
	if rows > 0 {
		log.Printf("自愈: 重试 %d 个失败的部署", rows)
	}
}

func (s *SelfHealer) healStuckDevices() {
	result, err := s.db.Exec(`
		UPDATE devices SET status='offline'
		WHERE status = 'online' AND last_seen < datetime('now', '-10 minutes')
	`)
	if err != nil {
		return
	}
	rows, _ := result.RowsAffected()
	if rows > 0 {
		log.Printf("自愈: 标记 %d 台长时间无响应的设备为离线", rows)
	}
}

func (s *SelfHealer) cleanOldAlerts() {
	result, err := s.db.Exec(`
		DELETE FROM alerts WHERE resolved = 1 AND resolved_at < datetime('now', '-7 days')
	`)
	if err != nil {
		return
	}
	rows, _ := result.RowsAffected()
	if rows > 0 {
		log.Printf("自愈: 清理 %d 条已解决的历史告警", rows)
	}

	s.db.Exec(`
		DELETE FROM metrics WHERE timestamp < datetime('now', '-7 days')
	`)

	s.db.Exec(`
		DELETE FROM data_cache WHERE synced = 1 AND timestamp < datetime('now', '-3 days')
	`)
}
