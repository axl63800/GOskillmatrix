#!/bin/bash

echo "=== Getting fresh admin token ==="

# Login to get new token with admin privileges
LOGIN_RESPONSE=$(curl -s -X POST "http://localhost:8080/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email": "scriptadmin@skillmatrix.com", "password": "scriptpass123"}')

echo "Login response: $LOGIN_RESPONSE"

# Extract token from response
if command -v jq &> /dev/null; then
    TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.token // empty')
else
    TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"token":"[^"]*"' | cut -d '"' -f4)
fi

if [ -n "$TOKEN" ] && [ "$TOKEN" != "null" ]; then
    echo "New admin token obtained!"
    echo "$TOKEN" > ./backend/token.txt
    echo "Token updated in ./backend/token.txt"
    
    # Verify user info
    USER_INFO=$(curl -s -X GET "http://localhost:8080/api/auth/me" \
      -H "Authorization: Bearer $TOKEN" \
      -H "Content-Type: application/json")
    
    echo "User info: $USER_INFO"
else
    echo "Failed to get new token"
    exit 1
fi
