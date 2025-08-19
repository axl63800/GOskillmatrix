package handlers

import (
	"net/http"
	"github.com/gin-gonic/gin"
	"skillmatrix/backend/models"
	"skillmatrix/backend/config"
	"skillmatrix/backend/utils"
)

func GetSkills(c *gin.Context) {
	// Get pagination parameters
	params := utils.GetPaginationParams(c)
	
	// Build query with search
	query := config.DB.Model(&models.Skill{})
	
	if params.Search != "" {
		searchPattern := "%" + params.Search + "%"
		query = query.Where("name ILIKE ? OR description ILIKE ?", searchPattern, searchPattern)
	}
	
	var skills []models.Skill
	result, err := utils.Paginate(query, params, &skills)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch skills"})
		return
	}
	
	c.JSON(http.StatusOK, result)
}

func GetSkillByID(c *gin.Context) {
	id := c.Param("id")
	var skill models.Skill
	if err := config.DB.First(&skill, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Skill not found"})
		return
	}
	c.JSON(http.StatusOK, skill)
}

func CreateSkill(c *gin.Context) {
	var skill models.Skill
	if err := c.ShouldBindJSON(&skill); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	config.DB.Create(&skill)
	c.JSON(http.StatusCreated, skill)
}

func UpdateSkill(c *gin.Context) {
	id := c.Param("id")
	var skill models.Skill
	if err := config.DB.First(&skill, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Skill not found"})
		return
	}

	if err := c.ShouldBindJSON(&skill); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	config.DB.Save(&skill)
	c.JSON(http.StatusOK, skill)
}

func DeleteSkill(c *gin.Context) {
	id := c.Param("id")
	if err := config.DB.Delete(&models.Skill{}, id).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.Status(http.StatusNoContent)
}
