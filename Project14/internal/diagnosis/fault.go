package diagnosis

import (
	"math"
	"time"

	"digital-twin/internal/model"

	"gorm.io/gorm"
)

type FaultDiagnoser struct {
	db         *gorm.DB
	faultRules []faultRule
}

type faultRule struct {
	Code        string
	Name        string
	Level       model.FaultLevel
	CheckFunc   func(*model.MachineParameter) bool
	Description string
	Cause       string
	Solution    string
}

func NewFaultDiagnoser(db *gorm.DB) *FaultDiagnoser {
	fd := &FaultDiagnoser{db: db}
	fd.initRules()
	return fd
}

func (fd *FaultDiagnoser) initRules() {
	fd.faultRules = []faultRule{
		{
			Code:  "F001",
			Name:  "主轴过热",
			Level: model.FaultLevelWarning,
			CheckFunc: func(p *model.MachineParameter) bool {
				return p.Temperature > 75
			},
			Description: "主轴温度超过安全阈值，继续运行可能损坏轴承",
			Cause:       "轴承磨损、冷却液不足、切削负载过大、主轴冷却系统故障",
			Solution:    "检查冷却液流量，降低主轴转速，检查轴承状况，清洁冷却系统",
		},
		{
			Code:  "F002",
			Name:  "主轴严重过热",
			Level: model.FaultLevelCritical,
			CheckFunc: func(p *model.MachineParameter) bool {
				return p.Temperature > 90
			},
			Description: "主轴温度严重过高，需立即停机",
			Cause:       "轴承严重磨损、冷却系统故障、长时间过载运行",
			Solution:    "立即停机，检查轴承，维修冷却系统，自然冷却后再启动",
		},
		{
			Code:  "F003",
			Name:  "振动异常",
			Level: model.FaultLevelWarning,
			CheckFunc: func(p *model.MachineParameter) bool {
				return p.Vibration > 6.0
			},
			Description: "机床振动超出正常范围，可能影响加工精度",
			Cause:       "刀具磨损、工件不平衡、轴承间隙过大、地基松动",
			Solution:    "检查刀具磨损，校准工件装夹，检查轴承间隙，检查地基螺栓",
		},
		{
			Code:  "F004",
			Name:  "严重振动故障",
			Level: model.FaultLevelCritical,
			CheckFunc: func(p *model.MachineParameter) bool {
				return p.Vibration > 10.0
			},
			Description: "机床严重振动，立即停机检查",
			Cause:       "轴承损坏、主轴弯曲、刀具严重崩刃、结构松动",
			Solution:    "立即停机，全面检查主轴和轴承，更换损坏部件",
		},
		{
			Code:  "F005",
			Name:  "冷却系统异常",
			Level: model.FaultLevelWarning,
			CheckFunc: func(p *model.MachineParameter) bool {
				return p.CoolantTemp > 38 || p.CoolantPressure < 2.0
			},
			Description: "冷却系统参数异常，冷却效果下降",
			Cause:       "冷却液不足、泵故障、管路堵塞、冷却液变质",
			Solution:    "检查冷却液液位，检查泵运行情况，清洁管路，更换冷却液",
		},
		{
			Code:  "F006",
			Name:  "过载运行",
			Level: model.FaultLevelError,
			CheckFunc: func(p *model.MachineParameter) bool {
				return p.LoadPercent > 95
			},
			Description: "机床处于过载状态，长时间运行将损坏设备",
			Cause:       "切削深度过大、进给速率过高、刀具严重磨损、材料硬度超标",
			Solution:    "减小切削深度，降低进给速率，更换刀具，确认工件材料",
		},
		{
			Code:  "F007",
			Name:  "功率异常",
			Level: model.FaultLevelWarning,
			CheckFunc: func(p *model.MachineParameter) bool {
				return p.Power > 15
			},
			Description: "电机功率消耗超出正常范围",
			Cause:       "机械卡滞、轴承抱死、传动系统故障、电气系统异常",
			Solution:    "检查机械传动，检查轴承状态，检查电气系统，测量电机电流",
		},
		{
			Code:  "F008",
			Name:  "低温告警",
			Level: model.FaultLevelInfo,
			CheckFunc: func(p *model.MachineParameter) bool {
				return p.Temperature < 15 && p.SpindleSpeed > 0
			},
			Description: "设备温度过低，需要暖机操作",
			Cause:       "冷启动后暖机时间不足、环境温度过低",
			Solution:    "延长暖机时间，提高环境温度，执行低速暖机操作",
		},
	}
}

