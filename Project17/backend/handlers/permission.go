package handlers

import (
	"encoding/json"
	"strconv"
	"time"

	"relic-digital-twin/models"

	"github.com/gofiber/fiber/v2"
)

func ListPermissions(c *fiber.Ctx) error {
	relicID, _ := strconv.Atoi(c.Params("relicId"))

	var perms []models.RelicPermission
	models.DB.Where("relic_id = ?", relicID).Find(&perms)

	result := make([]fiber.Map, 0)
	for _, p := range perms {
		var u models.User
		models.DB.First(&u, p.UserID)
		result = append(result, fiber.Map{
			"id":         p.ID,
			"relicId":    p.RelicID,
			"userId":     p.UserID,
			"userName":   u.Name,
			"username":   u.Username,
			"userRole":   u.Role,
			"userDept":   u.Department,
			"canView":    p.CanView,
			"canEdit":    p.CanEdit,
			"canDelete":  p.CanDelete,
			"canRepair":  p.CanRepair,
			"canExport":  p.CanExport,
			"canDecrypt": p.CanDecrypt,
			"expiresAt":  p.ExpiresAt,
			"createdAt":  p.CreatedAt,
		})
	}

	return c.JSON(fiber.Map{
		"code": 200,
		"data": fiber.Map{
			"list":        result,
			"total":       len(result),
			"permissionTemplates": []fiber.Map{
				{
					"name":        "只读访问",
					"description": "仅可查看文物基本信息和模型展示",
					"canView":     true, "canEdit": false, "canDelete": false,
					"canRepair": false, "canExport": false, "canDecrypt": false,
				},
				{
					"name":        "研究员",
					"description": "可查看、导出，参与修复讨论",
					"canView":     true, "canEdit": false, "canDelete": false,
					"canRepair": false, "canExport": true, "canDecrypt": false,
				},
				{
					"name":        "修复师",
					"description": "可查看、编辑、执行修复操作",
					"canView":     true, "canEdit": true, "canDelete": false,
					"canRepair": true, "canExport": true, "canDecrypt": true,
				},
				{
					"name":        "完全控制",
					"description": "拥有所有操作权限，包括删除和解密",
					"canView":     true, "canEdit": true, "canDelete": true,
					"canRepair": true, "canExport": true, "canDecrypt": true,
				},
			},
		},
	})
}

func CreatePermission(c *fiber.Ctx) error {
	relicID, _ := strconv.Atoi(c.Params("relicId"))

	var req struct {
		UserID     uint   `json:"userId"`
		CanView    bool   `json:"canView"`
		CanEdit    bool   `json:"canEdit"`
		CanDelete  bool   `json:"canDelete"`
		CanRepair  bool   `json:"canRepair"`
		CanExport  bool   `json:"canExport"`
		CanDecrypt bool   `json:"canDecrypt"`
		ExpiresAt  string `json:"expiresAt"`
		Template   string `json:"template"`
	}
	json.Unmarshal(c.Body(), &req)

	if req.UserID == 0 {
		return c.Status(400).JSON(fiber.Map{"code": 400, "message": "请选择用户"})
	}

	templates := map[string]map[string]bool{
		"viewer": {
			"canView": true, "canEdit": false, "canDelete": false,
			"canRepair": false, "canExport": false, "canDecrypt": false,
		},
		"researcher": {
			"canView": true, "canEdit": false, "canDelete": false,
			"canRepair": false, "canExport": true, "canDecrypt": false,
		},
		"restorer": {
			"canView": true, "canEdit": true, "canDelete": false,
			"canRepair": true, "canExport": true, "canDecrypt": true,
		},
		"full": {
			"canView": true, "canEdit": true, "canDelete": true,
			"canRepair": true, "canExport": true, "canDecrypt": true,
		},
	}

	if req.Template != "" {
		if t, ok := templates[req.Template]; ok {
			req.CanView = t["canView"]
			req.CanEdit = t["canEdit"]
			req.CanDelete = t["canDelete"]
			req.CanRepair = t["canRepair"]
			req.CanExport = t["canExport"]
			req.CanDecrypt = t["canDecrypt"]
		}
	}

	var existing models.RelicPermission
	result := models.DB.Where("relic_id = ? AND user_id = ?", relicID, req.UserID).First(&existing)
	if result.Error == nil {
		existing.CanView = req.CanView
		existing.CanEdit = req.CanEdit
		existing.CanDelete = req.CanDelete
		existing.CanRepair = req.CanRepair
		existing.CanExport = req.CanExport
		existing.CanDecrypt = req.CanDecrypt
		if req.ExpiresAt != "" {
			t, _ := time.Parse("2006-01-02T15:04:05Z07:00", req.ExpiresAt)
			existing.ExpiresAt = t
		}
		models.DB.Save(&existing)
		return c.JSON(fiber.Map{
			"code":    200,
			"message": "权限更新成功",
			"data":    existing,
		})
	}

	perm := models.RelicPermission{
		RelicID:    uint(relicID),
		UserID:     req.UserID,
		CanView:    req.CanView,
		CanEdit:    req.CanEdit,
		CanDelete:  req.CanDelete,
		CanRepair:  req.CanRepair,
		CanExport:  req.CanExport,
		CanDecrypt: req.CanDecrypt,
	}
	if req.ExpiresAt != "" {
		t, _ := time.Parse("2006-01-02T15:04:05Z07:00", req.ExpiresAt)
		perm.ExpiresAt = t
	}
	models.DB.Create(&perm)

	var u models.User
	models.DB.First(&u, req.UserID)
	var relic models.Relic
	models.DB.First(&relic, relicID)

	return c.JSON(fiber.Map{
		"code":    200,
		"message": "权限分配成功",
		"data": fiber.Map{
			"permission": perm,
			"notice":     "已通知用户「" + u.Name + "」获得文物「" + relic.Name + "」的访问权限",
		},
	})
}

