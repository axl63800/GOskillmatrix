package handlers

import (
    "net/http"
    "strconv"
    "github.com/gin-gonic/gin"
    "skillmatrix/backend/models"
    "skillmatrix/backend/config"
)

// GET /jobs
func GetJobs(c *gin.Context) {
    var jobs []models.Job
    page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
    limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
    offset := (page - 1) * limit

    var total int64
    config.DB.Model(&models.Job{}).Count(&total)
    config.DB.Preload("Skills.Skill").Offset(offset).Limit(limit).Find(&jobs)

    c.JSON(http.StatusOK, gin.H{
        "data":  jobs,
        "total": total,
        "page":  page,
        "limit": limit,
    })
}

// GET /jobs/:id
func GetJobByID(c *gin.Context) {
    id := c.Param("id")
    var job models.Job

    if err := config.DB.Preload("Skills.Skill").First(&job, id).Error; err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Job not found"})
        return
    }

    c.JSON(http.StatusOK, job)
}

type CreateJobInput struct {
    Name        string `json:"name" binding:"required"`
    Description string `json:"description"`
    Skills      []struct {
        SkillID   uint   `json:"skillId" binding:"required"`
        MinLevel  int    `json:"minLevel" binding:"required,min=1,max=5"`
        Seniority string `json:"seniority" binding:"required"`
    } `json:"skills"`
}

// POST /jobs
func CreateJob(c *gin.Context) {
    var input CreateJobInput
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    job := models.Job{
        Name:        input.Name,
        Description: input.Description,
    }

    tx := config.DB.Begin()
    if err := tx.Create(&job).Error; err != nil {
        tx.Rollback()
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not create job"})
        return
    }

    for _, skill := range input.Skills {
        jobSkill := models.JobSkill{
            JobID:     job.ID,
            SkillID:   skill.SkillID,
            MinLevel:  skill.MinLevel,
            Seniority: skill.Seniority,
        }
        if err := tx.Create(&jobSkill).Error; err != nil {
            tx.Rollback()
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not create job skills"})
            return
        }
    }

    tx.Commit()
    
    // Fetch the created job with its relationships
    config.DB.Preload("Skills.Skill").First(&job, job.ID)
    c.JSON(http.StatusCreated, job)
}

// PUT /jobs/:id
func UpdateJob(c *gin.Context) {
    id := c.Param("id")
    var job models.Job
    if err := config.DB.First(&job, id).Error; err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Job not found"})
        return
    }

    var input CreateJobInput
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    tx := config.DB.Begin()

    // Update basic info
    job.Name = input.Name
    job.Description = input.Description
    if err := tx.Save(&job).Error; err != nil {
        tx.Rollback()
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not update job"})
        return
    }

    // Delete existing skills
    if err := tx.Where("job_id = ?", job.ID).Delete(&models.JobSkill{}).Error; err != nil {
        tx.Rollback()
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not update job skills"})
        return
    }

    // Create new skills
    for _, skill := range input.Skills {
        jobSkill := models.JobSkill{
            JobID:     job.ID,
            SkillID:   skill.SkillID,
            MinLevel:  skill.MinLevel,
            Seniority: skill.Seniority,
        }
        if err := tx.Create(&jobSkill).Error; err != nil {
            tx.Rollback()
            c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not create job skills"})
            return
        }
    }

    tx.Commit()

    // Fetch the updated job with its relationships
    config.DB.Preload("Skills.Skill").First(&job, job.ID)
    c.JSON(http.StatusOK, job)
}

// DELETE /jobs/:id
func DeleteJob(c *gin.Context) {
    id := c.Param("id")
    tx := config.DB.Begin()

    // Delete associated skills first
    if err := tx.Where("job_id = ?", id).Delete(&models.JobSkill{}).Error; err != nil {
        tx.Rollback()
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not delete job skills"})
        return
    }

    // Delete the job
    if err := tx.Delete(&models.Job{}, id).Error; err != nil {
        tx.Rollback()
        c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not delete job"})
        return
    }

    tx.Commit()
    c.Status(http.StatusNoContent)
}
