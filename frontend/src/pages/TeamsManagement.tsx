import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Container,
  Paper,
  Grid,
  Card,
  CardContent,
  Button,
  Snackbar,
  Alert,
} from '@mui/material';
import { Team } from '../types';
import TeamForm from '../components/TeamForm';
import TeamSkillRadar from '../components/charts/TeamSkillRadar';
import TeamSkillGap from '../components/charts/TeamSkillGap';

const TeamsManagement: React.FC = () => {
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<Team>();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({
    open: false,
    message: '',
    severity: 'success',
  });

  useEffect(() => {
    fetchTeams();
  }, []);

  const fetchTeams = async () => {
    try {
      const response = await fetch('/api/teams');
      const data = await response.json();
      setTeams(data);
    } catch (error) {
      console.error('Error fetching teams:', error);
      setSnackbar({
        open: true,
        message: 'Failed to fetch teams',
        severity: 'error',
      });
    }
  };

  const handleTeamSelect = (team: Team) => {
    setSelectedTeam(team);
  };

  const handleTeamCreate = () => {
    setSelectedTeam(undefined);
    setIsFormOpen(true);
  };

  const handleTeamEdit = (team: Team) => {
    setSelectedTeam(team);
    setIsFormOpen(true);
  };

  const handleSave = async (teamData: Partial<Team>) => {
    try {
      const method = selectedTeam ? 'PUT' : 'POST';
      const url = selectedTeam ? `/api/teams/${selectedTeam.id}` : '/api/teams';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(teamData),
      });

      if (!response.ok) {
        throw new Error('Failed to save team');
      }

      setSnackbar({
        open: true,
        message: `Team ${selectedTeam ? 'updated' : 'created'} successfully`,
        severity: 'success',
      });

      fetchTeams();
      setIsFormOpen(false);
    } catch (error) {
      console.error('Error saving team:', error);
      setSnackbar({
        open: true,
        message: 'Failed to save team',
        severity: 'error',
      });
      throw error;
    }
  };

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Teams Management
        </Typography>
        <Button
          variant="contained"
          color="primary"
          onClick={handleTeamCreate}
          sx={{ mb: 2 }}
        >
          Create New Team
        </Button>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Teams
            </Typography>
            {teams.map((team) => (
              <Card
                key={team.id}
                sx={{
                  mb: 1,
                  cursor: 'pointer',
                  bgcolor: selectedTeam?.id === team.id ? 'action.selected' : 'inherit',
                }}
                onClick={() => handleTeamSelect(team)}
              >
                <CardContent>
                  <Typography variant="h6">{team.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {team.members.length} members
                  </Typography>
                  <Button
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTeamEdit(team);
                    }}
                  >
                    Edit
                  </Button>
                </CardContent>
              </Card>
            ))}
          </Paper>
        </Grid>

        <Grid item xs={12} md={8}>
          {selectedTeam ? (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Paper sx={{ p: 2 }}>
                  <TeamSkillRadar teamId={selectedTeam.id} />
                </Paper>
              </Grid>
              <Grid item xs={12}>
                <Paper sx={{ p: 2 }}>
                  <TeamSkillGap teamId={selectedTeam.id} />
                </Paper>
              </Grid>
            </Grid>
          ) : (
            <Paper sx={{ p: 2 }}>
              <Typography>Select a team to view details</Typography>
            </Paper>
          )}
        </Grid>
      </Grid>

      <TeamForm
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSave}
        team={selectedTeam}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default TeamsManagement;
