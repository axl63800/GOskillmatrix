import React, { useMemo } from 'react';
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
} from '@mui/material';
import { Team, UserSkill } from '../../types';

interface TeamSkillGapProps {
  team?: Team;
}

interface SkillGap {
  skillName: string;
  required: number;
  current: number;
  gap: number;
  percentage: number;
}

const TeamSkillGap: React.FC<TeamSkillGapProps> = ({ team }) => {
  const skillGaps = useMemo(() => {
    if (!team) return [];

    const gaps: SkillGap[] = [];
    const skillLevels: { [key: string]: number[] } = {};

    // Collect all skill levels
    team.members.forEach((member) => {
      member.userSkills?.forEach((userSkill: UserSkill) => {
        const skillName = userSkill.skill.name;
        if (!skillLevels[skillName]) {
          skillLevels[skillName] = [];
        }
        skillLevels[skillName].push(userSkill.level);
      });
    });

    // Calculate gaps for each required skill
    team.requiredSkills.forEach((requiredSkill) => {
      const skillName = requiredSkill.skill.name;
      const required = requiredSkill.requiredLevel * requiredSkill.requiredCount;
      const currentLevels = skillLevels[skillName] || [];
      const current = currentLevels.reduce((sum, level) => sum + level, 0);
      const gap = Math.max(0, required - current);
      const percentage = (current / required) * 100;

      gaps.push({
        skillName,
        required,
        current,
        gap,
        percentage: Math.min(100, percentage),
      });
    });

    return gaps.sort((a, b) => b.gap - a.gap);
  }, [team]);

  if (!team || skillGaps.length === 0) {
    return <div>No skill gaps data available</div>;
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
          {skillGaps.map((gap) => (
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
