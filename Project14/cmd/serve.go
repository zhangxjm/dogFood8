package cmd

import (
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"digital-twin/internal/api"
	"digital-twin/internal/config"
	"digital-twin/internal/database"
	"digital-twin/internal/diagnosis"
	"digital-twin/internal/maintenance"
	"digital-twin/internal/model"
	natspkg "digital-twin/internal/nats"
	"digital-twin/internal/optimization"
	"digital-twin/internal/seed"
	"digital-twin/internal/simulator"
	"digital-twin/internal/twin"

	"github.com/spf13/cobra"
)

var serveCmd = &cobra.Command{
	Use:   "serve",
	Short: "Start the digital twin system server",
	Run:   runServe,
}

func init() {
	rootCmd.AddCommand(serveCmd)
}

func runServe(cmd *cobra.Command, args []string) {
	cfg := config.LoadConfig()

	log.Println("========================================")
	log.Println("  Industrial Digital Twin CNC Machine")
	log.Println("  Operation & Maintenance System")
	log.Println("========================================")
	log.Printf("[Config] DB: %s", cfg.DBPath)
	log.Printf("[Config] NATS: %s", cfg.NATSUrl)
	log.Printf("[Config] HTTP: %s", cfg.HTTPPort)
	log.Printf("[Config] Simulator: %v (interval: %ds)", cfg.SimulatorEnabled, cfg.SimulatorInterval)

	db, err := database.InitDB(cfg.DBPath)
	if err != nil {
		log.Fatalf("[DB] init failed: %v", err)
	}
	log.Println("[DB] SQLite initialized successfully")

	seed.SeedData(db)

	var natsClient *natspkg.Client
	for i := 0; i < 5; i++ {
		natsClient, err = natspkg.NewClient(cfg.NATSUrl)
		if err == nil {
			break
		}
		log.Printf("[NATS] connection attempt %d failed: %v, retrying in 3s...", i+1, err)
		time.Sleep(3 * time.Second)
	}
	if natsClient == nil {
		log.Println("[NATS] WARNING: unable to connect to NATS, running in standalone mode")
	} else {
		log.Println("[NATS] connected successfully")
	}

	twinEngine := twin.NewEngine(db)
	maintEngine := maintenance.NewPredictiveEngine(db)
	optEngine := optimization.NewProcessOptimizer(db)
	diagEngine := diagnosis.NewFaultDiagnoser(db)

	mux := http.NewServeMux()
	handler := api.NewHandler(db, cfg, natsClient, twinEngine, maintEngine, optEngine, diagEngine)

	if natsClient != nil {
		natsClient.SubscribeParameters(func(param *model.MachineParameter) {
			handler.ProcessDataHandler(param)
		})
		natsClient.SubscribeToolWear(func(wear *model.ToolWear) {
			handler.ProcessToolWearHandler(wear)
		})
		natsClient.SubscribePrecision(func(prec *model.MachiningPrecision) {
			handler.ProcessPrecisionHandler(prec)
		})
	}

	api.RegisterRoutes(mux, handler)

	if cfg.SimulatorEnabled {
		sim := simulator.NewSimulator(db, handler, cfg.SimulatorInterval)
		sim.Start()
		log.Println("[Simulator] data simulator started")
	}

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)

	httpServer := &http.Server{
		Addr:         cfg.HTTPPort,
		Handler:      mux,
		ReadTimeout:  30 * time.Second,
		WriteTimeout: 30 * time.Second,
	}

	go func() {
		log.Printf("[HTTP] server starting on %s", cfg.HTTPPort)
		if err := httpServer.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("[HTTP] server failed: %v", err)
		}
	}()

	log.Println("========================================")
	log.Println("  System started successfully!")
	fmt.Printf("  Web UI: http://localhost%s\n", cfg.HTTPPort)
	log.Println("========================================")

	<-quit
	log.Println("\n[Shutdown] shutting down system...")

	if natsClient != nil {
		natsClient.Close()
	}

	log.Println("[Shutdown] system stopped")
}
