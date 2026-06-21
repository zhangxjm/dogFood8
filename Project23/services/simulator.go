package services

import (
	"math/rand"
	"signal-monitor/models"
	"sync"
	"time"
)

type DataSimulator struct {
	mu          sync.RWMutex
	signalData  map[string]models.SignalData
	switchData  map[string]models.SwitchMachine
	trackData   map[string]models.TrackCircuit
	ticker      *time.Ticker
	anomalyFlag map[string]bool
}

func NewDataSimulator() *DataSimulator {
	ds := &DataSimulator{
		signalData:  make(map[string]models.SignalData),
		switchData:  make(map[string]models.SwitchMachine),
		trackData:   make(map[string]models.TrackCircuit),
		anomalyFlag: make(map[string]bool),
	}
	return ds
}

func (ds *DataSimulator) Start() {
	ds.loadInitialData()
	ds.ticker = time.NewTicker(1 * time.Second)
	go func() {
		for range ds.ticker.C {
			ds.simulateData()
		}
	}()
}

func (ds *DataSimulator) loadInitialData() {
	devices, _ := models.GetAllSignalDevices()
	for _, dev := range devices {
		ds.signalData[dev.ID] = models.SignalData{
			DeviceID:       dev.ID,
			Voltage:        110.0,
			Current:        2.5,
			Temperature:    25.0,
			SignalStrength: 90.0,
			Status:         "normal",
			Timestamp:      time.Now(),
		}
		ds.anomalyFlag[dev.ID] = false
	}

	switches, _ := models.GetAllSwitchMachines()
	for _, sw := range switches {
		ds.switchData[sw.ID] = sw
	}

	tracks, _ := models.GetAllTrackCircuits()
	for _, tc := range tracks {
		ds.trackData[tc.ID] = tc
	}
}

func (ds *DataSimulator) simulateData() {
	ds.mu.Lock()
	defer ds.mu.Unlock()

	now := time.Now()

	for id, data := range ds.signalData {
		voltageBase := 110.0
		currentBase := 2.5
		tempBase := 25.0
		sigBase := 90.0

		voltageBase += rand.Float64()*2 - 1
		currentBase += rand.Float64()*0.2 - 0.1
		tempBase += rand.Float64()*1 - 0.5
		sigBase += rand.Float64()*2 - 1

		if ds.anomalyFlag[id] {
			voltageBase -= 15 + rand.Float64()*5
			sigBase -= 30 + rand.Float64()*10
			data.Status = "fault"
		} else if rand.Float64() < 0.03 {
			ds.anomalyFlag[id] = true
			go ds.scheduleRecovery(id)
			data.Status = "warning"
		} else {
			data.Status = "normal"
		}

		data.Voltage = voltageBase
		data.Current = currentBase
		data.Temperature = tempBase
		data.SignalStrength = sigBase
		data.Timestamp = now
		data.WaveformData = generateWaveformString()
		ds.signalData[id] = data

		models.InsertSignalData(data)
		models.UpdateSignalDeviceStatus(id, data.Status)
	}

	for id, sw := range ds.switchData {
		if rand.Float64() < 0.01 {
			if sw.Position == "normal" {
				sw.Position = "reverse"
			} else {
				sw.Position = "normal"
			}
			sw.ActionTime = 0.6 + rand.Float64()*0.4
		}

		sw.MotorCurrent = 12.0 + rand.Float64()*2 - 1
		if ds.anomalyFlag[id] {
			sw.Status = "fault"
			sw.MotorCurrent = 18.0 + rand.Float64()*2
		} else if rand.Float64() < 0.02 {
			sw.Status = "warning"
		} else {
			sw.Status = "normal"
		}
		sw.LastUpdate = now
		ds.switchData[id] = sw

		models.UpdateSwitchMachine(id, sw.Position, sw.Status, sw.MotorCurrent, sw.ActionTime)
	}

	for id, tc := range ds.trackData {
		if rand.Float64() < 0.02 {
			tc.Occupied = !tc.Occupied
		}

		tc.Voltage = 12.0 + rand.Float64()*1 - 0.5
		tc.Frequency = 50.0 + rand.Float64()*2 - 1

		if tc.Occupied {
			tc.Voltage -= 3
		}

		if ds.anomalyFlag[id] {
			tc.Status = "fault"
		} else if rand.Float64() < 0.02 {
			tc.Status = "warning"
		} else {
			tc.Status = "normal"
		}
		tc.LastUpdate = now
		ds.trackData[id] = tc

		models.UpdateTrackCircuit(id, tc.Status, tc.Occupied, tc.Voltage, tc.Frequency)
	}
}

func (ds *DataSimulator) scheduleRecovery(deviceID string) {
	time.Sleep(time.Duration(5+rand.Intn(10)) * time.Second)
	ds.mu.Lock()
	defer ds.mu.Unlock()
	ds.anomalyFlag[deviceID] = false
}

func (ds *DataSimulator) GetAllSignalData() map[string]models.SignalData {
	ds.mu.RLock()
	defer ds.mu.RUnlock()
	result := make(map[string]models.SignalData)
	for k, v := range ds.signalData {
		result[k] = v
	}
	return result
}

func (ds *DataSimulator) GetAllSwitchData() map[string]models.SwitchMachine {
	ds.mu.RLock()
	defer ds.mu.RUnlock()
	result := make(map[string]models.SwitchMachine)
	for k, v := range ds.switchData {
		result[k] = v
	}
	return result
}

func (ds *DataSimulator) GetAllTrackData() map[string]models.TrackCircuit {
	ds.mu.RLock()
	defer ds.mu.RUnlock()
	result := make(map[string]models.TrackCircuit)
	for k, v := range ds.trackData {
		result[k] = v
	}
	return result
}

func generateWaveformString() string {
	result := "["
	for i := 0; i < 50; i++ {
		if i > 0 {
			result += ","
		}
		base := 50.0
		noise := rand.Float64() * 3
		sine := 5.0 * float64(i) / 50.0
		result += formatFloat(base + noise + sine)
	}
	result += "]"
	return result
}
