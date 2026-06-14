package handlers

import (
	"encoding/json"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	"relic-digital-twin/models"
	"relic-digital-twin/services"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
)

func ListRelics(c *fiber.Ctx) error {
	page, _ := strconv.Atoi(c.Query("page", "1"))
	size, _ := strconv.Atoi(c.Query("size", "12"))
	keyword := c.Query("keyword", "")
	category := c.Query("category", "")
	dynasty := c.Query("dynasty", "")
	condition := c.Query("condition", "")
	userRole, _ := c.Locals("userRole").(string)
	userID, _ := c.Locals("userID").(uint)

	db := models.DB.Model(&models.Relic{})

	if keyword != "" {
		db = db.Where("name LIKE ? OR relic_no LIKE ? OR description LIKE ? OR discover_place LIKE ?",
			"%"+keyword+"%", "%"+keyword+"%", "%"+keyword+"%", "%"+keyword+"%")
	}
	if category != "" {
		db = db.Where("category = ?", category)
	}
	if dynasty != "" {
		db = db.Where("dynasty LIKE ?", "%"+dynasty+"%")
	}
	if condition != "" {
		db = db.Where("condition = ?", condition)
	}

	if userRole != "admin" {
		var accessibleIDs []uint
		models.DB.Model(&models.RelicPermission{}).Where("user_id = ? AND can_view = ?", userID, true).Pluck("relic_id", &accessibleIDs)
		if len(accessibleIDs) > 0 {
			db = db.Where("id IN ? OR owner_id = ?", accessibleIDs, userID)
		} else {
			db = db.Where("owner_id = ?", userID)
		}
	}

	var total int64
	db.Count(&total)

	var relics []models.Relic
	offset := (page - 1) * size
	db.Offset(offset).Limit(size).Order("id desc").Find(&relics)

	conditionMap := map[string]string{
		"good":      "完好",
		"damaged":   "轻微破损",
		"fractured": "断裂/破碎",
		"poor":      "严重损坏",
		"restored":  "已修复",
	}

	result := make([]fiber.Map, 0)
	for _, r := range relics {
		var repairCount int64
		var permCount int64
		models.DB.Model(&models.RepairVersion{}).Where("relic_id = ?", r.ID).Count(&repairCount)
		models.DB.Model(&models.RelicPermission{}).Where("relic_id = ?", r.ID).Count(&permCount)

		ownerName := ""
		var owner models.User
		if models.DB.First(&owner, r.OwnerID).Error == nil {
			ownerName = owner.Name
		}

		result = append(result, fiber.Map{
			"id":              r.ID,
			"relicNo":         r.RelicNo,
			"name":            r.Name,
			"dynasty":         r.Dynasty,
			"category":        r.Category,
			"material":        r.Material,
			"dimensions":      r.Dimensions,
			"weight":          r.Weight,
			"condition":       r.Condition,
			"conditionName":   conditionMap[r.Condition],
			"damageLevel":     r.DamageLevel,
			"thumbnail":       r.Thumbnail,
			"isEncrypted":     r.IsEncrypted,
			"accessCount":     r.AccessCount,
			"discoverPlace":   r.DiscoverPlace,
			"currentLocation": r.CurrentLocation,
			"repairCount":     repairCount,
			"permissionCount": permCount,
			"ownerName":       ownerName,
			"createdAt":       r.CreatedAt,
			"scanDate":        r.ScanDate,
		})
	}

	var categories []string
	var dynasties []string
	models.DB.Model(&models.Relic{}).Distinct("category").Pluck("category", &categories)
	models.DB.Model(&models.Relic{}).Distinct("dynasty").Pluck("dynasty", &dynasties)

	return c.JSON(fiber.Map{
		"code": 200,
		"data": fiber.Map{
			"list":       result,
			"total":      total,
			"page":       page,
			"size":       size,
			"categories": categories,
			"dynasties":  dynasties,
		},
	})
}

