package handlers

import (
	"net/http"
	"github.com/gin-gonic/gin"
	"skillmatrix/backend/models"
	"skillmatrix/backend/config"
	"skillmatrix/backend/utils"
)

// GetUsers returns all users with pagination (for team management)
func GetUsers(c *gin.Context) {
	// Get pagination parameters
	params := utils.GetPaginationParams(c)
	
	// Build query with search and exclude sensitive fields
	query := config.DB.Model(&models.User{}).Select("id, name, email, roles, team_id, job_id, created_at, updated_at")
	
	if params.Search != "" {
		searchPattern := "%" + params.Search + "%"
		query = query.Where("name ILIKE ? OR email ILIKE ?", searchPattern, searchPattern)
	}
	
	var users []models.User
	result, err := utils.Paginate(query, params, &users)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch users"})
		return
	}
	
	c.JSON(http.StatusOK, result)
}

// GetUserByID returns a specific user by ID
func GetUserByID(c *gin.Context) {
	id := c.Param("id")
	var user models.User
	
	if err := config.DB.Select("id, name, email, roles, team_id, job_id, created_at, updated_at").First(&user, id).Error; err != nil {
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

type UpdateUserRoleRequest struct {
	Roles []string `json:"roles" binding:"required"`
}

// UpdateUserRole updates a user's role (admin only)
func UpdateUserRole(c *gin.Context) {
	id := c.Param("id")
	
	var input UpdateUserRoleRequest
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	
	// Validate roles
	validRoles := []string{"USER", "TEAM_MANAGER", "JOB_MANAGER", "SKILL_MANAGER", "ADMIN"}
	var roles []models.Role
	
	for _, roleStr := range input.Roles {
		isValidRole := false
		for _, validRole := range validRoles {
			if roleStr == validRole {
				isValidRole = true
				break
			}
		}
		if !isValidRole {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid role: " + roleStr + ". Valid roles are: USER, TEAM_MANAGER, JOB_MANAGER, SKILL_MANAGER, ADMIN"})
			return
		}
		roles = append(roles, models.Role(roleStr))
	}
	
	var user models.User
	if err := config.DB.First(&user, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}
	
	// Update the roles
	user.Roles = roles
	if err := config.DB.Save(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update user roles"})
		return
	}
	
	c.JSON(http.StatusOK, user)
}

// DeleteUser deletes a user (admin only)
func DeleteUser(c *gin.Context) {
	id := c.Param("id")
	
	var user models.User
	if err := config.DB.First(&user, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}
	
	// Delete the user
	if err := config.DB.Delete(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete user"})
		return
	}
	
	c.JSON(http.StatusOK, gin.H{"message": "User deleted successfully"})
}
