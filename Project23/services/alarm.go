package services

import (
	"fmt"
	"log"
	"signal-monitor/models"
	"time"
)

func formatFloat(f float64) string {
	return fmt.Sprintf("%.2f", f)
}

type AlarmService struct {
	ticker    *time.Ticker
	wsManager *WebSocketManager
}

func NewAlarmService() *AlarmService {
	return &AlarmService{}
}

func (as *AlarmService) Start() {
	as.ticker = time.NewTicker(2 * time.Second)
	go func() {
		for range as.ticker.C {
			as.checkAlarms()
		}
	}()
}

func (as *AlarmService) checkAlarms() {
	devices, err := models.GetAllSignalDevices()
	if err != nil {
		log.Printf("Failed to get signal devices: %v", err)
		return
	}

	for _, dev := range devices {
		dataList, err := models.GetSignalDataByDevice(dev.ID, 3)
		if err != nil || len(dataList) == 0 {
			continue
		}

		latestData := dataList[0]

		if latestData.Voltage < 95 || latestData.Voltage > 130 {
			as.createAlarm(dev.ID, "voltage_anomaly", "warning",
				"设备电压异常: "+formatFloat(latestData.Voltage)+"V")
		}

		if latestData.SignalStrength < 60 {
			as.createAlarm(dev.ID, "signal_low", "warning",
				"信号强度过低: "+formatFloat(latestData.SignalStrength)+"%")
		}

		if latestData.SignalStrength < 30 {
			as.createAlarm(dev.ID, "signal_loss", "critical",
				"信号丢失: "+formatFloat(latestData.SignalStrength)+"%")
		}

		if latestData.Temperature > 60 {
			as.createAlarm(dev.ID, "temperature_high", "warning",
				"设备温度过高: "+formatFloat(latestData.Temperature)+"°C")
		}

		if latestData.Temperature > 80 {
			as.createAlarm(dev.ID, "temperature_critical", "critical",
				"设备温度危险: "+formatFloat(latestData.Temperature)+"°C")
		}

		if latestData.Status == "fault" {
			as.createAlarm(dev.ID, "device_fault", "critical",
				"设备故障: "+dev.Name)
		}
	}

	switches, err := models.GetAllSwitchMachines()
	if err != nil {
		log.Printf("Failed to get switch machines: %v", err)
		return
	}

	for _, sw := range switches {
		if sw.MotorCurrent > 16 {
			as.createAlarm(sw.ID, "motor_overcurrent", "warning",
				"转辙机电机电流过高: "+formatFloat(sw.MotorCurrent)+"A")
		}

		if sw.ActionTime > 1.2 {
			as.createAlarm(sw.ID, "action_slow", "warning",
				"转辙机动作缓慢: "+formatFloat(sw.ActionTime)+"s")
		}

		if sw.Status == "fault" {
			as.createAlarm(sw.ID, "switch_fault", "critical",
				"转辙机故障: "+sw.Name)
		}
	}

	tracks, err := models.GetAllTrackCircuits()
	if err != nil {
		log.Printf("Failed to get track circuits: %v", err)
		return
	}

	for _, tc := range tracks {
		if tc.Voltage < 8 {
			as.createAlarm(tc.ID, "track_voltage_low", "warning",
				"轨道电路电压过低: "+formatFloat(tc.Voltage)+"V")
		}

		if tc.Status == "fault" {
			as.createAlarm(tc.ID, "track_fault", "critical",
				"轨道电路故障: "+tc.Name)
		}
	}
}

func (as *AlarmService) createAlarm(deviceID, alarmType, severity, message string) {
	activeAlarms, err := models.GetActiveAlarms()
	if err != nil {
		return
	}

	for _, alarm := range activeAlarms {
		if alarm.DeviceID == deviceID && alarm.AlarmType == alarmType && !alarm.Resolved {
			return
		}
	}

	id, err := models.InsertAlarm(deviceID, alarmType, severity, message)
	if err != nil {
		log.Printf("Failed to insert alarm: %v", err)
		return
	}

	log.Printf("New alarm created: ID=%d, Device=%s, Type=%s, Severity=%s",
		id, deviceID, alarmType, severity)

	if as.wsManager != nil {
		alarmData := map[string]interface{}{
			"id":         id,
			"device_id":  deviceID,
			"alarm_type": alarmType,
			"severity":   severity,
			"message":    message,
		}
		as.wsManager.SendMessage("new_alarm", alarmData)
	}
}

func (as *AlarmService) SetWebSocketManager(wsm *WebSocketManager) {
	as.wsManager = wsm
}
