package api

import (
	"encoding/json"
	"html/template"
	"log"
	"net/http"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"time"

	"digital-twin/internal/config"
	"digital-twin/internal/diagnosis"
	"digital-twin/internal/maintenance"
	"digital-twin/internal/model"
	"digital-twin/internal/nats"
	"digital-twin/internal/optimization"
	"digital-twin/internal/twin"

	"github.com/gorilla/websocket"
	"gorm.io/gorm"
)

type Handler struct {
	db          *gorm.DB
	cfg         *config.Config
	natsClient  *nats.Client
	twinEngine  *twin.Engine
	maintEngine *maintenance.PredictiveEngine
	optEngine   *optimization.ProcessOptimizer
	diagEngine  *diagnosis.FaultDiagnoser
	wsClients   map[*websocket.Conn]bool
	wsUpgrader  websocket.Upgrader
	broadcast   chan interface{}
	wsMu        sync.RWMutex
}

func NewHandler(db *gorm.DB, cfg *config.Config, natsClient *nats.Client, twinEngine *twin.Engine, maintEngine *maintenance.PredictiveEngine, optEngine *optimization.ProcessOptimizer, diagEngine *diagnosis.FaultDiagnoser) *Handler {
	h := &Handler{
		db:          db,
		cfg:         cfg,
		natsClient:  natsClient,
		twinEngine:  twinEngine,
		maintEngine: maintEngine,
		optEngine:   optEngine,
		diagEngine:  diagEngine,
		wsClients:   make(map[*websocket.Conn]bool),
		wsUpgrader: websocket.Upgrader{
			CheckOrigin: func(r *http.Request) bool { return true },
		},
		broadcast: make(chan interface{}, 256),
	}
	go h.broadcastLoop()
	return h
}

func (h *Handler) Broadcast(data interface{}) {
	select {
	case h.broadcast <- data:
	default:
	}
}

func (h *Handler) broadcastLoop() {
	for data := range h.broadcast {
		h.wsMu.RLock()
		for client := range h.wsClients {
			err := client.WriteJSON(data)
			if err != nil {
				h.wsMu.RUnlock()
				h.wsMu.Lock()
				client.Close()
				delete(h.wsClients, client)
				h.wsMu.Unlock()
				h.wsMu.RLock()
			}
		}
		h.wsMu.RUnlock()
	}
}

func (h *Handler) HandleWebSocket(w http.ResponseWriter, r *http.Request) {
	conn, err := h.wsUpgrader.Upgrade(w, r, nil)
	if err != nil {
		return
	}
	h.wsMu.Lock()
	h.wsClients[conn] = true
	h.wsMu.Unlock()

	defer func() {
		h.wsMu.Lock()
		conn.Close()
		delete(h.wsClients, conn)
		h.wsMu.Unlock()
	}()

	for {
		_, _, err := conn.ReadMessage()
		if err != nil {
			break
		}
	}
}

func (h *Handler) jsonOK(w http.ResponseWriter, data interface{}) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]interface{}{"code": 0, "data": data})
}

func (h *Handler) jsonErr(w http.ResponseWriter, code int, message string) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(code)
	json.NewEncoder(w).Encode(map[string]interface{}{"code": 1, "message": message})
}

func (h *Handler) parseUintParam(s string) uint {
	v, _ := strconv.ParseUint(s, 10, 32)
	return uint(v)
}

func (h *Handler) GetDashboard(w http.ResponseWriter, r *http.Request) {
	var machineCount, runningCount, warningCount, errorCount, alertCount int64
	h.db.Model(&model.Machine{}).Count(&machineCount)
	h.db.Model(&model.Machine{}).Where("status = ?", "Running").Count(&runningCount)
	h.db.Model(&model.Machine{}).Where("status = ?", "Warning").Count(&warningCount)
	h.db.Model(&model.Machine{}).Where("status = ?", "Error").Count(&errorCount)
	h.db.Model(&model.Alert{}).Where("is_read = ?", false).Count(&alertCount)

	var machines []model.Machine
	h.db.Find(&machines)

	type MachineSummary struct {
		ID          uint    `json:"id"`
		Name        string  `json:"name"`
		Model       string  `json:"model"`
		Status      string  `json:"status"`
		HealthScore float64 `json:"health_score"`
	}

	summaries := make([]MachineSummary, 0)
	for _, m := range machines {
		summary := MachineSummary{ID: m.ID, Name: m.Name, Model: m.Model, Status: string(m.Status)}
		state := h.twinEngine.GetTwinState(m.ID)
		if state != nil {
			summary.HealthScore = state.HealthScore
		}
		summaries = append(summaries, summary)
	}

	h.jsonOK(w, map[string]interface{}{
		"machine_count": machineCount,
		"running_count": runningCount,
		"warning_count": warningCount,
		"error_count":   errorCount,
		"unread_alerts": alertCount,
		"machines":      summaries,
		"timestamp":     time.Now().Format("2006-01-02 15:04:05"),
	})
}

