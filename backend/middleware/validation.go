package middleware

import (
    "github.com/gin-gonic/gin"
    "github.com/go-playground/validator/v10"
)

type ValidationError struct {
    Field   string `json:"field"`
    Message string `json:"message"`
}

func ValidationMiddleware() gin.HandlerFunc {
    validate := validator.New()

    return func(c *gin.Context) {
        if err := c.ShouldBindJSON(c.Request); err != nil {
            var errors []ValidationError
            for _, err := range err.(validator.ValidationErrors) {
                var element ValidationError
                element.Field = err.Field()
                element.Message = getErrorMsg(err)
                errors = append(errors, element)
            }
            c.JSON(400, gin.H{"errors": errors})
            c.Abort()
            return
        }
        c.Next()
    }
}

func getErrorMsg(fe validator.FieldError) string {
    switch fe.Tag() {
    case "required":
        return "This field is required"
    case "email":
        return "Invalid email format"
    case "min":
        return "Should be at least " + fe.Param() + " characters long"
    case "max":
        return "Should be at most " + fe.Param() + " characters long"
    }
    return "Unknown validation error"
}
