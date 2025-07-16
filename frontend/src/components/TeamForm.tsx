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
  const [name, setName] = useState(team?.name || '');
  const [manager, setManager] = useState<User | null>(null);
  const [members, setMembers] = useState<User[]>([]);
  const [skillRequirements, setSkillRequirements] = useState<SkillRequirement[]>([]);
  const [availableUsers, setAvailableUsers] = useState<User[]>([]);
  const [availableSkills, setAvailableSkills] = useState<Skill[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // Fetch available users and skills
    const fetchData = async () => {
      try {
        const [usersResponse, skillsResponse] = await Promise.all([
          fetch('/api/users'),
          fetch('/api/skills'),
        ]);
        const users = await usersResponse.json();
        const skills = await skillsResponse.json();
        setAvailableUsers(users);
        setAvailableSkills(skills);

        if (team) {
          setMembers(team.members || []);
          const manager = users.find((u: User) => u.id === team.managerId);
          setManager(manager || null);
          setSkillRequirements(
            team.requiredSkills.map((rs) => ({
              skillId: rs.skillId,
              requiredLevel: rs.requiredLevel,
              requiredCount: rs.requiredCount,
              skill: rs.skill,
            }))
          );
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    fetchData();
  }, [team]);

  const handleSave = async () => {
    if (!manager) return;
    
    setSaving(true);
    try {
      await onSave({
        name,
        managerId: manager.id,
        members: members,
        requiredSkills: skillRequirements.map((sr) => ({
          id: 0, // Will be assigned by backend
          teamId: team?.id || 0, // Will be assigned by backend if new team
          skillId: sr.skillId,
          skill: sr.skill,
          requiredLevel: sr.requiredLevel,
          requiredCount: sr.requiredCount,
        } as TeamSkill)),
      });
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
      (s) => !skillRequirements.some((r) => r.skillId === s.id)
    );
    if (!unusedSkill) return;

    setSkillRequirements([
      ...skillRequirements,
      {
        skillId: unusedSkill.id,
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
      newRequirements[index] = {
        ...newRequirements[index],
        skillId: skill.id,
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
            renderInput={(params) => (
              <TextField {...params} label="Team Manager" required />
            )}
          />

          <Autocomplete
            multiple
            options={availableUsers.filter(user => user.id !== manager?.id)}
            getOptionLabel={(user) => user.name}
            value={members}
            onChange={(_, newValue) => setMembers(newValue)}
            renderInput={(params) => (
              <TextField {...params} label="Team Members" />
            )}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip
                  label={option.name}
                  {...getTagProps({ index })}
                />
              ))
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