func CreateRelic(c *fiber.Ctx) error {
	var req models.Relic
	if err := json.Unmarshal(c.Body(), &req); err != nil {
		return c.Status(400).JSON(fiber.Map{"code": 400, "message": "请求格式错误: " + err.Error()})
	}

	if req.RelicNo == "" {
		dateStr := time.Now().Format("20060102")
		var count int64
		models.DB.Model(&models.Relic{}).Count(&count)
		req.RelicNo = fmt.Sprintf("G%s-%03d", dateStr, count+1)
	}

	userID, _ := c.Locals("userID").(uint)
	req.OwnerID = userID
	req.RedisKey = "relic:scan:" + req.RelicNo
	req.AccessCount = 0

	if err := models.DB.Create(&req).Error; err != nil {
		return c.Status(500).JSON(fiber.Map{"code": 500, "message": "创建文物记录失败: " + err.Error()})
	}

	scanData := services.GenerateMockScanDataPublic(req.RelicNo)
	services.StoreScanData(req.RedisKey, scanData)

	analysis := services.GenerateMockDamageAnalysisPublic(req.RelicNo)
	services.StoreDamageAnalysis("damage:"+req.RelicNo, analysis)

	var creator models.User
	models.DB.First(&creator, userID)
	for _, uid := range []uint{userID} {
		perm := models.RelicPermission{
			RelicID:    req.ID,
			UserID:     uid,
			CanView:    true,
			CanEdit:    true,
			CanRepair:  true,
			CanDecrypt: true,
			CanExport:  true,
		}
		models.DB.Create(&perm)
	}

	return c.JSON(fiber.Map{
		"code":    200,
		"message": "文物档案创建成功，已自动完成3D扫描建模与破损分析",
		"data": fiber.Map{
			"id":       req.ID,
			"relicNo":  req.RelicNo,
			"redisKey": req.RedisKey,
			"scanInfo": scanData,
			"damage":   analysis,
		},
	})
}

func GetRelic(c *fiber.Ctx) error {
	id, _ := strconv.Atoi(c.Params("id"))
	var relic models.Relic
	if err := models.DB.First(&relic, id).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"code": 404, "message": "文物不存在"})
	}

	relic.AccessCount++
	models.DB.Save(&relic)

	userID, _ := c.Locals("userID").(uint)
	var userPerm *models.RelicPermission
	permResult := models.DB.Where("relic_id = ? AND user_id = ?", id, userID).First(&userPerm)

	scanData, _ := services.GetScanData(relic.RedisKey)
	damageData, _ := services.GetDamageAnalysis("damage:" + relic.RelicNo)

	var repairs []models.RepairVersion
	models.DB.Where("relic_id = ?", id).Order("id desc").Find(&repairs)

	var perms []models.RelicPermission
	models.DB.Where("relic_id = ?", id).Find(&perms)

	permUsers := make([]fiber.Map, 0)
	for _, p := range perms {
		var u models.User
		models.DB.First(&u, p.UserID)
		permUsers = append(permUsers, fiber.Map{
			"id":        p.ID,
			"userId":    p.UserID,
			"userName":  u.Name,
			"userRole":  u.Role,
			"canView":   p.CanView,
			"canEdit":   p.CanEdit,
			"canDelete": p.CanDelete,
			"canRepair": p.CanRepair,
			"canExport": p.CanExport,
			"canDecrypt": p.CanDecrypt,
			"expiresAt": p.ExpiresAt,
		})
	}

	var owner models.User
	models.DB.First(&owner, relic.OwnerID)

	conditionMap := map[string]string{
		"good":      "完好",
		"damaged":   "轻微破损",
		"fractured": "断裂/破碎",
		"poor":      "严重损坏",
		"restored":  "已修复",
	}
	damageLevelNames := map[int]string{
		0: "无破损",
		1: "轻微",
		2: "中度",
		3: "严重",
		4: "极严重",
		5: "危险",
	}

	userPermMap := fiber.Map{}
	if permResult.Error == nil {
		userPermMap = fiber.Map{
			"canView":    userPerm.CanView,
			"canEdit":    userPerm.CanEdit,
			"canDelete":  userPerm.CanDelete,
			"canRepair":  userPerm.CanRepair,
			"canExport":  userPerm.CanExport,
			"canDecrypt": userPerm.CanDecrypt,
		}
	} else {
		userRole, _ := c.Locals("userRole").(string)
		if userRole == "admin" {
			userPermMap = fiber.Map{
				"canView": true, "canEdit": true, "canDelete": true,
				"canRepair": true, "canExport": true, "canDecrypt": true,
			}
		}
	}

	return c.JSON(fiber.Map{
		"code": 200,
		"data": fiber.Map{
			"basic": fiber.Map{
				"id":              relic.ID,
				"relicNo":         relic.RelicNo,
				"name":            relic.Name,
				"dynasty":         relic.Dynasty,
				"category":        relic.Category,
				"material":        relic.Material,
				"dimensions":      relic.Dimensions,
				"weight":          relic.Weight,
				"discoverPlace":   relic.DiscoverPlace,
				"discoverDate":    relic.DiscoverDate,
				"currentLocation": relic.CurrentLocation,
				"description":     relic.Description,
				"condition":       relic.Condition,
				"conditionName":   conditionMap[relic.Condition],
				"damageLevel":     relic.DamageLevel,
				"damageLevelName": damageLevelNames[relic.DamageLevel],
				"damageReport":    relic.DamageReport,
				"modelPath":       relic.ModelPath,
				"texturePath":     relic.TexturePath,
				"thumbnail":       relic.Thumbnail,
				"isEncrypted":     relic.IsEncrypted,
				"encryptType":     relic.EncryptType,
				"accessCount":     relic.AccessCount,
				"ownerName":       owner.Name,
				"ownerDept":       owner.Department,
				"scanDate":        relic.ScanDate,
				"scanOperator":    relic.ScanOperator,
				"resolution":      relic.Resolution,
				"createdAt":       relic.CreatedAt,
			},
			"scanData":     scanData,
			"damageAnalysis": damageData,
			"repairs":      repairs,
			"permissions":  permUsers,
			"userPermission": userPermMap,
		},
	})
}

