import React, { useState, useEffect, useMemo } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Box,
  LinearProgress,
  Typography,
  CircularProgress,
} from '@mui/material';
import { Team, UserSkill } from '../../types';

interface TeamSkillGapProps {
  team?: Team;
  teamId?: number;
}

interface SkillGap {
  skillName: string;
  required: number;
  current: number;
  gap: number;
  percentage: number;
}

const TeamSkillGap: React.FC<TeamSkillGapProps> = ({ team, teamId }) => {
  const [loading, setLoading] = useState(false);
  const [skillGaps, setSkillGaps] = useState<SkillGap[]>([]);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!team && !teamId) {
      setSkillGaps([]);
      return;
    }

    const fetchSkillGaps = async () => {
      setLoading(true);
      try {
        const id = teamId || team?.id;
        const response = await fetch(`/api/teams/${id}/skill-gaps`);
        if (!response.ok) {
          throw new Error('Failed to fetch skill gaps');
        }
        const gaps = await response.json();
        setSkillGaps(gaps.sort((a: SkillGap, b: SkillGap) => b.gap - a.gap));
      } catch (err) {
        console.error('Error fetching skill gaps:', err);
        setError('Failed to load skill gaps');
      } finally {
        setLoading(false);
      }
    };

    fetchSkillGaps();
  }, [team, teamId]);

  const sortedSkillGaps = useMemo(
    () => skillGaps.sort((a, b) => b.gap - a.gap),
    [skillGaps]
  );

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 2 }}>
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  if (sortedSkillGaps.length === 0) {
    return (
      <Box sx={{ p: 2 }}>
        <Typography>No skill gaps data available</Typography>
      </Box>
    );
  }

  return (
    <TableContainer component={Paper}>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Skill</TableCell>
            <TableCell align="right">Required</TableCell>
            <TableCell align="right">Current</TableCell>
            <TableCell>Coverage</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {sortedSkillGaps.map((gap) => (
            <TableRow key={gap.skillName}>
              <TableCell component="th" scope="row">
                {gap.skillName}
              </TableCell>
              <TableCell align="right">{gap.required}</TableCell>
              <TableCell align="right">{gap.current}</TableCell>
              <TableCell>
                <Box sx={{ width: '100%', mr: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Box sx={{ width: '100%', mr: 1 }}>
                      <LinearProgress
                        variant="determinate"
                        value={gap.percentage}
                        color={gap.percentage < 70 ? 'error' : 'success'}
                      />
                    </Box>
                    <Box sx={{ minWidth: 35 }}>
                      <Typography variant="body2" color="text.secondary">
                        {Math.round(gap.percentage)}%
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default TeamSkillGap;
