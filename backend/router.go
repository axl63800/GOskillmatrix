package main

import (
	"skillmatrix/backend/handlers"
	"skillmatrix/backend/middleware"
	"skillmatrix/backend/models"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func setupRouter() *gin.Engine {
	r := gin.Default()

	// CORS middleware
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"*"},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization", "X-Requested-With"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: false,
	}))

	// Public routes
	r.POST("/api/auth/login", handlers.Login)
	r.POST("/api/auth/register", handlers.Register)
	r.POST("/api/auth/forgot-password", handlers.ForgotPassword)
	r.POST("/api/auth/reset-password", handlers.ResetPassword)

	// Admin promotion route (secure this in production)
	r.POST("/api/auth/promote/:email", middleware.AuthMiddleware(), middleware.RoleAuth(models.RoleAdmin), handlers.PromoteToAdmin)

	// Protected auth routes
	authRoutes := r.Group("/api/auth")
	authRoutes.Use(middleware.AuthMiddleware())
	{
		authRoutes.GET("/me", handlers.GetMe)
		authRoutes.POST("/refresh", handlers.RefreshToken)
	}

	// Public skills routes (read-only)
	r.GET("/api/skills", handlers.GetSkills)
	r.GET("/api/skills/:id", handlers.GetSkillByID)
	r.POST("/api/skills/search", handlers.GetSkillsAdvancedSearch)
	r.GET("/api/skills/categories", handlers.GetSkillCategories)
	r.GET("/api/skills/statistics", handlers.GetSkillStatistics)

	// Protected routes
	api := r.Group("/api")
	api.Use(middleware.AuthMiddleware())

	// Protected skills routes (write operations)
	skills := api.Group("/skills")
	{
		skills.POST("", middleware.RoleAuth(models.RoleAdmin, models.RoleSkillManager), handlers.CreateSkill)
		skills.PUT("/:id", middleware.RoleAuth(models.RoleAdmin, models.RoleSkillManager), handlers.UpdateSkill)
		skills.DELETE("/:id", middleware.RoleAuth(models.RoleAdmin, models.RoleSkillManager), handlers.DeleteSkill)
	}

	// Public jobs routes (read-only)
	r.GET("/api/jobs", handlers.GetJobs)
	r.GET("/api/jobs/:id", handlers.GetJobByID)

	// Protected jobs routes (write operations)
	jobs := api.Group("/jobs")
	{
		jobs.POST("", middleware.RoleAuth(models.RoleAdmin, models.RoleSkillManager, models.RoleJobManager), handlers.CreateJob)
		jobs.PUT("/:id", middleware.RoleAuth(models.RoleAdmin, models.RoleSkillManager, models.RoleJobManager), handlers.UpdateJob)
		jobs.DELETE("/:id", middleware.RoleAuth(models.RoleAdmin, models.RoleSkillManager, models.RoleJobManager), handlers.DeleteJob)
	}

	// Teams routes
	teams := api.Group("/teams")
	{
		teams.GET("", handlers.GetTeams)
		teams.GET("/:id", handlers.GetTeamByID)
		teams.POST("", middleware.RoleAuth(models.RoleAdmin, models.RoleSkillManager, models.RoleTeamManager), handlers.CreateTeam)
		teams.PUT("/:id", middleware.RoleAuth(models.RoleAdmin, models.RoleSkillManager, models.RoleTeamManager), handlers.UpdateTeam)
		teams.DELETE("/:id", middleware.RoleAuth(models.RoleAdmin, models.RoleSkillManager, models.RoleTeamManager), handlers.DeleteTeam)

		// Team skills routes
		teams.GET("/:id/skills", handlers.GetTeamSkills)
		teams.GET("/:id/skills/comparison", handlers.GetTeamSkillComparison)
		teams.GET("/:id/skill-gaps", handlers.GetTeamSkillGaps)

		// Temporary endpoint for testing
		teams.POST("/:id/assign-members", middleware.RoleAuth(models.RoleAdmin, models.RoleSkillManager, models.RoleTeamManager), handlers.AssignMembersToTeam)
	}

	// Users routes
	users := api.Group("/users")
	{
		users.GET("", middleware.RoleAuth(models.RoleAdmin, models.RoleTeamManager), handlers.GetUsers)
		users.GET("/:id", middleware.RoleAuth(models.RoleAdmin, models.RoleTeamManager), handlers.GetUserByID)
		users.PUT("/me/job", handlers.UpdateMyJob)
		users.PUT("/:id/role", middleware.RoleAuth(models.RoleAdmin), handlers.UpdateUserRole)
		users.DELETE("/:id", middleware.RoleAuth(models.RoleAdmin), handlers.DeleteUser)
	}

	// User skills routes
	userSkills := api.Group("/user-skills")
	{
		userSkills.GET("/me", handlers.GetMySkills)
		userSkills.PUT("/me/:skillId", handlers.UpdateMySkill)
		userSkills.DELETE("/me/:skillId", handlers.DeleteMySkill)
		userSkills.DELETE("/:userSkillId", handlers.DeleteUserSkill)
		userSkills.GET("/gaps", handlers.GetSkillGaps)
	}

	// Export routes
	exports := api.Group("/export")
	exports.Use(middleware.RoleAuth(models.RoleAdmin, models.RoleSkillManager, models.RoleTeamManager))
	{
		exports.GET("/skills/csv", handlers.ExportSkillsCSV)
		exports.GET("/users/csv", handlers.ExportUsersCSV)
		exports.GET("/skill-gaps/csv", handlers.ExportSkillGapsCSV)
	}

	return r
}
