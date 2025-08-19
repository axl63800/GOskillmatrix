package handlers

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
	"github.com/stretchr/testify/assert"
	"skillmatrix/backend/config"
	"skillmatrix/backend/models"
	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
)

func setupTestDB() *gorm.DB {
	db, _ := gorm.Open(sqlite.Open(":memory:"), &gorm.Config{})
	db.AutoMigrate(&models.User{}, &models.Skill{}, &models.Team{}, &models.Job{}, &models.UserSkill{}, &models.TeamSkill{}, &models.JobSkill{})
	return db
}

func setupTestRouter() *gin.Engine {
	gin.SetMode(gin.TestMode)
	config.DB = setupTestDB()
	
	router := gin.New()
	router.POST("/register", Register)
	router.POST("/login", Login)
	router.POST("/forgot-password", ForgotPassword)
	router.POST("/reset-password", ResetPassword)
	
	return router
}

func TestRegister(t *testing.T) {
	router := setupTestRouter()

	tests := []struct {
		name           string
		payload        RegisterInput
		expectedStatus int
		expectError    bool
	}{
		{
			name: "Valid registration",
			payload: RegisterInput{
				Name:     "Test User",
				Email:    "test@example.com",
				Password: "password123",
			},
			expectedStatus: http.StatusCreated,
			expectError:    false,
		},
		{
			name: "Invalid email",
			payload: RegisterInput{
				Name:     "Test User",
				Email:    "invalid-email",
				Password: "password123",
			},
			expectedStatus: http.StatusBadRequest,
			expectError:    true,
		},
		{
			name: "Short password",
			payload: RegisterInput{
				Name:     "Test User",
				Email:    "test2@example.com",
				Password: "123",
			},
			expectedStatus: http.StatusBadRequest,
			expectError:    true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			jsonData, _ := json.Marshal(tt.payload)
			req, _ := http.NewRequest("POST", "/register", bytes.NewBuffer(jsonData))
			req.Header.Set("Content-Type", "application/json")

			w := httptest.NewRecorder()
			router.ServeHTTP(w, req)

			assert.Equal(t, tt.expectedStatus, w.Code)

			if !tt.expectError {
				var response map[string]interface{}
				err := json.Unmarshal(w.Body.Bytes(), &response)
				assert.NoError(t, err)
				assert.Contains(t, response, "token")
				assert.Contains(t, response, "user")
			}
		})
	}
}

func TestLogin(t *testing.T) {
	router := setupTestRouter()

	// First, create a user
	user := models.User{
		Name:     "Test User",
		Email:    "test@example.com",
		Password: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi", // "password"
		Roles:    models.RoleSlice{models.RoleUser},
	}
	config.DB.Create(&user)

	tests := []struct {
		name           string
		payload        LoginInput
		expectedStatus int
		expectError    bool
	}{
		{
			name: "Valid login",
			payload: LoginInput{
				Email:    "test@example.com",
				Password: "password",
			},
			expectedStatus: http.StatusOK,
			expectError:    false,
		},
		{
			name: "Invalid email",
			payload: LoginInput{
				Email:    "nonexistent@example.com",
				Password: "password",
			},
			expectedStatus: http.StatusUnauthorized,
			expectError:    true,
		},
		{
			name: "Invalid password",
			payload: LoginInput{
				Email:    "test@example.com",
				Password: "wrongpassword",
			},
			expectedStatus: http.StatusUnauthorized,
			expectError:    true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			jsonData, _ := json.Marshal(tt.payload)
			req, _ := http.NewRequest("POST", "/login", bytes.NewBuffer(jsonData))
			req.Header.Set("Content-Type", "application/json")

			w := httptest.NewRecorder()
			router.ServeHTTP(w, req)

			assert.Equal(t, tt.expectedStatus, w.Code)

			if !tt.expectError {
				var response map[string]interface{}
				err := json.Unmarshal(w.Body.Bytes(), &response)
				assert.NoError(t, err)
				assert.Contains(t, response, "token")
				assert.Contains(t, response, "user")
			}
		})
	}
}

func TestForgotPassword(t *testing.T) {
	router := setupTestRouter()

	// Create a user
	user := models.User{
		Name:  "Test User",
		Email: "test@example.com",
		Roles: models.RoleSlice{models.RoleUser},
	}
	config.DB.Create(&user)

	payload := ForgotPasswordInput{
		Email: "test@example.com",
	}

	jsonData, _ := json.Marshal(payload)
	req, _ := http.NewRequest("POST", "/forgot-password", bytes.NewBuffer(jsonData))
	req.Header.Set("Content-Type", "application/json")

	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	assert.Equal(t, http.StatusOK, w.Code)

	var response map[string]interface{}
	err := json.Unmarshal(w.Body.Bytes(), &response)
	assert.NoError(t, err)
	assert.Contains(t, response, "message")
}

func TestResetPassword(t *testing.T) {
	router := setupTestRouter()

	// This test would require setting up a user with a reset token
	// For now, test the invalid token case
	payload := ResetPasswordInput{
		Token:       "invalid-token",
		NewPassword: "newpassword123",
	}

	jsonData, _ := json.Marshal(payload)
	req, _ := http.NewRequest("POST", "/reset-password", bytes.NewBuffer(jsonData))
	req.Header.Set("Content-Type", "application/json")

	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	assert.Equal(t, http.StatusBadRequest, w.Code)
}
