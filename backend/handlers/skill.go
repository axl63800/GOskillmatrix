package handlers

import (
	"net/http"
	"github.com/gin-gonic/gin"
	"skillmatrix/backend/models"
	"skillmatrix/backend/config"
)

func GetSkills(c *gin.Context) {
	var skills []models.Skill
	config.DB.Find(&skills)
	c.JSON(http.StatusOK, skills)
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
