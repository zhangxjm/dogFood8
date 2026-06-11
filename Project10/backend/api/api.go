package api

import (
	"math/rand"
	"net/http"
	"strconv"
	"time"
	"v2x-platform/config"
	"v2x-platform/grpcserver"
	"v2x-platform/metrics"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

type Device struct {
	ID          string  `json:"id"`
	Name        string  `json:"name"`
	Type        string  `json:"type"`
	Status      string  `json:"status"`
	Latitude    float64 `json:"latitude"`
	Longitude   float64 `json:"longitude"`
	LastSeen    int64   `json:"last_seen"`
	CPUUsage    float64 `json:"cpu_usage"`
	MemoryUsage float64 `json:"memory_usage"`
	Temperature float64 `json:"temperature"`
	Location    string  `json:"location"`
}

type Intersection struct {
	ID              string  `json:"id"`
	Name            string  `json:"name"`
	Latitude        float64 `json:"latitude"`
	Longitude       float64 `json:"longitude"`
	TotalVehicles   int     `json:"total_vehicles"`
	AverageSpeed    float64 `json:"average_speed"`
	CongestionLevel int     `json:"congestion_level"`
	TrafficLight    string  `json:"traffic_light"`
	RemainingTime   int     `json:"remaining_time"`
}

var (
	devices       []Device
	intersections []Intersection
)

func initData() {
	devices = []Device{
		{ID: "radar-001", Name: "路口东雷达", Type: "radar", Status: "online", Latitude: 39.9042, Longitude: 116.4074, LastSeen: time.Now().Unix(), CPUUsage: 35.2, MemoryUsage: 62.5, Temperature: 45.3, Location: "中关村大街1号"},
		{ID: "radar-002", Name: "路口西雷达", Type: "radar", Status: "online", Latitude: 39.9042, Longitude: 116.4064, LastSeen: time.Now().Unix(), CPUUsage: 32.1, MemoryUsage: 58.3, Temperature: 43.8, Location: "中关村大街2号"},
		{ID: "camera-001", Name: "东南摄像头", Type: "camera", Status: "online", Latitude: 39.9037, Longitude: 116.4079, LastSeen: time.Now().Unix(), CPUUsage: 45.6, MemoryUsage: 71.2, Temperature: 48.1, Location: "中关村大街3号"},
		{ID: "camera-002", Name: "西北摄像头", Type: "camera", Status: "online", Latitude: 39.9047, Longitude: 116.4069, LastSeen: time.Now().Unix(), CPUUsage: 41.3, MemoryUsage: 68.7, Temperature: 46.5, Location: "中关村大街4号"},
		{ID: "camera-003", Name: "高清监控摄像头", Type: "camera", Status: "warning", Latitude: 39.9040, Longitude: 116.4070, LastSeen: time.Now().Unix() - 60, CPUUsage: 78.5, MemoryUsage: 85.2, Temperature: 62.1, Location: "中关村大街5号"},
		{ID: "trafficlight-001", Name: "主干道信号灯", Type: "trafficlight", Status: "online", Latitude: 39.9042, Longitude: 116.4070, LastSeen: time.Now().Unix(), CPUUsage: 15.2, MemoryUsage: 32.1, Temperature: 38.5, Location: "中关村大街路口"},
		{ID: "trafficlight-002", Name: "次干道信号灯", Type: "trafficlight", Status: "online", Latitude: 39.9042, Longitude: 116.4075, LastSeen: time.Now().Unix(), CPUUsage: 14.8, MemoryUsage: 30.5, Temperature: 37.9, Location: "中关村大街次路口"},
		{ID: "rsu-001", Name: "路侧通信单元1", Type: "rsu", Status: "online", Latitude: 39.9045, Longitude: 116.4072, LastSeen: time.Now().Unix(), CPUUsage: 28.6, MemoryUsage: 45.3, Temperature: 42.1, Location: "中关村大街6号"},
	}

	intersections = []Intersection{
		{ID: "int-001", Name: "中关村大街与海淀路交叉口", Latitude: 39.9042, Longitude: 116.4070, TotalVehicles: 28, AverageSpeed: 32.5, CongestionLevel: 1, TrafficLight: "green", RemainingTime: 25},
		{ID: "int-002", Name: "中关村大街与知春路交叉口", Latitude: 39.9085, Longitude: 116.4070, TotalVehicles: 45, AverageSpeed: 22.3, CongestionLevel: 2, TrafficLight: "red", RemainingTime: 45},
		{ID: "int-003", Name: "海淀路与科学院南路交叉口", Latitude: 39.9042, Longitude: 116.4120, TotalVehicles: 18, AverageSpeed: 45.2, CongestionLevel: 0, TrafficLight: "green", RemainingTime: 38},
		{ID: "int-004", Name: "知春路与中关村东路交叉口", Latitude: 39.9085, Longitude: 116.4120, TotalVehicles: 62, AverageSpeed: 15.8, CongestionLevel: 3, TrafficLight: "red", RemainingTime: 60},
	}
}

func updateDynamicData() {
	ticker := time.NewTicker(3 * time.Second)
	for range ticker.C {
		for i := range devices {
			devices[i].LastSeen = time.Now().Unix()
			devices[i].CPUUsage = 20 + rand.Float64()*60
			devices[i].MemoryUsage = 30 + rand.Float64()*50
			devices[i].Temperature = 35 + rand.Float64()*25
		}
		for i := range intersections {
			intersections[i].TotalVehicles = 10 + rand.Intn(60)
			intersections[i].AverageSpeed = 15 + rand.Float64()*40
			intersections[i].CongestionLevel = rand.Intn(4)
			lights := []string{"red", "yellow", "green"}
			intersections[i].TrafficLight = lights[rand.Intn(3)]
			intersections[i].RemainingTime = 10 + rand.Intn(50)
		}
		metrics.SetActiveDevices("radar", 2)
		metrics.SetActiveDevices("camera", 3)
		metrics.SetActiveDevices("trafficlight", 2)
		metrics.SetActiveDevices("rsu", 1)
	}
}

func Start(cfg *config.Config) {
	initData()
	go updateDynamicData()

	gin.SetMode(gin.ReleaseMode)
	r := gin.Default()

	r.Use(cors.New(cors.Config{
		AllowAllOrigins:  true,
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
	}))

	r.Use(func(c *gin.Context) {
		c.Next()
		metrics.IncAPIRequest(c.Request.Method, c.FullPath(), strconv.Itoa(c.Writer.Status()))
	})

	api := r.Group("/api/v1")

	api.GET("/health", healthCheck)
	api.GET("/dashboard/stats", getDashboardStats)
	api.GET("/devices", getDevices)
	api.GET("/devices/:id", getDevice)
	api.GET("/devices/:id/logs", getDeviceLogs)
	api.POST("/devices/:id/restart", restartDevice)
	api.GET("/intersections", getIntersections)
	api.GET("/intersections/:id", getIntersection)
	api.GET("/warnings", getWarnings)
	api.POST("/warnings/:id/ack", acknowledgeWarning)
	api.GET("/traffic/flow", getTrafficFlow)
	api.GET("/vehicles/recent", getRecentVehicles)
	api.GET("/metrics/summary", getMetricsSummary)

	r.GET("/", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"name":    "V2X车路协同路侧设备管控平台API",
			"version": "1.0.0",
			"status":  "running",
		})
	})

	addr := ":" + cfg.ServerPort
	logAddr := addr
	logMsg := "REST API server listening on " + logAddr
	println(logMsg)
	r.Run(addr)
}

