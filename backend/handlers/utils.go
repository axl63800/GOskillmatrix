package handlers

import (
    "strconv"
)

// ConvertToUint converts a string to uint, returns 0 if error
func ConvertToUint(str string) uint {
    val, err := strconv.ParseUint(str, 10, 32)
    if err != nil {
        return 0
    }
    return uint(val)
}
