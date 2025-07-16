import React, { useEffect, useState } from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from 'recharts';
import { Typography, Box, CircularProgress } from '@mui/material';
import { UserSkill } from '../../types';

interface Props {
  userId?: number;
  skills?: UserSkill[];
  height?: number;
}

export default function SkillRadarChart({ userId, skills: propSkills, height = 300 }: Props) {
  const [skills, setSkills] = useState<{ name: string; level: number; required: number; }[]>([]);
  const [loading, setLoading] = useState(!propSkills);
  const [error, setError] = useState('');

  useEffect(() => {
    if (propSkills) {
      const formattedSkills = propSkills.map(skill => ({
        name: skill.skill.name,
        level: skill.level,
        required: 0, // You might want to pass this as a prop if needed
      }));
      setSkills(formattedSkills);
      setLoading(false);
      return;
    }

    const fetchSkills = async () => {
      try {
        const response = await fetch(`/api/user-skills/${userId || 'me'}`);
        if (response.ok) {
          const data = await response.json();
          // Transform data for radar chart
          const formattedSkills = data.map((skill: UserSkill) => ({
            name: skill.skill.name,
            level: skill.level,
            required: 0, // You might want to get this from somewhere
          }));
          setSkills(formattedSkills);
        } else {
          setError('Failed to fetch skills');
        }
      } catch (err) {
        setError('Failed to fetch skills');
      } finally {
        setLoading(false);
      }
    };

    if (userId || !propSkills) {
      fetchSkills();
    }
  }, [userId, propSkills]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height }}>
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%', height }}>
      <ResponsiveContainer>
        <RadarChart data={skills}>
          <PolarGrid />
          <PolarAngleAxis dataKey="name" />
          <PolarRadiusAxis domain={[0, 5]} />
          <Radar
            name="Current Level"
            dataKey="level"
            stroke="#8884d8"
            fill="#8884d8"
            fillOpacity={0.6}
          />
          <Radar
            name="Required Level"
            dataKey="required"
            stroke="#82ca9d"
            fill="#82ca9d"
            fillOpacity={0.6}
          />
        </RadarChart>
      </ResponsiveContainer>
    </Box>
  );
}
