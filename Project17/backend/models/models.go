package models

import (
	"database/sql"
	"log"
	"time"

	_ "modernc.org/sqlite"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

var DB *gorm.DB

type User struct {
	ID            uint      `gorm:"primaryKey" json:"id"`
	Username      string    `gorm:"uniqueIndex;size:50;not null" json:"username"`
	Password      string    `gorm:"size:255;not null" json:"-"`
	Name          string    `gorm:"size:100;not null" json:"name"`
	Email         string    `gorm:"size:100" json:"email"`
	Phone         string    `gorm:"size:20" json:"phone"`
	Role          string    `gorm:"size:20;not null;default:viewer" json:"role"`
	Status        string    `gorm:"size:20;not null;default:active" json:"status"`
	Avatar        string    `gorm:"size:255" json:"avatar"`
	LastLoginAt   time.Time `json:"lastLoginAt"`
	LastLoginIP   string    `gorm:"size:50" json:"lastLoginIp"`
	Department    string    `gorm:"size:100" json:"department"`
	Position      string    `gorm:"size:100" json:"position"`
	CreatedAt     time.Time `json:"createdAt"`
	UpdatedAt     time.Time `json:"updatedAt"`
}

type Relic struct {
	ID              uint      `gorm:"primaryKey" json:"id"`
	RelicNo         string    `gorm:"uniqueIndex;size:50;not null" json:"relicNo"`
	Name            string    `gorm:"size:200;not null" json:"name"`
	Dynasty         string    `gorm:"size:100" json:"dynasty"`
	Category        string    `gorm:"size:100" json:"category"`
	Material        string    `gorm:"size:100" json:"material"`
	Dimensions      string    `gorm:"size:200" json:"dimensions"`
	Weight          float64   `json:"weight"`
	DiscoverPlace   string    `gorm:"size:200" json:"discoverPlace"`
	DiscoverDate    string    `gorm:"size:50" json:"discoverDate"`
	CurrentLocation string    `gorm:"size:200" json:"currentLocation"`
	Description     string    `gorm:"type:text" json:"description"`
	Condition       string    `gorm:"size:50;not null;default:good" json:"condition"`
	DamageLevel     int       `json:"damageLevel"`
	DamageReport    string    `gorm:"type:text" json:"damageReport"`
	ModelPath       string    `gorm:"size:500" json:"modelPath"`
	ModelSize       int64     `json:"modelSize"`
	TexturePath     string    `gorm:"size:500" json:"texturePath"`
	Thumbnail       string    `gorm:"size:500" json:"thumbnail"`
	ScanDate        time.Time `json:"scanDate"`
	ScanOperator    string    `gorm:"size:100" json:"scanOperator"`
	Resolution      string    `gorm:"size:100" json:"resolution"`
	IsEncrypted     bool      `gorm:"default:false" json:"isEncrypted"`
	EncryptType     string    `gorm:"size:50" json:"encryptType"`
	OwnerID         uint      `json:"ownerId"`
	RedisKey        string    `gorm:"size:100" json:"redisKey"`
	AccessCount     int       `gorm:"default:0" json:"accessCount"`
	CreatedAt       time.Time `json:"createdAt"`
	UpdatedAt       time.Time `json:"updatedAt"`
}

type RepairVersion struct {
	ID            uint      `gorm:"primaryKey" json:"id"`
	RelicID       uint      `gorm:"index;not null" json:"relicId"`
	VersionName   string    `gorm:"size:200;not null" json:"versionName"`
	VersionCode   string    `gorm:"size:50;not null" json:"versionCode"`
	Method        string    `gorm:"size:50;not null" json:"method"`
	DamagedAreas  string    `gorm:"type:text" json:"damagedAreas"`
	RepairedAreas string    `gorm:"type:text" json:"repairedAreas"`
	AIFixResult   string    `gorm:"type:text" json:"aiFixResult"`
	ModelPath     string    `gorm:"size:500" json:"modelPath"`
	TexturePath   string    `gorm:"size:500" json:"texturePath"`
	Description   string    `gorm:"type:text" json:"description"`
	OperatorID    uint      `json:"operatorId"`
	OperatorName  string    `gorm:"size:100" json:"operatorName"`
	Status        string    `gorm:"size:20;not null;default:draft" json:"status"`
	QualityScore  int       `json:"qualityScore"`
	ReviewNote    string    `gorm:"type:text" json:"reviewNote"`
	ReviewerID    uint      `json:"reviewerId"`
	ReviewedAt    time.Time `json:"reviewedAt"`
	IsCurrent     bool      `gorm:"default:false" json:"isCurrent"`
	CreatedAt     time.Time `json:"createdAt"`
	UpdatedAt     time.Time `json:"updatedAt"`
}

type RelicPermission struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	RelicID   uint      `gorm:"index;not null" json:"relicId"`
	UserID    uint      `gorm:"index;not null" json:"userId"`
	CanView   bool      `gorm:"default:true" json:"canView"`
	CanEdit   bool      `gorm:"default:false" json:"canEdit"`
	CanDelete bool      `gorm:"default:false" json:"canDelete"`
	CanRepair bool      `gorm:"default:false" json:"canRepair"`
	CanExport bool      `gorm:"default:false" json:"canExport"`
	CanDecrypt bool     `gorm:"default:false" json:"canDecrypt"`
	ExpiresAt time.Time `json:"expiresAt"`
	CreatedAt time.Time `json:"createdAt"`
	UpdatedAt time.Time `json:"updatedAt"`
}

