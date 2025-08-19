package handlers

import (
	"net/http"
	"strings"
	"github.com/gin-gonic/gin"
	"skillmatrix/backend/models"
	"skillmatrix/backend/config"
	"skillmatrix/backend/utils"
)

func GetSkills(c *gin.Context) {
	// Get pagination parameters
	params := utils.GetPaginationParams(c)
	
	// Build query with advanced filters
	query := config.DB.Model(&models.Skill{})
	
	// Search filter (name, description)
	if params.Search != "" {
		searchPattern := "%" + params.Search + "%"
		query = query.Where("name ILIKE ? OR description ILIKE ?", searchPattern, searchPattern)
	}
	
	// Category filter
	if category := c.Query("category"); category != "" {
		// For now, we'll filter based on skill name patterns
		// This could be extended with a proper category field in the model
		switch strings.ToLower(category) {
		case "programming":
			query = query.Where("LOWER(name) LIKE ANY(ARRAY['%javascript%', '%python%', '%java%', '%go%', '%rust%', '%c++%', '%programming%', '%coding%', '%development%'])")
		case "design":
			query = query.Where("LOWER(name) LIKE ANY(ARRAY['%design%', '%ui%', '%ux%', '%figma%', '%photoshop%', '%illustrator%', '%creative%'])")
		case "management":
			query = query.Where("LOWER(name) LIKE ANY(ARRAY['%management%', '%leadership%', '%team%', '%project%', '%scrum%', '%agile%', '%planning%'])")
		case "communication":
			query = query.Where("LOWER(name) LIKE ANY(ARRAY['%communication%', '%presentation%', '%public%', '%speaking%', '%writing%', '%negotiation%'])")
		case "analysis":
			query = query.Where("LOWER(name) LIKE ANY(ARRAY['%analysis%', '%analytics%', '%data%', '%research%', '%problem%', '%solving%', '%critical%'])")
		case "technical":
			query = query.Where("LOWER(name) LIKE ANY(ARRAY['%technical%', '%system%', '%architecture%', '%database%', '%network%', '%security%', '%devops%'])")
		}
	}
	
	// Date range filter
	if from := c.Query("created_from"); from != "" {
		query = query.Where("created_at >= ?", from)
	}
	if to := c.Query("created_to"); to != "" {
		query = query.Where("created_at <= ?", to)
	}
	
	// Sort filter
	if sortBy := c.Query("sort"); sortBy != "" {
		switch sortBy {
		case "name":
			query = query.Order("name ASC")
		case "name_desc":
			query = query.Order("name DESC")
		case "created_at":
			query = query.Order("created_at ASC")
		case "created_at_desc":
			query = query.Order("created_at DESC")
		case "updated_at":
			query = query.Order("updated_at ASC")
		case "updated_at_desc":
			query = query.Order("updated_at DESC")
		default:
			query = query.Order("created_at DESC")
		}
	} else {
		query = query.Order("created_at DESC")
	}
	
	var skills []models.Skill
	result, err := utils.Paginate(query, params, &skills)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch skills"})
		return
	}
	
	c.JSON(http.StatusOK, result)
}