func healthCheck(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{
		"status":    "healthy",
		"timestamp": time.Now().Unix(),
	})
}

func getDashboardStats(c *gin.Context) {
	onlineDevices := 0
	warningDevices := 0
	offlineDevices := 0
	for _, d := range devices {
		switch d.Status {
		case "online":
			onlineDevices++
		case "warning":
			warningDevices++
		default:
			offlineDevices++
		}
	}

	totalVehicles := 0
	for _, i := range intersections {
		totalVehicles += i.TotalVehicles
	}

	avgSpeed := 0.0
	if len(intersections) > 0 {
		for _, i := range intersections {
			avgSpeed += i.AverageSpeed
		}
		avgSpeed /= float64(len(intersections))
	}

	warnings := grpcserver.GetAllWarnings()
	activeWarnings := 0
	for _, w := range warnings {
		if w.Status == "active" {
			activeWarnings++
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"online_devices":   onlineDevices,
		"warning_devices":  warningDevices,
		"offline_devices":  offlineDevices,
		"total_devices":    len(devices),
		"total_vehicles":   totalVehicles,
		"average_speed":    avgSpeed,
		"active_warnings":  activeWarnings,
		"total_warnings":   len(warnings),
		"intersections":    len(intersections),
		"messages_per_sec": 150 + rand.Intn(50),
		"data_rate_mbps":   8.5 + rand.Float64()*3.5,
		"timestamp":        time.Now().Unix(),
	})
}