type DeviceSync struct {
	ID          uint      `gorm:"primaryKey" json:"id"`
	DeviceID    string    `gorm:"index;size:100;not null" json:"deviceId"`
	DeviceName  string    `gorm:"size:200" json:"deviceName"`
	DeviceType  string    `gorm:"size:50;not null" json:"deviceType"`
	UserID      uint      `gorm:"index" json:"userId"`
	RelicIDs    string    `gorm:"type:text" json:"relicIds"`
	LastSync    time.Time `json:"lastSync"`
	IPAddress   string    `gorm:"size:50" json:"ipAddress"`
	Resolution  string    `gorm:"size:50" json:"resolution"`
	IsVRMode    bool      `gorm:"default:false" json:"isVrMode"`
	Status      string    `gorm:"size:20;default:online" json:"status"`
	CheckInAt   time.Time `json:"checkInAt"`
	CreatedAt   time.Time `json:"createdAt"`
	UpdatedAt   time.Time `json:"updatedAt"`
}

type OperationLog struct {
	ID         uint      `gorm:"primaryKey" json:"id"`
	UserID     uint      `gorm:"index" json:"userId"`
	Username   string    `gorm:"size:50" json:"username"`
	Action     string    `gorm:"size:100;not null" json:"action"`
	Module     string    `gorm:"size:50" json:"module"`
	TargetType string    `gorm:"size:50" json:"targetType"`
	TargetID   uint      `json:"targetId"`
	Detail     string    `gorm:"type:text" json:"detail"`
	IPAddress  string    `gorm:"size:50" json:"ipAddress"`
	UserAgent  string    `gorm:"size:500" json:"userAgent"`
	CreatedAt  time.Time `json:"createdAt"`
}

func InitDB(dbPath string) {
	var err error
	dsn := dbPath + "?_pragma=journal_mode(WAL)&_pragma=busy_timeout(5000)&_pragma=foreign_keys(ON)"
	sqlDB, err := sql.Open("sqlite", dsn)
	if err != nil {
		log.Fatalf("Failed to open sqlite: %v", err)
	}
	sqlDB.SetMaxOpenConns(1)
	sqlDB.SetMaxIdleConns(1)
	DB, err = gorm.Open(sqlite.Dialector{
		DriverName: "sqlite",
		DSN:        dsn,
		Conn:       sqlDB,
	}, &gorm.Config{
		Logger: logger.Default.LogMode(logger.Warn),
	})
	if err != nil {
		log.Fatalf("Failed to connect database: %v", err)
	}

	err = DB.AutoMigrate(&User{}, &Relic{}, &RepairVersion{}, &RelicPermission{}, &DeviceSync{}, &OperationLog{})
	if err != nil {
		log.Fatalf("Failed to migrate database: %v", err)
	}

	SeedData()
}

