package utils

import (
    "time"
    "os"
    "github.com/golang-jwt/jwt/v5"
)

type JWTClaim struct {
    UserID uint
    Role   string
    jwt.RegisteredClaims
}

func GenerateToken(userID uint, role string) (string, error) {
    claims := JWTClaim{
        UserID: userID,
        Role:   role,
        RegisteredClaims: jwt.RegisteredClaims{
            ExpiresAt: jwt.NewNumericDate(time.Now().Add(24 * time.Hour)),
            IssuedAt:  jwt.NewNumericDate(time.Now()),
        },
    }

    token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
    secretKey := os.Getenv("JWT_SECRET_KEY")
    if secretKey == "" {
        secretKey = "your-secret-key-here" // À changer en production
    }
    
    return token.SignedString([]byte(secretKey))
}

func ValidateToken(tokenString string) (*JWTClaim, error) {
    secretKey := os.Getenv("JWT_SECRET_KEY")
    if secretKey == "" {
        secretKey = "your-secret-key-here"
    }

    token, err := jwt.ParseWithClaims(tokenString, &JWTClaim{}, func(token *jwt.Token) (interface{}, error) {
        return []byte(secretKey), nil
    })

    if err != nil {
        return nil, err
    }

    if claims, ok := token.Claims.(*JWTClaim); ok && token.Valid {
        return claims, nil
    }

    return nil, err
}
