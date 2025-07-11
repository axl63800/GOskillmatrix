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
import { Team, User, Skill } from '../types';

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (team: Partial<Team>) => Promise<void>;
  team?: Team;
}

interface SkillRequirement {
  skillId: number;
  requiredLevel: number;
  requiredCount: number;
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
          skillId: sr.skillId,
          requiredLevel: sr.requiredLevel,
          requiredCount: sr.requiredCount,
        })),
      });
      onClose();
    } catch (error) {
      console.error('Error saving team:', error);
    } finally {
      setSaving(false);
    }
  };

  const addSkillRequirement = () => {
    setSkillRequirements([
      ...skillRequirements,
      { skillId: 0, requiredLevel: 1, requiredCount: 1 },
    ]);
  };

  const removeSkillRequirement = (index: number) => {
    setSkillRequirements(skillRequirements.filter((_, i) => i !== index));
  };

  const updateSkillRequirement = (
    index: number,
    field: keyof SkillRequirement,
    value: number
  ) => {
    const newRequirements = [...skillRequirements];
    newRequirements[index] = { ...newRequirements[index], [field]: value };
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
            options={availableUsers}
            getOptionLabel={(user) => user.name}
            value={members}
            onChange={(_, newValue) => setMembers(newValue)}
            renderInput={(params) => (
              <TextField {...params} label="Team Members" />
            )}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip
                  key={option.id}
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
                  value={
                    availableSkills.find((s) => s.id === req.skillId) || null
                  }
                  onChange={(_, newValue) =>
                    updateSkillRequirement(
                      index,
                      'skillId',
                      newValue ? newValue.id : 0
                    )
                  }
                  renderInput={(params) => (
                    <TextField {...params} label="Skill" required />
                  )}
                  sx={{ width: '40%' }}
                />
                <TextField
                  label="Required Level"
                  type="number"
                  value={req.requiredLevel}
                  onChange={(e) =>
                    updateSkillRequirement(
                      index,
                      'requiredLevel',
                      parseInt(e.target.value)
                    )
                  }
                  InputProps={{ inputProps: { min: 1, max: 5 } }}
                  sx={{ width: '25%' }}
                />
                <TextField
                  label="Required Count"
                  type="number"
                  value={req.requiredCount}
                  onChange={(e) =>
                    updateSkillRequirement(
                      index,
                      'requiredCount',
                      parseInt(e.target.value)
                    )
                  }
                  InputProps={{ inputProps: { min: 1 } }}
                  sx={{ width: '25%' }}
                />
                <IconButton
                  size="small"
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
          onClick={handleSave}
          disabled={saving || !name || !manager}
          variant="contained"
        >
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}