func SeedData() {
	var count int64
	DB.Model(&User{}).Count(&count)
	if count > 0 {
		return
	}

	users := []User{
		{Username: "admin", Name: "系统管理员", Email: "admin@museum.cn", Role: "admin", Status: "active", Department: "信息中心", Position: "主任"},
		{Username: "curator", Name: "张馆长", Email: "curator@museum.cn", Role: "curator", Status: "active", Department: "保管部", Position: "馆长"},
		{Username: "restorer", Name: "李修复师", Email: "restorer@museum.cn", Role: "restorer", Status: "active", Department: "科技部", Position: "高级修复师"},
		{Username: "viewer", Name: "王研究员", Email: "viewer@museum.cn", Role: "viewer", Status: "active", Department: "研究部", Position: "研究员"},
	}

	for i := range users {
		hashed, _ := bcrypt.GenerateFromPassword([]byte("123456"), bcrypt.DefaultCost)
		users[i].Password = string(hashed)
		DB.Create(&users[i])
	}

	relics := []Relic{
		{
			RelicNo: "G2024-001", Name: "商代青铜鼎", Dynasty: "商朝晚期", Category: "青铜器",
			Material: "青铜", Dimensions: "高122cm，口径83cm，重832.84kg", Weight: 832.84,
			DiscoverPlace: "河南省安阳市武官村", DiscoverDate: "1939-03", CurrentLocation: "中国国家博物馆",
			Description: "商代晚期青铜礼器，是迄今世界上出土最大、最重的青铜礼器，享有'镇国之宝'的美誉。器身铸有精美的饕餮纹和夔龙纹，铸造工艺达到了商代青铜器的巅峰水平。",
			Condition: "damaged", DamageLevel: 2,
			DamageReport: "1. 鼎耳右侧有缺失约15cm；2. 鼎足底部有磨损；3. 腹部有两处裂纹长约20cm；4. 表面有多处锈蚀。",
			Thumbnail: "/uploads/relic1.jpg", OwnerID: 1,
			IsEncrypted: false, RedisKey: "relic:scan:G2024-001",
		},
		{
			RelicNo: "G2024-002", Name: "北宋汝窑天青釉洗", Dynasty: "北宋", Category: "瓷器",
			Material: "瓷", Dimensions: "直径13.5cm，高4cm", Weight: 0.15,
			DiscoverPlace: "清宫旧藏", DiscoverDate: "1925-10", CurrentLocation: "故宫博物院",
			Description: "北宋汝窑瓷器，天青釉色，釉面莹润如玉，开片细密。底有五个细小支钉痕，是汝窑青瓷中的精品，素有'宋瓷之冠'的美誉。",
			Condition: "fractured", DamageLevel: 3,
			DamageReport: "1. 口沿有两处破损缺口；2. 器身有一处贯通性裂纹；3. 釉面有多处剥蚀。",
			Thumbnail: "/uploads/relic2.jpg", OwnerID: 1,
			IsEncrypted: false, RedisKey: "relic:scan:G2024-002",
		},
		{
			RelicNo: "G2024-003", Name: "汉代金缕玉衣", Dynasty: "西汉", Category: "玉器",
			Material: "玉片、金丝", Dimensions: "长180cm，肩宽55cm", Weight: 1.5,
			DiscoverPlace: "河北省满城县陵山", DiscoverDate: "1968-05", CurrentLocation: "河北省博物馆",
			Description: "西汉中山靖王刘胜墓出土，由2498片玉片和1100克金丝编缀而成。玉片排列整齐，对缝严密，是汉代皇室贵族的殓服。",
			Condition: "poor", DamageLevel: 4,
			DamageReport: "1. 多处玉片缺失共约40片；2. 金丝有多处断裂；3. 部分玉片有破损裂纹；4. 整体结构松散。",
			Thumbnail: "/uploads/relic3.jpg", OwnerID: 1,
			IsEncrypted: true, EncryptType: "AES-256", RedisKey: "relic:scan:G2024-003",
		},
		{
			RelicNo: "G2024-004", Name: "唐代三彩骆驼载乐俑", Dynasty: "唐朝", Category: "陶器",
			Material: "陶釉", Dimensions: "高58cm，长41cm", Weight: 12.5,
			DiscoverPlace: "陕西省西安市西郊", DiscoverDate: "1959-06", CurrentLocation: "中国国家博物馆",
			Description: "唐代三彩釉陶器精品，骆驼昂首站立，背上架有平台，七名乐手坐于其上演奏，造型生动，釉色艳丽，是盛唐时期丝绸之路文化交流的生动写照。",
			Condition: "good", DamageLevel: 0,
			DamageReport: "保存基本完好，表面有轻微自然磨损。",
			Thumbnail: "/uploads/relic4.jpg", OwnerID: 1,
			IsEncrypted: false, RedisKey: "relic:scan:G2024-004",
		},
		{
			RelicNo: "G2024-005", Name: "战国曾侯乙编钟", Dynasty: "战国早期", Category: "青铜器",
			Material: "青铜", Dimensions: "钟架长748cm，高265cm", Weight: 2567.0,
			DiscoverPlace: "湖北省随州市擂鼓墩", DiscoverDate: "1978-03", CurrentLocation: "湖北省博物馆",
			Description: "战国早期曾国国君的大型礼乐重器，由65件青铜编钟组成，分三层八组悬挂。音色优美，音域宽广，能演奏五声、六声或七声音阶乐曲，是古代礼乐文明的杰出代表。",
			Condition: "damaged", DamageLevel: 1,
			DamageReport: "1. 个别钟体有轻微锈蚀；2. 部分挂钩有磨损；3. 钟架有轻微变形。",
			Thumbnail: "/uploads/relic5.jpg", OwnerID: 1,
			IsEncrypted: true, EncryptType: "AES-256", RedisKey: "relic:scan:G2024-005",
		},
	}

	for i := range relics {
		relics[i].ScanDate = time.Now().AddDate(0, -(i + 1), -i)
		relics[i].ScanOperator = "3D扫描系统"
		relics[i].Resolution = "0.05mm高精度"
		relics[i].ModelPath = "/uploads/models/relic" + string(rune('1'+i)) + ".glb"
		DB.Create(&relics[i])
	}

	repairs := []RepairVersion{
		{
			RelicID: 1, VersionName: "初步修复方案", VersionCode: "V1.0", Method: "manual",
			DamagedAreas:  "[{\"area\":\"鼎耳\",\"type\":\"缺失\",\"size\":\"15cm\"},{\"area\":\"腹部\",\"type\":\"裂纹\",\"size\":\"20cm\"}]",
			RepairedAreas: "[{\"area\":\"鼎耳\",\"status\":\"planned\",\"method\":\"补配\"}]",
			Description:   "传统工艺手工修复方案，采用相同材质补配缺失部分，裂纹采用无痕拼接技术。",
			OperatorID: 3, OperatorName: "李修复师", Status: "approved", QualityScore: 85,
			IsCurrent: false,
		},
		{
			RelicID: 1, VersionName: "AI辅助修复方案", VersionCode: "V2.0", Method: "ai-assisted",
			DamagedAreas:  "[{\"area\":\"鼎耳\",\"type\":\"缺失\",\"size\":\"15cm\"},{\"area\":\"腹部\",\"type\":\"裂纹\",\"size\":\"20cm\"},{\"area\":\"鼎足\",\"type\":\"磨损\",\"size\":\"底部\"}]",
			RepairedAreas: "[{\"area\":\"鼎耳\",\"status\":\"completed\",\"method\":\"AI生成+3D打印补配\"},{\"area\":\"腹部\",\"status\":\"completed\",\"method\":\"AI预测修复\"}]",
			AIFixResult:   "{\"confidence\":0.92,\"predictedPatterns\":[\"饕餮纹\",\"夔龙纹\"],\"restorationAreas\":2,\"qualityMetrics\":{\"similarity\":0.95,\"continuity\":0.88}}",
			Description:   "采用AI智能分析纹饰规律，预测缺失部分造型，结合高精度3D打印技术完成修复。",
			OperatorID: 3, OperatorName: "李修复师", Status: "approved", QualityScore: 92,
			IsCurrent: true,
		},
		{
			RelicID: 2, VersionName: "金缮修复方案", VersionCode: "V1.0", Method: "kintsugi",
			DamagedAreas:  "[{\"area\":\"口沿\",\"type\":\"缺口\",\"count\":2},{\"area\":\"器身\",\"type\":\"裂纹\",\"length\":\"8cm\"}]",
			RepairedAreas: "[{\"area\":\"口沿\",\"status\":\"in_progress\",\"method\":\"金漆填补\"}]",
			Description:   "采用传统金缮工艺，以天然大漆粘合破损处，表面敷以金粉，展现'残缺之美'。",
			OperatorID: 3, OperatorName: "李修复师", Status: "reviewing", QualityScore: 0,
			IsCurrent: true,
		},
		{
			RelicID: 3, VersionName: "结构加固修复", VersionCode: "V1.0", Method: "structural",
			DamagedAreas:  "[{\"area\":\"玉片\",\"type\":\"缺失\",\"count\":40},{\"area\":\"金丝\",\"type\":\"断裂\",\"count\":23}]",
			RepairedAreas: "[{\"area\":\"整体结构\",\"status\":\"planned\",\"method\":\"加固支架+补配玉片\"}]",
			Description:   "首先进行整体结构加固，然后根据历史数据和同形制玉衣资料补配缺失玉片，重编断裂金丝。",
			OperatorID: 3, OperatorName: "李修复师", Status: "draft", QualityScore: 0,
			IsCurrent: true,
		},
	}

	for i := range repairs {
		repairs[i].CreatedAt = time.Now().AddDate(0, -(i + 1), 0)
		DB.Create(&repairs[i])
	}

	permissions := []RelicPermission{
		{RelicID: 1, UserID: 2, CanView: true, CanEdit: true, CanRepair: true, CanExport: true},
		{RelicID: 1, UserID: 3, CanView: true, CanEdit: true, CanRepair: true},
		{RelicID: 1, UserID: 4, CanView: true},
		{RelicID: 2, UserID: 2, CanView: true, CanEdit: true, CanRepair: true},
		{RelicID: 2, UserID: 3, CanView: true, CanEdit: true, CanRepair: true, CanDecrypt: true},
		{RelicID: 3, UserID: 2, CanView: true, CanEdit: true, CanRepair: true, CanDecrypt: true, CanExport: true},
		{RelicID: 3, UserID: 3, CanView: true, CanRepair: true, CanDecrypt: true},
		{RelicID: 4, UserID: 2, CanView: true, CanEdit: true},
		{RelicID: 4, UserID: 3, CanView: true},
		{RelicID: 4, UserID: 4, CanView: true},
		{RelicID: 5, UserID: 2, CanView: true, CanEdit: true, CanRepair: true, CanDecrypt: true},
		{RelicID: 5, UserID: 4, CanView: true},
	}

	for _, p := range permissions {
		DB.Create(&p)
	}

	devices := []DeviceSync{
		{DeviceID: "exhibit-hall-01", DeviceName: "一楼展厅大屏", DeviceType: "large_screen",
			Resolution: "3840x2160", Status: "online"},
		{DeviceID: "exhibit-hall-02", DeviceName: "二楼VR体验区", DeviceType: "vr",
			Resolution: "2560x1440", IsVRMode: true, Status: "online"},
		{DeviceID: "mobile-guide-01", DeviceName: "导览平板01", DeviceType: "tablet",
			Resolution: "2048x1536", Status: "online"},
	}

	for i := range devices {
		devices[i].CheckInAt = time.Now().Add(-time.Duration(5+i*10) * time.Minute)
		devices[i].LastSync = time.Now().Add(-time.Duration(2+i*3) * time.Minute)
		DB.Create(&devices[i])
	}

	log.Println("Database seed data initialized successfully")
}
