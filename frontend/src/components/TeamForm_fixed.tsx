import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Autocomplete,
  Chip,
  Typography,
  IconButton,
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { Team, User, Skill, TeamSkill } from '../types';
import { apiGet } from '../utils/api';

interface SkillRequirement {
  skillId: number;
  requiredLevel: number;
  requiredCount: number;
  skill: Skill;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (team: Partial<Team>) => Promise<void>;
  team?: Team;
}

export default function TeamForm({ open, onClose, onSave, team }: Props) {
  const [name, setName] = useState('');
  const [manager, setManager] = useState<User | null>(null);
  const [members, setMembers] = useState<User[]>([]);
  const [skillRequirements, setSkillRequirements] = useState<SkillRequirement[]>([]);
  const [availableUsers, setAvailableUsers] = useState<User[]>([]);
  const [availableSkills, setAvailableSkills] = useState<Skill[]>([]);
  const [saving, setSaving] = useState(false);

  // Reset form when team changes
  useEffect(() => {
    if (team) {
      console.log('TeamForm - Loading team data:', team);
      setName(team.name || '');
    } else {
      setName('');
      setManager(null);
      setMembers([]);
      setSkillRequirements([]);
    }
  }, [team]);

  // Fetch available users and skills
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [usersResponse, skillsResponse] = await Promise.all([
          apiGet('/api/users'),
          fetch('http://localhost:8080/api/skills'), // Skills sont publics
        ]);
        
        if (usersResponse.ok && skillsResponse.ok) {
          const usersData = await usersResponse.json();
          const skillsData = await skillsResponse.json();
          
          // Transform users data to handle backend format
          const transformedUsers = Array.isArray(usersData) ? usersData.map(user => ({
            id: user.ID || user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            teamId: user.team_id || user.teamId,
            jobId: user.job_id || user.jobId
          })) : [];
          
          // Transform skills data
          const transformedSkills = Array.isArray(skillsData) ? skillsData.map(skill => ({
            id: skill.ID || skill.id,
            name: skill.name,
            description: skill.description
          })) : [];
          
          setAvailableUsers(transformedUsers);
          setAvailableSkills(transformedSkills);
          
          console.log('TeamForm - Users loaded:', transformedUsers);
          console.log('TeamForm - Skills loaded:', transformedSkills);
        } else {
          console.error('Failed to fetch data:', {
            usersStatus: usersResponse.status,
            skillsStatus: skillsResponse.status
          });
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    fetchData();
  }, []);

  // Load team data when team and users/skills are available
  useEffect(() => {
    if (team && availableUsers.length > 0 && availableSkills.length > 0) {
      console.log('TeamForm - Loading team data with available users/skills:', team);
      
      // Set manager
      const managerId = team.managerId || (team as any).ManagerID;
      const manager = availableUsers.find((u: User) => {
        const userId = u.id || (u as any).ID;
        return userId === managerId;
      });
      console.log('TeamForm - Setting manager:', manager, 'from managerId:', managerId);
      setManager(manager || null);
      
      // Set members
      const teamMembers = team.members || [];
      console.log('TeamForm - Setting members:', teamMembers);
      setMembers(teamMembers);
      
      // Set skill requirements
      const requiredSkills = team.requiredSkills || (team as any).RequiredSkills || [];
      const skillReqs = requiredSkills.map((rs: any) => {
        const skillId = rs.skillId || rs.SkillID;
        const skill = availableSkills.find(s => {
          const sId = s.id || (s as any).ID;
          return sId === skillId;
        });
        return {
          skillId,
          requiredLevel: rs.requiredLevel || rs.RequiredLevel || 1,
          requiredCount: rs.requiredCount || rs.RequiredCount || 1,
          skill: skill || { id: skillId, name: 'Unknown Skill', description: '' },
        };
      });
      console.log('TeamForm - Setting skill requirements:', skillReqs);
      setSkillRequirements(skillReqs);
    }
  }, [team, availableUsers, availableSkills]);

  const handleSave = async () => {
    if (!manager) return;
    
    setSaving(true);
    try {
      // Transform data to match backend expectations, handling both ID and id fields
      const teamData = {
        name,
        managerId: manager.id || (manager as any).ID,
        memberIds: members.map(member => member.id || (member as any).ID),
        skills: skillRequirements.map((sr) => ({
          skillId: sr.skillId,
          requiredLevel: sr.requiredLevel,
          requiredCount: sr.requiredCount,
        })),
      };
      
      console.log('TeamForm - Sending team data:', teamData);
      await onSave(teamData);
      onClose();
    } catch (error) {
      console.error('Error saving team:', error);
    } finally {
      setSaving(false);
    }
  };

  const addSkillRequirement = () => {
    // Find the first available skill not already in requirements
    const unusedSkill = availableSkills.find(
      (s) => {
        const skillId = s.id || (s as any).ID;
        return !skillRequirements.some((r) => r.skillId === skillId);
      }
    );
    if (!unusedSkill) return;

    const skillId = unusedSkill.id || (unusedSkill as any).ID;
    setSkillRequirements([
      ...skillRequirements,
      {
        skillId,
        requiredLevel: 1,
        requiredCount: 1,
        skill: unusedSkill,
      },
    ]);
  };

  const removeSkillRequirement = (index: number) => {
    setSkillRequirements(skillRequirements.filter((_, i) => i !== index));
  };

  const updateSkillRequirement = (
    index: number,
    field: keyof SkillRequirement,
    value: number | Skill
  ) => {
    const newRequirements = [...skillRequirements];
    if (field === 'skill') {
      const skill = value as Skill;
      const skillId = skill.id || (skill as any).ID;
      newRequirements[index] = {
        ...newRequirements[index],
        skillId,
        skill,
      };
    } else {
      newRequirements[index] = {
        ...newRequirements[index],
        [field]: value,
      };
    }
    setSkillRequirements(newRequirements);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{team ? 'Edit Team' : 'Create Team'}</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, my: 2 }}>
          <TextField
            label="Team Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            fullWidth
            required
          />

          <Autocomplete
            options={availableUsers}
            getOptionLabel={(user) => user.name}
            value={manager}
            onChange={(_, newValue) => setManager(newValue)}
            isOptionEqualToValue={(option, value) => {
              const optionId = option.id || (option as any).ID;
              const valueId = value.id || (value as any).ID;
              return optionId === valueId;
            }}
            renderInput={(params) => (
              <TextField {...params} label="Team Manager" required />
            )}
          />

          <Autocomplete
            multiple
            options={availableUsers.filter(user => {
              const userId = user.id || (user as any).ID;
              const managerId = manager?.id || (manager as any)?.ID;
              return userId !== managerId;
            })}
            getOptionLabel={(user) => user.name}
            value={members}
            onChange={(_, newValue) => setMembers(newValue)}
            isOptionEqualToValue={(option, value) => {
              const optionId = option.id || (option as any).ID;
              const valueId = value.id || (value as any).ID;
              return optionId === valueId;
            }}
            renderInput={(params) => (
              <TextField {...params} label="Team Members" />
            )}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => {
                const { key, ...chipProps } = getTagProps({ index });
                return (
                  <Chip
                    key={key}
                    label={option.name}
                    {...chipProps}
                  />
                );
              })
            }
          />

          <Box>
            <Typography variant="h6" gutterBottom>
              Required Skills
              <IconButton
                size="small"
                onClick={addSkillRequirement}
                sx={{ ml: 1 }}
              >
                <AddIcon />
              </IconButton>
            </Typography>

            {skillRequirements.map((req, index) => (
              <Box
                key={index}
                sx={{
                  display: 'flex',
                  gap: 2,
                  alignItems: 'center',
                  mb: 2,
                }}
              >
                <Autocomplete
                  options={availableSkills}
                  getOptionLabel={(skill) => skill.name}
                  value={req.skill}
                  onChange={(_, newValue) =>
                    newValue && updateSkillRequirement(index, 'skill', newValue)
                  }
                  isOptionEqualToValue={(option, value) => {
                    const optionId = option.id || (option as any).ID;
                    const valueId = value.id || (value as any).ID;
                    return optionId === valueId;
                  }}
                  renderInput={(params) => (
                    <TextField {...params} label="Skill" required />
                  )}
                  sx={{ flexGrow: 1 }}
                />

                <TextField
                  type="number"
                  label="Required Level"
                  value={req.requiredLevel}
                  onChange={(e) =>
                    updateSkillRequirement(
                      index,
                      'requiredLevel',
                      Math.max(1, Math.min(5, parseInt(e.target.value) || 1))
                    )
                  }
                  inputProps={{ min: 1, max: 5 }}
                  sx={{ width: 150 }}
                />

                <TextField
                  type="number"
                  label="Required Count"
                  value={req.requiredCount}
                  onChange={(e) =>
                    updateSkillRequirement(
                      index,
                      'requiredCount',
                      Math.max(1, parseInt(e.target.value) || 1)
                    )
                  }
                  inputProps={{ min: 1 }}
                  sx={{ width: 150 }}
                />

                <IconButton
                  size="small"
                  color="error"
                  onClick={() => removeSkillRequirement(index)}
                >
                  <DeleteIcon />
                </IconButton>
              </Box>
            ))}
          </Box>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          variant="contained"
          onClick={handleSave}
          disabled={saving || !name || !manager}
        >
          {saving ? 'Saving...' : 'Save'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
