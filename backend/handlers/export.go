package handlers

import (
	"bytes"
	"encoding/csv"
	"fmt"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"skillmatrix/backend/config"
	"skillmatrix/backend/models"
)

// ExportSkillsCSV exports skills data to CSV format
func ExportSkillsCSV(c *gin.Context) {
	var skills []models.Skill
	if err := config.DB.Find(&skills).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch skills"})
		return
	}

	// Create CSV buffer
	var buf bytes.Buffer
	writer := csv.NewWriter(&buf)

	// Write header
	header := []string{"ID", "Name", "Description", "Created At", "Updated At"}
	if err := writer.Write(header); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to write CSV header"})
		return
	}

	// Write data rows
	for _, skill := range skills {
		row := []string{
			strconv.Itoa(int(skill.ID)),
			skill.Name,
			skill.Description,
			skill.CreatedAt.Format("2006-01-02 15:04:05"),
			skill.UpdatedAt.Format("2006-01-02 15:04:05"),
		}
		if err := writer.Write(row); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to write CSV row"})
			return
		}
	}

	writer.Flush()

	// Set headers for file download
	filename := fmt.Sprintf("skills_export_%s.csv", time.Now().Format("20060102_150405"))
	c.Header("Content-Type", "text/csv")
	c.Header("Content-Disposition", fmt.Sprintf("attachment; filename=\"%s\"", filename))
	c.Data(http.StatusOK, "text/csv", buf.Bytes())
}

// ExportUsersCSV exports users data to CSV format
func ExportUsersCSV(c *gin.Context) {
	var users []models.User
	if err := config.DB.Preload("Team").Preload("Job").Select("id, name, email, roles, team_id, job_id, created_at, updated_at").Find(&users).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch users"})
		return
	}

	// Create CSV buffer
	var buf bytes.Buffer
	writer := csv.NewWriter(&buf)

	// Write header
	header := []string{"ID", "Name", "Email", "Roles", "Team", "Job", "Created At", "Updated At"}
	if err := writer.Write(header); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to write CSV header"})
		return
	}

	// Write data rows
	for _, user := range users {
		// Convert roles to string
		rolesStr := ""
		for i, role := range user.Roles {
			if i > 0 {
				rolesStr += ", "
			}
			rolesStr += string(role)
		}

		// Get team and job names
		teamName := ""
		if user.Team != nil {
			teamName = user.Team.Name
		}
		
		jobName := ""
		if user.Job != nil {
			jobName = user.Job.Name
		}

		row := []string{
			strconv.Itoa(int(user.ID)),
			user.Name,
			user.Email,
			rolesStr,
			teamName,
			jobName,
			user.CreatedAt.Format("2006-01-02 15:04:05"),
			user.UpdatedAt.Format("2006-01-02 15:04:05"),
		}
		if err := writer.Write(row); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to write CSV row"})
			return
		}
	}

	writer.Flush()

	// Set headers for file download
	filename := fmt.Sprintf("users_export_%s.csv", time.Now().Format("20060102_150405"))
	c.Header("Content-Type", "text/csv")
	c.Header("Content-Disposition", fmt.Sprintf("attachment; filename=\"%s\"", filename))
	c.Data(http.StatusOK, "text/csv", buf.Bytes())
}

// ExportSkillGapsCSV exports skill gaps analysis to CSV format
func ExportSkillGapsCSV(c *gin.Context) {
	var teams []models.Team
	if err := config.DB.Preload("Members.UserSkills.Skill").Preload("RequiredSkills.Skill").Find(&teams).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch teams"})
		return
	}

	// Create CSV buffer
	var buf bytes.Buffer
	writer := csv.NewWriter(&buf)

	// Write header
	header := []string{"Team", "Skill", "Required Level", "Required Count", "Current Count", "Gap", "Percentage"}
	if err := writer.Write(header); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to write CSV header"})
		return
	}

	// Process each team
	for _, team := range teams {
		for _, rs := range team.RequiredSkills {
			currentCount := 0

			// Count team members who meet the required skill level
			for _, member := range team.Members {
				for _, us := range member.UserSkills {
					if us.SkillID == rs.SkillID && us.Level >= rs.RequiredLevel {
						currentCount++
						break
					}
				}
			}

			gap := rs.RequiredCount - currentCount
			percentage := 0
			if rs.RequiredCount > 0 {
				percentage = (currentCount * 100) / rs.RequiredCount
			}

			row := []string{
				team.Name,
				rs.Skill.Name,
				strconv.Itoa(rs.RequiredLevel),
				strconv.Itoa(rs.RequiredCount),
				strconv.Itoa(currentCount),
				strconv.Itoa(gap),
				strconv.Itoa(percentage) + "%",
			}
			if err := writer.Write(row); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to write CSV row"})
				return
			}
		}
	}

	writer.Flush()

	// Set headers for file download
	filename := fmt.Sprintf("skill_gaps_export_%s.csv", time.Now().Format("20060102_150405"))
	c.Header("Content-Type", "text/csv")
	c.Header("Content-Disposition", fmt.Sprintf("attachment; filename=\"%s\"", filename))
	c.Data(http.StatusOK, "text/csv", buf.Bytes())
}