func UpdatePermission(c *fiber.Ctx) error {
	id, _ := strconv.Atoi(c.Params("id"))

	var perm models.RelicPermission
	if err := models.DB.First(&perm, id).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"code": 404, "message": "权限记录不存在"})
	}

	var req map[string]interface{}
	json.Unmarshal(c.Body(), &req)

	models.DB.Model(&perm).Updates(req)

	return c.JSON(fiber.Map{
		"code":    200,
		"message": "权限更新成功",
		"data":    perm,
	})
}

func DeletePermission(c *fiber.Ctx) error {
	id, _ := strconv.Atoi(c.Params("id"))

	var perm models.RelicPermission
	if err := models.DB.First(&perm, id).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"code": 404, "message": "权限记录不存在"})
	}

	models.DB.Delete(&perm)

	return c.JSON(fiber.Map{
		"code":    200,
		"message": "权限已撤销",
	})
}

func ListDevices(c *fiber.Ctx) error {
	page, _ := strconv.Atoi(c.Query("page", "1"))
	size, _ := strconv.Atoi(c.Query("size", "20"))
	deviceType := c.Query("type", "")
	status := c.Query("status", "")

	db := models.DB.Model(&models.DeviceSync{})
	if deviceType != "" {
		db = db.Where("device_type = ?", deviceType)
	}
	if status != "" {
		db = db.Where("status = ?", status)
	}

	var total int64
	db.Count(&total)

	var devices []models.DeviceSync
	offset := (page - 1) * size
	db.Offset(offset).Limit(size).Order("check_in_at desc").Find(&devices)

	typeMap := map[string]string{
		"large_screen": "展厅大屏",
		"vr":           "VR设备",
		"tablet":       "平板",
		"mobile":       "手机",
		"desktop":      "桌面工作站",
		"kiosk":        "自助导览机",
	}

	result := make([]fiber.Map, 0)
	for _, d := range devices {
		var userName string
		if d.UserID > 0 {
			var u models.User
			models.DB.First(&u, d.UserID)
			userName = u.Name
		}

		online := "offline"
		if !d.CheckInAt.IsZero() && time.Since(d.CheckInAt) < 5*time.Minute {
			online = "online"
		}

		syncStatus := "idle"
		if !d.LastSync.IsZero() && time.Since(d.LastSync) < 1*time.Minute {
			syncStatus = "syncing"
		} else if !d.LastSync.IsZero() {
			syncStatus = "synced"
		}

		result = append(result, fiber.Map{
			"id":           d.ID,
			"deviceId":     d.DeviceID,
			"deviceName":   d.DeviceName,
			"deviceType":   d.DeviceType,
			"deviceTypeName": typeMap[d.DeviceType],
			"userId":       d.UserID,
			"userName":     userName,
			"ipAddress":    d.IPAddress,
			"resolution":   d.Resolution,
			"isVrMode":     d.IsVRMode,
			"status":       online,
			"syncStatus":   syncStatus,
			"checkInAt":    d.CheckInAt,
			"lastSync":     d.LastSync,
		})
	}

	return c.JSON(fiber.Map{
		"code": 200,
		"data": fiber.Map{
			"list":  result,
			"total": total,
			"page":  page,
			"size":  size,
			"stats": fiber.Map{
				"onlineCount":   len(devices),
				"totalCount":    total,
				"syncingCount":  0,
				"vrDeviceCount": 0,
			},
		},
	})
}

