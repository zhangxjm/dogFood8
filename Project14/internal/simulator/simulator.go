package simulator

import (
	"log"
	"math"
	"math/rand"
	"time"

	"digital-twin/internal/api"
	"digital-twin/internal/model"
	"gorm.io/gorm"
)

type Simulator struct {
	db       *gorm.DB
	handler  *api.Handler
	interval time.Duration
	stopCh   chan struct{}
	machines []model.Machine
}

func NewSimulator(db *gorm.DB, handler *api.Handler, intervalSec int) *Simulator {
	return &Simulator{
		db:       db,
		handler:  handler,
		interval: time.Duration(intervalSec) * time.Second,
		stopCh:   make(chan struct{}),
	}
}

func (s *Simulator) Start() {
	s.db.Find(&s.machines)
	if len(s.machines) == 0 {
		log.Println("[Simulator] no machines found, skipping simulation")
		return
	}

	log.Printf("[Simulator] started with %d machines, interval: %v", len(s.machines), s.interval)

	go s.run()
}

func (s *Simulator) Stop() {
	close(s.stopCh)
}

func (s *Simulator) run() {
	ticker := time.NewTicker(s.interval)
	defer ticker.Stop()

	for {
		select {
		case <-s.stopCh:
			log.Println("[Simulator] stopped")
			return
		case <-ticker.C:
			s.simulateAll()
		}
	}
}

func (s *Simulator) simulateAll() {
	s.db.Find(&s.machines)

	for _, m := range s.machines {
		if m.Status != model.MachineStatusRunning {
			continue
		}
		s.simulateMachine(m)
	}
}

func (s *Simulator) simulateMachine(m model.Machine) {
	now := time.Now()

	param := s.generateParameter(m)
	param.Timestamp = now
	s.handler.ProcessDataHandler(param)

	if now.Second()%10 == 0 {
		wear := s.generateToolWear(m)
		wear.Timestamp = now
		s.handler.ProcessToolWearHandler(wear)
	}

	if now.Second()%15 == 0 {
		precision := s.generatePrecision(m)
		precision.Timestamp = now
		s.handler.ProcessPrecisionHandler(precision)
	}
}

func (s *Simulator) generateParameter(m model.Machine) *model.MachineParameter {
	r := rand.Float64()

	baseSpindleSpeed := m.SpindleSpeedMax * 0.7
	baseTemp := 45.0
	baseVibration := 2.5
	basePower := 7.5
	baseCoolantTemp := 28.0
	baseCoolantPressure := 4.0
	baseFeedRate := m.FeedRateMax * 0.6
	baseLoad := 55.0

	faultChance := r
	if faultChance > 0.92 {
		baseTemp += rand.Float64() * 30
		baseVibration += rand.Float64() * 6
		basePower += rand.Float64() * 8
		baseLoad += rand.Float64() * 30
	} else if faultChance > 0.8 {
		baseTemp += rand.Float64() * 15
		baseVibration += rand.Float64() * 3
		baseLoad += rand.Float64() * 15
	}

	spindleSpeed := baseSpindleSpeed + rand.Float64()*m.SpindleSpeedMax*0.2 - m.SpindleSpeedMax*0.1
	temperature := baseTemp + rand.Float64()*10 - 5 + math.Sin(float64(time.Now().Unix())*0.01)*5
	vibration := baseVibration + rand.Float64()*2 - 1
	power := basePower + rand.Float64()*3 - 1.5
	coolantTemp := baseCoolantTemp + rand.Float64()*6 - 3
	coolantPressure := baseCoolantPressure + rand.Float64()*1 - 0.5
	feedRate := baseFeedRate + rand.Float64()*m.FeedRateMax*0.1 - m.FeedRateMax*0.05
	loadPercent := baseLoad + rand.Float64()*20 - 10

	if spindleSpeed < 0 {
		spindleSpeed = 100
	}
	if temperature < 20 {
		temperature = 20
	}
	if vibration < 0.1 {
		vibration = 0.1
	}
	if power < 1 {
		power = 1
	}
	if coolantTemp < 15 {
		coolantTemp = 15
	}
	if coolantPressure < 0.5 {
		coolantPressure = 0.5
	}
	if feedRate < 50 {
		feedRate = 50
	}
	if loadPercent < 10 {
		loadPercent = 10
	}
	if loadPercent > 100 {
		loadPercent = 100
	}

	return &model.MachineParameter{
		MachineID:       m.ID,
		SpindleSpeed:    math.Round(spindleSpeed*100) / 100,
		Temperature:     math.Round(temperature*100) / 100,
		Vibration:       math.Round(vibration*100) / 100,
		Power:           math.Round(power*100) / 100,
		CoolantTemp:     math.Round(coolantTemp*100) / 100,
		CoolantPressure: math.Round(coolantPressure*100) / 100,
		FeedRate:        math.Round(feedRate*100) / 100,
		LoadPercent:     math.Round(loadPercent*100) / 100,
	}
}

