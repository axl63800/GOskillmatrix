package config

import (
	"log"
	"os"
	"path/filepath"

	"github.com/joho/godotenv"
)

// LoadEnv loads environment variables from config.env file first, then from OS environment
func LoadEnv() {
	files := []string{"config.env", ".env"}
	roots := []string{".", "..", "../.."}
	loaded := false

	for _, root := range roots {
		for _, file := range files {
			path := filepath.Clean(filepath.Join(root, file))
			if _, err := os.Stat(path); err == nil {
				if err := godotenv.Overload(path); err != nil {
					log.Printf("Warning: could not load %s: %v", path, err)
				} else {
					log.Printf("Loaded environment variables from %s", path)
					loaded = true
				}
			}
		}
	}

	if !loaded {
		log.Printf("No config.env/.env file found, using OS environment variables only")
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
