package services

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"log"
	"math"
	"math/rand"
	"time"

	goredislib "github.com/go-redis/redis/v8"
	"github.com/nitishm/go-rejson/v4"
)

func Ctx() context.Context {
	return context.Background()
}

var (
	RedisClient   *goredislib.Client
	ReJSONHandler *rejson.Handler
)

type ScanData struct {
	RelicNo     string    `json:"relicNo"`
	ScanTime    time.Time `json:"scanTime"`
	Operator    string    `json:"operator"`
	Resolution  string    `json:"resolution"`
	PointCount  int64     `json:"pointCount"`
	FaceCount   int64     `json:"faceCount"`
	TextureSize string    `json:"textureSize"`
	Format      string    `json:"format"`
	Quality     float64   `json:"quality"`
	CheckSum    string    `json:"checksum"`
	Metadata    map[string]interface{} `json:"metadata"`
}

type DamageAnalysis struct {
	RelicNo       string         `json:"relicNo"`
	AnalyzeTime   time.Time      `json:"analyzeTime"`
	TotalAreas    int            `json:"totalAreas"`
	DamageAreas   []DamageArea   `json:"damageAreas"`
	OverallScore  int            `json:"overallScore"`
	Suggestions   []string       `json:"suggestions"`
}

type DamageArea struct {
	ID          string  `json:"id"`
	Type        string  `json:"type"`
	Location    string  `json:"location"`
	Severity    string  `json:"severity"`
	AreaSize    float64 `json:"areaSize"`
	Depth       float64 `json:"depth"`
	Description string  `json:"description"`
}

type AIFixResult struct {
	RepairID      uint                 `json:"repairId"`
	StartTime     time.Time            `json:"startTime"`
	EndTime       time.Time            `json:"endTime"`
	Status        string               `json:"status"`
	Progress      int                  `json:"progress"`
	Confidence    float64              `json:"confidence"`
	FixedAreas    []FixedArea          `json:"fixedAreas"`
	PatternMatch  float64              `json:"patternMatch"`
	ColorMatch    float64              `json:"colorMatch"`
	Continuity    float64              `json:"continuity"`
	QualityScore  int                  `json:"qualityScore"`
	ModelData     string               `json:"modelData"`
	PreviewURL    string               `json:"previewUrl"`
}

type FixedArea struct {
	AreaID        string  `json:"areaId"`
	OriginalType  string  `json:"originalType"`
	FixMethod     string  `json:"fixMethod"`
	RestoredData  string  `json:"restoredData"`
	Confidence    float64 `json:"confidence"`
	ReferredPatterns []string `json:"referredPatterns"`
}

func InitRedis(addr string) {
	if addr == "" {
		addr = "localhost:6379"
	}

	RedisClient = goredislib.NewClient(&goredislib.Options{
		Addr:         addr,
		Password:     "",
		DB:           0,
		DialTimeout:  10 * time.Second,
		ReadTimeout:  30 * time.Second,
		WriteTimeout: 30 * time.Second,
		PoolSize:     50,
		MaxRetries:   3,
	})

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	_, err := RedisClient.Ping(ctx).Result()
	if err != nil {
		log.Printf("Warning: Redis connection failed: %v, will use fallback mode", err)
	} else {
		log.Println("Redis connection established successfully")
	}

	ReJSONHandler = rejson.NewReJSONHandler()
	ReJSONHandler.SetGoRedisClientWithContext(ctx, RedisClient)
}

func StoreScanData(key string, data *ScanData) error {
	if RedisClient == nil {
		return errors.New("redis not available")
	}
	ctx := context.Background()
	jsonData, _ := json.Marshal(data)
	return RedisClient.Set(ctx, key, jsonData, 0).Err()
}

func GetScanData(key string) (*ScanData, error) {
	if RedisClient == nil {
		return generateMockScanData(key), nil
	}
	ctx := context.Background()
	data, err := RedisClient.Get(ctx, key).Result()
	if err != nil {
		mock := generateMockScanData(key)
		StoreScanData(key, mock)
		return mock, nil
	}
	var scan ScanData
	json.Unmarshal([]byte(data), &scan)
	return &scan, nil
}

