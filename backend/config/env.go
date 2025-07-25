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
	
	// Debug: print current working directory
	if wd, err := os.Getwd(); err == nil {
		log.Printf("Current working directory: %s", wd)
	}
	
	// Check if config.env exists in current directory
	if _, err := os.Stat(configPath); err == nil {
		log.Printf("Found %s in current directory", configPath)
		err := godotenv.Load(configPath)
		if err != nil {
			log.Printf("Warning: Error loading %s file: %v", configPath, err)
		} else {
			log.Printf("Successfully loaded environment variables from %s", configPath)
		}
	} else {
		log.Printf("config.env not found in current directory, trying alternative paths...")
		// Try to find config.env in parent directories or common locations
		possiblePaths := []string{
			"../config.env",
			"../../config.env",
			filepath.Join(".", "config.env"),
		}
		
		loaded := false
		for _, path := range possiblePaths {
			log.Printf("Checking path: %s", path)
			if _, err := os.Stat(path); err == nil {
				log.Printf("Found config file at: %s", path)
				err := godotenv.Load(path)
				if err == nil {
					log.Printf("Successfully loaded environment variables from %s", path)
					loaded = true
					break
				} else {
					log.Printf("Error loading %s: %v", path, err)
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
		log.Printf("Using environment variable %s = %s", key, value)
		return value
	}
	log.Printf("Using fallback for %s = %s", key, fallback)
	return fallback
}
