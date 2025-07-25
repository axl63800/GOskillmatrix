#!/bin/bash

echo "=== Generating Authentication Token ==="

# First, try to register a new user
echo "Creating admin user..."
REGISTER_RESPONSE=$(curl -s -X POST "http://localhost:8080/api/auth/register" \
  -H "Content-Type: application/json" \
  -d '{"name": "Script Admin", "email": "scriptadmin@skillmatrix.com", "password": "scriptpass123"}')

echo "Register response: $REGISTER_RESPONSE"

# Try to login and get token
echo "Logging in to get token..."
LOGIN_RESPONSE=$(curl -s -X POST "http://localhost:8080/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email": "scriptadmin@skillmatrix.com", "password": "scriptpass123"}')

echo "Login response: $LOGIN_RESPONSE"

# Extract token from response
if command -v jq &> /dev/null; then
    TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.token // empty')
else
    TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
fi

if [ -n "$TOKEN" ] && [ "$TOKEN" != "null" ]; then
    echo "Token obtained successfully!"
    mkdir -p ./backend
    echo "$TOKEN" > ./backend/token.txt
    echo "Token saved to ./backend/token.txt"
    echo "Token: $TOKEN"
else
    echo "Failed to obtain token. Trying alternative approach..."
    
    # Try with different user credentials
    echo "Trying login with test user..."
    LOGIN_RESPONSE2=$(curl -s -X POST "http://localhost:8080/api/auth/login" \
      -H "Content-Type: application/json" \
      -d '{"email": "testadmin@example.com", "password": "testpass123"}')
    
    echo "Alternative login response: $LOGIN_RESPONSE2"
    
    if command -v jq &> /dev/null; then
        TOKEN=$(echo "$LOGIN_RESPONSE2" | jq -r '.token // empty')
    else
        TOKEN=$(echo "$LOGIN_RESPONSE2" | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
    fi
    
    if [ -n "$TOKEN" ] && [ "$TOKEN" != "null" ]; then
        echo "Token obtained with alternative user!"
        mkdir -p ./backend
        echo "$TOKEN" > ./backend/token.txt
        echo "Token saved to ./backend/token.txt"
    else
        echo "Failed to obtain token with any method."
        echo "Please check if the backend is running properly."
        exit 1
    fi
fi
