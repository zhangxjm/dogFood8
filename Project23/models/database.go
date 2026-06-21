package models

import (
	"database/sql"
	"os"
	"path/filepath"
	"sync"

	_ "modernc.org/sqlite"
)

var DB *sql.DB
var dbMutex sync.Mutex

func InitDB(dbPath string) error {
	dir := filepath.Dir(dbPath)
	err := os.MkdirAll(dir, 0755)
	if err != nil {
		return err
	}

	db, err := sql.Open("sqlite", dbPath+"?_pragma=journal_mode(WAL)&_pragma=busy_timeout(5000)&_pragma=foreign_keys(1)")
	if err != nil {
		return err
	}

	db.SetMaxOpenConns(1)
	db.SetMaxIdleConns(1)

	DB = db

	_, err = DB.Exec("PRAGMA journal_mode=WAL")
	if err != nil {
		return err
	}

	_, err = DB.Exec("PRAGMA busy_timeout=5000")
	if err != nil {
		return err
	}

	err = createTables()
	if err != nil {
		return err
	}

	return nil
}

func createTables() error {
	statements := []string{
		`CREATE TABLE IF NOT EXISTS lines (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			name TEXT NOT NULL,
			line_type TEXT NOT NULL,
			color TEXT,
			geojson TEXT,
			created_at DATETIME DEFAULT CURRENT_TIMESTAMP
		)`,
		`CREATE TABLE IF NOT EXISTS signal_devices (
			id TEXT PRIMARY KEY,
			name TEXT NOT NULL,
			device_type TEXT NOT NULL,
			line_id INTEGER,
			location TEXT,
			latitude REAL,
			longitude REAL,
			status TEXT DEFAULT 'normal',
			last_update DATETIME,
			FOREIGN KEY (line_id) REFERENCES lines(id)
		)`,
		`CREATE TABLE IF NOT EXISTS signal_data (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			device_id TEXT NOT NULL,
			timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
			voltage REAL,
			current REAL,
			temperature REAL,
			signal_strength REAL,
			status TEXT,
			waveform_data TEXT,
			FOREIGN KEY (device_id) REFERENCES signal_devices(id)
		)`,
		`CREATE INDEX IF NOT EXISTS idx_signal_data_device_time ON signal_data(device_id, timestamp DESC)`,
		`CREATE TABLE IF NOT EXISTS alarms (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			device_id TEXT NOT NULL,
			alarm_type TEXT NOT NULL,
			severity TEXT NOT NULL,
			message TEXT,
			timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
			acknowledged INTEGER DEFAULT 0,
			acknowledged_at DATETIME,
			acknowledged_by TEXT,
			resolved INTEGER DEFAULT 0,
			resolved_at DATETIME,
			FOREIGN KEY (device_id) REFERENCES signal_devices(id)
		)`,
		`CREATE INDEX IF NOT EXISTS idx_alarms_device ON alarms(device_id)`,
		`CREATE INDEX IF NOT EXISTS idx_alarms_time ON alarms(timestamp DESC)`,
		`CREATE TABLE IF NOT EXISTS switch_machines (
			id TEXT PRIMARY KEY,
			name TEXT NOT NULL,
			line_id INTEGER,
			location TEXT,
			latitude REAL,
			longitude REAL,
			position TEXT DEFAULT 'normal',
			status TEXT DEFAULT 'normal',
			motor_current REAL,
			action_time REAL,
			last_update DATETIME,
			FOREIGN KEY (line_id) REFERENCES lines(id)
		)`,
		`CREATE TABLE IF NOT EXISTS track_circuits (
			id TEXT PRIMARY KEY,
			name TEXT NOT NULL,
			line_id INTEGER,
			location TEXT,
			latitude REAL,
			longitude REAL,
			status TEXT DEFAULT 'normal',
			occupied INTEGER DEFAULT 0,
			voltage REAL,
			frequency REAL,
			last_update DATETIME,
			FOREIGN KEY (line_id) REFERENCES lines(id)
		)`,
	}

	for _, stmt := range statements {
		_, err := DB.Exec(stmt)
		if err != nil {
			return err
		}
	}

	return nil
}
