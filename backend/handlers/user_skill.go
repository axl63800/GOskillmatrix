package handlers

import (
    "net/http"
    "github.com/gin-gonic/gin"
    "skillmatrix/backend/models"
    "skillmatrix/backend/config"
)

// GET /user-skills/me
func GetMySkills(c *gin.Context) {
    userID := c.MustGet("userID").(uint)
    var userSkills []models.UserSkill

    if err := config.DB.Preload("Skill").Where("user_id = ?", userID).Find(&userSkills).Error; err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not fetch skills"})
        return
    }

    c.JSON(http.StatusOK, userSkills)
}

type UpdateUserSkillInput struct {
    Level    int `json:"level" binding:"required,min=1,max=5"`
    Interest int `json:"interest" binding:"required,min=1,max=5"`
}

// PUT /user-skills/me/:skillId
func UpdateMySkill(c *gin.Context) {
    userID := c.MustGet("userID").(uint)
    skillID := c.Param("skillId")

    var input UpdateUserSkillInput
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    var userSkill models.UserSkill
    result := config.DB.Where("user_id = ? AND skill_id = ?", userID, skillID).First(&userSkill)
    
    if result.Error != nil {
        // Create new user skill if it doesn't exist
        userSkill = models.UserSkill{
            UserID:   userID,
            SkillID:  uint(ConvertToUint(skillID)),
            Level:    input.Level,
            Interest: input.Interest,
        }
        if err := config.DB.Create(&userSkill).Error; err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not create skill"})
            return
        }
    } else {
        // Update existing user skill
        userSkill.Level = input.Level
        userSkill.Interest = input.Interest
        if err := config.DB.Save(&userSkill).Error; err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not update skill"})
            return
        }
    }

    // Fetch the updated skill with its relationships
    config.DB.Preload("Skill").First(&userSkill, userSkill.ID)
    c.JSON(http.StatusOK, userSkill)
}

// DELETE /user-skills/me/:skillId
func DeleteMySkill(c *gin.Context) {
    userID := c.MustGet("userID").(uint)
    skillID := c.Param("skillId")

    var userSkill models.UserSkill
    result := config.DB.Where("user_id = ? AND skill_id = ?", userID, skillID).First(&userSkill)
    
    if result.Error != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Skill not found"})
        return
    }

    if err := config.DB.Delete(&userSkill).Error; err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not delete skill"})
        return
    }

    c.JSON(http.StatusOK, gin.H{"message": "Skill deleted successfully"})
}

// DELETE /user-skills/:userSkillId - Delete by userSkill ID
func DeleteUserSkill(c *gin.Context) {
    userID := c.MustGet("userID").(uint)
    userSkillID := c.Param("userSkillId")

    var userSkill models.UserSkill
    result := config.DB.Where("id = ? AND user_id = ?", userSkillID, userID).First(&userSkill)
    
    if result.Error != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "UserSkill not found"})
        return
    }

    if err := config.DB.Delete(&userSkill).Error; err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not delete user skill"})
        return
    }

    c.JSON(http.StatusOK, gin.H{"message": "User skill deleted successfully"})
}

// GET /user-skills/gaps
func GetSkillGaps(c *gin.Context) {
    userID := c.MustGet("userID").(uint)
    
    // Simple approach: get user first, then job and skills separately
    var user models.User
    if err := config.DB.First(&user, userID).Error; err != nil {
        c.JSON(http.StatusOK, []interface{}{})
        return
    }

    // Check if user has a job
    if user.JobID == nil {
        c.JSON(http.StatusOK, []interface{}{})
        return
    }

    // Get job with skills
    var job models.Job
    if err := config.DB.Preload("Skills.Skill").First(&job, *user.JobID).Error; err != nil {
        c.JSON(http.StatusOK, []interface{}{})
        return
    }

    // Get user skills
    var userSkills []models.UserSkill
    if err := config.DB.Preload("Skill").Where("user_id = ?", userID).Find(&userSkills).Error; err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not fetch user skills"})
        return
    }

    type SkillGap struct {
        Skill          models.Skill `json:"skill"`
        CurrentLevel   int          `json:"currentLevel"`
        RequiredLevel  int          `json:"requiredLevel"`
        Gap           int          `json:"gap"`
    }

    gaps := make([]SkillGap, 0)
    userSkillMap := make(map[uint]models.UserSkill)
    for _, us := range userSkills {
        userSkillMap[us.SkillID] = us
    }

    for _, jobSkill := range job.Skills {
        userSkill, exists := userSkillMap[jobSkill.SkillID]
        currentLevel := 0
        if exists {
            currentLevel = userSkill.Level
        }

        if currentLevel < jobSkill.MinLevel {
            gaps = append(gaps, SkillGap{
                Skill:         jobSkill.Skill,
                CurrentLevel:  currentLevel,
                RequiredLevel: jobSkill.MinLevel,
                Gap:          jobSkill.MinLevel - currentLevel,
            })
        }
    }

    c.JSON(http.StatusOK, gaps)
}
