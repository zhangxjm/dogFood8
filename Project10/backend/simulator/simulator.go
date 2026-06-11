package simulator

import (
	"encoding/json"
	"log"
	"math/rand"
	"time"
	"v2x-platform/grpcserver"
	"v2x-platform/influx"
	"v2x-platform/metrics"
	"v2x-platform/mqttclient"

	"github.com/google/uuid"
)

type RadarSim struct {
	DeviceID    string  `json:"device_id"`
	Timestamp   int64   `json:"timestamp"`
	Latitude    float64 `json:"latitude"`
	Longitude   float64 `json:"longitude"`
	TargetCount int     `json:"target_count"`
	Confidence  float64 `json:"confidence"`
}

type CameraSim struct {
	DeviceID    string  `json:"device_id"`
	Timestamp   int64   `json:"timestamp"`
	Latitude    float64 `json:"latitude"`
	Longitude   float64 `json:"longitude"`
	ObjectCount int     `json:"object_count"`
}

type TrafficLightSim struct {
	DeviceID       string `json:"device_id"`
	Timestamp      int64  `json:"timestamp"`
	IntersectionID string `json:"intersection_id"`
	Status         int32  `json:"status"`
	RemainingTime  int32  `json:"remaining_time"`
}

type VehicleSim struct {
	VehicleID    string  `json:"vehicle_id"`
	Timestamp    int64   `json:"timestamp"`
	Latitude     float64 `json:"latitude"`
	Longitude    float64 `json:"longitude"`
	Speed        float64 `json:"speed"`
	Heading      float64 `json:"heading"`
	Acceleration float64 `json:"acceleration"`
	Status       int32   `json:"status"`
}

type HeartbeatSim struct {
	DeviceID    string  `json:"device_id"`
	DeviceType  string  `json:"device_type"`
	Status      string  `json:"status"`
	CPUUsage    float64 `json:"cpu_usage"`
	MemoryUsage float64 `json:"memory_usage"`
	Temperature float64 `json:"temperature"`
}

var (
	radarDevices = []string{"radar-001", "radar-002"}
	cameraDevices = []string{"camera-001", "camera-002", "camera-003"}
	trafficLightDevices = []struct {
		DeviceID       string
		IntersectionID string
	}{
		{"trafficlight-001", "int-001"},
		{"trafficlight-002", "int-002"},
	}
	vehicleIDs []string
)

func init() {
	for i := 0; i < 30; i++ {
		vehicleIDs = append(vehicleIDs, "VEH-"+uuid.New().String()[:8])
	}
}

func Start() {
	log.Println("Starting data simulator...")

	go simulateRadarData()
	go simulateCameraData()
	go simulateTrafficLightData()
	go simulateVehicleData()
	go simulateHeartbeatData()
	go simulateWarnings()

	select {}
}

func simulateRadarData() {
	ticker := time.NewTicker(500 * time.Millisecond)
	for range ticker.C {
		for _, dev := range radarDevices {
			data := RadarSim{
				DeviceID:    dev,
				Timestamp: time.Now().Unix(),
				Latitude:  39.9040 + rand.Float64()*0.001,
				Longitude: 116.4070 + rand.Float64()*0.001,
				TargetCount: 3 + rand.Intn(12),
				Confidence:  0.85 + rand.Float64()*0.15,
			}
			payload, _ := json.Marshal(data)
			mqttclient.Publish("v2x/radar/"+dev, payload)
		}
	}
}

func simulateCameraData() {
	ticker := time.NewTicker(800 * time.Millisecond)
	for range ticker.C {
		for _, dev := range cameraDevices {
			data := CameraSim{
				DeviceID:    dev,
				Timestamp: time.Now().Unix(),
				Latitude:  39.9040 + rand.Float64()*0.001,
				Longitude: 116.4070 + rand.Float64()*0.001,
				ObjectCount: 2 + rand.Intn(8),
			}
			payload, _ := json.Marshal(data)
			mqttclient.Publish("v2x/camera/"+dev, payload)
		}
	}
}

