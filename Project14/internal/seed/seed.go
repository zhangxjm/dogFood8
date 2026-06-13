package seed

import (
	"log"

	"digital-twin/internal/model"

	"gorm.io/gorm"
)

func SeedData(db *gorm.DB) {
	var count int64
	db.Model(&model.Machine{}).Count(&count)
	if count > 0 {
		log.Println("[Seed] data already exists, skipping seed")
		return
	}

	log.Println("[Seed] initializing sample data...")

	machines := []model.Machine{
		{Name: "CNC Lathe A-01", Model: "CK6140", Status: model.MachineStatusRunning, Location: "Workshop 1 - Area A", SpindleSpeedMax: 3000, FeedRateMax: 5000},
		{Name: "CNC Milling B-02", Model: "VMC850", Status: model.MachineStatusRunning, Location: "Workshop 1 - Area B", SpindleSpeedMax: 8000, FeedRateMax: 10000},
		{Name: "CNC Grinding C-03", Model: "M7130", Status: model.MachineStatusRunning, Location: "Workshop 2 - Area A", SpindleSpeedMax: 1500, FeedRateMax: 3000},
		{Name: "CNC Drilling D-04", Model: "Z5140", Status: model.MachineStatusStopped, Location: "Workshop 2 - Area B", SpindleSpeedMax: 2000, FeedRateMax: 4000},
		{Name: "CNC Boring E-05", Model: "T68", Status: model.MachineStatusRunning, Location: "Workshop 3 - Area A", SpindleSpeedMax: 1200, FeedRateMax: 2500},
		{Name: "Five-Axis Machining F-06", Model: "DMU50", Status: model.MachineStatusWarning, Location: "Workshop 3 - Area B", SpindleSpeedMax: 18000, FeedRateMax: 15000},
	}

	for i := range machines {
		db.Create(&machines[i])
	}

	for _, m := range machines {
		if m.Status == model.MachineStatusRunning || m.Status == model.MachineStatusWarning {
			alerts := []model.Alert{}
			if m.Status == model.MachineStatusWarning {
				alerts = append(alerts, model.Alert{
					MachineID: m.ID,
					AlertType: "system",
					Level:     model.AlertLevelWarning,
					Message:   m.Name + " 运行状态异常，请检查设备参数",
					IsRead:    false,
				})
			}

			alerts = append(alerts, model.Alert{
				MachineID: m.ID,
				AlertType: "system",
				Level:     model.AlertLevelInfo,
				Message:   m.Name + " 启动成功，系统自检通过",
				IsRead:    true,
			})

			for _, alert := range alerts {
				db.Create(&alert)
			}
		}
	}

	log.Printf("[Seed] %d machines initialized, sample data created", len(machines))
}