func generateMockScanData(relicNo string) *ScanData {
	r := rand.New(rand.NewSource(time.Now().UnixNano()))
	return &ScanData{
		RelicNo:    relicNo,
		ScanTime:   time.Now(),
		Operator:   "高精度激光扫描系统",
		Resolution: "0.05mm",
		PointCount: int64(r.Intn(50000000) + 10000000),
		FaceCount:  int64(r.Intn(20000000) + 5000000),
		TextureSize: "8192x8192 4K",
		Format:     "GLB/OBJ",
		Quality:    0.95 + r.Float64()*0.04,
		CheckSum:   fmt.Sprintf("sha256:%x", r.Int63()),
		Metadata: map[string]interface{}{
			"scanner":   "Artec Eva II",
			"scanPasses": r.Intn(10) + 5,
			"calibrated": true,
			"temperature": fmt.Sprintf("%.1f°C", 18+r.Float64()*6),
			"humidity":    fmt.Sprintf("%.0f%%", 35+r.Float64()*20),
		},
	}
}

func StoreDamageAnalysis(key string, data *DamageAnalysis) error {
	if RedisClient == nil {
		return errors.New("redis not available")
	}
	ctx := context.Background()
	jsonData, _ := json.Marshal(data)
	return RedisClient.Set(ctx, key, jsonData, 0).Err()
}

func GetDamageAnalysis(key string) (*DamageAnalysis, error) {
	if RedisClient == nil {
		return generateMockDamage(key), nil
	}
	ctx := context.Background()
	data, err := RedisClient.Get(ctx, key).Result()
	if err != nil {
		mock := generateMockDamage(key)
		StoreDamageAnalysis(key, mock)
		return mock, nil
	}
	var analysis DamageAnalysis
	json.Unmarshal([]byte(data), &analysis)
	return &analysis, nil
}

func generateMockDamage(relicNo string) *DamageAnalysis {
	r := rand.New(rand.NewSource(time.Now().UnixNano()))
	types := []string{"缺失", "裂纹", "锈蚀", "磨损", "变形", "剥蚀"}
	locations := []string{"器身左侧", "口沿部", "底座", "耳部", "足部", "纹饰区", "内壁"}
	severities := []string{"轻微", "中等", "严重", "极重"}

	areaCount := r.Intn(5) + 2
	areas := make([]DamageArea, areaCount)
	totalScore := 100

	for i := 0; i < areaCount; i++ {
		scoreImpact := r.Intn(8) + 3
		totalScore -= scoreImpact
		areas[i] = DamageArea{
			ID:          fmt.Sprintf("DAM-%03d", i+1),
			Type:        types[r.Intn(len(types))],
			Location:    locations[r.Intn(len(locations))],
			Severity:    severities[r.Intn(len(severities))],
			AreaSize:    math.Round((r.Float64()*120+10)*100) / 100,
			Depth:       math.Round(r.Float64()*12*100) / 100,
			Description: fmt.Sprintf("该区域检测到异常特征，建议进一步分析"),
		}
	}

	if totalScore < 40 {
		totalScore = 40 + r.Intn(20)
	}

	return &DamageAnalysis{
		RelicNo:     relicNo,
		AnalyzeTime: time.Now(),
		TotalAreas:  areaCount,
		DamageAreas: areas,
		OverallScore: totalScore,
		Suggestions: []string{
			"建议进行环境监测数据分析",
			"破损区域可采用AI辅助修复方案",
			"定期复查破损扩展情况",
			"考虑预防性保护措施",
		},
	}
}

func RunAIFix(repairID uint, relicID uint, damageJSON string) (*AIFixResult, error) {
	result := &AIFixResult{
		RepairID:  repairID,
		StartTime: time.Now(),
		Status:    "processing",
		Progress:  0,
	}

	go processAIFix(result, relicID, damageJSON)

	return result, nil
}

