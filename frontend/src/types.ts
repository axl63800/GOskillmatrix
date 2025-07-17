export interface User {
  id: number;
  email: string;
  name: string;
  role: 'ADMIN' | 'SKILL_MANAGER' | 'TEAM_MANAGER' | 'USER';
  teamId?: number;
  jobId?: number;
  team?: Team;
  userSkills?: UserSkill[];
}

export interface Skill {
  id: number;
  name: string;
  description: string;
}

export interface Job {
  id: number;
  name: string;
  description: string;
  skills: JobSkill[];
}

export interface JobSkill {
  id: number;
  jobId: number;
  skillId: number;
  skill: Skill;
  minLevel: number;
  seniority: string;
}

export interface Team {
  id: number;
  name: string;
  managerId: number;
  members: User[];
  requiredSkills: TeamSkill[];
}

export interface TeamSkill {
  id: number;
  teamId: number;
  skillId: number;
  skill: Skill;
  requiredLevel: number;
  requiredCount: number;
}

export interface UserSkill {
  id: number;
  userId: number;
  skillId: number;
  skill: Skill;
  level: number;
  interest: number;
}

export interface SkillGap {
  skillName: string;
  required: number;
  current: number;
  requiredCount: number;
  currentCount: number;
  gap: number;
  percentage: number;
}
