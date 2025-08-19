package models

import (
	"database/sql/driver"
	"encoding/json"
	"fmt"
	"time"
	"gorm.io/gorm"
)

type Role string

const (
	RoleAdmin          Role = "ADMIN"
	RoleSkillManager   Role = "SKILL_MANAGER"
	RoleTeamManager    Role = "TEAM_MANAGER"
	RoleJobManager     Role = "JOB_MANAGER"
	RoleUser          Role = "USER"
)

// RoleSlice is a custom type for slice of roles that implements database interfaces
type RoleSlice []Role

// Value implements the driver.Valuer interface for database storage
func (rs RoleSlice) Value() (driver.Value, error) {
	return json.Marshal(rs)
}

// Scan implements the sql.Scanner interface for database retrieval
func (rs *RoleSlice) Scan(value interface{}) error {
	if value == nil {
		*rs = nil
		return nil
	}
	
	var bytes []byte
	switch v := value.(type) {
	case []byte:
		bytes = v
	case string:
		bytes = []byte(v)
	default:
		return fmt.Errorf("cannot scan %T into RoleSlice", value)
	}
	
	return json.Unmarshal(bytes, rs)
}

type User struct {
	gorm.Model
	Email            string      `json:"email" gorm:"unique"`
	Password         string      `json:"-"`
	Name             string      `json:"name"`
	Roles            RoleSlice   `json:"roles" gorm:"type:json"`
	TeamID           *uint       `json:"teamId"`
	JobID            *uint       `json:"jobId"`
	ResetToken       string      `json:"-" gorm:"type:text"`
	ResetTokenExpiry time.Time   `json:"-"`
	Team             *Team       `json:"team,omitempty" gorm:"foreignKey:TeamID"`
	Job              *Job        `json:"job,omitempty" gorm:"foreignKey:JobID"`
	UserSkills       []UserSkill `json:"userSkills,omitempty"`
}

// HasRole checks if user has a specific role
func (u *User) HasRole(role Role) bool {
	for _, r := range u.Roles {
		if r == role {
			return true
		}
	}
	return false
}

// HasAnyRole checks if user has any of the specified roles
func (u *User) HasAnyRole(roles ...Role) bool {
	for _, role := range roles {
		if u.HasRole(role) {
			return true
		}
	}
	return false
}

// AddRole adds a role if not already present
func (u *User) AddRole(role Role) {
	if !u.HasRole(role) {
		u.Roles = append(u.Roles, role)
	}
}

// RemoveRole removes a role if present
func (u *User) RemoveRole(role Role) {
	for i, r := range u.Roles {
		if r == role {
			u.Roles = append(u.Roles[:i], u.Roles[i+1:]...)
			break
		}
	}
}
