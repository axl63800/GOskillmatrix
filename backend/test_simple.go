package main

import (
	"log"
	"net/http"
	"github.com/gin-gonic/gin"
	"skillmatrix/backend/config"
)

func main() {
	// Load config
	log.Println("Loading configuration...")
	config.LoadEnv()
	
	// Connect to database
	log.Println("Connecting to database...")
	config.ConnectDB()
	
	// Run migrations
	log.Println("Running migrations...")
	if err := config.RunMigrations(); err != nil {
		log.Fatal("Failed to run migrations:", err)
	}
	
	// Create simple server
	r := gin.Default()
	
	// Simple test endpoint
	r.GET("/test", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"message": "Server is working"})
	})
	
	log.Println("Starting simple test server on port 8081")
	r.Run(":8081")
}