func (h *Handler) GetMachines(w http.ResponseWriter, r *http.Request) {
	var machines []model.Machine
	h.db.Find(&machines)
	h.jsonOK(w, machines)
}

func (h *Handler) GetMachine(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	var machine model.Machine
	if err := h.db.First(&machine, id).Error; err != nil {
		h.jsonErr(w, http.StatusNotFound, "设备未找到")
		return
	}
	h.jsonOK(w, machine)
}

func (h *Handler) GetParameters(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	limit := 50
	if l := r.URL.Query().Get("limit"); l != "" {
		limit, _ = strconv.Atoi(l)
	}
	var params []model.MachineParameter
	h.db.Where("machine_id = ?", id).Order("timestamp DESC").Limit(limit).Find(&params)
	h.jsonOK(w, params)
}

func (h *Handler) GetToolWears(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	var wears []model.ToolWear
	h.db.Where("machine_id = ?", id).Order("timestamp DESC").Limit(20).Find(&wears)
	h.jsonOK(w, wears)
}

func (h *Handler) GetPrecisions(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	var precisions []model.MachiningPrecision
	h.db.Where("machine_id = ?", id).Order("timestamp DESC").Limit(20).Find(&precisions)
	h.jsonOK(w, precisions)
}

func (h *Handler) GetTwinState(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	state := h.twinEngine.GetTwinState(h.parseUintParam(id))
	if state == nil {
		h.jsonErr(w, http.StatusNotFound, "孪生状态未找到")
		return
	}
	h.jsonOK(w, state)
}

func (h *Handler) GetTwinHistory(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	limit := 100
	if l := r.URL.Query().Get("limit"); l != "" {
		limit, _ = strconv.Atoi(l)
	}
	states := h.twinEngine.GetTwinHistory(h.parseUintParam(id), limit)
	h.jsonOK(w, states)
}

func (h *Handler) SimulateFault(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	faultType := r.URL.Query().Get("type")
	if faultType == "" {
		faultType = "overheat"
	}
	state := h.twinEngine.SimulateFault(h.parseUintParam(id), faultType)
	h.jsonOK(w, state)
}

func (h *Handler) GetPredictions(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	limit := 20
	if l := r.URL.Query().Get("limit"); l != "" {
		limit, _ = strconv.Atoi(l)
	}
	predictions := h.maintEngine.GetLatestPredictions(h.parseUintParam(id), limit)
	h.jsonOK(w, predictions)
}

func (h *Handler) GetOptimizations(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	limit := 20
	if l := r.URL.Query().Get("limit"); l != "" {
		limit, _ = strconv.Atoi(l)
	}
	opts := h.optEngine.GetLatestOptimizations(h.parseUintParam(id), limit)
	h.jsonOK(w, opts)
}

func (h *Handler) GetDiagnoses(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	limit := 20
	if l := r.URL.Query().Get("limit"); l != "" {
		limit, _ = strconv.Atoi(l)
	}
	faults := h.diagEngine.GetFaultHistory(h.parseUintParam(id), limit)
	h.jsonOK(w, faults)
}

func (h *Handler) GetActiveFaults(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	faults := h.diagEngine.GetActiveFaults(h.parseUintParam(id))
	h.jsonOK(w, faults)
}

