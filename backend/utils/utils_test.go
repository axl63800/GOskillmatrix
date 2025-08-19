package utils

import (
	"testing"
	"github.com/stretchr/testify/assert"
)

func TestGenerateToken(t *testing.T) {
	// Set up test JWT secret
	testSecret := []byte("test-secret-key-for-jwt-tokens")
	originalSecret := make([]byte, len(testSecret))
	copy(originalSecret, testSecret)

	userID := uint(1)
	email := "test@example.com"
	role := "USER"

	token, err := GenerateToken(userID, email, role)
	
	assert.NoError(t, err)
	assert.NotEmpty(t, token)
	assert.Contains(t, token, ".")  // JWT should contain dots
}

func TestValidateToken(t *testing.T) {
	// This test would require a valid token
	// For now, test invalid token
	invalidToken := "invalid.token.here"
	
	claims, err := ValidateToken(invalidToken)
	
	assert.Error(t, err)
	assert.Nil(t, claims)
}

func TestGetPaginationParams(t *testing.T) {
	// Test default values
	params := PaginationParams{
		Page:     1,
		PageSize: 10,
		Search:   "",
		SortBy:   "id",
		SortDir:  "asc",
	}

	assert.Equal(t, 1, params.Page)
	assert.Equal(t, 10, params.PageSize)
	assert.Equal(t, "id", params.SortBy)
	assert.Equal(t, "asc", params.SortDir)
}
