package handlers

import (
	"fmt"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"skillmatrix/backend/config"
	"skillmatrix/backend/models"
	"skillmatrix/backend/utils"
)

var categoryPatternMap = map[string][]string{
	"programming":   {"%javascript%", "%python%", "%java%", "%go%", "%rust%", "%c++%", "%programming%", "%coding%", "%development%"},
	"design":        {"%design%", "%ui%", "%ux%", "%figma%", "%photoshop%", "%illustrator%", "%creative%"},
	"management":    {"%management%", "%leadership%", "%team%", "%project%", "%scrum%", "%agile%", "%planning%"},
	"communication": {"%communication%", "%presentation%", "%public%", "%speaking%", "%writing%", "%negotiation%"},
	"analysis":      {"%analysis%", "%analytics%", "%data%", "%research%", "%problem%", "%solving%", "%critical%"},
	"technical":     {"%technical%", "%system%", "%architecture%", "%database%", "%network%", "%security%", "%devops%"},
}

var defaultSearchFields = []string{"name", "description"}

func buildCategoryCondition(category string) (string, []interface{}) {
	patterns, ok := categoryPatternMap[strings.ToLower(category)]
	if !ok || len(patterns) == 0 {
		return "", nil
	}

	conditions := make([]string, len(patterns))
	args := make([]interface{}, len(patterns))
	for i, pattern := range patterns {
		conditions[i] = "LOWER(name) LIKE ?"
		args[i] = pattern
	}

	return "(" + strings.Join(conditions, " OR ") + ")", args
}

func normalizeSearchFields(fields []string) []string {
	allowed := map[string]struct{}{
		"name":        {},
		"description": {},
	}

	if len(fields) == 0 {
		return append([]string(nil), defaultSearchFields...)
	}

	normalized := make([]string, 0, len(fields))
	for _, field := range fields {
		f := strings.ToLower(field)
		if _, ok := allowed[f]; ok {
			normalized = append(normalized, f)
		}
	}

	if len(normalized) == 0 {
		return append([]string(nil), defaultSearchFields...)
	}

	return normalized
}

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
		if condition, args := buildCategoryCondition(category); condition != "" {
			query = query.Where(condition, args...)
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
		Query        string   `json:"query"`
		Categories   []string `json:"categories"`
		DateFrom     string   `json:"date_from"`
		DateTo       string   `json:"date_to"`
		SortBy       string   `json:"sort_by"`
		SortOrder    string   `json:"sort_order"`
		Page         int      `json:"page"`
		PageSize     int      `json:"page_size"`
		ExactMatch   bool     `json:"exact_match"`
		SearchFields []string `json:"search_fields"`
	}

	if err := c.ShouldBindJSON(&searchParams); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	query := config.DB.Model(&models.Skill{})

	// Advanced text search
	if searchParams.Query != "" {
		fields := normalizeSearchFields(searchParams.SearchFields)
		conditions := make([]string, 0, len(fields))
		args := make([]interface{}, 0, len(fields))

		if searchParams.ExactMatch {
			for _, field := range fields {
				conditions = append(conditions, fmt.Sprintf("%s = ?", field))
				args = append(args, searchParams.Query)
			}
		} else {
			searchPattern := "%" + searchParams.Query + "%"
			for _, field := range fields {
				conditions = append(conditions, fmt.Sprintf("%s ILIKE ?", field))
				args = append(args, searchPattern)
			}
		}

		if len(conditions) > 0 {
			query = query.Where(strings.Join(conditions, " OR "), args...)
		}
	}

	// Category filters
	if len(searchParams.Categories) > 0 {
		categoryConditions := make([]string, 0, len(searchParams.Categories))
		categoryArgs := make([]interface{}, 0, len(searchParams.Categories)*4)
		for _, category := range searchParams.Categories {
			if condition, args := buildCategoryCondition(category); condition != "" {
				categoryConditions = append(categoryConditions, condition)
				categoryArgs = append(categoryArgs, args...)
			}
		}
		if len(categoryConditions) > 0 {
			query = query.Where("("+strings.Join(categoryConditions, " OR ")+")", categoryArgs...)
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
	sortBy := "created_at"
	switch strings.ToLower(searchParams.SortBy) {
	case "name":
		sortBy = "name"
	case "updated_at":
		sortBy = "updated_at"
	case "created_at":
		fallthrough
	default:
		sortBy = "created_at"
	}

	sortOrder := "DESC"
	if strings.EqualFold(searchParams.SortOrder, "ASC") {
		sortOrder = "ASC"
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
	if err := query.Count(&total).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch skills"})
		return
	}

	var skills []models.Skill
	if err := query.Offset(offset).Limit(pageSize).Find(&skills).Error; err != nil {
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
		"categories":   categories,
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
