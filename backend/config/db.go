package config

import (
	"fmt"
	"log"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"skillmatrix/backend/models"
)

var DB *gorm.DB

func InitDB() {
	// Load environment variables first
	LoadEnv()
	
	var err error
	dsn := fmt.Sprintf("host=%s user=%s password=%s dbname=%s port=%s sslmode=disable",
		GetEnvWithFallback("DB_HOST", "localhost"),
		GetEnvWithFallback("DB_USER", "postgres"),
		GetEnvWithFallback("DB_PASSWORD", "postgres"),
		GetEnvWithFallback("DB_NAME", "skillmatrix"),
		GetEnvWithFallback("DB_PORT", "5432"),
	)

	DB, err = gorm.Open(postgres.Open(dsn), &gorm.Config{
		DisableForeignKeyConstraintWhenMigrating: true,
	})
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}

	log.Printf("Connected to database: %s@%s:%s/%s", 
		GetEnvWithFallback("DB_USER", "postgres"),
		GetEnvWithFallback("DB_HOST", "localhost"),
		GetEnvWithFallback("DB_PORT", "5432"),
		GetEnvWithFallback("DB_NAME", "skillmatrix"))

	// Auto migrate models in the correct order (dependencies first)
	// Migrate tables without foreign keys first
	err = DB.AutoMigrate(&models.User{})
	if err != nil {
		log.Fatal("Failed to migrate User table:", err)
	}
	
	err = DB.AutoMigrate(&models.Skill{})
	if err != nil {
		log.Fatal("Failed to migrate Skill table:", err)
	}
	
	err = DB.AutoMigrate(&models.Job{})
	if err != nil {
		log.Fatal("Failed to migrate Job table:", err)
	}
	
	// Migrate tables with foreign keys
	err = DB.AutoMigrate(&models.Team{})
	if err != nil {
		log.Fatal("Failed to migrate Team table:", err)
	}
	
	err = DB.AutoMigrate(&models.JobSkill{})
	if err != nil {
		log.Fatal("Failed to migrate JobSkill table:", err)
	}
	
	err = DB.AutoMigrate(&models.TeamSkill{})
	if err != nil {
		log.Fatal("Failed to migrate TeamSkill table:", err)
	}
	
	err = DB.AutoMigrate(&models.UserSkill{})
	if err != nil {
		log.Fatal("Failed to migrate UserSkill table:", err)
	}
	
	log.Println("Database migration completed successfully")
}
