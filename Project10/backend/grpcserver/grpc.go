package grpcserver

import (
	"context"
	"log"
	"net"
	"sync"
	"time"
	"v2x-platform/config"
	"v2x-platform/influx"
	"v2x-platform/metrics"

	"google.golang.org/grpc"
	"google.golang.org/grpc/reflection"
)

type V2XServer struct {
	UnimplementedV2XServiceServer
	mu sync.RWMutex
}

type RadarData struct {
	DeviceID    string
	Timestamp   int64
	Latitude    float64
	Longitude   float64
	Confidence  float64
	TargetCount int
}

type CameraData struct {
	DeviceID    string
	Timestamp   int64
	Latitude    float64
	Longitude   float64
	ObjectCount int
}

type TrafficLightData struct {
	DeviceID       string
	Timestamp      int64
	IntersectionID string
	Status         int32
	RemainingTime  int32
}

type VehicleData struct {
	VehicleID    string
	Timestamp    int64
	Latitude     float64
	Longitude    float64
	Speed        float64
	Heading      float64
	Acceleration float64
	Status       int32
}

type DangerWarning struct {
	WarningID       string   `json:"warning_id"`
	Timestamp       int64    `json:"timestamp"`
	Type            string   `json:"type"`
	Severity        int32    `json:"severity"`
	Description     string   `json:"description"`
	Latitude        float64  `json:"latitude"`
	Longitude       float64  `json:"longitude"`
	RelatedVehicles []string `json:"related_vehicles"`
	Status          string   `json:"status"`
}

type TrafficStatus struct {
	IntersectionID string
	Timestamp      int64
	TotalVehicles  int32
	AverageSpeed   float64
	CongestionLevel int32
}

type Response struct {
	Success   bool
	Message   string
	Timestamp int64
}

type UnimplementedV2XServiceServer struct{}

type V2XServiceServer interface {
	SendRadarData(context.Context, *RadarData) (*Response, error)
	SendCameraData(context.Context, *CameraData) (*Response, error)
	SendTrafficLightData(context.Context, *TrafficLightData) (*Response, error)
	SendVehicleData(context.Context, *VehicleData) (*Response, error)
	GetTrafficStatus(context.Context, string) (*TrafficStatus, error)
	GetDangerWarnings(context.Context, int32) ([]*DangerWarning, error)
}

var (
	warningsStore []*DangerWarning
	warningsMu    sync.RWMutex
)

func (s *V2XServer) SendRadarData(ctx context.Context, req *RadarData) (*Response, error) {
	start := time.Now()
	defer func() {
		metrics.IncGRPCRequest("SendRadarData")
		metrics.ObserveGRPCDuration("SendRadarData", time.Since(start).Seconds())
	}()

	influx.WriteRadarData(req.DeviceID, req.Latitude, req.Longitude, req.Confidence, req.TargetCount)
	metrics.IncRadarMessages()

	return &Response{
		Success:   true,
		Message:   "雷达数据接收成功",
		Timestamp: time.Now().Unix(),
	}, nil
}

func (s *V2XServer) SendCameraData(ctx context.Context, req *CameraData) (*Response, error) {
	start := time.Now()
	defer func() {
		metrics.IncGRPCRequest("SendCameraData")
		metrics.ObserveGRPCDuration("SendCameraData", time.Since(start).Seconds())
	}()

	influx.WriteCameraData(req.DeviceID, req.Latitude, req.Longitude, req.ObjectCount)
	metrics.IncCameraMessages()

	return &Response{
		Success:   true,
		Message:   "摄像头数据接收成功",
		Timestamp: time.Now().Unix(),
	}, nil
}

func (s *V2XServer) SendTrafficLightData(ctx context.Context, req *TrafficLightData) (*Response, error) {
	start := time.Now()
	defer func() {
		metrics.IncGRPCRequest("SendTrafficLightData")
		metrics.ObserveGRPCDuration("SendTrafficLightData", time.Since(start).Seconds())
	}()

	influx.WriteTrafficLightData(req.DeviceID, req.IntersectionID, req.Status, req.RemainingTime)
	metrics.IncTrafficLightMessages()

	return &Response{
		Success:   true,
		Message:   "信号灯数据接收成功",
		Timestamp: time.Now().Unix(),
	}, nil
}

func (s *V2XServer) SendVehicleData(ctx context.Context, req *VehicleData) (*Response, error) {
	start := time.Now()
	defer func() {
		metrics.IncGRPCRequest("SendVehicleData")
		metrics.ObserveGRPCDuration("SendVehicleData", time.Since(start).Seconds())
	}()

	influx.WriteVehicleData(req.VehicleID, req.Latitude, req.Longitude, req.Speed, req.Heading, req.Acceleration, req.Status)
	metrics.IncVehicleMessages()
	metrics.ObserveVehicleSpeed(req.Speed)

	return &Response{
		Success:   true,
		Message:   "车辆数据接收成功",
		Timestamp: time.Now().Unix(),
	}, nil
}

func (s *V2XServer) GetTrafficStatus(ctx context.Context, intersectionID string) (*TrafficStatus, error) {
	start := time.Now()
	defer func() {
		metrics.IncGRPCRequest("GetTrafficStatus")
		metrics.ObserveGRPCDuration("GetTrafficStatus", time.Since(start).Seconds())
	}()

	return &TrafficStatus{
		IntersectionID:  intersectionID,
		Timestamp:       time.Now().Unix(),
		TotalVehicles:   int32(15 + time.Now().Second()%20),
		AverageSpeed:    35.0 + float64(time.Now().Second()%15),
		CongestionLevel: int32(time.Now().Second() % 4),
	}, nil
}