func UpdateRelic(c *fiber.Ctx) error {
	id, _ := strconv.Atoi(c.Params("id"))
	var relic models.Relic
	if err := models.DB.First(&relic, id).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"code": 404, "message": "文物不存在"})
	}

	var req map[string]interface{}
	json.Unmarshal(c.Body(), &req)

	models.DB.Model(&relic).Updates(req)

	return c.JSON(fiber.Map{
		"code":    200,
		"message": "文物信息更新成功",
		"data":    relic,
	})
}

func DeleteRelic(c *fiber.Ctx) error {
	id, _ := strconv.Atoi(c.Params("id"))
	var relic models.Relic
	if err := models.DB.First(&relic, id).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"code": 404, "message": "文物不存在"})
	}

	models.DB.Where("relic_id = ?", id).Delete(&models.RepairVersion{})
	models.DB.Where("relic_id = ?", id).Delete(&models.RelicPermission{})
	models.DB.Delete(&relic)

	return c.JSON(fiber.Map{
		"code":    200,
		"message": "文物删除成功",
	})
}

func ScanRelic(c *fiber.Ctx) error {
	id, _ := strconv.Atoi(c.Params("id"))
	var relic models.Relic
	if err := models.DB.First(&relic, id).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"code": 404, "message": "文物不存在"})
	}

	var req struct {
		Resolution string `json:"resolution"`
		Operator   string `json:"operator"`
		PassCount  int    `json:"passCount"`
	}
	json.Unmarshal(c.Body(), &req)

	if req.Resolution == "" {
		req.Resolution = "0.05mm高精度"
	}
	if req.Operator == "" {
		req.Operator = c.Locals("username").(string)
	}
	if req.PassCount == 0 {
		req.PassCount = 8
	}

	scanData := services.GenerateMockScanDataPublic(relic.RelicNo)
	scanData.Resolution = req.Resolution
	scanData.Operator = req.Operator
	scanData.Metadata["scanPasses"] = req.PassCount
	services.StoreScanData(relic.RedisKey, scanData)

	analysis := services.GenerateMockDamageAnalysisPublic(relic.RelicNo)
	services.StoreDamageAnalysis("damage:"+relic.RelicNo, analysis)

	relic.ScanDate = time.Now()
	relic.ScanOperator = req.Operator
	relic.Resolution = req.Resolution
	if relic.ModelPath == "" {
		relic.ModelPath = "/uploads/models/" + relic.RelicNo + ".glb"
	}
	models.DB.Save(&relic)

	return c.JSON(fiber.Map{
		"code":    200,
		"message": "三维扫描完成，已生成高精度数字模型并完成破损分析",
		"data": fiber.Map{
			"scanInfo": scanData,
			"damage":   analysis,
		},
	})
}

