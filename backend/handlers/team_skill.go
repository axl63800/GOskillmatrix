package handlers

import (
    "net/http"
    "github.com/gin-gonic/gin"
    "skillmatrix/backend/models"
    "skillmatrix/backend/config"
)

// GET /teams/:id/skills
func GetTeamSkills(c *gin.Context) {
    teamID := c.Param("id")
    var team models.Team

    if err := config.DB.Preload("RequiredSkills.Skill").First(&team, teamID).Error; err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Team not found"})
        return
    }

    c.JSON(http.StatusOK, team.RequiredSkills)
}

// GET /teams/:id/skills/comparison
func GetTeamSkillComparison(c *gin.Context) {
    teamID := c.Param("id")
    var team models.Team

    if err := config.DB.Preload("Members.UserSkills.Skill").
        Preload("RequiredSkills.Skill").
        First(&team, teamID).Error; err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Team not found"})
        return
    }

    type SkillComparison struct {
        Name     string  `json:"name"`
        Required int     `json:"required"`
        Actual   float64 `json:"actual"`
    }

    skillMap := make(map[uint]*SkillComparison)

    // Initialize required skills
    for _, rs := range team.RequiredSkills {
        skillMap[rs.SkillID] = &SkillComparison{
            Name:     rs.Skill.Name,
            Required: rs.RequiredLevel,
            Actual:   0,
        }
    }

    // Calculate actual average skills
    for _, member := range team.Members {
        for _, us := range member.UserSkills {
            if comp, exists := skillMap[us.SkillID]; exists {
                comp.Actual += float64(us.Level)
            }
        }
    }

    // Calculate averages
    comparisons := make([]SkillComparison, 0)
    memberCount := float64(len(team.Members))
    if memberCount > 0 {
        for _, comp := range skillMap {
            comp.Actual /= memberCount
            comparisons = append(comparisons, *comp)
        }
    }

    c.JSON(http.StatusOK, comparisons)
}

// GET /teams/:id/skill-gaps
func GetTeamSkillGaps(c *gin.Context) {
    teamID := c.Param("id")
    var team models.Team

    if err := config.DB.Preload("Members.UserSkills.Skill").
        Preload("RequiredSkills.Skill").
        First(&team, teamID).Error; err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Team not found"})
        return
    }

    type SkillGap struct {
        SkillName     string `json:"skillName"`
        Required      int    `json:"required"`
        Current       int    `json:"current"`
        RequiredCount int    `json:"requiredCount"`
        CurrentCount  int    `json:"currentCount"`
        Gap          int    `json:"gap"`
        Percentage    int    `json:"percentage"`
    }

    gaps := make([]SkillGap, 0)

    for _, rs := range team.RequiredSkills {
        current := 0
        currentCount := 0

        // Count members with required skill level
        for _, member := range team.Members {
            for _, us := range member.UserSkills {
                if us.SkillID == rs.SkillID && us.Level >= rs.RequiredLevel {
                    currentCount++
                }
                if us.SkillID == rs.SkillID {
                    current += us.Level
                }
            }
        }

        gap := rs.RequiredCount - currentCount
        percentage := 0
        if rs.RequiredCount > 0 {
            percentage = (currentCount * 100) / rs.RequiredCount
        }

        gaps = append(gaps, SkillGap{
            SkillName:     rs.Skill.Name,
            Required:      rs.RequiredLevel,
            Current:       current,
            RequiredCount: rs.RequiredCount,
            CurrentCount:  currentCount,
            Gap:          gap,
            Percentage:    percentage,
        })
    }

    c.JSON(http.StatusOK, gaps)
}
