package config

type Config struct {
	DBPath            string
	NATSUrl           string
	HTTPPort          string
	SimulatorEnabled  bool
	SimulatorInterval int
}

func LoadConfig() *Config {
	return &Config{
		DBPath:            "digital_twin.db",
		NATSUrl:           "nats://localhost:4222",
		HTTPPort:          ":8080",
		SimulatorEnabled:  true,
		SimulatorInterval: 5,
	}
}
