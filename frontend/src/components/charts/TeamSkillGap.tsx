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
import { apiGet } from '../../utils/api';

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
        // Handle both uppercase and lowercase field names from backend
        const id = teamId || team?.id || (team as any)?.ID;
        console.log('TeamSkillGap - Fetching skill gaps for team:', id);
        console.log('TeamSkillGap - Team object:', team);
        
        if (!id) {
          console.error('TeamSkillGap - No team ID found');
          setError('Invalid team ID');
          setSkillGaps([]);
          return;
        }
        
        const response = await apiGet(`/api/teams/${id}/skill-gaps`);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error('TeamSkillGap - API error:', response.status, errorText);
          throw new Error(`Failed to fetch skill gaps: ${response.status}`);
        }
        
        const gaps = await response.json();
        console.log('TeamSkillGap - Skill gaps data received:', gaps);
        const sortedGaps = Array.isArray(gaps) ? gaps.sort((a: SkillGap, b: SkillGap) => b.gap - a.gap) : [];
        setSkillGaps(sortedGaps);
        setError('');
      } catch (err) {
        console.error('Error fetching skill gaps:', err);
        setError('Failed to load skill gaps');
        setSkillGaps([]);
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
