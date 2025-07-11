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

interface Skill {
  name: string;
  level: number;
  required: number;
}

interface Props {
  userId?: number;
}

export default function SkillRadarChart({ userId }: Props) {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const response = await fetch(`/api/user-skills/${userId || 'me'}`);
        if (response.ok) {
          const data = await response.json();
          // Transform data for radar chart
          const formattedSkills = data.map((skill: any) => ({
            name: skill.skill.name,
            level: skill.level,
            required: skill.skill.minLevel || 0,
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

    fetchSkills();
  }, [userId]);

  if (loading) {
    return <CircularProgress />;
  }

  if (error) {
    return <Typography color="error">{error}</Typography>;
  }

  return (
    <Box sx={{ width: '100%', height: 300 }}>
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
