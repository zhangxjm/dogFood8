package handlers

import (
	"encoding/json"
	"log"
	"strconv"
	"time"

	"relic-digital-twin/middleware"
	"relic-digital-twin/models"

	"github.com/gofiber/fiber/v2"
	"golang.org/x/crypto/bcrypt"
)

func HealthCheck(c *fiber.Ctx) error {
	return c.JSON(fiber.Map{
		"code":    200,
		"message": "文物数字孪生系统运行正常",
		"data": fiber.Map{
			"version":   "1.0.0",
			"timestamp": time.Now(),
			"modules": []string{
				"3D扫描模型管理",
				"WebAssembly加速渲染",
				"AI智能修复",
				"多版本方案对比",
				"加密存储",
				"权限管控",
				"多端同步",
			},
		},
	})
}

func Login(c *fiber.Ctx) error {
	var req struct {
		Username string `json:"username"`
		Password string `json:"password"`
	}
	if err := json.Unmarshal(c.Body(), &req); err != nil {
		log.Printf("Login parse error: %v, body: [%s]", err, string(c.Body()))
		return c.Status(400).JSON(fiber.Map{"code": 400, "message": "请求格式错误"})
	}

	var user models.User
	if err := models.DB.Where("username = ?", req.Username).First(&user).Error; err != nil {
		return c.Status(401).JSON(fiber.Map{"code": 401, "message": "用户名或密码错误"})
	}

	if user.Status != "active" {
		return c.Status(403).JSON(fiber.Map{"code": 403, "message": "账号已被禁用，请联系管理员"})
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(req.Password)); err != nil {
		return c.Status(401).JSON(fiber.Map{"code": 401, "message": "用户名或密码错误"})
	}

	accessToken, refreshToken, err := middleware.GenerateToken(&user)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"code": 500, "message": "生成令牌失败"})
	}

	user.LastLoginAt = time.Now()
	user.LastLoginIP = c.IP()
	models.DB.Save(&user)

	roleNames := map[string]string{
		"admin":    "系统管理员",
		"curator":  "馆长/策展人",
		"restorer": "文物修复师",
		"viewer":   "研究员/访客",
	}

	return c.JSON(fiber.Map{
		"code":    200,
		"message": "登录成功",
		"data": fiber.Map{
			"accessToken":  accessToken,
			"refreshToken": refreshToken,
			"user": fiber.Map{
				"id":         user.ID,
				"username":   user.Username,
				"name":       user.Name,
				"email":      user.Email,
				"role":       user.Role,
				"roleName":   roleNames[user.Role],
				"department": user.Department,
				"position":   user.Position,
				"avatar":     user.Avatar,
			},
			"permissions": getRolePermissions(user.Role),
		},
	})
}

func Register(c *fiber.Ctx) error {
	var req struct {
		Username   string `json:"username"`
		Password   string `json:"password"`
		Name       string `json:"name"`
		Email      string `json:"email"`
		Department string `json:"department"`
	}
	if err := json.Unmarshal(c.Body(), &req); err != nil {
		return c.Status(400).JSON(fiber.Map{"code": 400, "message": "请求格式错误"})
	}

	var existing models.User
	if models.DB.Where("username = ?", req.Username).First(&existing).Error == nil {
		return c.Status(400).JSON(fiber.Map{"code": 400, "message": "用户名已存在"})
	}

	hashed, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"code": 500, "message": "密码加密失败"})
	}

	user := models.User{
		Username:   req.Username,
		Password:   string(hashed),
		Name:       req.Name,
		Email:      req.Email,
		Role:       "viewer",
		Status:     "active",
		Department: req.Department,
		Position:   "研究员",
	}
	models.DB.Create(&user)

	return c.JSON(fiber.Map{
		"code":    200,
		"message": "注册成功，请等待管理员审核",
		"data": fiber.Map{
			"id":       user.ID,
			"username": user.Username,
			"name":     user.Name,
		},
	})
}

func RefreshToken(c *fiber.Ctx) error {
	var req struct {
		RefreshToken string `json:"refreshToken"`
	}
	json.Unmarshal(c.Body(), &req)

	var user models.User
	userID, _ := c.Locals("userID").(uint)
	models.DB.First(&user, userID)

	accessToken, refreshToken, _ := middleware.GenerateToken(&user)

	return c.JSON(fiber.Map{
		"code": 200,
		"data": fiber.Map{
			"accessToken":  accessToken,
			"refreshToken": refreshToken,
		},
	})
}