func getDevices(c *gin.Context) {
	deviceType := c.Query("type")
	status := c.Query("status")

	result := make([]Device, 0)
	for _, d := range devices {
		if deviceType != "" && d.Type != deviceType {
			continue
		}
		if status != "" && d.Status != status {
			continue
		}
		result = append(result, d)
	}

	c.JSON(http.StatusOK, gin.H{
		"data":  result,
		"total": len(result),
	})
}

func getDevice(c *gin.Context) {
	id := c.Param("id")
	for _, d := range devices {
		if d.ID == id {
			c.JSON(http.StatusOK, d)
			return
		}
	}
	c.JSON(http.StatusNotFound, gin.H{"error": "设备不存在"})
}

func getDeviceLogs(c *gin.Context) {
	logs := []gin.H{
		{"timestamp": time.Now().Unix() - 60, "level": "info", "message": "设备心跳正常"},
		{"timestamp": time.Now().Unix() - 180, "level": "info", "message": "数据采集正常"},
		{"timestamp": time.Now().Unix() - 300, "level": "warning", "message": "CPU使用率超过60%"},
		{"timestamp": time.Now().Unix() - 600, "level": "info", "message": "设备启动完成"},
	}
	c.JSON(http.StatusOK, gin.H{"data": logs})
}

func restartDevice(c *gin.Context) {
	id := c.Param("id")
	c.JSON(http.StatusOK, gin.H{
		"success":   true,
		"message":   "设备重启指令已发送: " + id,
		"timestamp": time.Now().Unix(),
	})
}

func getIntersections(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{
		"data":  intersections,
		"total": len(intersections),
	})
}

func getIntersection(c *gin.Context) {
	id := c.Param("id")
	for _, i := range intersections {
		if i.ID == id {
			c.JSON(http.StatusOK, gin.H{
				"info": i,
				"lane_data": []gin.H{
					{"lane_id": 1, "direction": "东向西", "vehicles": 8, "queue": 2, "avg_speed": 35.2},
					{"lane_id": 2, "direction": "西向东", "vehicles": 6, "queue": 1, "avg_speed": 42.1},
					{"lane_id": 3, "direction": "南向北", "vehicles": 10, "queue": 3, "avg_speed": 28.5},
					{"lane_id": 4, "direction": "北向南", "vehicles": 4, "queue": 0, "avg_speed": 48.3},
				},
			})
			return
		}
	}
	c.JSON(http.StatusNotFound, gin.H{"error": "路口不存在"})
}