func (s *Simulator) generateToolWear(m model.Machine) *model.ToolWear {
	tools := []struct {
		id   string
		name string
	}{
		{"T01", "Rough Turning Tool"},
		{"T02", "Finish Turning Tool"},
		{"T03", "Drill Bit"},
		{"T04", "Milling Cutter"},
		{"T05", "Boring Tool"},
	}

	tool := tools[rand.Intn(len(tools))]
	wearValue := rand.Float64() * 0.8
	wearLimit := 1.0

	var lastWear model.ToolWear
	if err := s.db.Where("machine_id = ? AND tool_id = ?", m.ID, tool.id).Order("timestamp DESC").First(&lastWear).Error; err == nil {
		wearValue = lastWear.WearValue + rand.Float64()*0.03
		if wearValue > wearLimit {
			wearValue = wearLimit
		}
	}

	status := model.ToolWearStatusGood
	if wearValue > 0.8 {
		status = model.ToolWearStatusCritical
	} else if wearValue > 0.6 {
		status = model.ToolWearStatusWarning
	}

	remainingLife := (wearLimit - wearValue) / wearLimit * 100
	if remainingLife < 0 {
		remainingLife = 0
	}

	return &model.ToolWear{
		MachineID:     m.ID,
		ToolID:        tool.id,
		ToolName:      tool.name,
		WearValue:     math.Round(wearValue*1000) / 1000,
		WearLimit:     wearLimit,
		RemainingLife: math.Round(remainingLife*100) / 100,
		Status:        status,
	}
}

func (s *Simulator) generatePrecision(m model.Machine) *model.MachiningPrecision {
	dimensionError := 0.01 + rand.Float64()*0.05
	roundnessError := 0.005 + rand.Float64()*0.02
	surfaceRoughness := 0.8 + rand.Float64()*1.5
	positionError := 0.005 + rand.Float64()*0.03

	var lastParam model.MachineParameter
	if err := s.db.Where("machine_id = ?", m.ID).Order("timestamp DESC").First(&lastParam).Error; err == nil {
		if lastParam.Vibration > 5 {
			dimensionError *= 1.5
			roundnessError *= 1.8
			surfaceRoughness *= 1.6
		}
		if lastParam.Temperature > 70 {
			dimensionError *= 1.3
			positionError *= 1.4
		}
	}

	overallScore := 100.0
	overallScore -= dimensionError * 500
	overallScore -= roundnessError * 1000
	overallScore -= (surfaceRoughness - 0.8) * 20
	overallScore -= positionError * 800

	if overallScore < 0 {
		overallScore = 0
	}
	if overallScore > 100 {
		overallScore = 100
	}

	return &model.MachiningPrecision{
		MachineID:        m.ID,
		DimensionError:   math.Round(dimensionError*1000) / 1000,
		RoundnessError:   math.Round(roundnessError*1000) / 1000,
		SurfaceRoughness: math.Round(surfaceRoughness*100) / 100,
		PositionError:    math.Round(positionError*1000) / 1000,
		OverallScore:     math.Round(overallScore*100) / 100,
	}
}