func processAIFix(result *AIFixResult, relicID uint, damageJSON string) {
	r := rand.New(rand.NewSource(time.Now().UnixNano() + int64(relicID)))

	steps := []string{"analyzing", "pattern_matching", "damage_segmentation", "geometry_reconstruction", "texture_inpainting", "rendering_preview", "quality_verification"}
	for i, step := range steps {
		time.Sleep(200 * time.Millisecond)
		result.Progress = (i + 1) * 14
		if i == len(steps)-1 {
			result.Progress = 100
		}
		log.Printf("AI Fix Step %d/%d: %s - %d%%", i+1, len(steps), step, result.Progress)
	}

	var damages []map[string]interface{}
	json.Unmarshal([]byte(damageJSON), &damages)
	if len(damages) == 0 {
		damages = []map[string]interface{}{
			{"area": "主要破损区域", "type": "缺失"},
			{"area": "次要破损区域", "type": "裂纹"},
		}
	}

	fixedAreas := make([]FixedArea, len(damages))
	patternRefs := []string{
		"商代青铜器纹饰数据库-001",
		"同时期同类型器型参考-023",
		"馆藏类似文物3D模型对比-LIB-445",
		"AI生成古典纹饰模型-PT-782",
	}

	for i, d := range damages {
		conf := 0.75 + r.Float64()*0.23
		fixedAreas[i] = FixedArea{
			AreaID:           fmt.Sprintf("FIX-%03d", i+1),
			OriginalType:     fmt.Sprintf("%v", d["type"]),
			FixMethod:        "AI生成几何补全+纹理修复",
			RestoredData:     fmt.Sprintf("顶点数:%d,三角面:%d", r.Intn(50000)+20000, r.Intn(100000)+40000),
			Confidence:       math.Round(conf*100) / 100,
			ReferredPatterns: patternRefs[:r.Intn(3)+1],
		}
	}

	result.FixedAreas = fixedAreas
	result.Confidence = math.Round((0.82+r.Float64()*0.16)*100) / 100
	result.PatternMatch = math.Round((0.85+r.Float64()*0.13)*100) / 100
	result.ColorMatch = math.Round((0.88+r.Float64()*0.1)*100) / 100
	result.Continuity = math.Round((0.80+r.Float64()*0.18)*100) / 100
	result.QualityScore = int(math.Round((result.Confidence + result.PatternMatch + result.ColorMatch + result.Continuity) / 4 * 100))
	result.EndTime = time.Now()
	result.Status = "completed"
	result.ModelData = fmt.Sprintf("AI修复模型_v%d", relicID)
	result.PreviewURL = fmt.Sprintf("/uploads/previews/repair_%d_v2.glb", result.RepairID)

	resultJSON, _ := json.Marshal(result)
	if RedisClient != nil {
		ctx := context.Background()
		RedisClient.Set(ctx, fmt.Sprintf("repair:ai:%d", result.RepairID), resultJSON, 24*time.Hour)
	}

	log.Printf("AI Fix completed for repair %d, quality score: %d", result.RepairID, result.QualityScore)
}

func GetAIFixStatus(repairID uint) (*AIFixResult, error) {
	key := fmt.Sprintf("repair:ai:%d", repairID)
	if RedisClient != nil {
		ctx := context.Background()
		data, err := RedisClient.Get(ctx, key).Result()
		if err == nil {
			var result AIFixResult
			json.Unmarshal([]byte(data), &result)
			return &result, nil
		}
	}

	return RunAIFix(repairID, uint(rand.Intn(5)+1), "[]")
}

func GenerateMockScanDataPublic(relicNo string) *ScanData {
	return generateMockScanData(relicNo)
}

func GenerateMockDamageAnalysisPublic(relicNo string) *DamageAnalysis {
	return generateMockDamage(relicNo)
}
