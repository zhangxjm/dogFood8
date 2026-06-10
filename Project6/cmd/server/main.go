package main

import (
	"context"
	"edge-gateway/internal/api"
	"edge-gateway/internal/cache"
	"edge-gateway/internal/config"
	"edge-gateway/internal/database"
	"edge-gateway/internal/etcdclient"
	"edge-gateway/internal/monitoring"
	"edge-gateway/internal/offline"
	"edge-gateway/internal/operator"
	"edge-gateway/internal/selfhealing"
	"log"
	"os"
	"os/signal"
	"syscall"
)

func main() {
	log.Println("正在启动云原生边缘计算网关管理系统...")

	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("加载配置失败: %v", err)
	}

	db, err := database.Init(cfg.DatabasePath)
	if err != nil {
		log.Fatalf("初始化数据库失败: %v", err)
	}
	defer db.Close()

	err = database.SeedInitialData(db)
	if err != nil {
		log.Fatalf("初始化数据失败: %v", err)
	}

	cache.InitLocalCache()
	etcdclient.Init(cfg.EtcdEndpoints)
	defer etcdclient.Close()

	monitoring.Init()
	offline.Init(db)

	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	ctrl := operator.NewController(db)
	go ctrl.Start(ctx)

	healer := selfhealing.NewSelfHealer(db)
	go healer.Start(ctx)

	router := api.SetupRouter(db, cfg)

	sigCh := make(chan os.Signal, 1)
	signal.Notify(sigCh, syscall.SIGINT, syscall.SIGTERM)

	go func() {
		log.Printf("系统启动成功，监听端口: %d", cfg.ServerPort)
		log.Printf("Web管理界面: http://localhost:%d", cfg.ServerPort)
		if err := router.Run(cfg.GetAddr()); err != nil {
			log.Fatalf("启动服务器失败: %v", err)
		}
	}()

	<-sigCh
	log.Println("收到关闭信号，正在优雅退出...")
	cancel()
	ctrl.Stop()
	healer.Stop()
	log.Println("系统已关闭")
}
