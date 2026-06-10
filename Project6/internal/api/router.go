package api

import (
	"database/sql"
	"edge-gateway/internal/api/handlers"
	"edge-gateway/internal/config"
	"net/http"

	"github.com/gin-gonic/gin"
)

func SetupRouter(db *sql.DB, cfg *config.Config) *gin.Engine {
	gin.SetMode(gin.ReleaseMode)
	r := gin.Default()

	r.Use(func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}
		c.Next()
	})

	r.Static("/static", "./web/static")
	r.LoadHTMLGlob("web/templates/*")

	r.GET("/", func(c *gin.Context) {
		c.HTML(http.StatusOK, "index.html", gin.H{"title": "云原生边缘计算网关管理系统"})
	})

	api := r.Group("/api/v1")
	{
		h := handlers.NewHandler(db, cfg)

		api.GET("/dashboard", h.GetDashboard)

		nodes := api.Group("/nodes")
		{
			nodes.GET("", h.ListNodes)
			nodes.GET("/:id", h.GetNode)
			nodes.POST("", h.CreateNode)
			nodes.PUT("/:id", h.UpdateNode)
			nodes.DELETE("/:id", h.DeleteNode)
			nodes.POST("/:id/deploy", h.DeployToNode)
			nodes.POST("/:id/heartbeat", h.NodeHeartbeat)
		}

		devices := api.Group("/devices")
		{
			devices.GET("", h.ListDevices)
			devices.GET("/:id", h.GetDevice)
			devices.POST("", h.CreateDevice)
			devices.PUT("/:id", h.UpdateDevice)
			devices.DELETE("/:id", h.DeleteDevice)
		}

		deployments := api.Group("/deployments")
		{
			deployments.GET("", h.ListDeployments)
			deployments.GET("/:id", h.GetDeployment)
			deployments.POST("", h.CreateDeployment)
			deployments.DELETE("/:id", h.DeleteDeployment)
		}

		clusters := api.Group("/clusters")
		{
			clusters.GET("", h.ListClusters)
			clusters.GET("/:id", h.GetCluster)
			clusters.POST("", h.CreateCluster)
			clusters.PUT("/:id", h.UpdateCluster)
			clusters.DELETE("/:id", h.DeleteCluster)
		}

		alerts := api.Group("/alerts")
		{
			alerts.GET("", h.ListAlerts)
			alerts.POST("/:id/resolve", h.ResolveAlert)
			alerts.DELETE("/:id", h.DeleteAlert)
		}

		cache := api.Group("/cache")
		{
			cache.GET("", h.ListCache)
			cache.POST("/sync", h.SyncCache)
			cache.POST("/data", h.UploadData)
		}

		api.GET("/metrics", h.GetMetrics)
		api.POST("/scheduler/schedule", h.ScheduleTask)
	}

	return r
}
