package models

import (
	"database/sql"
	"fmt"
	"math/rand"
	"time"
)

type Line struct {
	ID        int       `json:"id"`
	Name      string    `json:"name"`
	LineType  string    `json:"line_type"`
	Color     string    `json:"color"`
	GeoJSON   string    `json:"geojson,omitempty"`
	CreatedAt time.Time `json:"created_at"`
}

type SignalDevice struct {
	ID         string    `json:"id"`
	Name       string    `json:"name"`
	DeviceType string    `json:"device_type"`
	LineID     int       `json:"line_id"`
	Location   string    `json:"location"`
	Latitude   float64   `json:"latitude"`
	Longitude  float64   `json:"longitude"`
	Status     string    `json:"status"`
	LastUpdate time.Time `json:"last_update"`
}

type SignalData struct {
	ID             int       `json:"id"`
	DeviceID       string    `json:"device_id"`
	Timestamp      time.Time `json:"timestamp"`
	Voltage        float64   `json:"voltage"`
	Current        float64   `json:"current"`
	Temperature    float64   `json:"temperature"`
	SignalStrength float64   `json:"signal_strength"`
	Status         string    `json:"status"`
	WaveformData   string    `json:"waveform_data,omitempty"`
}

type Alarm struct {
	ID             int       `json:"id"`
	DeviceID       string    `json:"device_id"`
	AlarmType      string    `json:"alarm_type"`
	Severity       string    `json:"severity"`
	Message        string    `json:"message"`
	Timestamp      time.Time `json:"timestamp"`
	Acknowledged   bool      `json:"acknowledged"`
	AcknowledgedAt time.Time `json:"acknowledged_at,omitempty"`
	AcknowledgedBy string    `json:"acknowledged_by,omitempty"`
	Resolved       bool      `json:"resolved"`
	ResolvedAt     time.Time `json:"resolved_at,omitempty"`
}

type SwitchMachine struct {
	ID           string    `json:"id"`
	Name         string    `json:"name"`
	LineID       int       `json:"line_id"`
	Location     string    `json:"location"`
	Latitude     float64   `json:"latitude"`
	Longitude    float64   `json:"longitude"`
	Position     string    `json:"position"`
	Status       string    `json:"status"`
	MotorCurrent float64   `json:"motor_current"`
	ActionTime   float64   `json:"action_time"`
	LastUpdate   time.Time `json:"last_update"`
}

type TrackCircuit struct {
	ID         string    `json:"id"`
	Name       string    `json:"name"`
	LineID     int       `json:"line_id"`
	Location   string    `json:"location"`
	Latitude   float64   `json:"latitude"`
	Longitude  float64   `json:"longitude"`
	Status     string    `json:"status"`
	Occupied   bool      `json:"occupied"`
	Voltage    float64   `json:"voltage"`
	Frequency  float64   `json:"frequency"`
	LastUpdate time.Time `json:"last_update"`
}