func (h *Handler) GetAlerts(w http.ResponseWriter, r *http.Request) {
	var alerts []model.Alert
	limit := 50
	if l := r.URL.Query().Get("limit"); l != "" {
		limit, _ = strconv.Atoi(l)
	}
	h.db.Order("timestamp DESC").Limit(limit).Find(&alerts)
	h.jsonOK(w, alerts)
}

func (h *Handler) ReadAlert(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("alertId")
	h.db.Model(&model.Alert{}).Where("id = ?", id).Update("is_read", true)
	h.jsonOK(w, map[string]string{"message": "已标记为已读"})
}

func (h *Handler) ProcessDataHandler(param *model.MachineParameter) {
	twinState := h.twinEngine.UpdateTwinState(param)

	var precision model.MachiningPrecision
	h.db.Where("machine_id = ?", param.MachineID).Order("timestamp DESC").First(&precision)

	_ = h.maintEngine.Analyze(param.MachineID, param, twinState)

	var precPtr *model.MachiningPrecision
	if precision.ID > 0 {
		precPtr = &precision
	}
	_ = h.optEngine.Optimize(param.MachineID, param, precPtr)

	faults := h.diagEngine.Diagnose(param.MachineID, param)
	faults = append(faults, h.diagEngine.DiagnoseFromTwinState(param.MachineID, twinState)...)

	for _, fault := range faults {
		if fault.FaultLevel == model.FaultLevelError || fault.FaultLevel == model.FaultLevelCritical {
			alert := &model.Alert{
				MachineID: param.MachineID,
				AlertType: "fault",
				Level:     model.AlertLevel(fault.FaultLevel),
				Message:   fault.FaultName + ": " + fault.FaultDesc,
				IsRead:    false,
				Timestamp: time.Now(),
			}
			h.db.Create(alert)
			if h.natsClient != nil {
				h.natsClient.PublishAlert(alert)
			}
		}
	}

	h.Broadcast(map[string]interface{}{
		"type":       "parameter",
		"machine_id": param.MachineID,
		"data":       param,
		"twin":       twinState,
	})

	if h.natsClient != nil && h.natsClient.IsConnected() {
		h.natsClient.PublishParameter(param)
		h.natsClient.PublishTwinState(twinState)
	}
}

func (h *Handler) ProcessToolWearHandler(wear *model.ToolWear) {
	h.db.Create(wear)

	if wear.Status == model.ToolWearStatusWarning || wear.Status == model.ToolWearStatusCritical {
		statusZh := "警告"
		if wear.Status == model.ToolWearStatusCritical {
			statusZh = "严重"
		}
		alert := &model.Alert{
			MachineID: wear.MachineID,
			AlertType: "tool_wear",
			Level:     model.AlertLevelWarning,
			Message:   wear.ToolName + " 磨损 " + strconv.FormatFloat(wear.WearValue, 'f', 2, 64) + "mm，状态: " + statusZh,
			IsRead:    false,
			Timestamp: time.Now(),
		}
		h.db.Create(alert)
	}

	h.Broadcast(map[string]interface{}{
		"type":       "tool_wear",
		"machine_id": wear.MachineID,
		"data":       wear,
	})

	if h.natsClient != nil && h.natsClient.IsConnected() {
		h.natsClient.PublishToolWear(wear)
	}
}

func (h *Handler) ProcessPrecisionHandler(precision *model.MachiningPrecision) {
	h.db.Create(precision)

	if precision.OverallScore < 60 {
		alert := &model.Alert{
			MachineID: precision.MachineID,
			AlertType: "precision",
			Level:     model.AlertLevelWarning,
			Message:   "加工精度评分 " + strconv.FormatFloat(precision.OverallScore, 'f', 1, 64) + "，低于阈值",
			IsRead:    false,
			Timestamp: time.Now(),
		}
		h.db.Create(alert)
	}

	h.Broadcast(map[string]interface{}{
		"type":       "precision",
		"machine_id": precision.MachineID,
		"data":       precision,
	})

	if h.natsClient != nil && h.natsClient.IsConnected() {
		h.natsClient.PublishPrecision(precision)
	}
}

