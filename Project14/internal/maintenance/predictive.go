package maintenance

import (
	"math"
	"time"

	"digital-twin/internal/model"

	"gorm.io/gorm"
)

type PredictiveEngine struct {
	db *gorm.DB
}

func NewPredictiveEngine(db *gorm.DB) *PredictiveEngine {
	return &PredictiveEngine{db: db}
}

func (pe *PredictiveEngine) Analyze(machineID uint, param *model.MachineParameter, twinState *model.DigitalTwinState) []*model.MaintenancePrediction {
	var predictions []*model.MaintenancePrediction

	predictions = append(predictions, pe.analyzeSpindleBearing(machineID, param, twinState))
	predictions = append(predictions, pe.analyzeCoolantSystem(machineID, param, twinState))
	predictions = append(predictions, pe.analyzeDriveSystem(machineID, param, twinState))
	predictions = append(predictions, pe.analyzeOverallHealth(machineID, param, twinState))

	for _, pred := range predictions {
		pe.db.Create(pred)
	}

	return predictions
}

func (pe *PredictiveEngine) analyzeSpindleBearing(machineID uint, param *model.MachineParameter, twinState *model.DigitalTwinState) *model.MaintenancePrediction {
	healthIndex := 100.0
	severity := model.SeverityLow
	suggestion := "主轴轴承状态正常，继续监控"
	remainingHours := 5000.0

	vibDeg := param.Vibration * 10
	tempDeg := 0.0
	if param.Temperature > 60 {
		tempDeg = (param.Temperature - 60) * 2
	}

	healthIndex -= vibDeg + tempDeg
	if healthIndex < 0 {
		healthIndex = 0
	}

	if healthIndex < 30 {
		severity = model.SeverityCritical
		suggestion = "主轴轴承严重磨损，立即停机更换轴承"
		remainingHours = 50
	} else if healthIndex < 50 {
		severity = model.SeverityHigh
		suggestion = "主轴轴承磨损明显，48小时内安排轴承检查"
		remainingHours = 200
	} else if healthIndex < 70 {
		severity = model.SeverityMedium
		suggestion = "主轴轴承轻度磨损，提高监控频次，1周内计划维护"
		remainingHours = 800
	}

	if twinState != nil {
		remainingHours = remainingHours * (twinState.HealthScore / 100.0)
	}

	return &model.MaintenancePrediction{
		MachineID:      machineID,
		PredictionType: "spindle_bearing",
		HealthIndex:    math.Round(healthIndex*100) / 100,
		RemainingHours: math.Round(remainingHours*100) / 100,
		Confidence:     pe.calculateConfidence(param),
		Suggestion:     suggestion,
		Severity:       severity,
		Timestamp:      time.Now(),
	}
}

func (pe *PredictiveEngine) analyzeCoolantSystem(machineID uint, param *model.MachineParameter, twinState *model.DigitalTwinState) *model.MaintenancePrediction {
	healthIndex := 100.0
	severity := model.SeverityLow
	suggestion := "冷却系统正常，继续监控"
	remainingHours := 3000.0

	if param.CoolantTemp > 40 {
		healthIndex -= (param.CoolantTemp - 40) * 3
	}
	if param.CoolantPressure < 2.0 {
		healthIndex -= (2.0 - param.CoolantPressure) * 15
	}

	if healthIndex < 30 {
		severity = model.SeverityCritical
		suggestion = "冷却系统严重故障，立即停机，检查冷却泵和管路"
		remainingHours = 30
	} else if healthIndex < 50 {
		severity = model.SeverityHigh
		suggestion = "冷却系统性能下降，24小时内检查冷却液液位和泵状态"
		remainingHours = 150
	} else if healthIndex < 70 {
		severity = model.SeverityMedium
		suggestion = "冷却系统轻度异常，检查冷却液浓度和流量"
		remainingHours = 500
	}

	if healthIndex < 0 {
		healthIndex = 0
	}

	return &model.MaintenancePrediction{
		MachineID:      machineID,
		PredictionType: "coolant_system",
		HealthIndex:    math.Round(healthIndex*100) / 100,
		RemainingHours: math.Round(remainingHours*100) / 100,
		Confidence:     pe.calculateConfidence(param),
		Suggestion:     suggestion,
		Severity:       severity,
		Timestamp:      time.Now(),
	}
}