func SeedInitialData() error {
	var count int
	err := DB.QueryRow("SELECT COUNT(*) FROM lines").Scan(&count)
	if err != nil {
		return err
	}
	if count > 0 {
		return nil
	}

	_, err = DB.Exec("PRAGMA foreign_keys = OFF")
	if err != nil {
		return err
	}
	defer DB.Exec("PRAGMA foreign_keys = ON")

	lines := []struct {
		name     string
		lineType string
		color    string
	}{
		{"1号线", "metro", "#E53935"},
		{"2号线", "metro", "#1E88E5"},
		{"3号线", "metro", "#43A047"},
		{"高铁A线", "highspeed", "#FF6F00"},
	}

	lineIDs := make(map[string]int64)
	for _, line := range lines {
		geojson := generateLineGeoJSON(line.name)
		result, err := DB.Exec(
			"INSERT INTO lines (name, line_type, color, geojson) VALUES (?, ?, ?, ?)",
			line.name, line.lineType, line.color, geojson,
		)
		if err != nil {
			return err
		}
		id, _ := result.LastInsertId()
		lineIDs[line.name] = id
	}

	signalDevices := []struct {
		id         string
		name       string
		deviceType string
		lineName   string
		location   string
		lat        float64
		lng        float64
	}{
		{"SIG-001", "信号机S1", "signal", "1号线", "北京站", 39.9042, 116.4074},
		{"SIG-002", "信号机S2", "signal", "1号线", "建国门", 39.9087, 116.4351},
		{"SIG-003", "信号机S3", "signal", "1号线", "国贸站", 39.9087, 116.4603},
		{"SIG-004", "信号机S4", "signal", "1号线", "大望路", 39.9088, 116.4728},
		{"SIG-005", "信号机S5", "signal", "1号线", "四惠站", 39.9076, 116.4957},
		{"SIG-006", "信号机S6", "signal", "2号线", "西直门", 39.9406, 116.3555},
		{"SIG-007", "信号机S7", "signal", "2号线", "车公庄", 39.9335, 116.3683},
		{"SIG-008", "信号机S8", "signal", "2号线", "复兴门", 39.9076, 116.3664},
		{"SIG-009", "信号机S9", "signal", "3号线", "海淀黄庄", 39.9762, 116.3212},
		{"SIG-010", "信号机S10", "signal", "3号线", "中关村", 39.9831, 116.3160},
		{"HSIG-001", "高铁信号机H1", "highspeed_signal", "高铁A线", "北京南站", 39.8652, 116.3786},
		{"HSIG-002", "高铁信号机H2", "highspeed_signal", "高铁A线", "天津站", 39.1257, 117.2008},
	}

	for _, dev := range signalDevices {
		lineID := lineIDs[dev.lineName]
		_, err := DB.Exec(
			"INSERT INTO signal_devices (id, name, device_type, line_id, location, latitude, longitude, status, last_update) VALUES (?, ?, ?, ?, ?, ?, ?, 'normal', datetime('now'))",
			dev.id, dev.name, dev.deviceType, lineID, dev.location, dev.lat, dev.lng,
		)
		if err != nil {
			return err
		}
	}

	switchMachines := []struct {
		id       string
		name     string
		lineName string
		location string
		lat      float64
		lng      float64
	}{
		{"SW-001", "转辙机1号", "1号线", "北京站", 39.9042, 116.4074},
		{"SW-002", "转辙机2号", "1号线", "建国门", 39.9087, 116.4351},
		{"SW-003", "转辙机3号", "1号线", "国贸站", 39.9087, 116.4603},
		{"SW-004", "转辙机4号", "2号线", "西直门", 39.9406, 116.3555},
		{"SW-005", "转辙机5号", "2号线", "复兴门", 39.9076, 116.3664},
		{"SW-006", "转辙机6号", "3号线", "海淀黄庄", 39.9762, 116.3212},
		{"HSW-001", "高铁转辙机H1", "高铁A线", "北京南站", 39.8652, 116.3786},
		{"HSW-002", "高铁转辙机H2", "高铁A线", "天津站", 39.1257, 117.2008},
	}

	for _, sw := range switchMachines {
		lineID := lineIDs[sw.lineName]
		_, err := DB.Exec(
			"INSERT INTO switch_machines (id, name, line_id, location, latitude, longitude, position, status, motor_current, action_time, last_update) VALUES (?, ?, ?, ?, ?, ?, 'normal', 'normal', 12.5, 0.8, datetime('now'))",
			sw.id, sw.name, lineID, sw.location, sw.lat, sw.lng,
		)
		if err != nil {
			return err
		}
	}

	trackCircuits := []struct {
		id       string
		name     string
		lineName string
		location string
		lat      float64
		lng      float64
	}{
		{"TC-001", "轨道电路1G", "1号线", "北京站-建国门", 39.9065, 116.4212},
		{"TC-002", "轨道电路2G", "1号线", "建国门-国贸", 39.9087, 116.4477},
		{"TC-003", "轨道电路3G", "1号线", "国贸-大望路", 39.9088, 116.4665},
		{"TC-004", "轨道电路4G", "1号线", "大望路-四惠", 39.9082, 116.4842},
		{"TC-005", "轨道电路5G", "2号线", "西直门-车公庄", 39.9371, 116.3619},
		{"TC-006", "轨道电路6G", "2号线", "车公庄-复兴门", 39.9205, 116.3673},
		{"TC-007", "轨道电路7G", "3号线", "海淀黄庄-中关村", 39.9796, 116.3186},
		{"TC-008", "轨道电路8G", "高铁A线", "北京南站-天津站", 39.4955, 116.7897},
	}

	for _, tc := range trackCircuits {
		lineID := lineIDs[tc.lineName]
		_, err := DB.Exec(
			"INSERT INTO track_circuits (id, name, line_id, location, latitude, longitude, status, occupied, voltage, frequency, last_update) VALUES (?, ?, ?, ?, ?, ?, 'normal', 0, 12.0, 50.0, datetime('now'))",
			tc.id, tc.name, lineID, tc.location, tc.lat, tc.lng,
		)
		if err != nil {
			return err
		}
	}

	now := time.Now()
	for i := 0; i < 100; i++ {
		for _, dev := range signalDevices {
			timestamp := now.Add(time.Duration(-100+i) * time.Second)
			voltage := 110 + rand.Float64()*10 - 5
			current := 2 + rand.Float64()*1 - 0.5
			temp := 25 + rand.Float64()*10 - 5
			sigStr := 85 + rand.Float64()*15 - 7.5

			status := "normal"
			if rand.Float64() < 0.02 {
				status = "warning"
			}

			waveform := generateWaveformData()

			_, err := DB.Exec(
				"INSERT INTO signal_data (device_id, timestamp, voltage, current, temperature, signal_strength, status, waveform_data) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
				dev.id, timestamp, voltage, current, temp, sigStr, status, waveform,
			)
			if err != nil {
				return err
			}
		}
	}

	initialAlarms := []struct {
		deviceID  string
		alarmType string
		severity  string
		message   string
	}{
		{"SIG-003", "voltage_anomaly", "warning", "信号机S3电压波动异常"},
		{"SIG-007", "signal_loss", "critical", "信号机S7信号丢失"},
		{"SW-002", "motor_overcurrent", "warning", "转辙机2号电机电流偏高"},
	}

	for _, alarm := range initialAlarms {
		timestamp := now.Add(time.Duration(-rand.Intn(3600)) * time.Second)
		_, err := DB.Exec(
			"INSERT INTO alarms (device_id, alarm_type, severity, message, timestamp) VALUES (?, ?, ?, ?, ?)",
			alarm.deviceID, alarm.alarmType, alarm.severity, alarm.message, timestamp,
		)
		if err != nil {
			return err
		}
	}

	return nil
}

