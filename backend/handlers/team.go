package handlers

import (
    "fmt"
    "net/http"
    "strconv"
    "github.com/gin-gonic/gin"
    "skillmatrix/backend/models"
    "skillmatrix/backend/config"
)

// GET /teams
func GetTeams(c *gin.Context) {
    var teams []models.Team
    page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
    limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
    offset := (page - 1) * limit

    var total int64
    config.DB.Model(&models.Team{}).Count(&total)
    config.DB.Preload("Members").Preload("RequiredSkills.Skill").Offset(offset).Limit(limit).Find(&teams)

    c.JSON(http.StatusOK, gin.H{
        "data":  teams,
        "total": total,
        "page":  page,
        "limit": limit,
    })
}

// GET /teams/:id
func GetTeamByID(c *gin.Context) {
    id := c.Param("id")
    var team models.Team

    if err := config.DB.Preload("Members").Preload("RequiredSkills.Skill").First(&team, id).Error; err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Team not found"})
        return
    }

    c.JSON(http.StatusOK, gin.H{"data": team})
}

type CreateTeamInput struct {
    Name        string `json:"name" binding:"required"`
    ManagerID   uint   `json:"managerId" binding:"required"`
    Skills      []struct {
        SkillID       uint `json:"skillId" binding:"required"`
        RequiredLevel int  `json:"requiredLevel" binding:"required,min=1,max=5"`
        RequiredCount int  `json:"requiredCount" binding:"required,min=1"`
    } `json:"skills"`
    MemberIDs []uint `json:"memberIds"`
}

// POST /teams
func CreateTeam(c *gin.Context) {
    var input CreateTeamInput
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    tx := config.DB.Begin()

    team := models.Team{
        Name:      input.Name,
        ManagerID: input.ManagerID,
    }

    if err := tx.Create(&team).Error; err != nil {
        tx.Rollback()
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not create team"})
        return
    }

    // Add required skills
    for _, skill := range input.Skills {
        teamSkill := models.TeamSkill{
            TeamID:        team.ID,
            SkillID:       skill.SkillID,
            RequiredLevel: skill.RequiredLevel,
            RequiredCount: skill.RequiredCount,
        }
        if err := tx.Create(&teamSkill).Error; err != nil {
            tx.Rollback()
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not add team skills"})
            return
        }
    }

    // Add team members
    if len(input.MemberIDs) > 0 {
        var users []models.User
        if err := tx.Find(&users, input.MemberIDs).Error; err != nil {
            tx.Rollback()
            c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid member IDs"})
            return
        }
        for _, user := range users {
            user.TeamID = &team.ID
            if err := tx.Save(&user).Error; err != nil {
                tx.Rollback()
                c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not add team members"})
                return
            }
        }
    }

    tx.Commit()

    // Fetch the created team with its relationships
    config.DB.Preload("Members").Preload("RequiredSkills.Skill").First(&team, team.ID)
    c.JSON(http.StatusCreated, gin.H{"data": team})
}

// PUT /teams/:id
func UpdateTeam(c *gin.Context) {
    id := c.Param("id")
    var team models.Team
    if err := config.DB.First(&team, id).Error; err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Team not found"})
        return
    }

    var input CreateTeamInput
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    tx := config.DB.Begin()

    // Update basic info
    team.Name = input.Name
    team.ManagerID = input.ManagerID
    if err := tx.Save(&team).Error; err != nil {
        tx.Rollback()
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not update team"})
        return
    }

    // Update required skills
    if err := tx.Where("team_id = ?", team.ID).Delete(&models.TeamSkill{}).Error; err != nil {
        tx.Rollback()
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not update team skills"})
        return
    }

    for _, skill := range input.Skills {
        teamSkill := models.TeamSkill{
            TeamID:        team.ID,
            SkillID:       skill.SkillID,
            RequiredLevel: skill.RequiredLevel,
            RequiredCount: skill.RequiredCount,
        }
        if err := tx.Create(&teamSkill).Error; err != nil {
            tx.Rollback()
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not add team skills"})
            return
        }
    }

    // Update team members
    if err := tx.Model(&models.User{}).Where("team_id = ?", team.ID).Update("team_id", nil).Error; err != nil {
        tx.Rollback()
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not update team members"})
        return
    }

    if len(input.MemberIDs) > 0 {
        if err := tx.Model(&models.User{}).Where("id IN ?", input.MemberIDs).Update("team_id", team.ID).Error; err != nil {
            tx.Rollback()
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not update team members"})
            return
        }
    }

    tx.Commit()

    // Fetch the updated team with its relationships
    config.DB.Preload("Members").Preload("RequiredSkills.Skill").First(&team, team.ID)
    c.JSON(http.StatusOK, gin.H{"data": team})
}

// DELETE /teams/:id
func DeleteTeam(c *gin.Context) {
    id := c.Param("id")
    tx := config.DB.Begin()

    // Remove team members
    if err := tx.Model(&models.User{}).Where("team_id = ?", id).Update("team_id", nil).Error; err != nil {
        tx.Rollback()
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not remove team members"})
        return
    }

    // Delete team skills
    if err := tx.Where("team_id = ?", id).Delete(&models.TeamSkill{}).Error; err != nil {
        tx.Rollback()
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not delete team skills"})
        return
    }

    // Delete team
    if err := tx.Delete(&models.Team{}, id).Error; err != nil {
        tx.Rollback()
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not delete team"})
        return
    }

    tx.Commit()
    c.Status(http.StatusNoContent)
}

// POST /teams/:id/assign-members (temporary endpoint for testing)
func AssignMembersToTeam(c *gin.Context) {
    teamID := c.Param("id")
    
    var input struct {
        MemberIDs []uint `json:"memberIds"`
    }
    
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }
    
    // Clear existing members
    if err := config.DB.Model(&models.User{}).Where("team_id = ?", teamID).Update("team_id", nil).Error; err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not clear existing members"})
        return
    }
    
    // Assign new members
    for _, userID := range input.MemberIDs {
        var user models.User
        if err := config.DB.First(&user, userID).Error; err != nil {
            c.JSON(http.StatusBadRequest, gin.H{"error": fmt.Sprintf("User %d not found", userID)})
            return
        }
        
        teamIDUint, _ := strconv.ParseUint(teamID, 10, 32)
        teamIDPtr := uint(teamIDUint)
        user.TeamID = &teamIDPtr
        
        if err := config.DB.Save(&user).Error; err != nil {
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not assign member"})
            return
        }
    }
    
    c.JSON(http.StatusOK, gin.H{"message": "Members assigned successfully"})
}
