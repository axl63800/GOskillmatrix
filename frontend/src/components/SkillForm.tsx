import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Rating,
  Typography,
} from '@mui/material';
import { Skill, UserSkill } from '../types';

interface Props {
  open: boolean;
  onClose: () => void;
  skill: Skill;
  userSkill?: UserSkill;
  onSave: (skillId: number, level: number, interest: number) => Promise<void>;
}

export default function SkillForm({ open, onClose, skill, userSkill, onSave }: Props) {
  const [level, setLevel] = React.useState(userSkill?.level || 0);
  const [interest, setInterest] = React.useState(userSkill?.interest || 0);
  const [saving, setSaving] = React.useState(false);

  // Reset form when skill changes
  React.useEffect(() => {
    setLevel(userSkill?.level || 0);
    setInterest(userSkill?.interest || 0);
  }, [userSkill, skill]);

  const handleSave = async () => {
    setSaving(true);
    try {
      console.log('SkillForm - Saving skill:', skill);
      console.log('SkillForm - Skill ID:', skill.id);
      console.log('SkillForm - Level:', level, 'Interest:', interest);
      
      // Handle both uppercase and lowercase field names
      const skillId = skill.id || (skill as any).ID;
      
      if (!skillId || skillId === undefined) {
        throw new Error('Invalid skill ID');
      }
      
      await onSave(skillId, level, interest);
      onClose();
    } catch (error) {
      console.error('Error saving skill:', error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>{skill.name}</DialogTitle>
      <DialogContent>
        <Box sx={{ my: 2 }}>
          <Typography component="legend">Your Skill Level</Typography>
          <Rating
            name="level"
            value={level}
            onChange={(_, newValue) => setLevel(newValue || 0)}
            max={5}
          />
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            1: Beginner, 2: Intermediate, 3: Advanced, 4: Expert, 5: Master
          </Typography>
        </Box>

        <Box sx={{ my: 2 }}>
          <Typography component="legend">Your Interest Level</Typography>
          <Rating
            name="interest"
            value={interest}
            onChange={(_, newValue) => setInterest(newValue || 0)}
            max={5}
          />
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            1: Not interested, 5: Very interested
          </Typography>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          onClick={handleSave}
          disabled={saving}
          variant="contained"
        >
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}
