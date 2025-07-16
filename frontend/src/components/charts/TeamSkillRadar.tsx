import React, { useEffect, useState, useMemo } from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Box, Typography, CircularProgress } from '@mui/material';
import { Team, UserSkill } from '../../types';

interface TeamSkillData {
  name: string;
  required: number;
  actual: number;
}

interface Props {
  team?: Team;
  teamId?: number;
}

const TeamSkillRadar: React.FC<Props> = ({ team, teamId }) => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<TeamSkillData[]>([]);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!team && !teamId) {
      setData([]);
      return;
    }

    const fetchTeamSkills = async () => {
      setLoading(true);
      try {
        const id = teamId || team?.id;
        const response = await fetch(`/api/teams/${id}/skills/comparison`);
        if (!response.ok) {
          throw new Error('Failed to fetch team skills');
        }
        const skillsData = await response.json();
        setData(skillsData);
      } catch (err) {
        console.error('Error fetching team skills:', err);
        setError('Failed to load team skills');
      } finally {
        setLoading(false);
      }
    };

    fetchTeamSkills();
  }, [team, teamId]);

  const skillData = useMemo(() => {
    if (!data || data.length === 0) return null;

    const labels = data.map((item) => item.name);
    const requiredData = data.map((item) => item.required);
    const actualData = data.map((item) => item.actual);

    return {
      labels,
      datasets: [
        {
          label: 'Required Skill Level',
          data: requiredData,
          fill: true,
          backgroundColor: 'rgba(136, 198, 255, 0.2)',
          borderColor: 'rgb(136, 198, 255)',
          borderWidth: 2,
        },
        {
          label: 'Actual Skill Level',
          data: actualData,
          fill: true,
          backgroundColor: 'rgba(130, 202, 157, 0.2)',
          borderColor: 'rgb(130, 202, 157)',
          borderWidth: 2,
        },
      ],
    };
  }, [data]);

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: 300,
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box
        sx={{
          height: 300,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  if (data.length === 0) {
    return (
      <Box
        sx={{
          height: 300,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Typography>No skill data available</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%', height: 300 }}>
      <Typography variant="h6" gutterBottom align="center">
        Team Skills Overview
      </Typography>
      <ResponsiveContainer>
        <RadarChart data={data}>
          <PolarGrid />
          <PolarAngleAxis dataKey="name" />
          <PolarRadiusAxis domain={[0, 5]} />
          <Radar
            name="Required Level"
            dataKey="required"
            stroke="#8884d8"
            fill="#8884d8"
            fillOpacity={0.6}
          />
          <Radar
            name="Current Level"
            dataKey="actual"
            stroke="#82ca9d"
            fill="#82ca9d"
            fillOpacity={0.6}
          />
          <Legend />
        </RadarChart>
      </ResponsiveContainer>
    </Box>
  );
};

export default TeamSkillRadar;