func generateLineGeoJSON(lineName string) string {
	baseCoords := map[string][][]float64{
		"1号线": {
			{116.4074, 39.9042},
			{116.4351, 39.9087},
			{116.4603, 39.9087},
			{116.4728, 39.9088},
			{116.4957, 39.9076},
		},
		"2号线": {
			{116.3555, 39.9406},
			{116.3683, 39.9335},
			{116.3664, 39.9076},
		},
		"3号线": {
			{116.3212, 39.9762},
			{116.3160, 39.9831},
		},
		"高铁A线": {
			{116.3786, 39.8652},
			{117.2008, 39.1257},
		},
	}

	coords, ok := baseCoords[lineName]
	if !ok {
		coords = [][]float64{{116.4, 39.9}, {116.5, 39.9}}
	}

	geojson := fmt.Sprintf(`{"type":"LineString","coordinates":[`)
	for i, coord := range coords {
		if i > 0 {
			geojson += ","
		}
		geojson += fmt.Sprintf("[%f,%f]", coord[0], coord[1])
	}
	geojson += "]}"
	return geojson
}

func generateWaveformData() string {
	var data []float64
	for i := 0; i < 100; i++ {
		base := 50.0
		noise := rand.Float64() * 4
		sine := 3.0 * float64(i) / 100.0
		data = append(data, base+noise+sine)
	}
	result := "["
	for i, v := range data {
		if i > 0 {
			result += ","
		}
		result += fmt.Sprintf("%.2f", v)
	}
	result += "]"
	return result
}