func (h *Handler) ServeIndex(w http.ResponseWriter, r *http.Request) {
	tmplPath := filepath.Join(".", "web", "templates", "index.html")
	tmpl, err := template.ParseFiles(tmplPath)
	if err != nil {
		http.Error(w, "template error: "+err.Error(), http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	tmpl.Execute(w, nil)
}

func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if r.Method == "OPTIONS" {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func RegisterRoutes(mux *http.ServeMux, h *Handler) {
	fileServer := http.FileServer(http.Dir(filepath.Join(".", "web", "static")))
	mux.Handle("/static/", http.StripPrefix("/static/", fileServer))

	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/" {
			http.NotFound(w, r)
			return
		}
		h.ServeIndex(w, r)
	})

	mux.HandleFunc("/ws", h.HandleWebSocket)

	mux.HandleFunc("/api/", func(w http.ResponseWriter, r *http.Request) {
		path := r.URL.Path
		method := r.Method

		corsHandler := func(fn func(http.ResponseWriter, *http.Request)) {
			corsMiddleware(http.HandlerFunc(fn)).ServeHTTP(w, r)
		}

		if path == "/api/dashboard" && method == "GET" {
			corsHandler(h.GetDashboard)
			return
		}
		if path == "/api/machines" && method == "GET" {
			corsHandler(h.GetMachines)
			return
		}

		if strings.HasPrefix(path, "/api/machines/") {
			rest := strings.TrimPrefix(path, "/api/machines/")
			parts := strings.Split(rest, "/")
			if len(parts) >= 1 {
				machineID := parts[0]

				if len(parts) == 1 && method == "GET" {
					r.SetPathValue("id", machineID)
					corsHandler(h.GetMachine)
					return
				}
				if len(parts) == 2 && parts[1] == "parameters" && method == "GET" {
					r.SetPathValue("id", machineID)
					corsHandler(h.GetParameters)
					return
				}
				if len(parts) == 2 && parts[1] == "tool-wear" && method == "GET" {
					r.SetPathValue("id", machineID)
					corsHandler(h.GetToolWears)
					return
				}
				if len(parts) == 2 && parts[1] == "precision" && method == "GET" {
					r.SetPathValue("id", machineID)
					corsHandler(h.GetPrecisions)
					return
				}
				if len(parts) == 2 && parts[1] == "twin" && method == "GET" {
					r.SetPathValue("id", machineID)
					corsHandler(h.GetTwinState)
					return
				}
				if len(parts) == 3 && parts[1] == "twin" && parts[2] == "history" && method == "GET" {
					r.SetPathValue("id", machineID)
					corsHandler(h.GetTwinHistory)
					return
				}
				if len(parts) == 2 && parts[1] == "simulate-fault" && method == "POST" {
					r.SetPathValue("id", machineID)
					corsHandler(h.SimulateFault)
					return
				}
				if len(parts) == 2 && parts[1] == "predictions" && method == "GET" {
					r.SetPathValue("id", machineID)
					corsHandler(h.GetPredictions)
					return
				}
				if len(parts) == 2 && parts[1] == "optimizations" && method == "GET" {
					r.SetPathValue("id", machineID)
					corsHandler(h.GetOptimizations)
					return
				}
				if len(parts) == 2 && parts[1] == "diagnoses" && method == "GET" {
					r.SetPathValue("id", machineID)
					corsHandler(h.GetDiagnoses)
					return
				}
				if len(parts) == 3 && parts[1] == "diagnoses" && parts[2] == "active" && method == "GET" {
					r.SetPathValue("id", machineID)
					corsHandler(h.GetActiveFaults)
					return
				}
			}
		}

		if strings.HasPrefix(path, "/api/alerts/") {
			rest := strings.TrimPrefix(path, "/api/alerts/")
			parts := strings.Split(rest, "/")
			if len(parts) == 2 && parts[1] == "read" && method == "PUT" {
				r.SetPathValue("alertId", parts[0])
				corsHandler(h.ReadAlert)
				return
			}
		}

		if path == "/api/alerts" && method == "GET" {
			corsHandler(h.GetAlerts)
			return
		}

		http.NotFound(w, r)
	})

	log.Println("[API] routes registered")
}

func methodNotAllowed(w http.ResponseWriter, r *http.Request) {
	http.Error(w, "Method Not Allowed", http.StatusMethodNotAllowed)
}

func hasPathPrefix(s, prefix string) bool {
	return strings.HasPrefix(s, prefix)
}