// GetSkillsAdvancedSearch provides advanced search capabilities
func GetSkillsAdvancedSearch(c *gin.Context) {
	var searchParams struct {
		Query       string   `json:"query"`
		Categories  []string `json:"categories"`
		DateFrom    string   `json:"date_from"`
		DateTo      string   `json:"date_to"`
		SortBy      string   `json:"sort_by"`
		SortOrder   string   `json:"sort_order"`
		Page        int      `json:"page"`
		PageSize    int      `json:"page_size"`
		ExactMatch  bool     `json:"exact_match"`
		SearchFields []string `json:"search_fields"`
	}
	
	if err := c.ShouldBindJSON(&searchParams); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	
	query := config.DB.Model(&models.Skill{})
	
	// Advanced text search
	if searchParams.Query != "" {
		if searchParams.ExactMatch {
			query = query.Where("name = ? OR description = ?", searchParams.Query, searchParams.Query)
		} else {
			searchPattern := "%" + searchParams.Query + "%"
			searchConditions := []string{}
			
			// Check which fields to search
			if len(searchParams.SearchFields) == 0 {
				searchParams.SearchFields = []string{"name", "description"}
			}
			
			for _, field := range searchParams.SearchFields {
				switch field {
				case "name":
					searchConditions = append(searchConditions, "name ILIKE '"+searchPattern+"'")
				case "description":
					searchConditions = append(searchConditions, "description ILIKE '"+searchPattern+"'")
				}
			}
			
			if len(searchConditions) > 0 {
				query = query.Where(strings.Join(searchConditions, " OR "))
			}
		}
	}
	
	// Category filters
	if len(searchParams.Categories) > 0 {
		categoryConditions := []string{}
		for _, category := range searchParams.Categories {
			switch strings.ToLower(category) {
			case "programming":
				categoryConditions = append(categoryConditions, "LOWER(name) LIKE ANY(ARRAY['%javascript%', '%python%', '%java%', '%go%', '%rust%', '%c++%', '%programming%', '%coding%', '%development%'])")
			case "design":
				categoryConditions = append(categoryConditions, "LOWER(name) LIKE ANY(ARRAY['%design%', '%ui%', '%ux%', '%figma%', '%photoshop%', '%illustrator%', '%creative%'])")
			case "management":
				categoryConditions = append(categoryConditions, "LOWER(name) LIKE ANY(ARRAY['%management%', '%leadership%', '%team%', '%project%', '%scrum%', '%agile%', '%planning%'])")
			case "communication":
				categoryConditions = append(categoryConditions, "LOWER(name) LIKE ANY(ARRAY['%communication%', '%presentation%', '%public%', '%speaking%', '%writing%', '%negotiation%'])")
			case "analysis":
				categoryConditions = append(categoryConditions, "LOWER(name) LIKE ANY(ARRAY['%analysis%', '%analytics%', '%data%', '%research%', '%problem%', '%solving%', '%critical%'])")
			case "technical":
				categoryConditions = append(categoryConditions, "LOWER(name) LIKE ANY(ARRAY['%technical%', '%system%', '%architecture%', '%database%', '%network%', '%security%', '%devops%'])")
			}
		}
		if len(categoryConditions) > 0 {
			query = query.Where("(" + strings.Join(categoryConditions, " OR ") + ")")
		}
	}
	
	// Date range filters
	if searchParams.DateFrom != "" {
		query = query.Where("created_at >= ?", searchParams.DateFrom)
	}
	if searchParams.DateTo != "" {
		query = query.Where("created_at <= ?", searchParams.DateTo)
	}
	
	// Sorting
	sortBy := searchParams.SortBy
	if sortBy == "" {
		sortBy = "created_at"
	}
	
	sortOrder := searchParams.SortOrder
	if sortOrder == "" {
		sortOrder = "DESC"
	}
	
	query = query.Order(sortBy + " " + sortOrder)
	
	// Pagination
	page := searchParams.Page
	if page < 1 {
		page = 1
	}
	
	pageSize := searchParams.PageSize
	if pageSize < 1 || pageSize > 100 {
		pageSize = 10
	}
	
	offset := (page - 1) * pageSize
	
	var total int64
	query.Count(&total)
	
	var skills []models.Skill
	err := query.Offset(offset).Limit(pageSize).Find(&skills).Error
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch skills"})
		return
	}
	
	result := gin.H{
		"data":        skills,
		"total":       total,
		"page":        page,
		"page_size":   pageSize,
		"total_pages": (total + int64(pageSize) - 1) / int64(pageSize),
	}
	
	c.JSON(http.StatusOK, result)
}

// GetSkillCategories returns available skill categories
func GetSkillCategories(c *gin.Context) {
	categories := []string{
		"Programming",
		"Design", 
		"Management",
		"Communication",
		"Analysis",
		"Technical",
	}
	
	c.JSON(http.StatusOK, gin.H{"categories": categories})
}

// GetSkillStatistics returns skill statistics for dashboard
func GetSkillStatistics(c *gin.Context) {
	var totalSkills int64
	config.DB.Model(&models.Skill{}).Count(&totalSkills)
	
	// Count skills by category (approximation)
	categories := map[string]int64{}
	
	// Programming
	var programmingCount int64
	config.DB.Model(&models.Skill{}).Where("LOWER(name) LIKE ANY(ARRAY['%javascript%', '%python%', '%java%', '%go%', '%rust%', '%c++%', '%programming%', '%coding%', '%development%'])").Count(&programmingCount)
	categories["Programming"] = programmingCount
	
	// Design
	var designCount int64
	config.DB.Model(&models.Skill{}).Where("LOWER(name) LIKE ANY(ARRAY['%design%', '%ui%', '%ux%', '%figma%', '%photoshop%', '%illustrator%', '%creative%'])").Count(&designCount)
	categories["Design"] = designCount
	
	// Management
	var managementCount int64
	config.DB.Model(&models.Skill{}).Where("LOWER(name) LIKE ANY(ARRAY['%management%', '%leadership%', '%team%', '%project%', '%scrum%', '%agile%', '%planning%'])").Count(&managementCount)
	categories["Management"] = managementCount
	
	// Communication
	var communicationCount int64
	config.DB.Model(&models.Skill{}).Where("LOWER(name) LIKE ANY(ARRAY['%communication%', '%presentation%', '%public%', '%speaking%', '%writing%', '%negotiation%'])").Count(&communicationCount)
	categories["Communication"] = communicationCount
	
	// Analysis
	var analysisCount int64
	config.DB.Model(&models.Skill{}).Where("LOWER(name) LIKE ANY(ARRAY['%analysis%', '%analytics%', '%data%', '%research%', '%problem%', '%solving%', '%critical%'])").Count(&analysisCount)
	categories["Analysis"] = analysisCount
	
	// Technical
	var technicalCount int64
	config.DB.Model(&models.Skill{}).Where("LOWER(name) LIKE ANY(ARRAY['%technical%', '%system%', '%architecture%', '%database%', '%network%', '%security%', '%devops%'])").Count(&technicalCount)
	categories["Technical"] = technicalCount
	
	c.JSON(http.StatusOK, gin.H{
		"total_skills": totalSkills,
		"categories": categories,
	})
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
