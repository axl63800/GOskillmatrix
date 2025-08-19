package utils

import (
	"strconv"
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type PaginationParams struct {
	Page     int    `json:"page"`
	PageSize int    `json:"pageSize"`
	Search   string `json:"search"`
	SortBy   string `json:"sortBy"`
	SortDir  string `json:"sortDir"`
}

type PaginationResult struct {
	Data        interface{} `json:"data"`
	Total       int64       `json:"total"`
	Page        int         `json:"page"`
	PageSize    int         `json:"pageSize"`
	TotalPages  int         `json:"totalPages"`
	HasNext     bool        `json:"hasNext"`
	HasPrevious bool        `json:"hasPrevious"`
}

// GetPaginationParams extracts pagination parameters from Gin context
func GetPaginationParams(c *gin.Context) PaginationParams {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("pageSize", "10"))
	
	// Limit page size to prevent abuse
	if pageSize > 100 {
		pageSize = 100
	}
	if pageSize < 1 {
		pageSize = 10
	}
	if page < 1 {
		page = 1
	}

	return PaginationParams{
		Page:     page,
		PageSize: pageSize,
		Search:   c.Query("search"),
		SortBy:   c.DefaultQuery("sortBy", "id"),
		SortDir:  c.DefaultQuery("sortDir", "asc"),
	}
}

// Paginate applies pagination to a GORM query and returns results
func Paginate(db *gorm.DB, params PaginationParams, result interface{}) (*PaginationResult, error) {
	var total int64
	
	// Count total records
	if err := db.Count(&total).Error; err != nil {
		return nil, err
	}

	// Calculate pagination values
	totalPages := int((total + int64(params.PageSize) - 1) / int64(params.PageSize))
	offset := (params.Page - 1) * params.PageSize

	// Apply sorting
	orderClause := params.SortBy
	if params.SortDir == "desc" {
		orderClause += " DESC"
	} else {
		orderClause += " ASC"
	}

	// Execute paginated query
	if err := db.Order(orderClause).Offset(offset).Limit(params.PageSize).Find(result).Error; err != nil {
		return nil, err
	}

	return &PaginationResult{
		Data:        result,
		Total:       total,
		Page:        params.Page,
		PageSize:    params.PageSize,
		TotalPages:  totalPages,
		HasNext:     params.Page < totalPages,
		HasPrevious: params.Page > 1,
	}, nil
}
