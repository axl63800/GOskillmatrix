export interface User {
  id: number;
  email: string;
  name: string;
  role: 'ADMIN' | 'SKILL_MANAGER' | 'TEAM_MANAGER' | 'USER';
  teamId?: number;
  jobId?: number;
  createdAt: string;
  updatedAt: string;
}

export interface LoginRequest {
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
  id: number;
  user_id: number;
  skill_id: number;
  level: number;
  created_at: string;
  updated_at: string;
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
  limit: number;
}
