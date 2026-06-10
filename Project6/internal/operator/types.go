package operator

import "time"

type EdgeGateway struct {
	APIVersion string            `json:"apiVersion"`
	Kind       string            `json:"kind"`
	Name       string            `json:"name"`
	Namespace  string            `json:"namespace,omitempty"`
	Labels     map[string]string `json:"labels,omitempty"`
	Spec       EdgeGatewaySpec   `json:"spec"`
	Status     EdgeGatewayStatus `json:"status,omitempty"`
}

type EdgeGatewaySpec struct {
	Region       string            `json:"region"`
	NodeSelector map[string]string `json:"nodeSelector,omitempty"`
	Replicas     int32             `json:"replicas"`
	Image        string            `json:"image"`
	Resources    ResourceSpec      `json:"resources,omitempty"`
	CacheConfig  CacheConfigSpec   `json:"cacheConfig,omitempty"`
	Protocols    []string          `json:"protocols,omitempty"`
}

type ResourceSpec struct {
	CPU    string `json:"cpu,omitempty"`
	Memory string `json:"memory,omitempty"`
}

type CacheConfigSpec struct {
	Enabled     bool   `json:"enabled"`
	MaxSizeMB   int    `json:"maxSizeMB,omitempty"`
	TTLSeconds  int    `json:"ttlSeconds,omitempty"`
	StoragePath string `json:"storagePath,omitempty"`
}

type EdgeGatewayStatus struct {
	ReadyReplicas int32       `json:"readyReplicas,omitempty"`
	Status        string      `json:"status,omitempty"`
	Conditions    []Condition `json:"conditions,omitempty"`
	LastHeartbeat time.Time   `json:"lastHeartbeat,omitempty"`
}

type Condition struct {
	Type               string    `json:"type"`
	Status             string    `json:"status"`
	LastTransitionTime time.Time `json:"lastTransitionTime,omitempty"`
	Reason             string    `json:"reason,omitempty"`
	Message            string    `json:"message,omitempty"`
}

type EdgeGatewayList struct {
	Items []EdgeGateway `json:"items"`
	Total int           `json:"total"`
}
