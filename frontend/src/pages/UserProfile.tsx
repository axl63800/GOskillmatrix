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
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import SkillRadarChart from '../components/charts/SkillRadarChart';
import SkillForm from '../components/SkillForm';
import { UserSkill, Skill } from '../types';
import { apiGet, apiPut, apiDelete } from '../utils/api';

export default function UserProfile() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [userSkills, setUserSkills] = useState<UserSkill[]>([]);
  const [skillGaps, setSkillGaps] = useState<any[]>([]);
  const [allSkills, setAllSkills] = useState<Skill[]>([]);
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [openSkillForm, setOpenSkillForm] = useState(false);
  const [openAddSkillForm, setOpenAddSkillForm] = useState(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError('');
        
        const [skillsResponse, gapsResponse, allSkillsResponse] = await Promise.all([
          apiGet('/api/user-skills/me'),
          apiGet('/api/user-skills/gaps'),
          apiGet('/api/skills'),
        ]);
        
        if (!skillsResponse.ok) {
          throw new Error('Failed to fetch user skills');
        }
        if (!gapsResponse.ok) {
          throw new Error('Failed to fetch skill gaps');
        }
        if (!allSkillsResponse.ok) {
          throw new Error('Failed to fetch all skills');
        }
        
        const skills = await skillsResponse.json();
        const gaps = await gapsResponse.json();
        const allSkillsData = await allSkillsResponse.json();
        
        console.log('UserProfile - User skills:', skills);
        console.log('UserProfile - Skill gaps:', gaps);
        console.log('UserProfile - All skills:', allSkillsData);
        
        // Debug: Log first user skill to see structure
        if (skills && skills.length > 0) {
          console.log('UserProfile - First user skill structure:', JSON.stringify(skills[0], null, 2));
        }
        
        // Handle both uppercase and lowercase field names from backend
        const processedSkills = Array.isArray(skills) ? skills.map((skill, index) => {
          console.log(`UserProfile - Processing skill ${index}:`, JSON.stringify(skill, null, 2));
          const processed = {
            ...skill,
            skillId: skill.skillId || skill.SkillID,
            skill: {
              ...skill.skill,
              id: skill.skill?.id || skill.skill?.ID,
              name: skill.skill?.name || skill.skill?.Name || 'Unknown Skill'
            }
          };
          console.log(`UserProfile - Processed skill ${index}:`, JSON.stringify(processed, null, 2));
          return processed;
        }) : [];
        
        const processedGaps = Array.isArray(gaps) ? gaps.map(gap => ({
          ...gap,
          skill: {
            ...gap.skill,
            id: gap.skill?.id || gap.skill?.ID,
            name: gap.skill?.name || gap.skill?.Name || 'Unknown Skill'
          }
        })) : [];
        
        const processedAllSkills = Array.isArray(allSkillsData) ? allSkillsData.map(skill => ({
          ...skill,
          id: skill.id || skill.ID,
          name: skill.name || skill.Name || 'Unknown Skill'
        })) : [];
        
        setUserSkills(processedSkills);
        setSkillGaps(processedGaps);
        setAllSkills(processedAllSkills);
      } catch (error) {
        console.error('Error fetching user data:', error);
        setError(error instanceof Error ? error.message : 'Failed to load profile data');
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
      console.log('UserProfile - Updating skill:', skillId, 'level:', level, 'interest:', interest);
      
      if (!skillId || skillId === undefined) {
        throw new Error('Invalid skill ID');
      }
      
      const response = await apiPut(`/api/user-skills/me/${skillId}`, {
        level,
        interest,
      });
      
      if (!response.ok) {
        throw new Error('Failed to update skill');
      }
      
      const updatedSkill = await response.json();
      console.log('UserProfile - Updated skill:', updatedSkill);
      
      // Process the updated skill to handle field name casing
      const processedUpdatedSkill = {
        ...updatedSkill,
        skillId: updatedSkill.skillId || updatedSkill.SkillID,
        skill: {
          ...updatedSkill.skill,
          id: updatedSkill.skill?.id || updatedSkill.skill?.ID,
          name: updatedSkill.skill?.name || updatedSkill.skill?.Name || 'Unknown Skill'
        }
      };
      
      // Update the userSkills array
      setUserSkills(prevSkills => {
        const existingIndex = prevSkills.findIndex(skill => {
          const currentSkillId = skill.skillId || (skill as any).SkillID;
          return currentSkillId === skillId;
        });
        if (existingIndex >= 0) {
          // Update existing skill
          const newSkills = [...prevSkills];
          newSkills[existingIndex] = processedUpdatedSkill;
          return newSkills;
        } else {
          // Add new skill
          return [...prevSkills, processedUpdatedSkill];
        }
      });
      
      // Refresh skill gaps
      const gapsResponse = await apiGet('/api/user-skills/gaps');
      if (gapsResponse.ok) {
        const gaps = await gapsResponse.json();
        const processedGaps = Array.isArray(gaps) ? gaps.map(gap => ({
          ...gap,
          skill: {
            ...gap.skill,
            id: gap.skill?.id || gap.skill?.ID,
            name: gap.skill?.name || gap.skill?.Name || 'Unknown Skill'
          }
        })) : [];
        setSkillGaps(processedGaps);
      }
    } catch (error) {
      console.error('Error updating skill:', error);
      setError('Failed to update skill');
    }
  };

  const handleDeleteUserSkill = async (userSkillId: number) => {
    try {
      console.log('UserProfile - Deleting userSkill with ID:', userSkillId);
      
      if (!userSkillId || userSkillId === undefined) {
        throw new Error('Invalid userSkill ID');
      }

      if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette compétence de votre profil ?')) {
        return;
      }
      
      const response = await apiDelete(`/api/user-skills/${userSkillId}`);
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to delete user skill: ${response.status} - ${errorText}`);
      }
      
      console.log('UserProfile - UserSkill deleted successfully');
      
      // Remove the userSkill from userSkills array using the userSkill ID
      setUserSkills(prevSkills => 
        prevSkills.filter(userSkill => {
          const currentUserSkillId = (userSkill as any).ID || userSkill.id;
          return currentUserSkillId !== userSkillId;
        })
      );
      
      // Refresh skill gaps
      const gapsResponse = await apiGet('/api/user-skills/gaps');
      if (gapsResponse.ok) {
        const gaps = await gapsResponse.json();
        const processedGaps = Array.isArray(gaps) ? gaps.map(gap => ({
          ...gap,
          skill: {
            ...gap.skill,
            id: gap.skill?.id || gap.skill?.ID,
            name: gap.skill?.name || gap.skill?.Name || 'Unknown Skill'
          }
        })) : [];
        setSkillGaps(processedGaps);
      }
    } catch (error) {
      console.error('Error deleting userSkill:', error);
      setError('Failed to delete skill');
    }
  };

  const handleDeleteSkill = async (skillId: number) => {
    try {
      console.log('UserProfile - Deleting skill:', skillId);
      
      if (!skillId || skillId === undefined) {
        throw new Error('Invalid skill ID');
      }

      if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette compétence de votre profil ?')) {
        return;
      }
      
      const response = await apiDelete(`/api/user-skills/me/${skillId}`);
      
      if (!response.ok) {
        throw new Error('Failed to delete skill');
      }
      
      console.log('UserProfile - Skill deleted successfully');
      
      // Remove the skill from userSkills array
      setUserSkills(prevSkills => 
        prevSkills.filter(skill => {
          const currentSkillId = skill.skillId || (skill as any).SkillID;
          return currentSkillId !== skillId;
        })
      );
      
      // Refresh skill gaps
      const gapsResponse = await apiGet('/api/user-skills/gaps');
      if (gapsResponse.ok) {
        const gaps = await gapsResponse.json();
        const processedGaps = Array.isArray(gaps) ? gaps.map(gap => ({
          ...gap,
          skill: {
            ...gap.skill,
            id: gap.skill?.id || gap.skill?.ID,
            name: gap.skill?.name || gap.skill?.Name || 'Unknown Skill'
          }
        })) : [];
        setSkillGaps(processedGaps);
      }
    } catch (error) {
      console.error('Error deleting skill:', error);
      setError('Failed to delete skill');
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  // Get skills that the user doesn't have yet
  const availableSkills = allSkills.filter(skill => 
    !userSkills.some(userSkill => {
      const userSkillId = userSkill.skillId || (userSkill as any).SkillID;
      const skillId = skill.id || (skill as any).ID;
      return userSkillId === skillId;
    })
  );

  return (
    <Box sx={{ p: 3, position: 'relative' }}>
      <Typography variant="h4" gutterBottom>
        User Profile
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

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

        {skillGaps.length > 0 && (
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom>
              Skills to Improve
            </Typography>
            <Grid container spacing={2}>
              {skillGaps.map((gap, index) => (
                <Grid item xs={12} sm={6} md={4} key={`gap-${gap.skill?.id || gap.skill?.ID || index}`}>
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
                          console.log('UserProfile - Selected gap skill:', gap.skill);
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
        )}

        <Grid item xs={12}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">
              My Skills ({userSkills.length})
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setOpenAddSkillForm(true)}
              disabled={availableSkills.length === 0}
            >
              Add Skill
            </Button>
          </Box>
          
          {userSkills.length === 0 ? (
            <Paper sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="body1" color="textSecondary">
                You haven't added any skills yet. Click "Add Skill" to get started!
              </Typography>
            </Paper>
          ) : (
            <Grid container spacing={2}>
              {userSkills.map((userSkill, index) => (
                <Grid item xs={12} sm={6} md={4} key={`skill-${userSkill.skillId || (userSkill as any).SkillID || userSkill.id || index}`}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6">{userSkill.skill.name}</Typography>
                      <Typography variant="body2" color="textSecondary">
                        Level: {userSkill.level}/5
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        Interest: {userSkill.interest}/5
                      </Typography>
                      <Box sx={{ mt: 1, display: 'flex', gap: 1 }}>
                        <Button
                          size="small"
                          variant="contained"
                          onClick={() => {
                            console.log('UserProfile - Selected user skill:', userSkill);
                            setSelectedSkill(userSkill.skill);
                            setOpenSkillForm(true);
                          }}
                        >
                          Update
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          color="error"
                          startIcon={<DeleteIcon />}
                          onClick={() => {
                            console.log('UserProfile - Deleting userSkill:', userSkill);
                            
                            // Use the userSkill's own ID (the primary key of the user_skill record)
                            const userSkillId = (userSkill as any).ID || userSkill.id;
                            
                            console.log('UserProfile - UserSkill ID to delete:', userSkillId);
                            
                            if (!userSkillId) {
                              console.error('UserProfile - No valid userSkill ID found in:', userSkill);
                              alert('Error: UserSkill ID not found.');
                              return;
                            }
                            
                            handleDeleteUserSkill(userSkillId);
                          }}
                        >
                          Delete
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </Grid>
      </Grid>

      {/* Skill Update Form */}
      {selectedSkill && (
        <SkillForm
          open={openSkillForm}
          onClose={() => {
            setOpenSkillForm(false);
            setSelectedSkill(null);
          }}
          skill={selectedSkill}
          userSkill={userSkills.find(
            (us) => {
              const userSkillId = us.skillId || (us as any).SkillID;
              const skillId = selectedSkill.id || (selectedSkill as any).ID;
              return userSkillId === skillId;
            }
          )}
          onSave={handleUpdateSkill}
        />
      )}

      {/* Add New Skill Dialog */}
      <Dialog open={openAddSkillForm} onClose={() => setOpenAddSkillForm(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add a New Skill</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
            Select a skill to add to your profile:
          </Typography>
          <Grid container spacing={1}>
            {availableSkills.map((skill) => (
              <Grid item xs={12} sm={6} key={`available-skill-${skill.id || (skill as any).ID}`}>
                <Button
                  variant="outlined"
                  fullWidth
                  onClick={() => {
                    console.log('UserProfile - Selected new skill:', skill);
                    setSelectedSkill(skill);
                    setOpenAddSkillForm(false);
                    setOpenSkillForm(true);
                  }}
                  sx={{ justifyContent: 'flex-start', textTransform: 'none' }}
                >
                  {skill.name}
                </Button>
              </Grid>
            ))}
          </Grid>
          {availableSkills.length === 0 && (
            <Typography variant="body2" color="textSecondary">
              You already have all available skills in your profile!
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenAddSkillForm(false)}>Cancel</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
