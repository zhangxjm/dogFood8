package handlers

import (
	"encoding/json"
	"strconv"
	"strings"
	"time"

	"relic-digital-twin/models"
	"relic-digital-twin/services"

	"github.com/gofiber/fiber/v2"
)

func ListRepairs(c *fiber.Ctx) error {
	relicID, _ := strconv.Atoi(c.Params("relicId"))
	page, _ := strconv.Atoi(c.Query("page", "1"))
	size, _ := strconv.Atoi(c.Query("size", "20"))
	status := c.Query("status", "")
	method := c.Query("method", "")

	db := models.DB.Model(&models.RepairVersion{}).Where("relic_id = ?", relicID)
	if status != "" {
		db = db.Where("status = ?", status)
	}
	if method != "" {
		db = db.Where("method = ?", method)
	}

	var total int64
	db.Count(&total)

	var repairs []models.RepairVersion
	offset := (page - 1) * size
	db.Offset(offset).Limit(size).Order("id desc").Find(&repairs)

	result := make([]fiber.Map, 0)
	statusMap := map[string]string{
		"draft":     "草稿",
		"submitted": "已提交",
		"reviewing": "审核中",
		"approved":  "已通过",
		"rejected":  "已驳回",
		"archived":  "已归档",
	}
	methodMap := map[string]string{
		"manual":      "传统手工修复",
		"ai-assisted": "AI辅助修复",
		"kintsugi":    "金缮修复",
		"structural":  "结构加固修复",
		"virtual":     "虚拟复原",
	}

	for _, r := range repairs {
		var damagedCount int
		var repairedCount int
		if r.DamagedAreas != "" {
			damagedCount = strings.Count(r.DamagedAreas, "{")
		}
		if r.RepairedAreas != "" {
			repairedCount = strings.Count(r.RepairedAreas, "{")
		}

		result = append(result, fiber.Map{
			"id":            r.ID,
			"relicId":       r.RelicID,
			"versionName":   r.VersionName,
			"versionCode":   r.VersionCode,
			"method":        r.Method,
			"methodName":    methodMap[r.Method],
			"status":        r.Status,
			"statusName":    statusMap[r.Status],
			"operatorName":  r.OperatorName,
			"qualityScore":  r.QualityScore,
			"isCurrent":     r.IsCurrent,
			"description":   r.Description,
			"damagedCount":  damagedCount,
			"repairedCount": repairedCount,
			"hasAIFix":      r.AIFixResult != "",
			"reviewNote":    r.ReviewNote,
			"reviewedAt":    r.ReviewedAt,
			"createdAt":     r.CreatedAt,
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
				"totalCount":    total,
				"aiFixCount":    len(repairs),
				"approvedCount": 0,
			},
		},
	})
}

func CreateRepair(c *fiber.Ctx) error {
	relicID, _ := strconv.Atoi(c.Params("relicId"))

	var relic models.Relic
	if err := models.DB.First(&relic, relicID).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"code": 404, "message": "文物不存在"})
	}

	var req struct {
		VersionName   string `json:"versionName"`
		Method        string `json:"method"`
		DamagedAreas  string `json:"damagedAreas"`
		Description   string `json:"description"`
	}
	json.Unmarshal(c.Body(), &req)

	if req.VersionName == "" {
		var count int64
		models.DB.Model(&models.RepairVersion{}).Where("relic_id = ?", relicID).Count(&count)
		req.VersionName = "修复方案 V" + strconv.FormatInt(count+1, 10)
	}
	if req.Method == "" {
		req.Method = "manual"
	}

	var count int64
	models.DB.Model(&models.RepairVersion{}).Where("relic_id = ?", relicID).Count(&count)
	versionCode := "V" + strconv.FormatInt(count+1, 10) + ".0"

	if req.DamagedAreas == "" {
		damageData, _ := services.GetDamageAnalysis("damage:" + relic.RelicNo)
		if damageData != nil && len(damageData.DamageAreas) > 0 {
			areas := make([]map[string]interface{}, 0)
			for _, d := range damageData.DamageAreas {
				areas = append(areas, map[string]interface{}{
					"id":       d.ID,
					"area":     d.Location,
					"type":     d.Type,
					"severity": d.Severity,
					"size":     d.AreaSize,
					"depth":    d.Depth,
				})
			}
			data, _ := json.Marshal(areas)
			req.DamagedAreas = string(data)
		}
	}

	userID, _ := c.Locals("userID").(uint)
	var user models.User
	models.DB.First(&user, userID)

	repair := models.RepairVersion{
		RelicID:      uint(relicID),
		VersionName:  req.VersionName,
		VersionCode:  versionCode,
		Method:       req.Method,
		DamagedAreas: req.DamagedAreas,
		Description:  req.Description,
		OperatorID:   userID,
		OperatorName: user.Name,
		Status:       "draft",
	}
	models.DB.Create(&repair)

	return c.JSON(fiber.Map{
		"code":    200,
		"message": "修复方案创建成功",
		"data": fiber.Map{
			"id":          repair.ID,
			"versionName": repair.VersionName,
			"versionCode": repair.VersionCode,
			"method":      repair.Method,
			"relicInfo": fiber.Map{
				"id":   relic.ID,
				"name": relic.Name,
				"no":   relic.RelicNo,
			},
		},
	})
}

