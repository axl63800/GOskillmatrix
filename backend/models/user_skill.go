package models

import (
	"gorm.io/gorm"
)

type UserSkill struct {
	gorm.Model
	UserID    uint    `json:"userId"`
	SkillID   uint    `json:"skillId"`
	Skill     Skill   `json:"skill"`
	Level     int     `json:"level"`
	Interest  int     `json:"interest"`  // Appétence level from 1-5
}
