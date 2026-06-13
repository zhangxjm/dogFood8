package twin

import (
	"math"
	"sync"
	"time"

	"digital-twin/internal/model"

	"gorm.io/gorm"
)

type Engine struct {
	db   *gorm.DB
	mu   sync.RWMutex
	cache map[uint]*model.DigitalTwinState
}

func NewEngine(db *gorm.DB) *Engine {
	return &Engine{
		db:    db,
		cache: make(map[uint]*model.DigitalTwinState),
	}
}

func (e *Engine) UpdateTwinState(param *model.MachineParameter) *model.DigitalTwinState {
	e.mu.Lock()
	defer e.mu.Unlock()

	healthScore := e.calculateHealthScore(param)
	predictedLife := e.calculatePredictedLife(param, healthScore)

	status := "Normal"
	if healthScore < 30 {
		status = "Critical"
	} else if healthScore < 50 {
		status = "Warning"
	} else if healthScore < 70 {
		status = "Caution"
	}

	simSpindleSpeed := param.SpindleSpeed + (0.02 * param.SpindleSpeed * math.Sin(float64(time.Now().Unix())))
	simTemperature := param.Temperature + (0.01 * param.Temperature * math.Cos(float64(time.Now().Unix())))
	simVibration := param.Vibration * (1.0 + 0.05*math.Sin(float64(time.Now().Unix())*0.1))
	simPower := param.Power * (1.0 + 0.03*math.Cos(float64(time.Now().Unix())*0.2))

	state := &model.DigitalTwinState{
		MachineID:       param.MachineID,
		HealthScore:     healthScore,
		SimSpindleSpeed: simSpindleSpeed,
		SimTemperature:  simTemperature,
		SimVibration:    simVibration,
		SimPower:        simPower,
		PredictedLife:   predictedLife,
		Status:          status,
		Timestamp:       time.Now(),
	}

	e.cache[param.MachineID] = state
	e.db.Create(state)

	return state
}

func (e *Engine) calculateHealthScore(param *model.MachineParameter) float64 {
	score := 100.0

	if param.Temperature > 80 {
		score -= (param.Temperature - 80) * 1.5
	} else if param.Temperature > 60 {
		score -= (param.Temperature - 60) * 0.5
	}

	if param.Vibration > 8 {
		score -= (param.Vibration - 8) * 5
	} else if param.Vibration > 5 {
		score -= (param.Vibration - 5) * 2
	}

	if param.LoadPercent > 95 {
		score -= (param.LoadPercent - 95) * 2
	} else if param.LoadPercent > 85 {
		score -= (param.LoadPercent - 85) * 0.8
	}

	if param.CoolantTemp > 40 {
		score -= (param.CoolantTemp - 40) * 1.0
	}

	if param.Power > 15 {
		score -= (param.Power - 15) * 2
	}

	if score < 0 {
		score = 0
	}
	if score > 100 {
		score = 100
	}

	return math.Round(score*100) / 100
}

func (e *Engine) calculatePredictedLife(param *model.MachineParameter, healthScore float64) float64 {
	baseLife := 10000.0

	healthFactor := healthScore / 100.0
	tempFactor := 1.0
	if param.Temperature > 70 {
		tempFactor = 1.0 - (param.Temperature-70)*0.01
	}

	vibFactor := 1.0
	if param.Vibration > 5 {
		vibFactor = 1.0 - (param.Vibration-5)*0.05
	}

	loadFactor := 1.0
	if param.LoadPercent > 80 {
		loadFactor = 1.0 - (param.LoadPercent-80)*0.005
	}

	predicted := baseLife * healthFactor * tempFactor * vibFactor * loadFactor

	if predicted < 0 {
		predicted = 0
	}

	return math.Round(predicted*100) / 100
}

func (e *Engine) GetTwinState(machineID uint) *model.DigitalTwinState {
	e.mu.RLock()
	defer e.mu.RUnlock()

	if state, ok := e.cache[machineID]; ok {
		return state
	}

	var state model.DigitalTwinState
	if err := e.db.Where("machine_id = ?", machineID).Order("timestamp DESC").First(&state).Error; err != nil {
		return nil
	}
	return &state
}

func (e *Engine) GetTwinHistory(machineID uint, limit int) []model.DigitalTwinState {
	var states []model.DigitalTwinState
	e.db.Where("machine_id = ?", machineID).Order("timestamp DESC").Limit(limit).Find(&states)
	return states
}

func (e *Engine) GetAllTwinStates() map[uint]*model.DigitalTwinState {
	e.mu.RLock()
	defer e.mu.RUnlock()

	result := make(map[uint]*model.DigitalTwinState)
	for k, v := range e.cache {
		result[k] = v
	}
	return result
}

func (e *Engine) SimulateFault(machineID uint, faultType string) *model.DigitalTwinState {
	e.mu.Lock()
	defer e.mu.Unlock()

	state, ok := e.cache[machineID]
	if !ok {
		state = &model.DigitalTwinState{
			MachineID:   machineID,
			HealthScore: 85,
			Status:      "Normal",
		}
	}

	switch faultType {
	case "overheat":
		state.SimTemperature = state.SimTemperature * 1.5
		state.HealthScore = math.Max(0, state.HealthScore-30)
	case "vibration":
		state.SimVibration = state.SimVibration * 2.0
		state.HealthScore = math.Max(0, state.HealthScore-25)
	case "overload":
		state.SimPower = state.SimPower * 1.8
		state.HealthScore = math.Max(0, state.HealthScore-20)
	}

	if state.HealthScore < 30 {
		state.Status = "Critical"
	} else if state.HealthScore < 50 {
		state.Status = "Warning"
	} else if state.HealthScore < 70 {
		state.Status = "Caution"
	}

	state.PredictedLife = state.PredictedLife * 0.6
	state.Timestamp = time.Now()

	e.db.Create(state)
	e.cache[machineID] = state

	return state
}