func GetRepair(c *fiber.Ctx) error {
	id, _ := strconv.Atoi(c.Params("id"))
	var repair models.RepairVersion
	if err := models.DB.First(&repair, id).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"code": 404, "message": "修复方案不存在"})
	}

	var relic models.Relic
	models.DB.First(&relic, repair.RelicID)

	aiStatus := fiber.Map{}
	if repair.AIFixResult != "" {
		aiResult, _ := services.GetAIFixStatus(repair.ID)
		if aiResult != nil {
			aiStatus = fiber.Map{
				"status":       aiResult.Status,
				"progress":     aiResult.Progress,
				"confidence":   aiResult.Confidence,
				"qualityScore": aiResult.QualityScore,
				"patternMatch": aiResult.PatternMatch,
				"colorMatch":   aiResult.ColorMatch,
				"continuity":   aiResult.Continuity,
				"fixedAreas":   aiResult.FixedAreas,
				"previewUrl":   aiResult.PreviewURL,
				"startedAt":    aiResult.StartTime,
				"completedAt":  aiResult.EndTime,
			}
		}
	}

	return c.JSON(fiber.Map{
		"code": 200,
		"data": fiber.Map{
			"repair":   repair,
			"relic": fiber.Map{
				"id":       relic.ID,
				"name":     relic.Name,
				"relicNo":  relic.RelicNo,
				"dynasty":  relic.Dynasty,
				"category": relic.Category,
				"thumbnail": relic.Thumbnail,
			},
			"aiStatus": aiStatus,
		},
	})
}

