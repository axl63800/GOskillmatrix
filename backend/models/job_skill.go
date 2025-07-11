package models

import (
	"gorm.io/gorm"
)

type JobSkill struct {
	gorm.Model
	JobID      uint    `json:"jobId"`
	SkillID    uint    `json:"skillId"`
	Skill      Skill   `json:"skill"`
	MinLevel   int     `json:"minLevel"`
	Seniority  string  `json:"seniority"`
}
