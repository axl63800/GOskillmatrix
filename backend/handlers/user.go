package handlers

import (
	"net/http"
	"github.com/gin-gonic/gin"
	"skillmatrix/backend/models"
	"skillmatrix/backend/config"
)

// GetUsers returns all users (for team management)
func GetUsers(c *gin.Context) {
	var users []models.User
	
	// Get all users, excluding sensitive fields
	if err := config.DB.Select("id, name, email, role, team_id, job_id").Find(&users).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch users"})
		return
	}
	
	c.JSON(http.StatusOK, users)
}

// GetUserByID returns a specific user by ID
func GetUserByID(c *gin.Context) {
	id := c.Param("id")
	var user models.User
	
	if err := config.DB.Select("id, name, email, role, team_id, job_id").First(&user, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}
	
	c.JSON(http.StatusOK, user)
}

type UpdateJobRequest struct {
	JobID *uint `json:"jobId"`
}

// UpdateMyJob updates the current user's job
func UpdateMyJob(c *gin.Context) {
	userID := c.MustGet("userID").(uint)
	
	var input UpdateJobRequest
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	
	var user models.User
	if err := config.DB.First(&user, userID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}
	
	// Update the job
	user.JobID = input.JobID
	if err := config.DB.Save(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update job"})
		return
	}
	
	c.JSON(http.StatusOK, gin.H{"message": "Job updated successfully"})
}