func GetAllLines() ([]Line, error) {
	rows, err := DB.Query("SELECT id, name, line_type, color, geojson, created_at FROM lines ORDER BY id")
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var lines []Line
	for rows.Next() {
		var line Line
		var geojson sql.NullString
		err := rows.Scan(&line.ID, &line.Name, &line.LineType, &line.Color, &geojson, &line.CreatedAt)
		if err != nil {
			return nil, err
		}
		if geojson.Valid {
			line.GeoJSON = geojson.String
		}
		lines = append(lines, line)
	}
	return lines, nil
}

func GetAllSignalDevices() ([]SignalDevice, error) {
	rows, err := DB.Query("SELECT id, name, device_type, line_id, location, latitude, longitude, status, last_update FROM signal_devices ORDER BY id")
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var devices []SignalDevice
	for rows.Next() {
		var dev SignalDevice
		err := rows.Scan(&dev.ID, &dev.Name, &dev.DeviceType, &dev.LineID, &dev.Location, &dev.Latitude, &dev.Longitude, &dev.Status, &dev.LastUpdate)
		if err != nil {
			return nil, err
		}
		devices = append(devices, dev)
	}
	return devices, nil
}

func GetAllSwitchMachines() ([]SwitchMachine, error) {
	rows, err := DB.Query("SELECT id, name, line_id, location, latitude, longitude, position, status, motor_current, action_time, last_update FROM switch_machines ORDER BY id")
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var machines []SwitchMachine
	for rows.Next() {
		var sm SwitchMachine
		err := rows.Scan(&sm.ID, &sm.Name, &sm.LineID, &sm.Location, &sm.Latitude, &sm.Longitude, &sm.Position, &sm.Status, &sm.MotorCurrent, &sm.ActionTime, &sm.LastUpdate)
		if err != nil {
			return nil, err
		}
		machines = append(machines, sm)
	}
	return machines, nil
}

func GetAllTrackCircuits() ([]TrackCircuit, error) {
	rows, err := DB.Query("SELECT id, name, line_id, location, latitude, longitude, status, occupied, voltage, frequency, last_update FROM track_circuits ORDER BY id")
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var circuits []TrackCircuit
	for rows.Next() {
		var tc TrackCircuit
		var occupied int
		err := rows.Scan(&tc.ID, &tc.Name, &tc.LineID, &tc.Location, &tc.Latitude, &tc.Longitude, &tc.Status, &occupied, &tc.Voltage, &tc.Frequency, &tc.LastUpdate)
		if err != nil {
			return nil, err
		}
		tc.Occupied = occupied == 1
		circuits = append(circuits, tc)
	}
	return circuits, nil
}

