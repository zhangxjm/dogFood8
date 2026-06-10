package models

import "time"

type EdgeNode struct {
	ID            string    `json:"id"`
	Name          string    `json:"name"`
	Region        string    `json:"region"`
	Status        string    `json:"status"`
	IPAddress     string    `json:"ip_address"`
	CPUCores      int       `json:"cpu_cores"`
	MemoryMB      int       `json:"memory_mb"`
	DiskGB        int       `json:"disk_gb"`
	CPUUsage      float64   `json:"cpu_usage"`
	MemoryUsage   float64   `json:"memory_usage"`
	LastHeartbeat time.Time `json:"last_heartbeat"`
	CreatedAt     time.Time `json:"created_at"`
	UpdatedAt     time.Time `json:"updated_at"`
}

type Device struct {
	ID         string    `json:"id"`
	Name       string    `json:"name"`
	DeviceType string    `json:"device_type"`
	NodeID     string    `json:"node_id"`
	Status     string    `json:"status"`
	Protocol   string    `json:"protocol"`
	LastSeen   time.Time `json:"last_seen"`
	CreatedAt  time.Time `json:"created_at"`
}

type Deployment struct {
	ID        string    `json:"id"`
	Name      string    `json:"name"`
	NodeID    string    `json:"node_id"`
	Image     string    `json:"image"`
	Status    string    `json:"status"`
	Replicas  int       `json:"replicas"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type DataCache struct {
	ID        string    `json:"id"`
	NodeID    string    `json:"node_id"`
	DeviceID  string    `json:"device_id"`
	DataType  string    `json:"data_type"`
	Payload   string    `json:"payload"`
	Timestamp time.Time `json:"timestamp"`
	Synced    bool      `json:"synced"`
}

type Alert struct {
	ID         string     `json:"id"`
	Level      string     `json:"level"`
	Source     string     `json:"source"`
	Message    string     `json:"message"`
	Resolved   bool       `json:"resolved"`
	CreatedAt  time.Time  `json:"created_at"`
	ResolvedAt *time.Time `json:"resolved_at"`
}

type Cluster struct {
	ID          string    `json:"id"`
	Name        string    `json:"name"`
	Region      string    `json:"region"`
	Description string    `json:"description"`
	Status      string    `json:"status"`
	KubeConfig  string    `json:"kube_config,omitempty"`
	CreatedAt   time.Time `json:"created_at"`
}

type Metric struct {
	ID          int64     `json:"id"`
	NodeID      string    `json:"node_id"`
	MetricName  string    `json:"metric_name"`
	MetricValue float64   `json:"metric_value"`
	Timestamp   time.Time `json:"timestamp"`
}

type DashboardStats struct {
	TotalNodes    int          `json:"total_nodes"`
	OnlineNodes   int          `json:"online_nodes"`
	TotalDevices  int          `json:"total_devices"`
	OnlineDevices int          `json:"online_devices"`
	TotalClusters int          `json:"total_clusters"`
	ActiveAlerts  int          `json:"active_alerts"`
	Deployments   int          `json:"deployments"`
	PendingData   int          `json:"pending_data"`
	RegionStats   []RegionStat `json:"region_stats"`
	RecentAlerts  []Alert      `json:"recent_alerts"`
}

type RegionStat struct {
	Region         string  `json:"region"`
	NodeCount      int     `json:"node_count"`
	DeviceCount    int     `json:"device_count"`
	AvgCPUUsage    float64 `json:"avg_cpu_usage"`
	AvgMemoryUsage float64 `json:"avg_memory_usage"`
}

type ApiResponse struct {
	Code    int         `json:"code"`
	Message string      `json:"message"`
	Data    interface{} `json:"data,omitempty"`
}
