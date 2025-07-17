package handlers

import (
    "net/http"
    "log"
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

    c.JSON(http.StatusOK, gin.H{"data": team.RequiredSkills})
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
        currentTotal := 0
        currentCount := 0
        memberCount := 0

        log.Printf("=== Processing skill: %s (Required Level: %d, Required Count: %d) ===", rs.Skill.Name, rs.RequiredLevel, rs.RequiredCount)
        log.Printf("Team has %d members total", len(team.Members))

        // Count ALL members and check if they meet the required skill level
        for _, member := range team.Members {
            memberLevel := 0 // Default level 0 if skill not found
            
            // Find the member's level for this skill
            for _, us := range member.UserSkills {
                if us.SkillID == rs.SkillID {
                    memberLevel = us.Level
                    currentTotal += us.Level
                    memberCount++ // Count members who have explicitly defined this skill
                    break
                }
            }
            
            // Check if this member meets the required level (0 is default)
            if memberLevel >= rs.RequiredLevel {
                currentCount++
                log.Printf("Member %s has skill level %d (>= %d required) - COUNTED", member.Name, memberLevel, rs.RequiredLevel)
            } else {
                log.Printf("Member %s has skill level %d (< %d required) - NOT counted", member.Name, memberLevel, rs.RequiredLevel)
            }
        }

        gap := rs.RequiredCount - currentCount
        percentage := 0
        if rs.RequiredCount > 0 {
            percentage = (currentCount * 100) / rs.RequiredCount
        }

        // Calculate average level for this skill among all team members
        averageLevel := 0
        totalMembers := len(team.Members)
        if totalMembers > 0 {
            averageLevel = currentTotal / totalMembers
        }

        log.Printf("RESULT: currentCount=%d/%d, memberCount=%d, averageLevel=%d, gap=%d, percentage=%d", 
            currentCount, totalMembers, memberCount, averageLevel, gap, percentage)

        gaps = append(gaps, SkillGap{
            SkillName:     rs.Skill.Name,
            Required:      rs.RequiredLevel,
            Current:       averageLevel, // Now shows average level instead of sum
            RequiredCount: rs.RequiredCount,
            CurrentCount:  currentCount,
            Gap:          gap,
            Percentage:    percentage,
        })
    }

    c.JSON(http.StatusOK, gaps)
}
