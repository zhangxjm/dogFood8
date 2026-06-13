package optimization

import (
	"math"
	"time"

	"digital-twin/internal/model"

	"gorm.io/gorm"
)

type ProcessOptimizer struct {
	db *gorm.DB
}

func NewProcessOptimizer(db *gorm.DB) *ProcessOptimizer {
	return &ProcessOptimizer{db: db}
}

func (po *ProcessOptimizer) Optimize(machineID uint, param *model.MachineParameter, precision *model.MachiningPrecision) []*model.ProcessOptimization {
	var opts []*model.ProcessOptimization

	opts = append(opts, po.optimizeSpindleSpeed(machineID, param, precision))
	opts = append(opts, po.optimizeFeedRate(machineID, param, precision))
	opts = append(opts, po.optimizeCoolant(machineID, param, precision))
	opts = append(opts, po.optimizeDepthOfCut(machineID, param, precision))

	for _, opt := range opts {
		po.db.Create(opt)
	}

	return opts
}

func (po *ProcessOptimizer) optimizeSpindleSpeed(machineID uint, param *model.MachineParameter, precision *model.MachiningPrecision) *model.ProcessOptimization {
	currentSpeed := param.SpindleSpeed
	optimizedSpeed := currentSpeed
	description := "主轴转速在最佳范围内，无需调整"
	status := "最佳"
	improvement := 0.0

	if precision != nil && precision.SurfaceRoughness > 1.6 {
		optimizedSpeed = currentSpeed * 0.85
		improvement = math.Abs(currentSpeed-optimizedSpeed) / currentSpeed * 100
		description = "表面粗糙度超标，降低主轴转速以提高表面质量"
		status = "建议"
	}

	if param.Vibration > 5.0 {
		targetSpeed := currentSpeed * 0.9
		if math.Abs(targetSpeed-optimizedSpeed) > math.Abs(currentSpeed-optimizedSpeed) {
			optimizedSpeed = targetSpeed
		}
		improvement = math.Abs(currentSpeed-optimizedSpeed) / currentSpeed * 100
		description = "振动超标，降低主轴转速以避开共振区"
		status = "建议"
	}

	if param.Temperature > 70 {
		coolSpeed := currentSpeed * 0.92
		if coolSpeed < optimizedSpeed {
			optimizedSpeed = coolSpeed
			improvement = math.Abs(currentSpeed-optimizedSpeed) / currentSpeed * 100
			description = "温度偏高，降低主轴转速以减少切削热"
			status = "建议"
		}
	}

	return &model.ProcessOptimization{
		MachineID:      machineID,
		OptType:        "spindle_speed",
		CurrentValue:   math.Round(currentSpeed*100) / 100,
		OptimizedValue: math.Round(optimizedSpeed*100) / 100,
		Improvement:    math.Round(improvement*100) / 100,
		Description:    description,
		Status:         status,
		Timestamp:      time.Now(),
	}
}

func (po *ProcessOptimizer) optimizeFeedRate(machineID uint, param *model.MachineParameter, precision *model.MachiningPrecision) *model.ProcessOptimization {
	currentFeed := param.FeedRate
	optimizedFeed := currentFeed
	description := "进给速率在最佳范围内，无需调整"
	status := "最佳"
	improvement := 0.0

	if precision != nil && precision.DimensionError > 0.05 {
		optimizedFeed = currentFeed * 0.8
		improvement = math.Abs(currentFeed-optimizedFeed) / currentFeed * 100
		description = "尺寸误差超标，降低进给速率以提高加工精度"
		status = "建议"
	}

	if param.LoadPercent > 85 {
		optimizedFeed = currentFeed * 0.75
		improvement = math.Abs(currentFeed-optimizedFeed) / currentFeed * 100
		description = "负载百分比过高，降低进给速率以避免过载"
		status = "建议"
	}

	if param.Vibration > 6.0 && optimizedFeed == currentFeed {
		optimizedFeed = currentFeed * 0.88
		improvement = math.Abs(currentFeed-optimizedFeed) / currentFeed * 100
		description = "振动偏高，降低进给速率以提高稳定性"
		status = "建议"
	}

	return &model.ProcessOptimization{
		MachineID:      machineID,
		OptType:        "feed_rate",
		CurrentValue:   math.Round(currentFeed*100) / 100,
		OptimizedValue: math.Round(optimizedFeed*100) / 100,
		Improvement:    math.Round(improvement*100) / 100,
		Description:    description,
		Status:         status,
		Timestamp:      time.Now(),
	}
}

