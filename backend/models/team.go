package models

import (
	"gorm.io/gorm"
)

type Team struct {
	gorm.Model
	Name          string      `json:"name"`
	ManagerID     uint        `json:"managerId"`
	Manager       User        `json:"manager,omitempty" gorm:"foreignKey:ManagerID;constraint:OnUpdate:CASCADE,OnDelete:SET NULL"`
	Members       []User      `json:"members,omitempty" gorm:"foreignKey:TeamID;constraint:OnUpdate:CASCADE,OnDelete:SET NULL"`
	RequiredSkills []TeamSkill `json:"requiredSkills,omitempty"`
}

type TeamSkill struct {
	gorm.Model
	TeamID        uint  `json:"teamId"`
	Team          Team  `json:"team,omitempty" gorm:"foreignKey:TeamID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE"`
	SkillID       uint  `json:"skillId"`
	Skill         Skill `json:"skill,omitempty" gorm:"foreignKey:SkillID;constraint:OnUpdate:CASCADE,OnDelete:CASCADE"`
	RequiredLevel int   `json:"requiredLevel"`
	RequiredCount int   `json:"requiredCount"`
}
