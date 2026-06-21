package services

import (
	"encoding/json"
	"log"
	"net/http"
	"signal-monitor/models"
	"sync"
	"time"

	"github.com/gorilla/websocket"
)

var upgrader = websocket.Upgrader{
	ReadBufferSize:  1024,
	WriteBufferSize: 1024,
	CheckOrigin: func(r *http.Request) bool {
		return true
	},
}

type WebSocketManager struct {
	clients    map[*websocket.Conn]bool
	broadcast  chan []byte
	register   chan *websocket.Conn
	unregister chan *websocket.Conn
	mu         sync.Mutex
}

func NewWebSocketManager() *WebSocketManager {
	return &WebSocketManager{
		clients:    make(map[*websocket.Conn]bool),
		broadcast:  make(chan []byte, 256),
		register:   make(chan *websocket.Conn),
		unregister: make(chan *websocket.Conn),
	}
}

func (manager *WebSocketManager) Run() {
	for {
		select {
		case client := <-manager.register:
			manager.mu.Lock()
			manager.clients[client] = true
			manager.mu.Unlock()
			log.Printf("WebSocket client connected. Total clients: %d", len(manager.clients))
		case client := <-manager.unregister:
			manager.mu.Lock()
			if _, ok := manager.clients[client]; ok {
				delete(manager.clients, client)
				client.Close()
			}
			manager.mu.Unlock()
			log.Printf("WebSocket client disconnected. Total clients: %d", len(manager.clients))
		case message := <-manager.broadcast:
			manager.mu.Lock()
			for client := range manager.clients {
				err := client.WriteMessage(websocket.TextMessage, message)
				if err != nil {
					log.Printf("WebSocket write error: %v", err)
					client.Close()
					delete(manager.clients, client)
				}
			}
			manager.mu.Unlock()
		}
	}
}

func (manager *WebSocketManager) SendMessage(messageType string, data interface{}) {
	msg := map[string]interface{}{
		"type": messageType,
		"data": data,
		"time": time.Now().Format(time.RFC3339),
	}
	jsonData, err := json.Marshal(msg)
	if err != nil {
		log.Printf("JSON marshal error: %v", err)
		return
	}
	manager.broadcast <- jsonData
}

func WebSocketHandler(manager *WebSocketManager, w http.ResponseWriter, r *http.Request) {
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Printf("WebSocket upgrade error: %v", err)
		return
	}

	manager.register <- conn

	defer func() {
		manager.unregister <- conn
	}()

	for {
		_, _, err := conn.ReadMessage()
		if err != nil {
			break
		}
	}
}

func StartDataBroadcaster(manager *WebSocketManager, simulator *DataSimulator) {
	ticker := time.NewTicker(1 * time.Second)
	defer ticker.Stop()

	for range ticker.C {
		signalData := simulator.GetAllSignalData()
		switchData := simulator.GetAllSwitchData()
		trackData := simulator.GetAllTrackData()

		activeAlarms, _ := getActiveAlarmCount()
		totalDevices := len(signalData) + len(switchData) + len(trackData)
		faultDevices := countFaultDevices(signalData, switchData, trackData)

		stats := map[string]interface{}{
			"total_devices": totalDevices,
			"fault_devices": faultDevices,
			"active_alarms": activeAlarms,
			"signal_data":   signalData,
			"switch_data":   switchData,
			"track_data":    trackData,
		}

		manager.SendMessage("realtime_data", stats)
	}
}

func countFaultDevices(signalData map[string]models.SignalData, switchData map[string]models.SwitchMachine, trackData map[string]models.TrackCircuit) int {
	count := 0
	for _, v := range signalData {
		if v.Status == "fault" || v.Status == "warning" {
			count++
		}
	}
	for _, v := range switchData {
		if v.Status == "fault" || v.Status == "warning" {
			count++
		}
	}
	for _, v := range trackData {
		if v.Status == "fault" || v.Status == "warning" {
			count++
		}
	}
	return count
}

func getActiveAlarmCount() (int, error) {
	var count int
	err := models.DB.QueryRow("SELECT COUNT(*) FROM alarms WHERE resolved = 0").Scan(&count)
	return count, err
}