func (fd *FaultDiagnoser) Diagnose(machineID uint, param *model.MachineParameter) []*model.FaultDiagnosis {
	var faults []*model.FaultDiagnosis

	for _, rule := range fd.faultRules {
		if rule.CheckFunc(param) {
			fault := &model.FaultDiagnosis{
				MachineID:     machineID,
				FaultCode:     rule.Code,
				FaultName:     rule.Name,
				FaultLevel:    rule.Level,
				FaultDesc:     rule.Description,
				PossibleCause: rule.Cause,
				Solution:      rule.Solution,
				Timestamp:     time.Now(),
			}
			fd.db.Create(fault)
			faults = append(faults, fault)
		}
	}

	return faults
}

func (fd *FaultDiagnoser) DiagnoseFromTwinState(machineID uint, twinState *model.DigitalTwinState) []*model.FaultDiagnosis {
	var faults []*model.FaultDiagnosis

	if twinState.HealthScore < 30 {
		fault := &model.FaultDiagnosis{
			MachineID:     machineID,
			FaultCode:     "F010",
			FaultName:     "数字孪生健康状态严重",
			FaultLevel:    model.FaultLevelCritical,
			FaultDesc:     "数字孪生模型检测到设备健康评分严重偏低",
			PossibleCause: "多项参数异常叠加，设备综合性能下降",
			Solution:      "立即停机，全面检查，制定系统修复方案",
			Timestamp:     time.Now(),
		}
		fd.db.Create(fault)
		faults = append(faults, fault)
	} else if twinState.HealthScore < 50 {
		fault := &model.FaultDiagnosis{
			MachineID:     machineID,
			FaultCode:     "F011",
			FaultName:     "数字孪生健康告警",
			FaultLevel:    model.FaultLevelWarning,
			FaultDesc:     "数字孪生模型检测到设备健康状态显著下降",
			PossibleCause: "关键参数偏离正常范围，性能趋势恶化",
			Solution:      "加强监控，安排检查，调整加工参数",
			Timestamp:     time.Now(),
		}
		fd.db.Create(fault)
		faults = append(faults, fault)
	}

	return faults
}

func (fd *FaultDiagnoser) GetFaultHistory(machineID uint, limit int) []model.FaultDiagnosis {
	var faults []model.FaultDiagnosis
	fd.db.Where("machine_id = ?", machineID).Order("timestamp DESC").Limit(limit).Find(&faults)
	return faults
}

func (fd *FaultDiagnoser) GetActiveFaults(machineID uint) []model.FaultDiagnosis {
	var faults []model.FaultDiagnosis
	since := time.Now().Add(-1 * time.Hour)
	fd.db.Where("machine_id = ? AND timestamp > ? AND fault_level IN ?", machineID, since,
		[]model.FaultLevel{model.FaultLevelError, model.FaultLevelCritical}).
		Order("timestamp DESC").Find(&faults)
	return faults
}

func CalculateFaultRiskScore(param *model.MachineParameter, twinState *model.DigitalTwinState) float64 {
	score := 0.0

	if param.Temperature > 90 {
		score += 40
	} else if param.Temperature > 75 {
		score += 20
	} else if param.Temperature > 60 {
		score += 8
	}

	if param.Vibration > 10 {
		score += 35
	} else if param.Vibration > 6 {
		score += 18
	} else if param.Vibration > 4 {
		score += 6
	}

	if param.LoadPercent > 95 {
		score += 25
	} else if param.LoadPercent > 85 {
		score += 12
	}

	if param.CoolantTemp > 40 {
		score += 15
	}
	if param.CoolantPressure < 2.0 {
		score += 15
	}

	if twinState != nil {
		if twinState.HealthScore < 30 {
			score += 30
		} else if twinState.HealthScore < 50 {
			score += 15
		}
	}

	return math.Min(score, 100)
}
