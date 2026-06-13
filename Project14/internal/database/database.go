package database

import (
	"fmt"

	"digital-twin/internal/model"

	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
)

func InitDB(dbPath string) (*gorm.DB, error) {
	db, err := gorm.Open(sqlite.Open(dbPath), &gorm.Config{})
	if err != nil {
		return nil, fmt.Errorf("无法打开数据库: %w", err)
	}

	err = db.AutoMigrate(
		&model.Machine{},
		&model.MachineParameter{},
		&model.ToolWear{},
		&model.MachiningPrecision{},
		&model.DigitalTwinState{},
		&model.MaintenancePrediction{},
		&model.ProcessOptimization{},
		&model.FaultDiagnosis{},
		&model.Alert{},
	)
	if err != nil {
		return nil, fmt.Errorf("数据库自动迁移失败: %w", err)
	}

	return db, nil
}
