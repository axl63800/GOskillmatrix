package handlers

import (
	"bytes"
	"crypto/rand"
	"encoding/hex"
	"io"
	"log"
	"net/http"
	"skillmatrix/backend/config"
	"skillmatrix/backend/models"
	"skillmatrix/backend/utils"
	"time"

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

type ForgotPasswordInput struct {
	Email string `json:"email" binding:"required,email"`
}

type ResetPasswordInput struct {
	Token       string `json:"token" binding:"required"`
	NewPassword string `json:"newPassword" binding:"required,min=6"`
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

// ForgotPassword generates a password reset token and sends it to the user
func ForgotPassword(c *gin.Context) {
	var input ForgotPasswordInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var user models.User
	if err := config.DB.Where("email = ?", input.Email).First(&user).Error; err != nil {
		// Don't reveal if email exists for security
		c.JSON(http.StatusOK, gin.H{"message": "If the email exists, a reset link has been sent"})
		return
	}

	// Generate random reset token
	tokenBytes := make([]byte, 32)
	if _, err := rand.Read(tokenBytes); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not generate reset token"})
		return
	}
	resetToken := hex.EncodeToString(tokenBytes)

	// Hash the token before storing (for security)
	hashedToken, err := bcrypt.GenerateFromPassword([]byte(resetToken), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not process reset token"})
		return
	}

	// Store the hashed token and expiration in user record
	user.ResetToken = string(hashedToken)
	user.ResetTokenExpiry = time.Now().Add(15 * time.Minute) // 15 minutes expiry

	if err := config.DB.Save(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not save reset token"})
		return
	}

	// TODO: Send email with reset link containing the plain token
	// For now, return it in the response (DEV MODE ONLY)
	log.Printf("Password reset token for %s: %s", user.Email, resetToken)

	c.JSON(http.StatusOK, gin.H{
		"message": "If the email exists, a reset link has been sent",
		"resetToken": resetToken, // Remove this in production
	})
}

// ResetPassword validates the reset token and updates the password
func ResetPassword(c *gin.Context) {
	var input ResetPasswordInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Find user with valid reset token
	var users []models.User
	if err := config.DB.Where("reset_token IS NOT NULL AND reset_token_expiry > ?", time.Now()).Find(&users).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid or expired reset token"})
		return
	}

	var user models.User
	found := false
	for _, u := range users {
		if err := bcrypt.CompareHashAndPassword([]byte(u.ResetToken), []byte(input.Token)); err == nil {
			user = u
			found = true
			break
		}
	}

	if !found {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid or expired reset token"})
		return
	}

	// Hash new password
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(input.NewPassword), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not hash password"})
		return
	}

	// Update password and clear reset token
	user.Password = string(hashedPassword)
	user.ResetToken = ""
	user.ResetTokenExpiry = time.Time{}

	if err := config.DB.Save(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not update password"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Password has been reset successfully"})
}
