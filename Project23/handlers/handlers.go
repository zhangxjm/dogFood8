package handlers

import (
	"encoding/json"
	"net/http"
	"signal-monitor/models"
	"strconv"

	"github.com/gorilla/mux"
)

type Response struct {
	Success bool        `json:"success"`
	Data    interface{} `json:"data,omitempty"`
	Error   string      `json:"error,omitempty"`
}

func HomeHandler(w http.ResponseWriter, r *http.Request) {
	http.ServeFile(w, r, "./public/index.html")
}

func GetDevicesHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	signalDevices, err := models.GetAllSignalDevices()
	if err != nil {
		json.NewEncoder(w).Encode(Response{Success: false, Error: err.Error()})
		return
	}

	switchMachines, err := models.GetAllSwitchMachines()
	if err != nil {
		json.NewEncoder(w).Encode(Response{Success: false, Error: err.Error()})
		return
	}

	trackCircuits, err := models.GetAllTrackCircuits()
	if err != nil {
		json.NewEncoder(w).Encode(Response{Success: false, Error: err.Error()})
		return
	}

	data := map[string]interface{}{
		"signal_devices":  signalDevices,
		"switch_machines": switchMachines,
		"track_circuits":  trackCircuits,
	}

	json.NewEncoder(w).Encode(Response{Success: true, Data: data})
}

func GetDeviceHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	vars := mux.Vars(r)
	deviceID := vars["id"]

	data, err := models.GetSignalDataByDevice(deviceID, 50)
	if err != nil {
		json.NewEncoder(w).Encode(Response{Success: false, Error: err.Error()})
		return
	}

	json.NewEncoder(w).Encode(Response{Success: true, Data: data})
}

func GetAlarmsHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	limitStr := r.URL.Query().Get("limit")
	limit := 100
	if limitStr != "" {
		if l, err := strconv.Atoi(limitStr); err == nil {
			limit = l
		}
	}

	alarms, err := models.GetAllAlarms(limit)
	if err != nil {
		json.NewEncoder(w).Encode(Response{Success: false, Error: err.Error()})
		return
	}

	json.NewEncoder(w).Encode(Response{Success: true, Data: alarms})
}

func GetActiveAlarmsHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	alarms, err := models.GetActiveAlarms()
	if err != nil {
		json.NewEncoder(w).Encode(Response{Success: false, Error: err.Error()})
		return
	}

	json.NewEncoder(w).Encode(Response{Success: true, Data: alarms})
}

func AcknowledgeAlarmHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	vars := mux.Vars(r)
	alarmIDStr := vars["id"]

	alarmID, err := strconv.Atoi(alarmIDStr)
	if err != nil {
		json.NewEncoder(w).Encode(Response{Success: false, Error: "Invalid alarm ID"})
		return
	}

	err = models.AcknowledgeAlarm(alarmID, "system")
	if err != nil {
		json.NewEncoder(w).Encode(Response{Success: false, Error: err.Error()})
		return
	}

	json.NewEncoder(w).Encode(Response{Success: true})
}

func GetWaveformHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	vars := mux.Vars(r)
	deviceID := vars["deviceId"]

	limitStr := r.URL.Query().Get("limit")
	limit := 10
	if limitStr != "" {
		if l, err := strconv.Atoi(limitStr); err == nil {
			limit = l
		}
	}

	data, err := models.GetSignalDataByDevice(deviceID, limit)
	if err != nil {
		json.NewEncoder(w).Encode(Response{Success: false, Error: err.Error()})
		return
	}

	json.NewEncoder(w).Encode(Response{Success: true, Data: data})
}

func GetLinesHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	lines, err := models.GetAllLines()
	if err != nil {
		json.NewEncoder(w).Encode(Response{Success: false, Error: err.Error()})
		return
	}

	json.NewEncoder(w).Encode(Response{Success: true, Data: lines})
}

func GetStatsHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	var totalDevices int
	var normalDevices int
	var warningDevices int
	var faultDevices int
	var activeAlarms int
	var totalAlarms int
	var trackCircuits int
	var occupiedTracks int

	models.DB.QueryRow("SELECT COUNT(*) FROM signal_devices").Scan(&totalDevices)
	models.DB.QueryRow("SELECT COUNT(*) FROM signal_devices WHERE status = 'normal'").Scan(&normalDevices)
	models.DB.QueryRow("SELECT COUNT(*) FROM signal_devices WHERE status = 'warning'").Scan(&warningDevices)
	models.DB.QueryRow("SELECT COUNT(*) FROM signal_devices WHERE status = 'fault'").Scan(&faultDevices)
	models.DB.QueryRow("SELECT COUNT(*) FROM alarms WHERE resolved = 0").Scan(&activeAlarms)
	models.DB.QueryRow("SELECT COUNT(*) FROM alarms").Scan(&totalAlarms)
	models.DB.QueryRow("SELECT COUNT(*) FROM track_circuits").Scan(&trackCircuits)
	models.DB.QueryRow("SELECT COUNT(*) FROM track_circuits WHERE occupied = 1").Scan(&occupiedTracks)

	stats := map[string]interface{}{
		"total_devices":   totalDevices,
		"normal_devices":  normalDevices,
		"warning_devices": warningDevices,
		"fault_devices":   faultDevices,
		"active_alarms":   activeAlarms,
		"total_alarms":    totalAlarms,
		"track_circuits":  trackCircuits,
		"occupied_tracks": occupiedTracks,
	}

	json.NewEncoder(w).Encode(Response{Success: true, Data: stats})
}
