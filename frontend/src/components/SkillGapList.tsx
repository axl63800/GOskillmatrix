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
import { apiGet } from '../utils/api';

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
      if (!userId) {
        setLoading(false);
        return;
      }
      
      try {
        console.log('SkillGapList - Fetching skill gaps for user:', userId);
        // Use the correct endpoint that gets gaps for the current user
        const response = await apiGet('/api/user-skills/gaps');
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error('SkillGapList - API error:', response.status, errorText);
          throw new Error(`Failed to fetch skill gaps: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('SkillGapList - Skill gaps received:', data);
        // Ensure data is always an array
        setGaps(Array.isArray(data) ? data : []);
        setError(undefined);
      } catch (err) {
        console.error('SkillGapList - Error:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch skills');
        setGaps([]); // Ensure gaps is always an array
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

  if (!gaps || gaps.length === 0) {
    return (
      <Typography variant="body2" color="textSecondary">
        No skill gaps found
      </Typography>
    );
  }

  return (
    <Paper>
      <List>
        {(gaps || []).map((gap, index) => (
          <ListItem key={gap.skill.id || index} divider={index < (gaps?.length || 0) - 1}>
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
