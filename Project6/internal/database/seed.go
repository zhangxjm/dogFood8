package database

import (
	"database/sql"
	"time"

	"github.com/google/uuid"
)

func SeedInitialData(db *sql.DB) error {
	var count int
	err := db.QueryRow("SELECT COUNT(*) FROM edge_nodes").Scan(&count)
	if err != nil {
		return err
	}
	if count > 0 {
		return nil
	}

	tx, err := db.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()

	now := time.Now()

	clusters := []struct {
		id, name, region, desc string
	}{
		{uuid.New().String(), "华北集群", "华北-北京", "北京地区工业物联网边缘集群"},
		{uuid.New().String(), "华东集群", "华东-上海", "上海地区工业物联网边缘集群"},
		{uuid.New().String(), "华南集群", "华南-深圳", "深圳地区工业物联网边缘集群"},
	}

	for _, c := range clusters {
		_, err := tx.Exec(
			"INSERT INTO clusters (id, name, region, description, status, created_at) VALUES (?, ?, ?, ?, 'active', ?)",
			c.id, c.name, c.region, c.desc, now,
		)
		if err != nil {
			return err
		}
	}

	nodes := []struct {
		id, name, region, ip, status string
		cpu, mem, disk               int
		cpuUsage, memUsage           float64
	}{
		{uuid.New().String(), "北京边缘节点-01", "华北-北京", "192.168.1.10", "online", 8, 16384, 500, 45.2, 62.5},
		{uuid.New().String(), "北京边缘节点-02", "华北-北京", "192.168.1.11", "online", 16, 32768, 1000, 32.1, 48.3},
		{uuid.New().String(), "上海边缘节点-01", "华东-上海", "192.168.2.10", "online", 8, 16384, 500, 78.9, 71.2},
		{uuid.New().String(), "上海边缘节点-02", "华东-上海", "192.168.2.11", "warning", 4, 8192, 250, 91.5, 88.7},
		{uuid.New().String(), "深圳边缘节点-01", "华南-深圳", "192.168.3.10", "online", 16, 32768, 1000, 28.3, 35.6},
		{uuid.New().String(), "深圳边缘节点-02", "华南-深圳", "192.168.3.11", "offline", 8, 16384, 500, 0, 0},
	}

	nodeIDs := make([]string, len(nodes))
	for i, n := range nodes {
		nodeIDs[i] = n.id
		_, err := tx.Exec(
			`INSERT INTO edge_nodes (id, name, region, status, ip_address, cpu_cores, memory_mb, disk_gb, cpu_usage, memory_usage, last_heartbeat, created_at, updated_at)
			 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
			n.id, n.name, n.region, n.status, n.ip, n.cpu, n.mem, n.disk, n.cpuUsage, n.memUsage, now, now, now,
		)
		if err != nil {
			return err
		}
	}

	deviceTypes := []string{"温度传感器", "压力传感器", "振动传感器", "智能电表", "工业摄像头", "PLC控制器", "RFID读写器", "燃气检测器"}
	protocols := []string{"mqtt", "modbus", "opcua", "http", "coap"}
	statuses := []string{"online", "online", "online", "online", "offline", "warning"}

	for i := 0; i < 50; i++ {
		devID := uuid.New().String()
		nodeIdx := i % len(nodeIDs)
		devType := deviceTypes[i%len(deviceTypes)]
		protocol := protocols[i%len(protocols)]
		status := statuses[i%len(statuses)]

		_, err := tx.Exec(
			"INSERT INTO devices (id, name, device_type, node_id, status, protocol, last_seen, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
			devID, devType+"-"+devID[:8], devType, nodeIDs[nodeIdx], status, protocol, now, now,
		)
		if err != nil {
			return err
		}
	}

	alerts := []struct {
		level, source, msg string
	}{
		{"warning", "上海边缘节点-02", "CPU使用率超过90%"},
		{"warning", "上海边缘节点-02", "内存使用率超过85%"},
		{"critical", "深圳边缘节点-02", "节点离线，连接超时"},
		{"info", "系统", "自动部署任务已完成：智能网关v2.3.1"},
	}

	for _, a := range alerts {
		_, err := tx.Exec(
			"INSERT INTO alerts (id, level, source, message, resolved, created_at) VALUES (?, ?, ?, ?, 0, ?)",
			uuid.New().String(), a.level, a.source, a.msg, now,
		)
		if err != nil {
			return err
		}
	}

	return tx.Commit()
}