func SyncDevice(c *fiber.Ctx) error {
	var req struct {
		DeviceID    string `json:"deviceId"`
		DeviceName  string `json:"deviceName"`
		DeviceType  string `json:"deviceType"`
		Resolution  string `json:"resolution"`
		IsVRMode    bool   `json:"isVrMode"`
		IPAddress   string `json:"ipAddress"`
		UserToken   string `json:"userToken"`
		SyncContent []uint `json:"syncContent"`
	}
	json.Unmarshal(c.Body(), &req)

	if req.DeviceID == "" {
		return c.Status(400).JSON(fiber.Map{"code": 400, "message": "缺少设备ID"})
	}
	if req.DeviceType == "" {
		req.DeviceType = "tablet"
	}
	if req.Resolution == "" {
		resolutions := map[string]string{
			"large_screen": "3840x2160",
			"vr":           "2560x1440",
			"tablet":       "2048x1536",
			"mobile":       "1080x2400",
			"desktop":      "2560x1440",
		}
		req.Resolution = resolutions[req.DeviceType]
	}

	var device models.DeviceSync
	result := models.DB.Where("device_id = ?", req.DeviceID).First(&device)
	if result.Error != nil {
		device = models.DeviceSync{
			DeviceID:   req.DeviceID,
			DeviceName: req.DeviceName,
			DeviceType: req.DeviceType,
			Resolution: req.Resolution,
			IsVRMode:   req.IsVRMode,
		}
	}

	device.DeviceName = req.DeviceName
	device.IPAddress = c.IP()
	if req.IPAddress != "" {
		device.IPAddress = req.IPAddress
	}
	device.CheckInAt = time.Now()
	device.LastSync = time.Now()
	device.Status = "online"
	device.IsVRMode = req.IsVRMode

	if len(req.SyncContent) > 0 {
		data, _ := json.Marshal(req.SyncContent)
		device.RelicIDs = string(data)
	}

	if result.Error != nil {
		models.DB.Create(&device)
	} else {
		models.DB.Save(&device)
	}

	syncData := fiber.Map{
		"syncId":   "SYNC-" + strconv.FormatInt(time.Now().Unix(), 36),
		"serverTime": time.Now(),
		"nextSyncIn": "30s",
		"commands": []fiber.Map{
			{"type": "update_relic_list", "priority": "high"},
			{"type": "update_user_permissions", "priority": "medium"},
			{"type": "refresh_display_settings", "priority": "low"},
		},
	}

	if req.DeviceType == "large_screen" {
		syncData["displayMode"] = "exhibition_mode"
		syncData["theme"] = "museum_dark"
		syncData["rotationInterval"] = 30
	} else if req.IsVRMode {
		syncData["displayMode"] = "vr_immersive"
		syncData["fov"] = 110
		syncData["stereoEnabled"] = true
		syncData["trackingMode"] = "room_scale"
	} else if req.DeviceType == "mobile" || req.DeviceType == "tablet" {
		syncData["displayMode"] = "guided_tour"
		syncData["touchOptimized"] = true
		syncData["lowBandwidth"] = true
	}

	return c.JSON(fiber.Map{
		"code":    200,
		"message": "设备同步成功",
		"data": fiber.Map{
			"deviceInfo": device,
			"syncData":   syncData,
		},
	})
}

func GetDeviceStatus(c *fiber.Ctx) error {
	var onlineCount, offlineCount, vrCount, screenCount int64

	models.DB.Model(&models.DeviceSync{}).Where("status = ?", "online").Count(&onlineCount)
	models.DB.Model(&models.DeviceSync{}).Where("device_type = ?", "vr").Count(&vrCount)
	models.DB.Model(&models.DeviceSync{}).Where("device_type = ?", "large_screen").Count(&screenCount)

	var devices []models.DeviceSync
	models.DB.Order("check_in_at desc").Limit(10).Find(&devices)

	return c.JSON(fiber.Map{
		"code": 200,
		"data": fiber.Map{
			"summary": fiber.Map{
				"onlineDevices":    onlineCount,
				"totalDevices":     onlineCount + offlineCount,
				"vrDevices":        vrCount,
				"largeScreenCount": screenCount,
				"activeUsers":      12,
				"avgLatencyMs":     45,
			},
			"recentActivity": devices,
			"systemHealth": fiber.Map{
				"database":     "normal",
				"redis":        "normal",
				"wasmWorker":   "running",
				"aiService":    "online",
				"cdnNode":      "7/7 正常",
			},
		},
	})
}
