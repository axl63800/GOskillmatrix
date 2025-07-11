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
} from '@mui/material';
import { Team } from '../types';
import TeamForm from '../components/TeamForm';
import TeamSkillRadar from '../components/charts/TeamSkillRadar';
import TeamSkillGap from '../components/charts/TeamSkillGap';

const TeamsManagement: React.FC = () => {
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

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
    }
  };

  const handleTeamSelect = (team: Team) => {
    setSelectedTeam(team);
  };

  const handleTeamCreate = () => {
    setSelectedTeam(null);
    setIsFormOpen(true);
  };

  const handleTeamEdit = (team: Team) => {
    setSelectedTeam(team);
    setIsFormOpen(true);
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

        {selectedTeam && (
          <>
            <Grid item xs={12} md={4}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Team Skills Overview
                </Typography>
                <TeamSkillRadar team={selectedTeam} />
              </Paper>
            </Grid>
            <Grid item xs={12} md={4}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Skill Gaps Analysis
                </Typography>
                <TeamSkillGap team={selectedTeam} />
              </Paper>
            </Grid>
          </>
        )}
      </Grid>

      {isFormOpen && (
        <TeamForm
          team={selectedTeam}
          open={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          onSubmit={() => {
            setIsFormOpen(false);
            fetchTeams();
          }}
        />
      )}
    </Container>
  );
};

export default TeamsManagement;
