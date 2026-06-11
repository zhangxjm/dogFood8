package main

import (
	"log"
	"os"
	"os/signal"
	"sync"
	"syscall"
	"v2x-platform/api"
	"v2x-platform/config"
	"v2x-platform/grpcserver"
	"v2x-platform/influx"
	"v2x-platform/metrics"
	"v2x-platform/mqttclient"
	"v2x-platform/simulator"
)

func main() {
	cfg := config.Load()

	log.Println("=== V2X Platform Starting ===")

	if err := influx.Init(cfg); err != nil {
		log.Fatalf("Failed to init InfluxDB: %v", err)
	}
	defer influx.Close()
	log.Println("InfluxDB initialized")

	if err := mqttclient.Init(cfg); err != nil {
		log.Fatalf("Failed to init MQTT: %v", err)
	}
	defer mqttclient.Close()
	log.Println("MQTT client initialized")

	metrics.Init()
	log.Println("Prometheus metrics initialized")

	var wg sync.WaitGroup

	wg.Add(1)
	go func() {
		defer wg.Done()
		if err := grpcserver.Start(cfg); err != nil {
			log.Printf("gRPC server error: %v", err)
		}
	}()
	log.Printf("gRPC server starting on port %s", cfg.GRPCPort)

	wg.Add(1)
	go func() {
		defer wg.Done()
		api.Start(cfg)
	}()
	log.Printf("REST API server starting on port %s", cfg.ServerPort)

	wg.Add(1)
	go func() {
		defer wg.Done()
		metrics.Start(cfg)
	}()
	log.Printf("Metrics server starting on port %s", cfg.MetricsPort)

	wg.Add(1)
	go func() {
		defer wg.Done()
		simulator.Start()
	}()
	log.Println("Data simulator started")

	log.Println("=== V2X Platform Started Successfully ===")

	sigCh := make(chan os.Signal, 1)
	signal.Notify(sigCh, syscall.SIGINT, syscall.SIGTERM)
	<-sigCh

	log.Println("Shutting down...")
	wg.Wait()
	log.Println("Shutdown complete")
}
