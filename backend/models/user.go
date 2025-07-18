package models

import (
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

type User struct {
	gorm.Model
	Email      string      `json:"email" gorm:"unique"`
	Password   string      `json:"-"`
	Name       string      `json:"name"`
	Role       Role        `json:"role"`
	TeamID     *uint       `json:"teamId"`
	JobID      *uint       `json:"jobId"`
	Team       *Team       `json:"team,omitempty" gorm:"foreignKey:TeamID"`
	Job        *Job        `json:"job,omitempty" gorm:"foreignKey:JobID"`
	UserSkills []UserSkill `json:"userSkills,omitempty"`
}
