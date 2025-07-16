import React from 'react';
import {
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Rating,
  Typography,
  Paper,
  Box,
  CircularProgress,
} from '@mui/material';
import { UserSkill } from '../types';

interface SkillGap {
  skill: {
    id: number;
    name: string;
    description: string;
  };
  currentLevel: number;
  requiredLevel: number;
  gap: number;
}

interface Props {
  userId?: number;
}

const SkillGapList: React.FC<Props> = ({ userId }) => {
  const [gaps, setGaps] = React.useState<SkillGap[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string>();

  React.useEffect(() => {
    const fetchGaps = async () => {
      if (!userId) return;
      try {
        const response = await fetch(`/api/users/${userId}/skill-gaps`);
        if (!response.ok) throw new Error('Failed to fetch skill gaps');
        const data = await response.json();
        setGaps(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchGaps();
  }, [userId]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" p={2}>
        <CircularProgress size={24} />
      </Box>
    );
  }

  if (error) {
    return (
      <Typography variant="body2" color="error">
        {error}
      </Typography>
    );
  }

  if (!gaps.length) {
    return (
      <Typography variant="body2" color="textSecondary">
        No skill gaps found
      </Typography>
    );
  }

  return (
    <Paper>
      <List>
        {gaps.map((gap, index) => (
          <ListItem key={gap.skill.id || index} divider={index < gaps.length - 1}>
            <ListItemText
              primary={gap.skill.name}
              secondary={`Gap: ${gap.gap} level${gap.gap > 1 ? 's' : ''}`}
            />
            <ListItemSecondaryAction>
              <Rating
                value={gap.currentLevel}
                readOnly
                max={5}
                size="small"
                style={{ marginRight: 8 }}
              />
              →
              <Rating
                value={gap.requiredLevel}
                readOnly
                max={5}
                size="small"
                style={{ marginLeft: 8 }}
              />
            </ListItemSecondaryAction>
          </ListItem>
        ))}
      </List>
    </Paper>
  );
};

export default SkillGapList;
