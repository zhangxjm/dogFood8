package database

import (
	"database/sql"
	"os"
	"path/filepath"

	_ "modernc.org/sqlite"
)

func Init(dbPath string) (*sql.DB, error) {
	dir := filepath.Dir(dbPath)
	if err := os.MkdirAll(dir, 0755); err != nil {
		return nil, err
	}

	db, err := sql.Open("sqlite", dbPath)
	if err != nil {
		return nil, err
	}

	db.SetMaxOpenConns(25)
	db.SetMaxIdleConns(5)

	if err := createTables(db); err != nil {
		return nil, err
	}

	return db, nil
}

func createTables(db *sql.DB) error {
	schema := `
	CREATE TABLE IF NOT EXISTS edge_nodes (
		id TEXT PRIMARY KEY,
		name TEXT NOT NULL,
		region TEXT NOT NULL,
		status TEXT NOT NULL DEFAULT 'offline',
		ip_address TEXT,
		cpu_cores INTEGER DEFAULT 0,
		memory_mb INTEGER DEFAULT 0,
		disk_gb INTEGER DEFAULT 0,
		cpu_usage REAL DEFAULT 0,
		memory_usage REAL DEFAULT 0,
		last_heartbeat DATETIME,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS devices (
		id TEXT PRIMARY KEY,
		name TEXT NOT NULL,
		device_type TEXT NOT NULL,
		node_id TEXT,
		status TEXT NOT NULL DEFAULT 'offline',
		protocol TEXT NOT NULL DEFAULT 'mqtt',
		last_seen DATETIME,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		FOREIGN KEY (node_id) REFERENCES edge_nodes(id)
	);

	CREATE TABLE IF NOT EXISTS deployments (
		id TEXT PRIMARY KEY,
		name TEXT NOT NULL,
		node_id TEXT NOT NULL,
		image TEXT NOT NULL,
		status TEXT NOT NULL DEFAULT 'pending',
		replicas INTEGER DEFAULT 1,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		FOREIGN KEY (node_id) REFERENCES edge_nodes(id)
	);

	CREATE TABLE IF NOT EXISTS data_cache (
		id TEXT PRIMARY KEY,
		node_id TEXT NOT NULL,
		device_id TEXT,
		data_type TEXT NOT NULL,
		payload TEXT NOT NULL,
		timestamp DATETIME NOT NULL,
		synced INTEGER DEFAULT 0,
		FOREIGN KEY (node_id) REFERENCES edge_nodes(id)
	);

	CREATE TABLE IF NOT EXISTS alerts (
		id TEXT PRIMARY KEY,
		level TEXT NOT NULL,
		source TEXT NOT NULL,
		message TEXT NOT NULL,
		resolved INTEGER DEFAULT 0,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		resolved_at DATETIME
	);

	CREATE TABLE IF NOT EXISTS metrics (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		node_id TEXT NOT NULL,
		metric_name TEXT NOT NULL,
		metric_value REAL NOT NULL,
		timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS clusters (
		id TEXT PRIMARY KEY,
		name TEXT NOT NULL,
		region TEXT NOT NULL,
		description TEXT,
		status TEXT NOT NULL DEFAULT 'active',
		kube_config TEXT,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP
	);

	CREATE INDEX IF NOT EXISTS idx_devices_node ON devices(node_id);
	CREATE INDEX IF NOT EXISTS idx_data_cache_node ON data_cache(node_id);
	CREATE INDEX IF NOT EXISTS idx_metrics_node ON metrics(node_id);
	CREATE INDEX IF NOT EXISTS idx_metrics_timestamp ON metrics(timestamp);
	`

	_, err := db.Exec(schema)
	return err
}
