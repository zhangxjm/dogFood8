package main

import (
	"fmt"
	"log"
	"os"
	"time"

	"relic-digital-twin/handlers"
	"relic-digital-twin/middleware"
	"relic-digital-twin/models"
	"relic-digital-twin/services"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"
	"github.com/joho/godotenv"
)

func main() {
	_ = godotenv.Load()

	app := fiber.New(fiber.Config{
		AppName:      "Relic Digital Twin System",
		ReadTimeout:  60 * time.Second,
		WriteTimeout: 60 * time.Second,
		BodyLimit:    50 * 1024 * 1024,
		DisableKeepalive: false,
	})

	app.Use(cors.New(cors.Config{
		AllowOrigins:     "http://localhost,http://localhost:80,http://localhost:8080,http://127.0.0.1,http://127.0.0.1:80",
		AllowMethods:     "GET,POST,PUT,DELETE,PATCH,OPTIONS",
		AllowHeaders:     "Origin,Content-Type,Accept,Authorization,X-Device-Mode",
		ExposeHeaders:    "Content-Length,Content-Disposition",
		AllowCredentials: true,
		MaxAge:           86400,
	}))

	app.Use(logger.New())

	app.Use(func(c *fiber.Ctx) error {
		_ = c.Body()
		return c.Next()
	})

	initServices()

	api := app.Group("/api")

	api.Get("/health", handlers.HealthCheck)

	auth := api.Group("/auth")
	auth.Post("/login", handlers.Login)
	auth.Post("/register", handlers.Register)
	auth.Post("/refresh", middleware.AuthRequired(), handlers.RefreshToken)

	user := api.Group("/users", middleware.AuthRequired())
	user.Get("/profile", handlers.GetProfile)
	user.Put("/profile", handlers.UpdateProfile)
	user.Get("/", middleware.RequireRole("admin"), handlers.ListUsers)
	user.Put("/:id/role", middleware.RequireRole("admin"), handlers.UpdateUserRole)

	relic := api.Group("/relics", middleware.AuthRequired())
	relic.Get("/", handlers.ListRelics)
	relic.Post("/", middleware.RequireRole("admin", "curator"), handlers.CreateRelic)
	relic.Get("/:id", handlers.GetRelic)
	relic.Put("/:id", middleware.RequireRole("admin", "curator"), handlers.UpdateRelic)
	relic.Delete("/:id", middleware.RequireRole("admin"), handlers.DeleteRelic)
	relic.Post("/:id/scan", middleware.RequireRole("admin", "curator"), handlers.ScanRelic)
	relic.Get("/:id/model", middleware.CheckRelicPermission(), handlers.GetRelicModel)
	relic.Post("/:id/encrypt", middleware.RequireRole("admin"), handlers.EncryptRelicData)
	relic.Get("/:id/decrypt", middleware.RequireRole("admin", "curator"), middleware.CheckRelicPermission(), handlers.DecryptRelicData)

	repair := api.Group("/repairs", middleware.AuthRequired())
	repair.Get("/relic/:relicId", handlers.ListRepairs)
	repair.Post("/relic/:relicId", middleware.RequireRole("admin", "curator", "restorer"), handlers.CreateRepair)
	repair.Get("/:id", handlers.GetRepair)
	repair.Post("/:id/ai-fix", middleware.RequireRole("admin", "curator", "restorer"), handlers.AIFixRepair)
	repair.Put("/:id", middleware.RequireRole("admin", "curator", "restorer"), handlers.UpdateRepair)
	repair.Delete("/:id", middleware.RequireRole("admin"), handlers.DeleteRepair)
	repair.Get("/compare", handlers.CompareRepairs)

	permission := api.Group("/permissions", middleware.AuthRequired(), middleware.RequireRole("admin"))
	permission.Get("/relic/:relicId", handlers.ListPermissions)
	permission.Post("/relic/:relicId", handlers.CreatePermission)
	permission.Put("/:id", handlers.UpdatePermission)
	permission.Delete("/:id", handlers.DeletePermission)

	device := api.Group("/devices", middleware.AuthRequired())
	device.Get("/", handlers.ListDevices)
	device.Post("/sync", handlers.SyncDevice)
	device.Get("/status", handlers.GetDeviceStatus)

	upload := api.Group("/upload", middleware.AuthRequired())
	upload.Post("/model", middleware.RequireRole("admin", "curator"), handlers.UploadModel)
	upload.Post("/image", handlers.UploadImage)

	app.Static("/wasm", "./wasm")
	app.Static("/uploads", "./uploads")

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Server starting on port %s...", port)
	log.Fatal(app.Listen(fmt.Sprintf(":%s", port)))
}

func initServices() {
	dbPath := os.Getenv("DB_PATH")
	if dbPath == "" {
		dbPath = "./data/relic.db"
	}

	models.InitDB(dbPath)
	services.InitRedis(os.Getenv("REDIS_ADDR"))
	services.InitEncrypt(os.Getenv("ENCRYPT_KEY"))

	jwtSecret := os.Getenv("JWT_SECRET")
	if jwtSecret == "" {
		jwtSecret = "relic_digital_twin_default_secret_key"
	}
	middleware.InitJWT(jwtSecret)
}
