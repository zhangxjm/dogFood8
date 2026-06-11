package influx

import (
	"context"
	"fmt"
	"log"
	"time"
	"v2x-platform/config"

	influxdb2 "github.com/influxdata/influxdb-client-go/v2"
	"github.com/influxdata/influxdb-client-go/v2/api"
)

var (
	client   influxdb2.Client
	writeAPI api.WriteAPI
	queryAPI api.QueryAPI
	bucket   string
	org      string
)

func Init(cfg *config.Config) error {
	client = influxdb2.NewClient(cfg.InfluxDBURL, cfg.InfluxDBToken)
	bucket = cfg.InfluxDBBucket
	org = cfg.InfluxDBOrg

	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	for i := 0; i < 10; i++ {
		health, err := client.Health(ctx)
		if err == nil && health.Status == "pass" {
			break
		}
		log.Printf("Waiting for InfluxDB... attempt %d/10", i+1)
		time.Sleep(3 * time.Second)
	}

	writeAPI = client.WriteAPI(org, bucket)
	queryAPI = client.QueryAPI(org)

	errorsCh := writeAPI.Errors()
	go func() {
		for err := range errorsCh {
			log.Printf("InfluxDB write error: %v", err)
		}
	}()

	return nil
}

func Close() {
	if client != nil {
		writeAPI.Flush()
		client.Close()
	}
}

func WriteRadarData(deviceID string, lat, lon, confidence float64, targetCount int) {
	p := influxdb2.NewPointWithMeasurement("radar_data").
		AddTag("device_id", deviceID).
		AddField("latitude", lat).
		AddField("longitude", lon).
		AddField("confidence", confidence).
		AddField("target_count", targetCount).
		SetTime(time.Now())
	writeAPI.WritePoint(p)
}

func WriteCameraData(deviceID string, lat, lon float64, objectCount int) {
	p := influxdb2.NewPointWithMeasurement("camera_data").
		AddTag("device_id", deviceID).
		AddField("latitude", lat).
		AddField("longitude", lon).
		AddField("object_count", objectCount).
		SetTime(time.Now())
	writeAPI.WritePoint(p)
}

func WriteTrafficLightData(deviceID, intersectionID string, status int32, remainingTime int32) {
	p := influxdb2.NewPointWithMeasurement("traffic_light_data").
		AddTag("device_id", deviceID).
		AddTag("intersection_id", intersectionID).
		AddField("status", status).
		AddField("remaining_time", remainingTime).
		SetTime(time.Now())
	writeAPI.WritePoint(p)
}

func WriteVehicleData(vehicleID string, lat, lon, speed, heading, acceleration float64, status int32) {
	p := influxdb2.NewPointWithMeasurement("vehicle_data").
		AddTag("vehicle_id", vehicleID).
		AddField("latitude", lat).
		AddField("longitude", lon).
		AddField("speed", speed).
		AddField("heading", heading).
		AddField("acceleration", acceleration).
		AddField("status", status).
		SetTime(time.Now())
	writeAPI.WritePoint(p)
}

func WriteWarning(warningID, warningType string, severity int32, lat, lon float64) {
	p := influxdb2.NewPointWithMeasurement("danger_warnings").
		AddTag("warning_id", warningID).
		AddTag("type", warningType).
		AddField("severity", severity).
		AddField("latitude", lat).
		AddField("longitude", lon).
		SetTime(time.Now())
	writeAPI.WritePoint(p)
}

func WriteDeviceHeartbeat(deviceID, deviceType string, status string, cpu, memory, temperature float64) {
	p := influxdb2.NewPointWithMeasurement("device_heartbeat").
		AddTag("device_id", deviceID).
		AddTag("device_type", deviceType).
		AddTag("status", status).
		AddField("cpu_usage", cpu).
		AddField("memory_usage", memory).
		AddField("temperature", temperature).
		SetTime(time.Now())
	writeAPI.WritePoint(p)
}

func QueryTrafficFlow(intersectionID string, duration time.Duration) ([]map[string]interface{}, error) {
	query := fmt.Sprintf(`
		from(bucket: "%s")
		|> range(start: -%dm)
		|> filter(fn: (r) => r._measurement == "vehicle_data")
		|> aggregateWindow(every: 1m, fn: count)
		|> yield(name: "traffic_flow")
	`, bucket, int(duration.Minutes()))

	result, err := queryAPI.Query(context.Background(), query)
	if err != nil {
		return nil, err
	}

	var results []map[string]interface{}
	for result.Next() {
		results = append(results, result.Record().Values())
	}
	return results, result.Err()
}
