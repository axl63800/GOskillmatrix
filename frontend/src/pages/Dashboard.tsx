import React from 'react';
import {
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  Box,
  CircularProgress,
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import SkillRadarChart from '../components/charts/SkillRadarChart';
import TeamSkillsTable from '../components/TeamSkillsTable';
import SkillGapList from '../components/SkillGapList';

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <Box sx={{ flexGrow: 1, p: 3 }}>
      <Grid container spacing={3}>
        {/* Welcome Card */}
        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h4" gutterBottom>
              Welcome, {user?.name}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Here's your skills overview and team status
            </Typography>
          </Paper>
        </Grid>

        {/* Skills Overview */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Your Skills Overview
              </Typography>
              <Box sx={{ height: 300 }}>
                <SkillRadarChart userId={user?.id} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Skills to Improve */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Skills to Improve
              </Typography>
              <SkillGapList userId={user?.id} />
            </CardContent>
          </Card>
        </Grid>

        {/* Team Skills Status (for team managers) */}
        {user?.role === 'TEAM_MANAGER' && (
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Team Skills Status
                </Typography>
                <TeamSkillsTable teamId={user?.teamId} />
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>
    </Box>
  );
}
