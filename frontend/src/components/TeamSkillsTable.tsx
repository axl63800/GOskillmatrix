import React, { useState, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Rating,
  CircularProgress,
  Box,
  Typography,
} from '@mui/material';
import { TeamSkill } from '../types';
import { apiGet } from '../utils/api';

interface Props {
  teamId?: number;
}

const TeamSkillsTable: React.FC<Props> = ({ teamId }) => {
  const [loading, setLoading] = useState(true);
  const [skills, setSkills] = useState<TeamSkill[]>([]);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!teamId) {
      setSkills([]);
      setLoading(false);
      return;
    }

    const fetchTeamSkills = async () => {
      try {
        console.log('TeamSkillsTable - Fetching skills for team:', teamId);
        const response = await apiGet(`/api/teams/${teamId}/skills`);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error('TeamSkillsTable - API error:', response.status, errorText);
          throw new Error(`Failed to fetch team skills: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('TeamSkillsTable - Team skills received:', data);
        setSkills(Array.isArray(data) ? data : []);
        setError('');
      } catch (err) {
        console.error('TeamSkillsTable - Error:', err);
        setError('Failed to load team skills');
        setSkills([]); // Ensure skills is always an array
      } finally {
        setLoading(false);
      }
    };

    fetchTeamSkills();
  }, [teamId]);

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

  if (!teamId || skills.length === 0) {
    return (
      <Box sx={{ p: 2 }}>
        <Typography>No skill requirements found.</Typography>
      </Box>
    );
  }

  return (
    <TableContainer component={Paper}>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Skill</TableCell>
            <TableCell align="right">Required Level</TableCell>
            <TableCell align="right">Required Count</TableCell>
            <TableCell align="right">Current Count</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {skills.map((skill) => (
            <TableRow key={skill.id}>
              <TableCell component="th" scope="row">
                {skill.skill.name}
              </TableCell>
              <TableCell align="right">
                <Rating value={skill.requiredLevel} readOnly max={5} />
              </TableCell>
              <TableCell align="right">{skill.requiredCount}</TableCell>
              <TableCell align="right">
                {/* This would need to be calculated based on team members */}
                0
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default TeamSkillsTable;