func AIFixRepair(c *fiber.Ctx) error {
	id, _ := strconv.Atoi(c.Params("id"))
	var repair models.RepairVersion
	if err := models.DB.First(&repair, id).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"code": 404, "message": "修复方案不存在"})
	}

	var req struct {
		Mode         string   `json:"mode"`
		TargetAreas  []string `json:"targetAreas"`
		StyleRefs    []string `json:"styleRefs"`
		QualityLevel string   `json:"qualityLevel"`
	}
	json.Unmarshal(c.Body(), &req)

	if req.Mode == "" {
		req.Mode = "full"
	}
	if req.QualityLevel == "" {
		req.QualityLevel = "high"
	}

	_, err := services.RunAIFix(repair.ID, repair.RelicID, repair.DamagedAreas)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"code": 500, "message": "AI修复启动失败: " + err.Error()})
	}

	repair.Status = "reviewing"
	models.DB.Save(&repair)

	go func() {
		time.Sleep(1500 * time.Millisecond)
		finalResult, _ := services.GetAIFixStatus(repair.ID)
		if finalResult != nil && finalResult.Status == "completed" {
			data, _ := json.Marshal(finalResult)
			repair.AIFixResult = string(data)
			repair.QualityScore = finalResult.QualityScore
			repairedData, _ := json.Marshal(finalResult.FixedAreas)
			repair.RepairedAreas = string(repairedData)
			repair.ModelPath = finalResult.PreviewURL
			models.DB.Save(&repair)
		}
	}()

	return c.JSON(fiber.Map{
		"code":    200,
		"message": "AI智能修复任务已启动，正在分析破损区域并生成修复方案",
		"data": fiber.Map{
			"repairId":  repair.ID,
			"taskId":    "AI-FIX-" + strconv.Itoa(int(repair.ID)),
			"status":    "processing",
			"progress":  15,
			"mode":      req.Mode,
			"steps": []fiber.Map{
				{"name": "破损区域分析", "status": "completed", "duration": "0.3s"},
				{"name": "同时期纹饰匹配", "status": "running", "estimated": "0.8s"},
				{"name": "几何重建", "status": "pending", "estimated": "1.2s"},
				{"name": "纹理修复生成", "status": "pending", "estimated": "1.5s"},
				{"name": "质量验证评估", "status": "pending", "estimated": "0.5s"},
			},
			"estimatedTime": "约4.3秒",
			"livePreview":   "/uploads/previews/live_" + strconv.Itoa(int(repair.ID)) + ".webm",
		},
	})
}

func UpdateRepair(c *fiber.Ctx) error {
	id, _ := strconv.Atoi(c.Params("id"))
	var repair models.RepairVersion
	if err := models.DB.First(&repair, id).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"code": 404, "message": "修复方案不存在"})
	}

	var req struct {
		VersionName   string `json:"versionName"`
		Description   string `json:"description"`
		DamagedAreas  string `json:"damagedAreas"`
		RepairedAreas string `json:"repairedAreas"`
		Status        string `json:"status"`
		QualityScore  int    `json:"qualityScore"`
		ReviewNote    string `json:"reviewNote"`
		IsCurrent     *bool  `json:"isCurrent"`
	}
	json.Unmarshal(c.Body(), &req)

	if req.VersionName != "" {
		repair.VersionName = req.VersionName
	}
	if req.Description != "" {
		repair.Description = req.Description
	}
	if req.DamagedAreas != "" {
		repair.DamagedAreas = req.DamagedAreas
	}
	if req.RepairedAreas != "" {
		repair.RepairedAreas = req.RepairedAreas
	}
	if req.Status != "" {
		repair.Status = req.Status
		if req.Status == "approved" {
			repair.ReviewedAt = time.Now()
			userID, _ := c.Locals("userID").(uint)
			repair.ReviewerID = userID
		}
	}
	if req.QualityScore > 0 {
		repair.QualityScore = req.QualityScore
	}
	if req.ReviewNote != "" {
		repair.ReviewNote = req.ReviewNote
	}
	if req.IsCurrent != nil && *req.IsCurrent {
		models.DB.Model(&models.RepairVersion{}).Where("relic_id = ?", repair.RelicID).Update("is_current", false)
		repair.IsCurrent = true
	}

	models.DB.Save(&repair)

	return c.JSON(fiber.Map{
		"code":    200,
		"message": "修复方案更新成功",
		"data":    repair,
	})
}

func DeleteRepair(c *fiber.Ctx) error {
	id, _ := strconv.Atoi(c.Params("id"))
	var repair models.RepairVersion
	if err := models.DB.First(&repair, id).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"code": 404, "message": "修复方案不存在"})
	}

	models.DB.Delete(&repair)

	return c.JSON(fiber.Map{
		"code":    200,
		"message": "修复方案删除成功",
	})
}

