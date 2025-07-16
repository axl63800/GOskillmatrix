package models

import (
	"gorm.io/gorm"
)

type Team struct {
	gorm.Model
	Name          string      `json:"name"`
	ManagerID     uint        `json:"managerId"`
	Manager       User        `json:"manager" gorm:"foreignKey:ManagerID"`
	Members       []User      `json:"members" gorm:"foreignKey:TeamID"`
	RequiredSkills []TeamSkill `json:"requiredSkills"`
}

type TeamSkill struct {
	gorm.Model
	TeamID        uint  `json:"teamId"`
	Team          Team  `json:"team" gorm:"foreignKey:TeamID"`
	SkillID       uint  `json:"skillId"`
	Skill         Skill `json:"skill" gorm:"foreignKey:SkillID"`
	RequiredLevel int   `json:"requiredLevel"`
	RequiredCount int   `json:"requiredCount"`
}
