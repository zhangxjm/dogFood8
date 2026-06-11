package metrics

import (
	"log"
	"net/http"
	"v2x-platform/config"

	"github.com/prometheus/client_golang/prometheus"
	"github.com/prometheus/client_golang/prometheus/promhttp"
)

var (
	RadarMessagesTotal = prometheus.NewCounter(
		prometheus.CounterOpts{
			Name: "v2x_radar_messages_total",
			Help: "Total number of radar messages received",
		},
	)

	CameraMessagesTotal = prometheus.NewCounter(
		prometheus.CounterOpts{
			Name: "v2x_camera_messages_total",
			Help: "Total number of camera messages received",
		},
	)

	TrafficLightMessagesTotal = prometheus.NewCounter(
		prometheus.CounterOpts{
			Name: "v2x_trafficlight_messages_total",
			Help: "Total number of traffic light messages received",
		},
	)

	VehicleMessagesTotal = prometheus.NewCounter(
		prometheus.CounterOpts{
			Name: "v2x_vehicle_messages_total",
			Help: "Total number of vehicle messages received",
		},
	)

	GRPCRequestsTotal = prometheus.NewCounterVec(
		prometheus.CounterOpts{
			Name: "v2x_grpc_requests_total",
			Help: "Total number of gRPC requests",
		},
		[]string{"method"},
	)

	GRPCRequestDuration = prometheus.NewHistogramVec(
		prometheus.HistogramOpts{
			Name:    "v2x_grpc_request_duration_seconds",
			Help:    "Duration of gRPC requests",
			Buckets: prometheus.DefBuckets,
		},
		[]string{"method"},
	)

	VehicleSpeedHistogram = prometheus.NewHistogram(
		prometheus.HistogramOpts{
			Name:    "v2x_vehicle_speed_kmh",
			Help:    "Vehicle speed distribution in km/h",
			Buckets: []float64{0, 10, 20, 30, 40, 50, 60, 80, 100, 120, 150},
		},
	)

	ActiveDevicesGauge = prometheus.NewGaugeVec(
		prometheus.GaugeOpts{
			Name: "v2x_active_devices",
			Help: "Number of active devices by type",
		},
		[]string{"type"},
	)

	WarningsTotal = prometheus.NewCounterVec(
		prometheus.CounterOpts{
			Name: "v2x_warnings_total",
			Help: "Total number of danger warnings",
		},
		[]string{"severity"},
	)

	APIRequestsTotal = prometheus.NewCounterVec(
		prometheus.CounterOpts{
			Name: "v2x_api_requests_total",
			Help: "Total number of REST API requests",
		},
		[]string{"method", "path", "status"},
	)
)

func Init() {
	prometheus.MustRegister(RadarMessagesTotal)
	prometheus.MustRegister(CameraMessagesTotal)
	prometheus.MustRegister(TrafficLightMessagesTotal)
	prometheus.MustRegister(VehicleMessagesTotal)
	prometheus.MustRegister(GRPCRequestsTotal)
	prometheus.MustRegister(GRPCRequestDuration)
	prometheus.MustRegister(VehicleSpeedHistogram)
	prometheus.MustRegister(ActiveDevicesGauge)
	prometheus.MustRegister(WarningsTotal)
	prometheus.MustRegister(APIRequestsTotal)
}

func IncRadarMessages() {
	RadarMessagesTotal.Inc()
}

func IncCameraMessages() {
	CameraMessagesTotal.Inc()
}

func IncTrafficLightMessages() {
	TrafficLightMessagesTotal.Inc()
}

func IncVehicleMessages() {
	VehicleMessagesTotal.Inc()
}

func ObserveVehicleSpeed(speed float64) {
	VehicleSpeedHistogram.Observe(speed)
}

func IncGRPCRequest(method string) {
	GRPCRequestsTotal.WithLabelValues(method).Inc()
}

func ObserveGRPCDuration(method string, duration float64) {
	GRPCRequestDuration.WithLabelValues(method).Observe(duration)
}

func SetActiveDevices(deviceType string, count float64) {
	ActiveDevicesGauge.WithLabelValues(deviceType).Set(count)
}

func IncWarning(severity string) {
	WarningsTotal.WithLabelValues(severity).Inc()
}

func IncAPIRequest(method, path, status string) {
	APIRequestsTotal.WithLabelValues(method, path, status).Inc()
}

func Start(cfg *config.Config) {
	mux := http.NewServeMux()
	mux.Handle("/metrics", promhttp.Handler())

	addr := ":" + cfg.MetricsPort
	log.Printf("Metrics server listening on %s", addr)
	if err := http.ListenAndServe(addr, mux); err != nil {
		log.Printf("Metrics server error: %v", err)
	}
}
