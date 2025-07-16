package main

import (
	"log"
	"skillmatrix/backend/config"
)

func main() {
	// Load environment variables first
	config.LoadEnv()
	
	// Initialize JWT configuration
	config.InitJWT()
	
	// Initialize database (this will also run migrations)
	config.InitDB()

	// Setup router
	r := setupRouter()

	// Get port from environment
	port := config.GetEnvWithFallback("PORT", "8080")
	log.Printf("Starting server on port %s", port)

	// Start server
	log.Fatal(r.Run(":" + port))
}