func getWarnings(c *gin.Context) {
	warnings := grpcserver.GetAllWarnings()

	if len(warnings) == 0 {
		warnings = []*grpcserver.DangerWarning{
			{WarningID: uuid.New().String(), Timestamp: time.Now().Unix() - 300, Type: "speeding", Severity: 2, Description: "检测到车辆超速行驶（限速60，实际85km/h）", Latitude: 39.9042, Longitude: 116.4070, RelatedVehicles: []string{"京A12345"}, Status: "active"},
			{WarningID: uuid.New().String(), Timestamp: time.Now().Unix() - 600, Type: "collision_risk", Severity: 3, Description: "检测到两车存在碰撞风险，距离过近", Latitude: 39.9085, Longitude: 116.4070, RelatedVehicles: []string{"京A67890", "京B11111"}, Status: "active"},
			{WarningID: uuid.New().String(), Timestamp: time.Now().Unix() - 900, Type: "red_light_running", Severity: 2, Description: "检测到车辆疑似闯红灯", Latitude: 39.9042, Longitude: 116.4120, RelatedVehicles: []string{"京C22222"}, Status: "acknowledged"},
			{WarningID: uuid.New().String(), Timestamp: time.Now().Unix() - 1200, Type: "pedestrian", Severity: 3, Description: "检测到行人突然进入车道", Latitude: 39.9085, Longitude: 116.4120, RelatedVehicles: []string{"京D33333"}, Status: "resolved"},
			{WarningID: uuid.New().String(), Timestamp: time.Now().Unix() - 1800, Type: "congestion", Severity: 1, Description: "路口交通拥堵预警", Latitude: 39.9042, Longitude: 116.4070, RelatedVehicles: []string{}, Status: "resolved"},
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"data":  warnings,
		"total": len(warnings),
	})
}

func acknowledgeWarning(c *gin.Context) {
	id := c.Param("id")
	warnings := grpcserver.GetAllWarnings()
	for _, w := range warnings {
		if w.WarningID == id {
			w.Status = "acknowledged"
			c.JSON(http.StatusOK, gin.H{
				"success":   true,
				"message":   "预警已确认",
				"timestamp": time.Now().Unix(),
			})
			return
		}
	}
	c.JSON(http.StatusNotFound, gin.H{"error": "预警不存在"})
}

func getTrafficFlow(c *gin.Context) {
	now := time.Now()
	data := make([]gin.H, 0)
	for i := 23; i >= 0; i-- {
		t := now.Add(-time.Duration(i) * time.Hour)
		data = append(data, gin.H{
			"hour":      t.Format("15:00"),
			"timestamp": t.Unix(),
			"vehicles":  50 + rand.Intn(200),
			"avg_speed": 20 + rand.Float64()*35,
		})
	}
	c.JSON(http.StatusOK, gin.H{"data": data})
}

func getRecentVehicles(c *gin.Context) {
	vehicles := make([]gin.H, 0)
	vehicleTypes := []string{"小型汽车", "公交车", "货车", "电动车", "出租车"}
	statuses := []string{"正常行驶", "加速", "减速", "等待信号灯"}

	for i := 0; i < 20; i++ {
		vehicles = append(vehicles, gin.H{
			"id":          uuid.New().String()[:8],
			"plate":       "京" + string(rune('A'+rand.Intn(26))) + strconv.Itoa(10000+rand.Intn(89999)),
			"type":        vehicleTypes[rand.Intn(len(vehicleTypes))],
			"speed":       10 + rand.Float64()*60,
			"latitude":    39.9040 + rand.Float64()*0.01,
			"longitude":   116.4060 + rand.Float64()*0.01,
			"heading":     float64(rand.Intn(360)),
			"status":      statuses[rand.Intn(len(statuses))],
			"last_seen":   time.Now().Unix() - int64(rand.Intn(30)),
			"intersection": intersections[rand.Intn(len(intersections))].Name,
		})
	}
	c.JSON(http.StatusOK, gin.H{"data": vehicles, "total": len(vehicles)})
}

func getMetricsSummary(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{
		"radar_messages":       1250 + rand.Intn(500),
		"camera_messages":      890 + rand.Intn(300),
		"trafficlight_messages": 240 + rand.Intn(100),
		"vehicle_messages":     3200 + rand.Intn(800),
		"grpc_requests":        580 + rand.Intn(200),
		"api_requests":         150 + rand.Intn(50),
		"avg_grpc_latency_ms":  8 + rand.Float64()*5,
		"mqtt_connected":       true,
		"influxdb_connected":   true,
		"uptime_seconds":       86400 + rand.Intn(3600),
		"timestamp":            time.Now().Unix(),
	})
}
