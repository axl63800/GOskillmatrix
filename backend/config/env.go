package config

import (
	"log"
	"os"
	"path/filepath"

	"github.com/joho/godotenv"
)

// LoadEnv loads environment variables from config.env file first, then from OS environment
func LoadEnv() {
	// Try to load from config.env file first
	configPath := "config.env"
	
	// Check if config.env exists in current directory
	if _, err := os.Stat(configPath); err == nil {
		err := godotenv.Load(configPath)
		if err != nil {
			log.Printf("Warning: Error loading %s file: %v", configPath, err)
		} else {
			log.Printf("Loaded environment variables from %s", configPath)
		}
	} else {
		// Try to find config.env in parent directories or common locations
		possiblePaths := []string{
			"../config.env",
			"../../config.env",
			filepath.Join(".", "config.env"),
		}
		
		loaded := false
		for _, path := range possiblePaths {
			if _, err := os.Stat(path); err == nil {
				err := godotenv.Load(path)
				if err == nil {
					log.Printf("Loaded environment variables from %s", path)
					loaded = true
					break
				}
			}
		}
		
		if !loaded {
			log.Printf("No config.env file found, using OS environment variables only")
		}
	}
}

// GetEnvWithFallback gets environment variable with fallback value
// This function will use the value from config.env if loaded, otherwise from OS env, otherwise fallback
func GetEnvWithFallback(key, fallback string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return fallback
}
