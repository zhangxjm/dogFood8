package config

import (
	"fmt"
	"os"
	"strconv"
	"strings"
)

type Config struct {
	ServerPort      int
	DatabasePath    string
	EtcdEndpoints   []string
	KubeConfigPath  string
	CacheDir        string
	MonitorPort     int
	OperatorEnabled bool
}

func Load() (*Config, error) {
	port := getEnvInt("SERVER_PORT", 8080)
	dbPath := getEnvStr("DATABASE_PATH", "./data/edge_gateway.db")
	etcdStr := getEnvStr("ETCD_ENDPOINTS", "localhost:2379")
	etcdEndpoints := strings.Split(etcdStr, ",")
	kubeConfig := getEnvStr("KUBE_CONFIG", "")
	cacheDir := getEnvStr("CACHE_DIR", "./data/cache")
	monitorPort := getEnvInt("MONITOR_PORT", 9090)
	operatorEnabled := getEnvBool("OPERATOR_ENABLED", false)

	return &Config{
		ServerPort:      port,
		DatabasePath:    dbPath,
		EtcdEndpoints:   etcdEndpoints,
		KubeConfigPath:  kubeConfig,
		CacheDir:        cacheDir,
		MonitorPort:     monitorPort,
		OperatorEnabled: operatorEnabled,
	}, nil
}

func (c *Config) GetAddr() string {
	return fmt.Sprintf(":%d", c.ServerPort)
}

func getEnvStr(key, def string) string {
	if val := os.Getenv(key); val != "" {
		return val
	}
	return def
}

func getEnvInt(key string, def int) int {
	if val := os.Getenv(key); val != "" {
		if i, err := strconv.Atoi(val); err == nil {
			return i
		}
	}
	return def
}

func getEnvBool(key string, def bool) bool {
	if val := os.Getenv(key); val != "" {
		if b, err := strconv.ParseBool(val); err == nil {
			return b
		}
	}
	return def
}
