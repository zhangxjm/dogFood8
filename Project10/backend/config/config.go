package config

import "os"

type Config struct {
	MQTTBroker     string
	InfluxDBURL    string
	InfluxDBToken  string
	InfluxDBOrg    string
	InfluxDBBucket string
	ServerPort     string
	GRPCPort       string
	MetricsPort    string
}

func Load() *Config {
	return &Config{
		MQTTBroker:     getEnv("MQTT_BROKER", "tcp://localhost:1883"),
		InfluxDBURL:    getEnv("INFLUXDB_URL", "http://localhost:8086"),
		InfluxDBToken:  getEnv("INFLUXDB_TOKEN", "v2x-admin-token-2024"),
		InfluxDBOrg:    getEnv("INFLUXDB_ORG", "v2x-org"),
		InfluxDBBucket: getEnv("INFLUXDB_BUCKET", "v2x-data"),
		ServerPort:     getEnv("SERVER_PORT", "8080"),
		GRPCPort:       getEnv("GRPC_PORT", "50051"),
		MetricsPort:    getEnv("METRICS_PORT", "9091"),
	}
}

func getEnv(key, fallback string) string {
	if value, exists := os.LookupEnv(key); exists {
		return value
	}
	return fallback
}
