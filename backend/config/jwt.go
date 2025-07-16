package config

import (
	"time"
)

var (
	JWTSecret = []byte(getEnv("JWT_SECRET", "your-secret-key"))
	JWTExpiration = 24 * time.Hour // Token expires in 24 hours
)
