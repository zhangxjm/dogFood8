package offline

import (
	"database/sql"
	"encoding/json"
	"log"
	"os"
	"path/filepath"
	"sync"
	"time"
)

type OfflineQueue struct {
	mu       sync.Mutex
	db       *sql.DB
	queueDir string
}

type QueuedData struct {
	ID        string      `json:"id"`
	NodeID    string      `json:"node_id"`
	DeviceID  string      `json:"device_id,omitempty"`
	DataType  string      `json:"data_type"`
	Payload   interface{} `json:"payload"`
	Timestamp time.Time   `json:"timestamp"`
	Retry     int         `json:"retry"`
}

var queue *OfflineQueue

func Init(db *sql.DB) {
	queueDir := "./data/offline_queue"
	os.MkdirAll(queueDir, 0755)

	queue = &OfflineQueue{
		db:       db,
		queueDir: queueDir,
	}

	log.Println("断网续传模块初始化完成")
	go queue.processLoop()
}

func (q *OfflineQueue) processLoop() {
	ticker := time.NewTicker(10 * time.Second)
	defer ticker.Stop()

	for range ticker.C {
		q.processQueue()
	}
}

func (q *OfflineQueue) processQueue() {
	q.mu.Lock()
	defer q.mu.Unlock()

	files, err := filepath.Glob(filepath.Join(q.queueDir, "*.json"))
	if err != nil {
		return
	}

	for _, f := range files {
		data, err := os.ReadFile(f)
		if err != nil {
			continue
		}

		var qd QueuedData
		if err := json.Unmarshal(data, &qd); err != nil {
			os.Remove(f)
			continue
		}

		payloadBytes, _ := json.Marshal(qd.Payload)
		_, err = q.db.Exec(`
			INSERT INTO data_cache (id, node_id, device_id, data_type, payload, timestamp, synced)
			VALUES (?, ?, ?, ?, ?, ?, 0)
		`, qd.ID, qd.NodeID, qd.DeviceID, qd.DataType, string(payloadBytes), qd.Timestamp)

		if err == nil {
			os.Remove(f)
			log.Printf("断网数据同步成功: %s", qd.ID)
		} else {
			qd.Retry++
			if qd.Retry > 5 {
				os.Remove(f)
				log.Printf("断网数据同步失败，已丢弃: %s", qd.ID)
			} else {
				newData, _ := json.Marshal(qd)
				os.WriteFile(f, newData, 0644)
			}
		}
	}
}

func Enqueue(data QueuedData) error {
	if queue == nil {
		return nil
	}

	queue.mu.Lock()
	defer queue.mu.Unlock()

	if data.ID == "" {
		data.ID = time.Now().Format("20060102150405") + "-" + data.NodeID
	}
	if data.Timestamp.IsZero() {
		data.Timestamp = time.Now()
	}

	filePath := filepath.Join(queue.queueDir, data.ID+".json")
	fileData, err := json.Marshal(data)
	if err != nil {
		return err
	}

	return os.WriteFile(filePath, fileData, 0644)
}

func GetPendingCount() (int, error) {
	if queue == nil {
		return 0, nil
	}
	files, err := filepath.Glob(filepath.Join(queue.queueDir, "*.json"))
	if err != nil {
		return 0, err
	}
	return len(files), nil
}