func GetSignalDataByDevice(deviceID string, limit int) ([]SignalData, error) {
	if limit <= 0 {
		limit = 100
	}
	rows, err := DB.Query(
		"SELECT id, device_id, timestamp, voltage, current, temperature, signal_strength, status, waveform_data FROM signal_data WHERE device_id = ? ORDER BY timestamp DESC LIMIT ?",
		deviceID, limit,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var data []SignalData
	for rows.Next() {
		var d SignalData
		var waveform sql.NullString
		err := rows.Scan(&d.ID, &d.DeviceID, &d.Timestamp, &d.Voltage, &d.Current, &d.Temperature, &d.SignalStrength, &d.Status, &waveform)
		if err != nil {
			return nil, err
		}
		if waveform.Valid {
			d.WaveformData = waveform.String
		}
		data = append(data, d)
	}
	return data, nil
}

func GetActiveAlarms() ([]Alarm, error) {
	rows, err := DB.Query(
		"SELECT id, device_id, alarm_type, severity, message, timestamp, acknowledged, acknowledged_at, acknowledged_by, resolved, resolved_at FROM alarms WHERE resolved = 0 ORDER BY timestamp DESC",
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var alarms []Alarm
	for rows.Next() {
		var a Alarm
		var ackAt, resAt sql.NullTime
		var ackBy sql.NullString
		var ack, res int
		err := rows.Scan(&a.ID, &a.DeviceID, &a.AlarmType, &a.Severity, &a.Message, &a.Timestamp, &ack, &ackAt, &ackBy, &res, &resAt)
		if err != nil {
			return nil, err
		}
		a.Acknowledged = ack == 1
		a.Resolved = res == 1
		if ackAt.Valid {
			a.AcknowledgedAt = ackAt.Time
		}
		if resAt.Valid {
			a.ResolvedAt = resAt.Time
		}
		if ackBy.Valid {
			a.AcknowledgedBy = ackBy.String
		}
		alarms = append(alarms, a)
	}
	return alarms, nil
}

func GetAllAlarms(limit int) ([]Alarm, error) {
	if limit <= 0 {
		limit = 100
	}
	rows, err := DB.Query(
		"SELECT id, device_id, alarm_type, severity, message, timestamp, acknowledged, acknowledged_at, acknowledged_by, resolved, resolved_at FROM alarms ORDER BY timestamp DESC LIMIT ?",
		limit,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var alarms []Alarm
	for rows.Next() {
		var a Alarm
		var ackAt, resAt sql.NullTime
		var ackBy sql.NullString
		var ack, res int
		err := rows.Scan(&a.ID, &a.DeviceID, &a.AlarmType, &a.Severity, &a.Message, &a.Timestamp, &ack, &ackAt, &ackBy, &res, &resAt)
		if err != nil {
			return nil, err
		}
		a.Acknowledged = ack == 1
		a.Resolved = res == 1
		if ackAt.Valid {
			a.AcknowledgedAt = ackAt.Time
		}
		if resAt.Valid {
			a.ResolvedAt = resAt.Time
		}
		if ackBy.Valid {
			a.AcknowledgedBy = ackBy.String
		}
		alarms = append(alarms, a)
	}
	return alarms, nil
}

func AcknowledgeAlarm(alarmID int, acknowledgedBy string) error {
	_, err := DB.Exec(
		"UPDATE alarms SET acknowledged = 1, acknowledged_at = datetime('now'), acknowledged_by = ? WHERE id = ?",
		acknowledgedBy, alarmID,
	)
	return err
}

func InsertAlarm(deviceID, alarmType, severity, message string) (int64, error) {
	result, err := DB.Exec(
		"INSERT INTO alarms (device_id, alarm_type, severity, message) VALUES (?, ?, ?, ?)",
		deviceID, alarmType, severity, message,
	)
	if err != nil {
		return 0, err
	}
	return result.LastInsertId()
}

func InsertSignalData(data SignalData) (int64, error) {
	result, err := DB.Exec(
		"INSERT INTO signal_data (device_id, voltage, current, temperature, signal_strength, status, waveform_data) VALUES (?, ?, ?, ?, ?, ?, ?)",
		data.DeviceID, data.Voltage, data.Current, data.Temperature, data.SignalStrength, data.Status, data.WaveformData,
	)
	if err != nil {
		return 0, err
	}
	return result.LastInsertId()
}

func UpdateSignalDeviceStatus(deviceID, status string) error {
	_, err := DB.Exec(
		"UPDATE signal_devices SET status = ?, last_update = datetime('now') WHERE id = ?",
		status, deviceID,
	)
	return err
}

func UpdateSwitchMachine(id string, position, status string, motorCurrent, actionTime float64) error {
	_, err := DB.Exec(
		"UPDATE switch_machines SET position = ?, status = ?, motor_current = ?, action_time = ?, last_update = datetime('now') WHERE id = ?",
		position, status, motorCurrent, actionTime, id,
	)
	return err
}

func UpdateTrackCircuit(id string, status string, occupied bool, voltage, frequency float64) error {
	occ := 0
	if occupied {
		occ = 1
	}
	_, err := DB.Exec(
		"UPDATE track_circuits SET status = ?, occupied = ?, voltage = ?, frequency = ?, last_update = datetime('now') WHERE id = ?",
		status, occ, voltage, frequency, id,
	)
	return err
}