func (pe *PredictiveEngine) analyzeDriveSystem(machineID uint, param *model.MachineParameter, twinState *model.DigitalTwinState) *model.MaintenancePrediction {
	healthIndex := 100.0
	severity := model.SeverityLow
	suggestion := "驱动系统正常，继续监控"
	remainingHours := 4000.0

	if param.LoadPercent > 85 {
		healthIndex -= (param.LoadPercent - 85) * 2.5
	}
	if param.Power > 12 {
		healthIndex -= (param.Power - 12) * 5
	}
	if param.FeedRate > 3000 {
		healthIndex -= (param.FeedRate - 3000) * 0.01
	}

	if healthIndex < 30 {
		severity = model.SeverityCritical
		suggestion = "驱动系统有过载风险，立即降低进给速率，检查伺服电机"
		remainingHours = 80
	} else if healthIndex < 50 {
		severity = model.SeverityHigh
		suggestion = "驱动系统负载偏高，优化加工参数，计划伺服系统检查"
		remainingHours = 300
	} else if healthIndex < 70 {
		severity = model.SeverityMedium
		suggestion = "驱动系统负载偏高，适当调整进给参数"
		remainingHours = 1000
	}

	if healthIndex < 0 {
		healthIndex = 0
	}

	return &model.MaintenancePrediction{
		MachineID:      machineID,
		PredictionType: "drive_system",
		HealthIndex:    math.Round(healthIndex*100) / 100,
		RemainingHours: math.Round(remainingHours*100) / 100,
		Confidence:     pe.calculateConfidence(param),
		Suggestion:     suggestion,
		Severity:       severity,
		Timestamp:      time.Now(),
	}
}

func (pe *PredictiveEngine) analyzeOverallHealth(machineID uint, param *model.MachineParameter, twinState *model.DigitalTwinState) *model.MaintenancePrediction {
	healthIndex := 100.0
	if twinState != nil {
		healthIndex = twinState.HealthScore
	}
	remainingHours := 8000.0
	severity := model.SeverityLow
	suggestion := "设备整体健康状态良好，保持现有维护计划"

	if healthIndex < 30 {
		severity = model.SeverityCritical
		suggestion = "设备健康状态严重不足，立即停机全面检修"
		remainingHours = 100
	} else if healthIndex < 50 {
		severity = model.SeverityHigh
		suggestion = "设备健康状态显著下降，48小时内安排全面检查"
		remainingHours = 500
	} else if healthIndex < 70 {
		severity = model.SeverityMedium
		suggestion = "设备健康状态轻度下降，加强日常检查维护"
		remainingHours = 2000
	}

	return &model.MaintenancePrediction{
		MachineID:      machineID,
		PredictionType: "overall_health",
		HealthIndex:    math.Round(healthIndex*100) / 100,
		RemainingHours: math.Round(remainingHours*100) / 100,
		Confidence:     pe.calculateConfidence(param),
		Suggestion:     suggestion,
		Severity:       severity,
		Timestamp:      time.Now(),
	}
}

func (pe *PredictiveEngine) calculateConfidence(param *model.MachineParameter) float64 {
	confidence := 0.92
	if param.Vibration > 7 {
		confidence -= 0.1
	}
	if param.Temperature > 75 {
		confidence -= 0.05
	}
	if confidence < 0.5 {
		confidence = 0.5
	}
	return math.Round(confidence*100) / 100
}

func (pe *PredictiveEngine) GetLatestPredictions(machineID uint, limit int) []model.MaintenancePrediction {
	var predictions []model.MaintenancePrediction
	pe.db.Where("machine_id = ?", machineID).Order("timestamp DESC").Limit(limit).Find(&predictions)
	return predictions
}