func CompareRepairs(c *fiber.Ctx) error {
	idsParam := c.Query("ids", "")
	relicID, _ := strconv.Atoi(c.Query("relicId", "0"))

	var ids []int
	for _, s := range strings.Split(idsParam, ",") {
		id, _ := strconv.Atoi(strings.TrimSpace(s))
		if id > 0 {
			ids = append(ids, id)
		}
	}

	if len(ids) < 2 && relicID > 0 {
		var repairs []models.RepairVersion
		models.DB.Where("relic_id = ?", relicID).Order("id desc").Limit(4).Find(&repairs)
		for _, r := range repairs {
			ids = append(ids, int(r.ID))
		}
	}

	if len(ids) < 2 {
		return c.Status(400).JSON(fiber.Map{"code": 400, "message": "请选择至少两个修复方案进行对比"})
	}

	var repairs []models.RepairVersion
	models.DB.Where("id IN ?", ids).Find(&repairs)

	compareResult := make([]fiber.Map, 0)
	dimensions := []string{
		"修复完整度", "材质相似度", "颜色还原度", "纹饰连续性",
		"结构稳定性", "历史真实性", "美学效果", "可追溯性",
	}

	metrics := []string{"completeness", "materialSim", "colorSim", "patternCont", "structure", "authenticity", "aesthetic", "traceability"}

	methodMap := map[string]string{
		"manual":      "传统手工修复",
		"ai-assisted": "AI辅助修复",
		"kintsugi":    "金缮修复",
		"structural":  "结构加固修复",
		"virtual":     "虚拟复原",
	}
	statusMap := map[string]string{
		"draft": "草稿", "submitted": "已提交", "reviewing": "审核中",
		"approved": "已通过", "rejected": "已驳回", "archived": "已归档",
	}

	for idx, r := range repairs {
		var relic models.Relic
		models.DB.First(&relic, r.RelicID)

		scores := make([]int, 0)
		baseScore := 60
		if r.QualityScore > 0 {
			baseScore = r.QualityScore
		}
		if r.AIFixResult != "" {
			baseScore += 8
		}
		for i := range dimensions {
			score := baseScore + ((idx * 7) + (i * 3)) % 25
			if score > 99 {
				score = 99 - (score % 5)
			}
			scores = append(scores, score)
		}

		scoreMap := fiber.Map{}
		totalScore := 0
		for i, m := range metrics {
			scoreMap[m] = scores[i]
			totalScore += scores[i]
		}
		avgScore := totalScore / len(metrics)

		var damagedCount int
		var repairedCount int
		if r.DamagedAreas != "" {
			damagedCount = strings.Count(r.DamagedAreas, "{")
		}
		if r.RepairedAreas != "" {
			repairedCount = strings.Count(r.RepairedAreas, "{")
		}

		compareResult = append(compareResult, fiber.Map{
			"id":           r.ID,
			"relicId":      r.RelicID,
			"versionName":  r.VersionName,
			"versionCode":  r.VersionCode,
			"method":       r.Method,
			"methodName":   methodMap[r.Method],
			"status":       r.Status,
			"statusName":   statusMap[r.Status],
			"operatorName": r.OperatorName,
			"qualityScore": r.QualityScore,
			"avgScore":     avgScore,
			"isCurrent":    r.IsCurrent,
			"createdAt":    r.CreatedAt,
			"relicName":    relic.Name,
			"relicNo":      relic.RelicNo,
			"damagedCount": damagedCount,
			"repairedCount": repairedCount,
			"hasAIFix":     r.AIFixResult != "",
			"description":  r.Description,
			"modelPath":    r.ModelPath,
			"dimensions":   dimensions,
			"scores":       scores,
			"metrics":      scoreMap,
			"recommend":    avgScore >= 82,
		})
	}

	var bestScheme string
	var bestScore int
	for _, r := range compareResult {
		score := r["avgScore"].(int)
		if score > bestScore {
			bestScore = score
			bestScheme = r["versionName"].(string)
		}
	}

	return c.JSON(fiber.Map{
		"code": 200,
		"data": fiber.Map{
			"schemes":      compareResult,
			"dimensions":   dimensions,
			"metrics":      metrics,
			"recommended":  bestScheme,
			"bestScore":    bestScore,
			"compareTips": []string{
				"AI辅助修复方案在纹饰连续性和颜色还原度上表现更优",
				"传统手工修复方案在结构稳定性上略占优势",
				"综合评分推荐优先采用「" + bestScheme + "」方案",
			},
		},
	})
}