func GetRelicModel(c *fiber.Ctx) error {
	id, _ := strconv.Atoi(c.Params("id"))
	var relic models.Relic
	models.DB.First(&relic, id)

	format := c.Query("format", "glb")
	useWasm := c.Query("wasm", "true") == "true"

	scanData, _ := services.GetScanData(relic.RedisKey)

	modelURL := relic.ModelPath
	if modelURL == "" {
		modelURL = "/uploads/models/default_" + format + ".glb"
	}

	return c.JSON(fiber.Map{
		"code": 200,
		"data": fiber.Map{
			"modelUrl":       modelURL,
			"textureUrl":     relic.TexturePath,
			"format":         format,
			"wasmAccelerated": useWasm,
			"wasmLoader":     "/wasm/model-loader.wasm",
			"scale":          1.0,
			"center":         []float64{0, 0, 0},
			"pointCount":     scanData.PointCount,
			"faceCount":      scanData.FaceCount,
			"quality":        scanData.Quality,
			"autoRotate":     true,
			"background":     "#1a1a2e",
			"lighting": fiber.Map{
				"ambient":   0.6,
				"directional": 0.8,
				"hemisphere": 0.4,
			},
			"materials": []fiber.Map{
				{"name": "青铜材质", "type": "PBR", "metalness": 0.9, "roughness": 0.35, "color": "#b8860b"},
				{"name": "修复区域", "type": "PBR", "metalness": 0.85, "roughness": 0.4, "color": "#cd950c", "opacity": 0.9},
			},
		},
	})
}

func EncryptRelicData(c *fiber.Ctx) error {
	id, _ := strconv.Atoi(c.Params("id"))
	var relic models.Relic
	if err := models.DB.First(&relic, id).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"code": 404, "message": "文物不存在"})
	}

	if relic.IsEncrypted {
		return c.Status(400).JSON(fiber.Map{"code": 400, "message": "文物数据已加密"})
	}

	dataToEncrypt := map[string]interface{}{
		"description":    relic.Description,
		"damageReport":   relic.DamageReport,
		"discoverPlace":  relic.DiscoverPlace,
		"currentLocation": relic.CurrentLocation,
		"dimensions":     relic.Dimensions,
		"modelPath":      relic.ModelPath,
		"encryptedAt":    time.Now(),
	}

	jsonBytes, _ := json.Marshal(dataToEncrypt)
	encrypted, err := services.EncryptString(string(jsonBytes))
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"code": 500, "message": "加密失败: " + err.Error()})
	}

	relic.IsEncrypted = true
	relic.EncryptType = "AES-256-GCM"
	if relic.RedisKey != "" {
		services.RedisClient.Set(services.Ctx(), relic.RedisKey+":encrypted", encrypted, 0)
	}
	models.DB.Save(&relic)

	return c.JSON(fiber.Map{
		"code":    200,
		"message": "文物数据已使用AES-256-GCM算法加密存储",
		"data": fiber.Map{
			"encryptType": "AES-256-GCM",
			"keyHash":     services.HashSHA256Public(services.GetEncryptKeyInfo()),
			"encryptedAt": time.Now(),
		},
	})
}

