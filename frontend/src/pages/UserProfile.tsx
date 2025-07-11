import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Button,
  CircularProgress,
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import SkillRadarChart from '../components/charts/SkillRadarChart';
import SkillForm from '../components/SkillForm';
import { UserSkill, Skill } from '../types';

export default function UserProfile() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [userSkills, setUserSkills] = useState<UserSkill[]>([]);
  const [skillGaps, setSkillGaps] = useState<any[]>([]);
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [openSkillForm, setOpenSkillForm] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [skillsResponse, gapsResponse] = await Promise.all([
          fetch('/api/user-skills/me'),
          fetch('/api/user-skills/gaps'),
        ]);
        const skills = await skillsResponse.json();
        const gaps = await gapsResponse.json();
        setUserSkills(skills);
        setSkillGaps(gaps);
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleUpdateSkill = async (
    skillId: number,
    level: number,
    interest: number
  ) => {
    try {
      const response = await fetch(`/api/user-skills/me/${skillId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ level, interest }),
      });
      const updatedSkill = await response.json();
      setUserSkills(
        userSkills.map((skill) =>
          skill.skillId === skillId ? updatedSkill : skill
        )
      );
    } catch (error) {
      console.error('Error updating skill:', error);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        User Profile
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Personal Information
            </Typography>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body1">Name: {user?.name}</Typography>
              <Typography variant="body1">Email: {user?.email}</Typography>
              <Typography variant="body1">Role: {user?.role}</Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Skills Overview
            </Typography>
            <SkillRadarChart skills={userSkills} height={300} />
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Typography variant="h6" gutterBottom>
            Skills to Improve
          </Typography>
          <Grid container spacing={2}>
            {skillGaps.map((gap) => (
              <Grid item xs={12} sm={6} md={4} key={gap.skill.id}>
                <Card>
                  <CardContent>
                    <Typography variant="h6">{gap.skill.name}</Typography>
                    <Typography variant="body2" color="textSecondary">
                      Current Level: {gap.currentLevel}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      Required Level: {gap.requiredLevel}
                    </Typography>
                    <Typography variant="body2" color="error">
                      Gap: {gap.gap} level(s)
                    </Typography>
                    <Button
                      size="small"
                      variant="contained"
                      sx={{ mt: 1 }}
                      onClick={() => {
                        setSelectedSkill(gap.skill);
                        setOpenSkillForm(true);
                      }}
                    >
                      Update Skill
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Grid>

        <Grid item xs={12}>
          <Typography variant="h6" gutterBottom>
            All Skills
          </Typography>
          <Grid container spacing={2}>
            {userSkills.map((userSkill) => (
              <Grid item xs={12} sm={6} md={4} key={userSkill.skillId}>
                <Card>
                  <CardContent>
                    <Typography variant="h6">{userSkill.skill.name}</Typography>
                    <Typography variant="body2" color="textSecondary">
                      Level: {userSkill.level}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      Interest: {userSkill.interest}
                    </Typography>
                    <Button
                      size="small"
                      variant="contained"
                      sx={{ mt: 1 }}
                      onClick={() => {
                        setSelectedSkill(userSkill.skill);
                        setOpenSkillForm(true);
                      }}
                    >
                      Update
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Grid>
      </Grid>

      {selectedSkill && (
        <SkillForm
          open={openSkillForm}
          onClose={() => {
            setOpenSkillForm(false);
            setSelectedSkill(null);
          }}
          skill={selectedSkill}
          userSkill={userSkills.find(
            (us) => us.skillId === selectedSkill.id
          )}
          onSave={handleUpdateSkill}
        />
      )}
    </Box>
  );
}
