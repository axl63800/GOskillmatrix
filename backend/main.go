package main

import (
	"log"
	"skillmatrix/backend/config"
	"skillmatrix/backend/models"
)

func main() {
	// Initialize database
	config.InitDB()

	// Auto migrate the schema
	config.DB.AutoMigrate(
		&models.User{},
		&models.Skill{},
		&models.Job{},
		&models.JobSkill{},
		&models.Team{},
		&models.TeamSkill{},
		&models.UserSkill{},
	)

	// Setup router
	r := setupRouter()

	// Start server
	log.Fatal(r.Run(":8080"))
}
