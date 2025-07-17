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
import { apiGet, apiPost, apiPut } from '../utils/api';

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

  // Debug logging
  console.log('TeamsManagement - Current teams state:', teams, 'Length:', teams.length);

  useEffect(() => {
    console.log('TeamsManagement - Component mounted, calling fetchTeams');
    fetchTeams();
  }, []);

  // Debug effect to track teams state changes
  useEffect(() => {
    console.log('TeamsManagement - Teams state changed:', teams.length, 'teams');
    teams.forEach((team, index) => {
      console.log(`  Team ${index + 1}:`, team.name, '(ID:', team.id, ')');
    });
  }, [teams]);

  const fetchTeams = async () => {
    try {
      console.log('TeamsManagement - Fetching teams...');
      const response = await apiGet('/api/teams');
      console.log('TeamsManagement - Response status:', response.status);
      console.log('TeamsManagement - Response OK:', response.ok);
      
      if (response.ok) {
        const data = await response.json();
        console.log('TeamsManagement - Teams data received:', data);
        console.log('TeamsManagement - Teams array:', data.data);
        // Backend returns teams in data.data structure
        const teamsArray = data.data || data;
        // Transform team data to handle backend format (uppercase field names)
        const transformedTeams = Array.isArray(teamsArray) ? teamsArray.map(team => ({
          id: team.ID || team.id,
          name: team.name,
          managerId: team.managerId || team.ManagerID,
          manager: team.manager,
          members: team.members || [],
          requiredSkills: team.requiredSkills || team.RequiredSkills || []
        })) : [];
        console.log('TeamsManagement - Transformed teams:', transformedTeams);
        console.log('TeamsManagement - Setting teams state with', transformedTeams.length, 'teams');
        
        // Force state update by creating a new array
        setTeams([...transformedTeams]);
        
        // Also update selectedTeam if it exists to reflect any changes
        if (selectedTeam) {
          const updatedSelectedTeam = transformedTeams.find(t => t.id === selectedTeam.id);
          if (updatedSelectedTeam) {
            console.log('TeamsManagement - Updating selected team:', updatedSelectedTeam);
            setSelectedTeam(updatedSelectedTeam);
          }
        }
      } else {
        const errorText = await response.text();
        console.error('Failed to fetch teams:', response.status, errorText);
        setTeams([]);
      }
    } catch (error) {
      console.error('Error fetching teams:', error);
      setTeams([]);
      setSnackbar({
        open: true,
        message: 'Failed to fetch teams',
        severity: 'error',
      });
    }
  };

  const handleTeamSelect = (team: Team) => {
    console.log('TeamsManagement - Team selected:', team);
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
      console.log('TeamsManagement - Saving team:', teamData);
      
      let response;
      if (selectedTeam) {
        // Update existing team
        console.log('TeamsManagement - Updating team with ID:', selectedTeam.id);
        response = await apiPut(`/api/teams/${selectedTeam.id}`, teamData);
      } else {
        // Create new team
        console.log('TeamsManagement - Creating new team');
        response = await apiPost('/api/teams', teamData);
      }

      if (!response.ok) {
        const errorData = await response.text();
        console.error('Server error:', response.status, errorData);
        throw new Error(`Failed to save team: ${response.status} ${errorData}`);
      }

      const savedTeam = await response.json();
      console.log('TeamsManagement - Team saved successfully:', savedTeam);

      setSnackbar({
        open: true,
        message: `Team ${selectedTeam ? 'updated' : 'created'} successfully`,
        severity: 'success',
      });

      // Refresh the teams list
      console.log('TeamsManagement - Refreshing teams list after save...');
      await fetchTeams();
      console.log('TeamsManagement - Teams list refreshed');
      
      // If we created a new team, we need to select it after fetchTeams has updated the state
      if (!selectedTeam && savedTeam) {
        const newTeamId = savedTeam.id || savedTeam.ID;
        console.log('TeamsManagement - Will auto-select newly created team with ID:', newTeamId);
        // Use setTimeout to ensure the state has been updated
        setTimeout(() => {
          setTeams(currentTeams => {
            const newTeam = currentTeams.find(t => t.id === newTeamId);
            if (newTeam) {
              console.log('TeamsManagement - Auto-selecting newly created team:', newTeam);
              setSelectedTeam(newTeam);
            }
            return currentTeams;
          });
        }, 100);
      }
      
      setIsFormOpen(false);
      // Don't clear selectedTeam here - fetchTeams will update it with fresh data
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
            {teams.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No teams found. Create a new team to get started.
              </Typography>
            ) : (
              teams.map((team) => (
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
                      {team.members?.length || 0} members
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
              ))
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={8}>
          {selectedTeam ? (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Paper sx={{ p: 2 }}>
                  <TeamSkillRadar 
                    key={`radar-${selectedTeam.id}-${selectedTeam.name}`}
                    team={selectedTeam} 
                    teamId={selectedTeam.id} 
                  />
                </Paper>
              </Grid>
              <Grid item xs={12}>
                <Paper sx={{ p: 2 }}>
                  <TeamSkillGap 
                    key={`gap-${selectedTeam.id}-${selectedTeam.name}`}
                    team={selectedTeam} 
                    teamId={selectedTeam.id} 
                  />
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
