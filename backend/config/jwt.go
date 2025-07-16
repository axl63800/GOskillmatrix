package config

import (
	"time"
)

var (
	JWTSecret     []byte
	JWTExpiration = 24 * time.Hour // Token expires in 24 hours
)

// InitJWT initializes JWT configuration after loading environment variables
func InitJWT() {
	JWTSecret = []byte(GetEnvWithFallback("JWT_SECRET", "your-secret-key"))
}