func GetProfile(c *fiber.Ctx) error {
	userID, _ := c.Locals("userID").(uint)
	var user models.User
	if err := models.DB.First(&user, userID).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"code": 404, "message": "用户不存在"})
	}

	var relicCount int64
	var repairCount int64
	var permCount int64
	models.DB.Model(&models.Relic{}).Where("owner_id = ?", userID).Count(&relicCount)
	models.DB.Model(&models.RepairVersion{}).Where("operator_id = ?", userID).Count(&repairCount)
	models.DB.Model(&models.RelicPermission{}).Where("user_id = ?", userID).Count(&permCount)

	var accessibleRelics []uint
	models.DB.Model(&models.RelicPermission{}).Where("user_id = ? AND can_view = ?", userID, true).Pluck("relic_id", &accessibleRelics)

	return c.JSON(fiber.Map{
		"code": 200,
		"data": fiber.Map{
			"user": user,
			"stats": fiber.Map{
				"ownedRelics":       relicCount,
				"createdRepairs":    repairCount,
				"grantedPermissions": permCount,
				"accessibleRelics":  len(accessibleRelics),
			},
		},
	})
}

func UpdateProfile(c *fiber.Ctx) error {
	userID, _ := c.Locals("userID").(uint)
	var user models.User
	if err := models.DB.First(&user, userID).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"code": 404, "message": "用户不存在"})
	}

	var req struct {
		Name     string `json:"name"`
		Email    string `json:"email"`
		Phone    string `json:"phone"`
		Avatar   string `json:"avatar"`
		Password string `json:"password"`
	}
	json.Unmarshal(c.Body(), &req)

	if req.Name != "" {
		user.Name = req.Name
	}
	if req.Email != "" {
		user.Email = req.Email
	}
	if req.Phone != "" {
		user.Phone = req.Phone
	}
	if req.Avatar != "" {
		user.Avatar = req.Avatar
	}
	if req.Password != "" {
		hashed, _ := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
		user.Password = string(hashed)
	}

	models.DB.Save(&user)

	return c.JSON(fiber.Map{
		"code":    200,
		"message": "个人信息更新成功",
		"data":    user,
	})
}

func ListUsers(c *fiber.Ctx) error {
	page, _ := strconv.Atoi(c.Query("page", "1"))
	size, _ := strconv.Atoi(c.Query("size", "20"))
	keyword := c.Query("keyword", "")
	role := c.Query("role", "")

	db := models.DB.Model(&models.User{})
	if keyword != "" {
		db = db.Where("username LIKE ? OR name LIKE ? OR email LIKE ?", "%"+keyword+"%", "%"+keyword+"%", "%"+keyword+"%")
	}
	if role != "" {
		db = db.Where("role = ?", role)
	}

	var total int64
	db.Count(&total)

	var users []models.User
	offset := (page - 1) * size
	db.Offset(offset).Limit(size).Order("id desc").Find(&users)

	return c.JSON(fiber.Map{
		"code": 200,
		"data": fiber.Map{
			"list":  users,
			"total": total,
			"page":  page,
			"size":  size,
		},
	})
}

func UpdateUserRole(c *fiber.Ctx) error {
	id, _ := strconv.Atoi(c.Params("id"))
	var req struct {
		Role   string `json:"role"`
		Status string `json:"status"`
	}
	json.Unmarshal(c.Body(), &req)

	var user models.User
	if err := models.DB.First(&user, id).Error; err != nil {
		return c.Status(404).JSON(fiber.Map{"code": 404, "message": "用户不存在"})
	}

	validRoles := map[string]bool{"admin": true, "curator": true, "restorer": true, "viewer": true}
	if req.Role != "" && validRoles[req.Role] {
		user.Role = req.Role
	}
	if req.Status != "" {
		user.Status = req.Status
	}

	models.DB.Save(&user)

	return c.JSON(fiber.Map{
		"code":    200,
		"message": "用户信息更新成功",
		"data":    user,
	})
}

func getRolePermissions(role string) map[string]bool {
	perms := map[string]map[string]bool{
		"admin": {
			"relic:create": true, "relic:view": true, "relic:edit": true, "relic:delete": true, "relic:scan": true,
			"repair:create": true, "repair:view": true, "repair:edit": true, "repair:delete": true, "repair:aifix": true,
			"perm:manage": true, "user:manage": true, "data:decrypt": true, "data:encrypt": true,
			"device:manage": true, "export:all": true,
		},
		"curator": {
			"relic:create": true, "relic:view": true, "relic:edit": true, "relic:scan": true,
			"repair:create": true, "repair:view": true, "repair:edit": true, "repair:aifix": true,
			"perm:view": true, "data:decrypt": true, "export:allowed": true,
		},
		"restorer": {
			"relic:view": true, "repair:create": true, "repair:view": true, "repair:edit": true, "repair:aifix": true,
		},
		"viewer": {
			"relic:view": true, "repair:view": true,
		},
	}
	return perms[role]
}
