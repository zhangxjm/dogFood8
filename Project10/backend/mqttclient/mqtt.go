package mqttclient

import (
	"encoding/json"
	"fmt"
	"log"
	"time"
	"v2x-platform/config"
	"v2x-platform/influx"
	"v2x-platform/metrics"

	mqtt "github.com/eclipse/paho.mqtt.golang"
)

var client mqtt.Client

type RadarMessage struct {
	DeviceID    string  `json:"device_id"`
	Timestamp   int64   `json:"timestamp"`
	Latitude    float64 `json:"latitude"`
	Longitude   float64 `json:"longitude"`
	TargetCount int     `json:"target_count"`
	Confidence  float64 `json:"confidence"`
}

type CameraMessage struct {
	DeviceID    string  `json:"device_id"`
	Timestamp   int64   `json:"timestamp"`
	Latitude    float64 `json:"latitude"`
	Longitude   float64 `json:"longitude"`
	ObjectCount int     `json:"object_count"`
}

type TrafficLightMessage struct {
	DeviceID       string `json:"device_id"`
	Timestamp      int64  `json:"timestamp"`
	IntersectionID string `json:"intersection_id"`
	Status         int32  `json:"status"`
	RemainingTime  int32  `json:"remaining_time"`
}

type VehicleMessage struct {
	VehicleID    string  `json:"vehicle_id"`
	Timestamp    int64   `json:"timestamp"`
	Latitude     float64 `json:"latitude"`
	Longitude    float64 `json:"longitude"`
	Speed        float64 `json:"speed"`
	Heading      float64 `json:"heading"`
	Acceleration float64 `json:"acceleration"`
	Status       int32   `json:"status"`
}

func Init(cfg *config.Config) error {
	opts := mqtt.NewClientOptions().
		AddBroker(cfg.MQTTBroker).
		SetClientID(fmt.Sprintf("v2x-backend-%d", time.Now().Unix())).
		SetAutoReconnect(true).
		SetConnectRetry(true).
		SetConnectRetryInterval(5 * time.Second).
		SetOnConnectHandler(onConnect).
		SetConnectionLostHandler(onConnectionLost)

	client = mqtt.NewClient(opts)

	var connectErr error
	for i := 0; i < 15; i++ {
		token := client.Connect()
		token.WaitTimeout(5 * time.Second)
		if token.Error() == nil {
			connectErr = nil
			break
		}
		connectErr = token.Error()
		log.Printf("Waiting for MQTT broker... attempt %d/15: %v", i+1, connectErr)
		time.Sleep(3 * time.Second)
	}

	return connectErr
}

func onConnect(c mqtt.Client) {
	log.Println("MQTT connected")
	subscribeTopics()
}

func onConnectionLost(c mqtt.Client, err error) {
	log.Printf("MQTT connection lost: %v", err)
}

func subscribeTopics() {
	topics := map[string]byte{
		"v2x/radar/+":         1,
		"v2x/camera/+":        1,
		"v2x/trafficlight/+":  1,
		"v2x/vehicle/+":       1,
		"v2x/device/heartbeat": 1,
	}

	for topic, qos := range topics {
		token := client.Subscribe(topic, qos, getHandler(topic))
		token.Wait()
		if token.Error() != nil {
			log.Printf("Failed to subscribe %s: %v", topic, token.Error())
		} else {
			log.Printf("Subscribed to: %s", topic)
		}
	}
}

func getHandler(topic string) mqtt.MessageHandler {
	switch {
	case topic == "v2x/radar/+":
		return handleRadarData
	case topic == "v2x/camera/+":
		return handleCameraData
	case topic == "v2x/trafficlight/+":
		return handleTrafficLightData
	case topic == "v2x/vehicle/+":
		return handleVehicleData
	case topic == "v2x/device/heartbeat":
		return handleDeviceHeartbeat
	default:
		return func(c mqtt.Client, m mqtt.Message) {}
	}
}

func handleRadarData(c mqtt.Client, m mqtt.Message) {
	var msg RadarMessage
	if err := json.Unmarshal(m.Payload(), &msg); err != nil {
		log.Printf("Radar data parse error: %v", err)
		return
	}
	influx.WriteRadarData(msg.DeviceID, msg.Latitude, msg.Longitude, msg.Confidence, msg.TargetCount)
	metrics.IncRadarMessages()
}

func handleCameraData(c mqtt.Client, m mqtt.Message) {
	var msg CameraMessage
	if err := json.Unmarshal(m.Payload(), &msg); err != nil {
		log.Printf("Camera data parse error: %v", err)
		return
	}
	influx.WriteCameraData(msg.DeviceID, msg.Latitude, msg.Longitude, msg.ObjectCount)
	metrics.IncCameraMessages()
}

func handleTrafficLightData(c mqtt.Client, m mqtt.Message) {
	var msg TrafficLightMessage
	if err := json.Unmarshal(m.Payload(), &msg); err != nil {
		log.Printf("Traffic light data parse error: %v", err)
		return
	}
	influx.WriteTrafficLightData(msg.DeviceID, msg.IntersectionID, msg.Status, msg.RemainingTime)
	metrics.IncTrafficLightMessages()
}

func handleVehicleData(c mqtt.Client, m mqtt.Message) {
	var msg VehicleMessage
	if err := json.Unmarshal(m.Payload(), &msg); err != nil {
		log.Printf("Vehicle data parse error: %v", err)
		return
	}
	influx.WriteVehicleData(msg.VehicleID, msg.Latitude, msg.Longitude, msg.Speed, msg.Heading, msg.Acceleration, msg.Status)
	metrics.IncVehicleMessages()
	metrics.ObserveVehicleSpeed(msg.Speed)
}

func handleDeviceHeartbeat(c mqtt.Client, m mqtt.Message) {
	type Heartbeat struct {
		DeviceID    string  `json:"device_id"`
		DeviceType  string  `json:"device_type"`
		Status      string  `json:"status"`
		CPUUsage    float64 `json:"cpu_usage"`
		MemoryUsage float64 `json:"memory_usage"`
		Temperature float64 `json:"temperature"`
	}
	var msg Heartbeat
	if err := json.Unmarshal(m.Payload(), &msg); err != nil {
		return
	}
	influx.WriteDeviceHeartbeat(msg.DeviceID, msg.DeviceType, msg.Status, msg.CPUUsage, msg.MemoryUsage, msg.Temperature)
}

func Publish(topic string, payload interface{}) error {
	data, err := json.Marshal(payload)
	if err != nil {
		return err
	}
	token := client.Publish(topic, 1, false, data)
	token.Wait()
	return token.Error()
}

func Close() {
	if client != nil && client.IsConnected() {
		client.Disconnect(250)
	}
}