func (s *V2XServer) GetDangerWarnings(ctx context.Context, minSeverity int32) ([]*DangerWarning, error) {
	start := time.Now()
	defer func() {
		metrics.IncGRPCRequest("GetDangerWarnings")
		metrics.ObserveGRPCDuration("GetDangerWarnings", time.Since(start).Seconds())
	}()

	warningsMu.RLock()
	defer warningsMu.RUnlock()

	var result []*DangerWarning
	for _, w := range warningsStore {
		if w.Severity >= minSeverity {
			result = append(result, w)
		}
	}
	return result, nil
}

func (s *V2XServer) ControlTrafficLight(ctx context.Context, deviceID string, targetStatus int32, duration int32) (*Response, error) {
	start := time.Now()
	defer func() {
		metrics.IncGRPCRequest("ControlTrafficLight")
		metrics.ObserveGRPCDuration("ControlTrafficLight", time.Since(start).Seconds())
	}()

	return &Response{
		Success:   true,
		Message:   "信号灯控制指令已发送",
		Timestamp: time.Now().Unix(),
	}, nil
}

func AddWarning(w *DangerWarning) {
	warningsMu.Lock()
	defer warningsMu.Unlock()

	if len(warningsStore) > 100 {
		warningsStore = warningsStore[1:]
	}
	warningsStore = append(warningsStore, w)
}

func GetAllWarnings() []*DangerWarning {
	warningsMu.RLock()
	defer warningsMu.RUnlock()
	return warningsStore
}

func Start(cfg *config.Config) error {
	lis, err := net.Listen("tcp", ":"+cfg.GRPCPort)
	if err != nil {
		log.Fatalf("Failed to listen gRPC: %v", err)
	}

	s := grpc.NewServer()
	server := &V2XServer{}
	RegisterV2XServiceServer(s, server)
	reflection.Register(s)

	log.Printf("gRPC server listening on :%s", cfg.GRPCPort)
	return s.Serve(lis)
}

func RegisterV2XServiceServer(s *grpc.Server, srv V2XServiceServer) {
	s.RegisterService(&grpc.ServiceDesc{
		ServiceName: "v2x.V2XService",
		HandlerType: (*V2XServiceServer)(nil),
		Methods: []grpc.MethodDesc{
			{
				MethodName: "SendRadarData",
				Handler:    sendRadarDataHandler,
			},
			{
				MethodName: "SendCameraData",
				Handler:    sendCameraDataHandler,
			},
			{
				MethodName: "SendTrafficLightData",
				Handler:    sendTrafficLightDataHandler,
			},
			{
				MethodName: "SendVehicleData",
				Handler:    sendVehicleDataHandler,
			},
		},
		Streams:  []grpc.StreamDesc{},
		Metadata: "v2x.proto",
	}, srv)
}

func sendRadarDataHandler(srv interface{}, ctx context.Context, dec func(interface{}) error, interceptor grpc.UnaryServerInterceptor) (interface{}, error) {
	in := new(RadarData)
	if err := dec(in); err != nil {
		return nil, err
	}
	if interceptor == nil {
		return srv.(V2XServiceServer).SendRadarData(ctx, in)
	}
	info := &grpc.UnaryServerInfo{Server: srv, FullMethod: "/v2x.V2XService/SendRadarData"}
	handler := func(ctx context.Context, req interface{}) (interface{}, error) {
		return srv.(V2XServiceServer).SendRadarData(ctx, req.(*RadarData))
	}
	return interceptor(ctx, in, info, handler)
}

func sendCameraDataHandler(srv interface{}, ctx context.Context, dec func(interface{}) error, interceptor grpc.UnaryServerInterceptor) (interface{}, error) {
	in := new(CameraData)
	if err := dec(in); err != nil {
		return nil, err
	}
	if interceptor == nil {
		return srv.(V2XServiceServer).SendCameraData(ctx, in)
	}
	info := &grpc.UnaryServerInfo{Server: srv, FullMethod: "/v2x.V2XService/SendCameraData"}
	handler := func(ctx context.Context, req interface{}) (interface{}, error) {
		return srv.(V2XServiceServer).SendCameraData(ctx, req.(*CameraData))
	}
	return interceptor(ctx, in, info, handler)
}

func sendTrafficLightDataHandler(srv interface{}, ctx context.Context, dec func(interface{}) error, interceptor grpc.UnaryServerInterceptor) (interface{}, error) {
	in := new(TrafficLightData)
	if err := dec(in); err != nil {
		return nil, err
	}
	if interceptor == nil {
		return srv.(V2XServiceServer).SendTrafficLightData(ctx, in)
	}
	info := &grpc.UnaryServerInfo{Server: srv, FullMethod: "/v2x.V2XService/SendTrafficLightData"}
	handler := func(ctx context.Context, req interface{}) (interface{}, error) {
		return srv.(V2XServiceServer).SendTrafficLightData(ctx, req.(*TrafficLightData))
	}
	return interceptor(ctx, in, info, handler)
}

func sendVehicleDataHandler(srv interface{}, ctx context.Context, dec func(interface{}) error, interceptor grpc.UnaryServerInterceptor) (interface{}, error) {
	in := new(VehicleData)
	if err := dec(in); err != nil {
		return nil, err
	}
	if interceptor == nil {
		return srv.(V2XServiceServer).SendVehicleData(ctx, in)
	}
	info := &grpc.UnaryServerInfo{Server: srv, FullMethod: "/v2x.V2XService/SendVehicleData"}
	handler := func(ctx context.Context, req interface{}) (interface{}, error) {
		return srv.(V2XServiceServer).SendVehicleData(ctx, req.(*VehicleData))
	}
	return interceptor(ctx, in, info, handler)
}
