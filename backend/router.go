package main

import (
	"github.com/gin-gonic/gin"
	"github.com/gin-contrib/cors"
	"skillmatrix/backend/handlers"
	"skillmatrix/backend/middleware"
	"skillmatrix/backend/models"
)

func setupRouter() *gin.Engine {
	r := gin.Default()

	// CORS middleware
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:3000"},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
	}))

	// Public routes
	r.POST("/api/auth/login", handlers.Login)
	r.POST("/api/auth/register", handlers.Register)

	// Protected routes
	api := r.Group("/api")
	api.Use(middleware.AuthMiddleware())

	// Skills routes
	skills := api.Group("/skills")
	{
		skills.GET("", middleware.RoleAuth(models.RoleAdmin, models.RoleSkillManager), handlers.GetSkills)
		skills.GET("/:id", middleware.RoleAuth(models.RoleAdmin, models.RoleSkillManager), handlers.GetSkillByID)
		skills.POST("", middleware.RoleAuth(models.RoleAdmin, models.RoleSkillManager), handlers.CreateSkill)
		skills.PUT("/:id", middleware.RoleAuth(models.RoleAdmin, models.RoleSkillManager), handlers.UpdateSkill)
		skills.DELETE("/:id", middleware.RoleAuth(models.RoleAdmin, models.RoleSkillManager), handlers.DeleteSkill)
	}

	// Jobs routes
	jobs := api.Group("/jobs")
	{
		jobs.GET("", handlers.GetJobs)
		jobs.GET("/:id", handlers.GetJobByID)
		jobs.POST("", middleware.RoleAuth(models.RoleAdmin, models.RoleSkillManager), handlers.CreateJob)
		jobs.PUT("/:id", middleware.RoleAuth(models.RoleAdmin, models.RoleSkillManager), handlers.UpdateJob)
		jobs.DELETE("/:id", middleware.RoleAuth(models.RoleAdmin, models.RoleSkillManager), handlers.DeleteJob)
	}

	// Teams routes
	teams := api.Group("/teams")
	{
		teams.GET("", handlers.GetTeams)
		teams.GET("/:id", handlers.GetTeamByID)
		teams.POST("", middleware.RoleAuth(models.RoleAdmin, models.RoleTeamManager), handlers.CreateTeam)
		teams.PUT("/:id", middleware.RoleAuth(models.RoleAdmin, models.RoleTeamManager), handlers.UpdateTeam)
		teams.DELETE("/:id", middleware.RoleAuth(models.RoleAdmin, models.RoleTeamManager), handlers.DeleteTeam)

		// Team skills routes
		teams.GET("/:id/skills", handlers.GetTeamSkills)
		teams.GET("/:id/skills/comparison", handlers.GetTeamSkillComparison)
		teams.GET("/:id/skill-gaps", handlers.GetTeamSkillGaps)
	}

	// User skills routes
	userSkills := api.Group("/user-skills")
	{
		userSkills.GET("/me", handlers.GetMySkills)
		userSkills.PUT("/me/:skillId", handlers.UpdateMySkill)
		userSkills.GET("/gaps", handlers.GetSkillGaps)
	}

	return r
}
