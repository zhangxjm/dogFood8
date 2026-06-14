package middleware

import (
	"errors"
	"strings"
	"time"

	"relic-digital-twin/models"

	"github.com/gofiber/fiber/v2"
	"github.com/golang-jwt/jwt/v5"
)

var jwtSecret []byte

type Claims struct {
	UserID   uint   `json:"userId"`
	Username string `json:"username"`
	Role     string `json:"role"`
	jwt.RegisteredClaims
}

func InitJWT(secret string) {
	jwtSecret = []byte(secret)
}

func GenerateToken(user *models.User) (string, string, error) {
	accessToken := jwt.NewWithClaims(jwt.SigningMethodHS256, Claims{
		UserID:   user.ID,
		Username: user.Username,
		Role:     user.Role,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(2 * time.Hour)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			Issuer:    "relic-system",
		},
	})

	accessStr, err := accessToken.SignedString(jwtSecret)
	if err != nil {
		return "", "", err
	}

	refreshToken := jwt.NewWithClaims(jwt.SigningMethodHS256, Claims{
		UserID:   user.ID,
		Username: user.Username,
		Role:     user.Role,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(7 * 24 * time.Hour)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			Issuer:    "relic-system",
		},
	})

	refreshStr, err := refreshToken.SignedString(jwtSecret)
	if err != nil {
		return "", "", err
	}

	return accessStr, refreshStr, nil
}

func ParseToken(tokenStr string) (*Claims, error) {
	token, err := jwt.ParseWithClaims(tokenStr, &Claims{}, func(token *jwt.Token) (interface{}, error) {
		return jwtSecret, nil
	})
	if err != nil {
		return nil, err
	}
	claims, ok := token.Claims.(*Claims)
	if !ok || !token.Valid {
		return nil, errors.New("invalid token")
	}
	return claims, nil
}

func AuthRequired() fiber.Handler {
	return func(c *fiber.Ctx) error {
		authHeader := c.Get("Authorization")
		if authHeader == "" {
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{
				"code":    401,
				"message": "未提供认证令牌",
			})
		}

		parts := strings.Split(authHeader, " ")
		if len(parts) != 2 || parts[0] != "Bearer" {
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{
				"code":    401,
				"message": "认证令牌格式错误",
			})
		}

		claims, err := ParseToken(parts[1])
		if err != nil {
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{
				"code":    401,
				"message": "认证令牌无效或已过期",
			})
		}

		c.Locals("userID", claims.UserID)
		c.Locals("username", claims.Username)
		c.Locals("userRole", claims.Role)

		var user models.User
		if err := models.DB.First(&user, claims.UserID).Error; err == nil {
			user.LastLoginAt = time.Now()
			user.LastLoginIP = c.IP()
			models.DB.Save(&user)
			c.Locals("user", &user)
		}

		go createLog(c, claims.UserID, claims.Username, "access", "auth", "", 0, "")

		return c.Next()
	}
}

func RequireRole(roles ...string) fiber.Handler {
	return func(c *fiber.Ctx) error {
		userRole, ok := c.Locals("userRole").(string)
		if !ok {
			return c.Status(fiber.StatusForbidden).JSON(fiber.Map{
				"code":    403,
				"message": "权限不足",
			})
		}

		for _, role := range roles {
			if userRole == role {
				return c.Next()
			}
		}

		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{
			"code":    403,
			"message": "角色权限不足，需要角色：" + strings.Join(roles, "、"),
		})
	}
}

func CheckRelicPermission() fiber.Handler {
	return func(c *fiber.Ctx) error {
		userRole, _ := c.Locals("userRole").(string)
		userID, _ := c.Locals("userID").(uint)

		if userRole == "admin" {
			return c.Next()
		}

		relicID, err := c.ParamsInt("id")
		if err != nil {
			relicID, _ = c.ParamsInt("relicId")
		}

		if relicID == 0 {
			return c.Next()
		}

		var perm models.RelicPermission
		result := models.DB.Where("relic_id = ? AND user_id = ? AND can_view = ?", relicID, userID, true).First(&perm)
		if result.Error != nil {
			return c.Status(fiber.StatusForbidden).JSON(fiber.Map{
				"code":    403,
				"message": "您无权访问此文物数据",
			})
		}

		if !perm.ExpiresAt.IsZero() && perm.ExpiresAt.Before(time.Now()) {
			return c.Status(fiber.StatusForbidden).JSON(fiber.Map{
				"code":    403,
				"message": "访问权限已过期",
			})
		}

		return c.Next()
	}
}

func createLog(c *fiber.Ctx, userID uint, username, action, module, targetType string, targetID uint, detail string) {
	log := models.OperationLog{
		UserID:     userID,
		Username:   username,
		Action:     action,
		Module:     module,
		TargetType: targetType,
		TargetID:   targetID,
		Detail:     detail,
		IPAddress:  c.IP(),
		UserAgent:  c.Get("User-Agent"),
	}
	models.DB.Create(&log)
}

func LogOperation(action, module, targetType string, targetID uint) fiber.Handler {
	return func(c *fiber.Ctx) error {
		userID, _ := c.Locals("userID").(uint)
		username, _ := c.Locals("username").(string)

		go createLog(c, userID, username, action, module, targetType, targetID, string(c.Body()))

		return c.Next()
	}
}
