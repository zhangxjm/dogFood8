package main

import (
	"log"
	"net/http"
	"os"
	"signal-monitor/handlers"
	"signal-monitor/models"
	"signal-monitor/services"

	"github.com/gorilla/mux"
)

func main() {
	log.Println("Starting Railway Signal Monitoring System...")

	dbPath := os.Getenv("DB_PATH")
	if dbPath == "" {
		dbPath = "./data/signal_monitor.db"
	}

	err := models.InitDB(dbPath)
	if err != nil {
		log.Fatalf("Failed to initialize database: %v", err)
	}
	log.Println("Database initialized successfully")

	err = models.SeedInitialData()
	if err != nil {
		log.Fatalf("Failed to seed initial data: %v", err)
	}
	log.Println("Initial data seeded successfully")

	simulator := services.NewDataSimulator()
	simulator.Start()
	log.Println("Data simulator started")

	wsManager := services.NewWebSocketManager()
	go wsManager.Run()
	log.Println("WebSocket manager started")

	alarmService := services.NewAlarmService()
	alarmService.SetWebSocketManager(wsManager)
	alarmService.Start()
	log.Println("Alarm service started")

	go services.StartDataBroadcaster(wsManager, simulator)
	log.Println("Data broadcaster started")

	r := mux.NewRouter()

	fs := http.FileServer(http.Dir("./public"))
	r.PathPrefix("/static/").Handler(http.StripPrefix("/static/", fs))

	r.HandleFunc("/", handlers.HomeHandler).Methods("GET")
	r.HandleFunc("/api/devices", handlers.GetDevicesHandler).Methods("GET")
	r.HandleFunc("/api/devices/{id}", handlers.GetDeviceHandler).Methods("GET")
	r.HandleFunc("/api/alarms", handlers.GetAlarmsHandler).Methods("GET")
	r.HandleFunc("/api/alarms/active", handlers.GetActiveAlarmsHandler).Methods("GET")
	r.HandleFunc("/api/alarms/{id}/acknowledge", handlers.AcknowledgeAlarmHandler).Methods("POST")
	r.HandleFunc("/api/waveform/{deviceId}", handlers.GetWaveformHandler).Methods("GET")
	r.HandleFunc("/api/lines", handlers.GetLinesHandler).Methods("GET")
	r.HandleFunc("/api/stats", handlers.GetStatsHandler).Methods("GET")
	r.HandleFunc("/ws", func(w http.ResponseWriter, r *http.Request) {
		services.WebSocketHandler(wsManager, w, r)
	})

	port := os.Getenv("PORT")
	if port == "" {
		port = "3000"
	}

	log.Printf("Server starting on port %s...", port)
	log.Printf("Web interface: http://localhost:%s", port)
	err = http.ListenAndServe(":"+port, r)
	if err != nil {
		log.Fatalf("Server failed: %v", err)
	}
}