func simulateTrafficLightData() {
	ticker := time.NewTicker(1 * time.Second)
	for range ticker.C {
		for _, tld := range trafficLightDevices {
			status := int32(rand.Intn(4))
			if status == 0 {
				status = 1
			}
			data := TrafficLightSim{
				DeviceID:       tld.DeviceID,
				Timestamp:      time.Now().Unix(),
				IntersectionID: tld.IntersectionID,
				Status:         status,
				RemainingTime:  int32(10 + rand.Intn(45)),
			}
			payload, _ := json.Marshal(data)
			mqttclient.Publish("v2x/trafficlight/"+tld.DeviceID, payload)
		}
	}
}

func simulateVehicleData() {
	ticker := time.NewTicker(300 * time.Millisecond)
	for range ticker.C {
		for _, vid := range vehicleIDs {
			data := VehicleSim{
				VehicleID:    vid,
				Timestamp:    time.Now().Unix(),
				Latitude:     39.9040 + rand.Float64()*0.005,
				Longitude:    116.4070 + rand.Float64()*0.005,
				Speed:        10 + rand.Float64()*60,
				Heading:      float64(rand.Intn(360)),
				Acceleration: -3 + rand.Float64()*6,
				Status:       int32(rand.Intn(3)),
			}
			payload, _ := json.Marshal(data)
			mqttclient.Publish("v2x/vehicle/"+vid, payload)
		}
	}
}

func simulateHeartbeatData() {
	ticker := time.NewTicker(2 * time.Second)
	for range ticker.C {
		allDevices := []struct {
			ID   string
			Type string
		}{
			{"radar-001", "radar"},
			{"radar-002", "radar"},
			{"camera-001", "camera"},
			{"camera-002", "camera"},
			{"camera-003", "camera"},
			{"trafficlight-001", "trafficlight"},
			{"trafficlight-002", "trafficlight"},
			{"rsu-001", "rsu"},
		}
		for _, dev := range allDevices {
			data := HeartbeatSim{
				DeviceID:    dev.ID,
				DeviceType:  dev.Type,
				Status:       "online",
				CPUUsage:    20 + rand.Float64()*60,
				MemoryUsage: 30 + rand.Float64()*50,
				Temperature: 35 + rand.Float64()*25,
			}
			if dev.ID == "camera-003" {
				data.Status = "warning"
				data.CPUUsage = 75 + rand.Float64()*15
				data.Temperature = 58 + rand.Float64()*10
			}
			payload, _ := json.Marshal(data)
			mqttclient.Publish("v2x/device/heartbeat", payload)
		}
	}
}

func simulateWarnings() {
	ticker := time.NewTicker(30 * time.Second)
	warningTypes := []struct {
		Type        string
		Severity    int32
		Description string
	}{
		{"speeding", 2, "检测到车辆超速行驶"},
		{"collision_risk", 3, "检测到两车存在碰撞风险"},
		{"red_light_running", 2, "检测到车辆疑似闯红灯"},
		{"pedestrian", 3, "检测到行人突然进入车道"},
		{"congestion", 1, "路口交通拥堵预警"},
		{"abnormal_vehicle", 2, "检测到车辆异常行驶行为"},
	}

	for range ticker.C {
		w := warningTypes[rand.Intn(len(warningTypes))]
		warning := &grpcserver.DangerWarning{
			WarningID:   uuid.New().String(),
			Timestamp:     time.Now().Unix(),
			Type:          w.Type,
			Severity:      w.Severity,
			Description:   w.Description,
			Latitude:      39.9040 + rand.Float64()*0.01,
			Longitude:     116.4070 + rand.Float64()*0.01,
			RelatedVehicles: []string{vehicleIDs[rand.Intn(len(vehicleIDs))]},
			Status:        "active",
		}
		grpcserver.AddWarning(warning)
		influx.WriteWarning(warning.WarningID, warning.Type, warning.Severity, warning.Latitude, warning.Longitude)
		metrics.IncWarning("low")
		if warning.Severity >= 2 {
			metrics.IncWarning("medium")
		}
		if warning.Severity >= 3 {
			metrics.IncWarning("high")
		}
	}
}