func (po *ProcessOptimizer) optimizeCoolant(machineID uint, param *model.MachineParameter, precision *model.MachiningPrecision) *model.ProcessOptimization {
	currentPressure := param.CoolantPressure
	optimizedPressure := currentPressure
	description := "冷却液压力正常，无需调整"
	status := "最佳"
	improvement := 0.0

	if param.Temperature > 65 {
		optimizedPressure = currentPressure * 1.3
		improvement = math.Abs(optimizedPressure-currentPressure) / currentPressure * 100
		description = "切削温度偏高，提高冷却液压力以增强冷却效果"
		status = "建议"
	}

	if param.CoolantTemp > 35 {
		optimizedPressure = currentPressure * 1.2
		improvement = math.Abs(optimizedPressure-currentPressure) / currentPressure * 100
		description = "冷却液温度偏高，提高流量以改善散热效果"
		status = "建议"
	}

	if precision != nil && precision.SurfaceRoughness > 3.2 {
		optimizedPressure = currentPressure * 1.15
		improvement = math.Abs(optimizedPressure-currentPressure) / currentPressure * 100
		description = "表面粗糙度较差，提高冷却液压力以改善排屑效果"
		status = "建议"
	}

	return &model.ProcessOptimization{
		MachineID:      machineID,
		OptType:        "coolant_pressure",
		CurrentValue:   math.Round(currentPressure*100) / 100,
		OptimizedValue: math.Round(optimizedPressure*100) / 100,
		Improvement:    math.Round(improvement*100) / 100,
		Description:    description,
		Status:         status,
		Timestamp:      time.Now(),
	}
}

func (po *ProcessOptimizer) optimizeDepthOfCut(machineID uint, param *model.MachineParameter, precision *model.MachiningPrecision) *model.ProcessOptimization {
	estimatedDepth := param.LoadPercent / 20.0
	optimizedDepth := estimatedDepth
	description := "切削深度在最佳范围内，无需调整"
	status := "最佳"
	improvement := 0.0

	if param.LoadPercent > 90 {
		optimizedDepth = estimatedDepth * 0.7
		improvement = math.Abs(estimatedDepth-optimizedDepth) / estimatedDepth * 100
		description = "负载过高，减小切削深度以降低切削力"
		status = "建议"
	}

	if param.Vibration > 6.0 {
		optimizedDepth = estimatedDepth * 0.75
		improvement = math.Abs(estimatedDepth-optimizedDepth) / estimatedDepth * 100
		description = "振动偏高，减小切削深度以提高稳定性"
		status = "建议"
	}

	if precision != nil && precision.RoundnessError > 0.02 {
		optimizedDepth = estimatedDepth * 0.8
		improvement = math.Abs(estimatedDepth-optimizedDepth) / estimatedDepth * 100
		description = "圆度误差超标，减小切削深度以提高形状精度"
		status = "建议"
	}

	return &model.ProcessOptimization{
		MachineID:      machineID,
		OptType:        "depth_of_cut",
		CurrentValue:   math.Round(estimatedDepth*100) / 100,
		OptimizedValue: math.Round(optimizedDepth*100) / 100,
		Improvement:    math.Round(improvement*100) / 100,
		Description:    description,
		Status:         status,
		Timestamp:      time.Now(),
	}
}

func (po *ProcessOptimizer) GetLatestOptimizations(machineID uint, limit int) []model.ProcessOptimization {
	var opts []model.ProcessOptimization
	po.db.Where("machine_id = ?", machineID).Order("timestamp DESC").Limit(limit).Find(&opts)
	return opts
}
