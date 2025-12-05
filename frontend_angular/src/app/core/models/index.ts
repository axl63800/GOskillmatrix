export interface User {
  ID: number;
  email: string;
  name: string;
  roles: ('ADMIN' | 'SKILL_MANAGER' | 'TEAM_MANAGER' | 'JOB_MANAGER' | 'USER')[];
  teamId?: number;
  jobId?: number;
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt?: string | null;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface Team {
  ID: number;
  name: string;
  description: string;
  managerId: number;
  manager?: User;
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt?: string | null;
  members?: User[];
  requiredSkills?: TeamSkill[];
}

export interface TeamSkill {
  ID: number;
  teamId: number;
  skillId: number;
  skill?: Skill;
  requiredLevel: number;
  requiredCount: number;
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt?: string | null;
}

export interface TeamSkillGap {
  skillName: string;
  required: number;        // niveau minimum requis
  current: number;         // niveau moyen actuel
  requiredCount: number;   // nombre de personnes nécessaires
  currentCount: number;    // nombre de personnes qui ont le niveau
  gap: number;            // différence (requiredCount - currentCount)
  percentage: number;     // pourcentage de couverture
}

export interface Skill {
  ID: number;
  name: string;
  description: string;
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt?: string | null;
}

export interface UserSkill {
  ID: number;
  userId: number;
  skillId: number;
  level: number;
  interest: number;
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt?: string | null;
  user?: User;
  skill?: Skill;
}

export interface TeamSkill {
  id: number;
  team_id: number;
  skill_id: number;
  required_level: number;
  created_at: string;
  updated_at: string;
  team?: Team;
  skill?: Skill;
}

// User individual skill gap (from /user-skills/gaps)
export interface UserSkillGap {
  skill: Skill;
  currentLevel: number;
  requiredLevel: number;
  gap: number;
}

// Team skill gap (from /teams/:id/skill-gaps) - legacy format
export interface SkillGap {
  team_id: number;
  team_name: string;
  skill_id: number;
  skill_name: string;
  required_level: number;
  current_count: number;
  gap: number;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface Job {
  ID: number;
  name: string;
  description: string;
  skills?: JobSkill[];
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt?: string | null;
}

export interface JobSkill {
  ID: number;
  jobId: number;
  skillId: number;
  skill?: Skill;
  minLevel: number;
  seniority: string;
  CreatedAt: string;
  UpdatedAt: string;
  DeletedAt?: string | null;
}
