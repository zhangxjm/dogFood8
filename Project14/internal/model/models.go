package model

import "time"

type MachineStatus string

const (
	MachineStatusRunning MachineStatus = "Running"
	MachineStatusStopped MachineStatus = "Stopped"
	MachineStatusWarning MachineStatus = "Warning"
	MachineStatusError   MachineStatus = "Error"
)

type Machine struct {
	ID             uint           `gorm:"primaryKey" json:"id"`
	Name           string         `gorm:"size:100;not null" json:"name"`
	Model          string         `gorm:"size:100" json:"model"`
	Status         MachineStatus  `gorm:"size:20;default:Stopped" json:"status"`
	Location       string         `gorm:"size:200" json:"location"`
	SpindleSpeedMax float64       `json:"spindle_speed_max"`
	FeedRateMax    float64        `json:"feed_rate_max"`
	CreatedAt      time.Time      `json:"created_at"`
	UpdatedAt      time.Time      `json:"updated_at"`
}

type MachineParameter struct {
	ID              uint      `gorm:"primaryKey" json:"id"`
	MachineID       uint      `gorm:"index;not null" json:"machine_id"`
	SpindleSpeed    float64   `json:"spindle_speed"`
	Temperature     float64   `json:"temperature"`
	Vibration       float64   `json:"vibration"`
	Power           float64   `json:"power"`
	CoolantTemp     float64   `json:"coolant_temp"`
	CoolantPressure float64   `json:"coolant_pressure"`
	FeedRate        float64   `json:"feed_rate"`
	LoadPercent     float64   `json:"load_percent"`
	Timestamp       time.Time `gorm:"index" json:"timestamp"`
}

type ToolWearStatus string

const (
	ToolWearStatusGood     ToolWearStatus = "Good"
	ToolWearStatusWarning  ToolWearStatus = "Warning"
	ToolWearStatusCritical ToolWearStatus = "Critical"
)

type ToolWear struct {
	ID            uint           `gorm:"primaryKey" json:"id"`
	MachineID     uint           `gorm:"index;not null" json:"machine_id"`
	ToolID        string         `gorm:"size:50;not null" json:"tool_id"`
	ToolName      string         `gorm:"size:100" json:"tool_name"`
	WearValue     float64        `json:"wear_value"`
	WearLimit     float64        `json:"wear_limit"`
	RemainingLife float64        `json:"remaining_life"`
	Status        ToolWearStatus `gorm:"size:20;default:Good" json:"status"`
	Timestamp     time.Time      `gorm:"index" json:"timestamp"`
}

type MachiningPrecision struct {
	ID               uint      `gorm:"primaryKey" json:"id"`
	MachineID        uint      `gorm:"index;not null" json:"machine_id"`
	DimensionError   float64   `json:"dimension_error"`
	RoundnessError   float64   `json:"roundness_error"`
	SurfaceRoughness float64   `json:"surface_roughness"`
	PositionError    float64   `json:"position_error"`
	OverallScore     float64   `json:"overall_score"`
	Timestamp        time.Time `gorm:"index" json:"timestamp"`
}

type DigitalTwinState struct {
	ID              uint      `gorm:"primaryKey" json:"id"`
	MachineID       uint      `gorm:"index;not null" json:"machine_id"`
	HealthScore     float64   `json:"health_score"`
	SimSpindleSpeed float64   `json:"sim_spindle_speed"`
	SimTemperature  float64   `json:"sim_temperature"`
	SimVibration    float64   `json:"sim_vibration"`
	SimPower        float64   `json:"sim_power"`
	PredictedLife   float64   `json:"predicted_life"`
	Status          string    `gorm:"size:20" json:"status"`
	Timestamp       time.Time `gorm:"index" json:"timestamp"`
}

type SeverityLevel string

const (
	SeverityLow      SeverityLevel = "Low"
	SeverityMedium   SeverityLevel = "Medium"
	SeverityHigh     SeverityLevel = "High"
	SeverityCritical SeverityLevel = "Critical"
)

type MaintenancePrediction struct {
	ID             uint           `gorm:"primaryKey" json:"id"`
	MachineID      uint           `gorm:"index;not null" json:"machine_id"`
	PredictionType string         `gorm:"size:100" json:"prediction_type"`
	HealthIndex    float64        `json:"health_index"`
	RemainingHours float64        `json:"remaining_hours"`
	Confidence     float64        `json:"confidence"`
	Suggestion     string         `gorm:"size:500" json:"suggestion"`
	Severity       SeverityLevel  `gorm:"size:20;default:Low" json:"severity"`
	Timestamp      time.Time      `gorm:"index" json:"timestamp"`
}

type ProcessOptimization struct {
	ID             uint      `gorm:"primaryKey" json:"id"`
	MachineID      uint      `gorm:"index;not null" json:"machine_id"`
	OptType        string    `gorm:"size:100" json:"opt_type"`
	CurrentValue   float64   `json:"current_value"`
	OptimizedValue float64   `json:"optimized_value"`
	Improvement    float64   `json:"improvement"`
	Description    string    `gorm:"size:500" json:"description"`
	Status         string    `gorm:"size:20" json:"status"`
	Timestamp      time.Time `gorm:"index" json:"timestamp"`
}

type FaultLevel string

const (
	FaultLevelInfo     FaultLevel = "Info"
	FaultLevelWarning  FaultLevel = "Warning"
	FaultLevelError    FaultLevel = "Error"
	FaultLevelCritical FaultLevel = "Critical"
)

type FaultDiagnosis struct {
	ID            uint      `gorm:"primaryKey" json:"id"`
	MachineID     uint      `gorm:"index;not null" json:"machine_id"`
	FaultCode     string    `gorm:"size:50" json:"fault_code"`
	FaultName     string    `gorm:"size:200" json:"fault_name"`
	FaultLevel    FaultLevel `gorm:"size:20;default:Info" json:"fault_level"`
	FaultDesc     string    `gorm:"size:500" json:"fault_desc"`
	PossibleCause string    `gorm:"size:500" json:"possible_cause"`
	Solution      string    `gorm:"size:500" json:"solution"`
	Timestamp     time.Time `gorm:"index" json:"timestamp"`
}

type AlertLevel string

const (
	AlertLevelInfo     AlertLevel = "Info"
	AlertLevelWarning  AlertLevel = "Warning"
	AlertLevelError    AlertLevel = "Error"
	AlertLevelCritical AlertLevel = "Critical"
)

type Alert struct {
	ID        uint       `gorm:"primaryKey" json:"id"`
	MachineID uint       `gorm:"index;not null" json:"machine_id"`
	AlertType string     `gorm:"size:100" json:"alert_type"`
	Level     AlertLevel `gorm:"size:20;default:Info" json:"level"`
	Message   string     `gorm:"size:500" json:"message"`
	IsRead    bool       `gorm:"default:false" json:"is_read"`
	Timestamp time.Time  `gorm:"index" json:"timestamp"`
}
