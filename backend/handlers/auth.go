package handlers

import (
	"bytes"
	"io"
	"log"
	"net/http"
	"skillmatrix/backend/config"
	"skillmatrix/backend/models"
	"skillmatrix/backend/utils"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
)

type LoginInput struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required,min=6"`
}

type RegisterInput struct {
	Name     string `json:"name" binding:"required"`
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required,min=6"`
}

func Register(c *gin.Context) {
	var input RegisterInput

	// Log raw request body for debugging
	body, _ := c.GetRawData()
	c.Request.Body = io.NopCloser(bytes.NewBuffer(body))
	log.Printf("Register request body: %s", string(body))

	if err := c.ShouldBindJSON(&input); err != nil {
		log.Printf("Register validation error: %v", err)
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	log.Printf("Register input: Name=%s, Email=%s, Password length=%d", input.Name, input.Email, len(input.Password))

	// Check if user exists
	var existingUser models.User
	if err := config.DB.Where("email = ?", input.Email).First(&existingUser).Error; err == nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Email already registered"})
		return
	}

	// Hash password
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not hash password"})
		return
	}

	// Check if this is the first user in the database
	var userCount int64
	config.DB.Model(&models.User{}).Count(&userCount)

	// Assign roles: first user gets all admin roles, others get basic user role
	var userRoles models.RoleSlice
	if userCount == 0 {
		// First user gets all admin privileges
		userRoles = models.RoleSlice{
			models.RoleAdmin,
			models.RoleSkillManager,
			models.RoleTeamManager,
			models.RoleJobManager,
			models.RoleUser,
		}
		log.Printf("First user registration - assigning admin roles to: %s", input.Email)
	} else {
		// Regular user gets basic role
		userRoles = models.RoleSlice{models.RoleUser}
	}

	user := models.User{
		Name:     input.Name,
		Email:    input.Email,
		Password: string(hashedPassword),
		Roles:    userRoles,
	}

	if result := config.DB.Create(&user); result.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not create user"})
		return
	}

	// Generate token
	token, err := utils.GenerateToken(user.ID, user.Email, string(user.Roles[0]))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not generate token"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"token": token,
		"user": gin.H{
			"id":    user.ID,
			"name":  user.Name,
			"email": user.Email,
			"roles": user.Roles,
		},
	})
}

func Login(c *gin.Context) {
	var input LoginInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var user models.User
	if err := config.DB.Where("email = ?", input.Email).First(&user).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid credentials"})
		return
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(input.Password)); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid credentials"})
		return
	}

	token, err := utils.GenerateToken(user.ID, user.Email, string(user.Roles[0]))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not generate token"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"token": token,
		"user": gin.H{
			"id":    user.ID,
			"name":  user.Name,
			"email": user.Email,
			"roles": user.Roles,
		},
	})
}

func RefreshToken(c *gin.Context) {
	userID := c.MustGet("userID").(uint)
	userRole := c.MustGet("userRole").(models.Role)
	userEmail := c.MustGet("userEmail").(string)

	token, err := utils.GenerateToken(userID, userEmail, string(userRole))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not generate token"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"token": token})
}

func GetMe(c *gin.Context) {
	userID := c.MustGet("userID").(uint)

	var user models.User
	if err := config.DB.First(&user, userID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"id":        user.ID,
		"name":      user.Name,
		"email":     user.Email,
		"roles":     user.Roles,
		"teamId":    user.TeamID,
		"jobId":     user.JobID,
		"createdAt": user.CreatedAt,
		"updatedAt": user.UpdatedAt,
	})
}

// PromoteToAdmin promotes a user to admin role with all permissions
func PromoteToAdmin(c *gin.Context) {
	email := c.Param("email")

	var user models.User
	if err := config.DB.Where("email = ?", email).First(&user).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	// Give user ALL roles (full admin privileges)
	user.Roles = models.RoleSlice{
		models.RoleAdmin,
		models.RoleSkillManager,
		models.RoleTeamManager,
		models.RoleJobManager,
		models.RoleUser,
	}

	if err := config.DB.Save(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to promote user"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "User promoted to admin with all privileges",
		"roles":   user.Roles,
	})
}