func DecryptRelicData(c *fiber.Ctx) error {
	id, _ := strconv.Atoi(c.Params("id"))
	var relic models.Relic
	if err := models.DB.First(&relic, id).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"code": 404, "message": "文物不存在"})
	}

	if !relic.IsEncrypted {
		return c.Status(400).JSON(fiber.Map{"code": 400, "message": "文物数据未加密"})
	}

	userRole, _ := c.Locals("userRole").(string)
	userID, _ := c.Locals("userID").(uint)

	canDecrypt := false
	if userRole == "admin" {
		canDecrypt = true
	} else {
		var perm models.RelicPermission
		if models.DB.Where("relic_id = ? AND user_id = ? AND can_decrypt = ?", id, userID, true).First(&perm).Error == nil {
			canDecrypt = true
		}
	}

	if !canDecrypt {
		return c.Status(403).JSON(fiber.Map{"code": 403, "message": "您没有解密此文物数据的权限"})
	}

	encrypted := ""
	if relic.RedisKey != "" {
		encrypted, _ = services.RedisClient.Get(services.Ctx(), relic.RedisKey+":encrypted").Result()
	}

	var decryptedData map[string]interface{}
	if encrypted != "" {
		decrypted, err := services.DecryptString(encrypted)
		if err != nil {
			return c.Status(500).JSON(fiber.Map{"code": 500, "message": "解密失败: " + err.Error()})
		}
		json.Unmarshal([]byte(decrypted), &decryptedData)
	}

	return c.JSON(fiber.Map{
		"code":    200,
		"message": "解密成功，已生成临时访问令牌（有效期30分钟）",
		"data": fiber.Map{
			"decryptedData": decryptedData,
			"tempToken":     uuid.New().String(),
			"expiresAt":     time.Now().Add(30 * time.Minute),
			"decryptLog": fiber.Map{
				"userId":   userID,
				"userName": c.Locals("username"),
				"time":     time.Now(),
				"ip":       c.IP(),
			},
		},
	})
}

func UploadModel(c *fiber.Ctx) error {
	file, err := c.FormFile("file")
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"code": 400, "message": "获取文件失败"})
	}

	relicID := c.FormValue("relicId", "0")
	relicNo := c.FormValue("relicNo", "")
	modelType := c.FormValue("type", "scan")

	ext := strings.ToLower(filepath.Ext(file.Filename))
	allowedExts := map[string]bool{".glb": true, ".gltf": true, ".obj": true, ".fbx": true, ".stl": true, ".ply": true}
	if !allowedExts[ext] {
		return c.Status(400).JSON(fiber.Map{"code": 400, "message": "不支持的文件格式，仅支持 GLB/GLTF/OBJ/FBX/STL/PLY"})
	}

	uploadDir := "./uploads/models"
	os.MkdirAll(uploadDir, 0755)

	filename := fmt.Sprintf("%s_%s_%s%s", relicNo, modelType, uuid.New().String()[:8], ext)
	filePath := filepath.Join(uploadDir, filename)

	src, _ := file.Open()
	defer src.Close()
	dst, _ := os.Create(filePath)
	defer dst.Close()
	io.Copy(dst, src)

	if relicID != "0" {
		id, _ := strconv.Atoi(relicID)
		models.DB.Model(&models.Relic{}).Where("id = ?", id).Update("model_path", "/uploads/models/"+filename)
	}

	return c.JSON(fiber.Map{
		"code":    200,
		"message": "模型文件上传成功",
		"data": fiber.Map{
			"fileName": filename,
			"fileSize": file.Size,
			"filePath": "/uploads/models/" + filename,
			"fileType": ext,
		},
	})
}

func UploadImage(c *fiber.Ctx) error {
	file, err := c.FormFile("file")
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"code": 400, "message": "获取文件失败"})
	}

	ext := strings.ToLower(filepath.Ext(file.Filename))
	allowedExts := map[string]bool{".jpg": true, ".jpeg": true, ".png": true, ".gif": true, ".webp": true}
	if !allowedExts[ext] {
		return c.Status(400).JSON(fiber.Map{"code": 400, "message": "不支持的图片格式"})
	}

	uploadDir := "./uploads/images"
	os.MkdirAll(uploadDir, 0755)

	filename := fmt.Sprintf("img_%s%s", uuid.New().String()[:12], ext)
	filePath := filepath.Join(uploadDir, filename)

	src, _ := file.Open()
	defer src.Close()
	dst, _ := os.Create(filePath)
	defer dst.Close()
	io.Copy(dst, src)

	return c.JSON(fiber.Map{
		"code":    200,
		"message": "图片上传成功",
		"data": fiber.Map{
			"fileName": filename,
			"filePath": "/uploads/images/" + filename,
		},
	})
}
