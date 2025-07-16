import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Chip,
  Snackbar,
  Alert,
} from '@mui/material';
import { Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { Job, JobSkill, Skill } from '../types';
import JobSkillsTable from '../components/JobSkillsTable';

const JobsManagement: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [jobName, setJobName] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [jobSkills, setJobSkills] = useState<JobSkill[]>([]);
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
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await fetch('/api/jobs');
      const data = await response.json();
      setJobs(data);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      setSnackbar({
        open: true,
        message: 'Failed to fetch jobs',
        severity: 'error',
      });
    }
  };

  const handleSave = async () => {
    if (!jobName.trim()) {
      setSnackbar({
        open: true,
        message: 'Job name is required',
        severity: 'error',
      });
      return;
    }

    try {
      const method = selectedJob ? 'PUT' : 'POST';
      const url = selectedJob ? `/api/jobs/${selectedJob.id}` : '/api/jobs';

      const jobData = {
        name: jobName,
        description: jobDescription,
        skills: jobSkills.map((skill) => ({
          skillId: skill.skillId,
          minLevel: skill.minLevel,
          seniority: skill.seniority,
        })),
      };

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(jobData),
      });

      if (!response.ok) {
        throw new Error('Failed to save job');
      }

      setSnackbar({
        open: true,
        message: `Job ${selectedJob ? 'updated' : 'created'} successfully`,
        severity: 'success',
      });

      fetchJobs();
      handleCloseDialog();
    } catch (error) {
      console.error('Error saving job:', error);
      setSnackbar({
        open: true,
        message: 'Failed to save job',
        severity: 'error',
      });
    }
  };

  const handleDelete = async (jobId: number) => {
    if (!window.confirm('Are you sure you want to delete this job?')) {
      return;
    }

    try {
      const response = await fetch(`/api/jobs/${jobId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete job');
      }

      setSnackbar({
        open: true,
        message: 'Job deleted successfully',
        severity: 'success',
      });

      fetchJobs();
    } catch (error) {
      console.error('Error deleting job:', error);
      setSnackbar({
        open: true,
        message: 'Failed to delete job',
        severity: 'error',
      });
    }
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedJob(null);
    setJobName('');
    setJobDescription('');
    setJobSkills([]);
  };

  const handleEditJob = (job: Job) => {
    setSelectedJob(job);
    setJobName(job.name);
    setJobDescription(job.description);
    setJobSkills(job.skills);
    setIsDialogOpen(true);
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          Jobs Management
        </Typography>
        <Button
          variant="contained"
          color="primary"
          onClick={() => {
            setSelectedJob(null);
            setIsDialogOpen(true);
          }}
        >
          Add New Job
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Required Skills</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {jobs.map((job) => (
              <TableRow key={job.id}>
                <TableCell>{job.name}</TableCell>
                <TableCell>{job.description}</TableCell>
                <TableCell>
                  {job.skills.map((jobSkill) => (
                    <Chip
                      key={jobSkill.skillId}
                      label={`${jobSkill.skill.name} (${jobSkill.minLevel})`}
                      size="small"
                      style={{ margin: 2 }}
                    />
                  ))}
                </TableCell>
                <TableCell>
                  <IconButton
                    size="small"
                    onClick={() => handleEditJob(job)}
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => handleDelete(job.id)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog
        open={isDialogOpen}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {selectedJob ? 'Edit Job' : 'Create New Job'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <TextField
              label="Name"
              fullWidth
              value={jobName}
              onChange={(e) => setJobName(e.target.value)}
              margin="normal"
              required
            />
            <TextField
              label="Description"
              fullWidth
              multiline
              rows={3}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              margin="normal"
            />
            <Box mt={2}>
              <JobSkillsTable
                jobSkills={jobSkills}
                onChange={setJobSkills}
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button variant="contained" color="primary" onClick={handleSave}>
            Save
          </Button>
        </DialogActions>
      </Dialog>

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
    </Box>
  );
};

export default JobsManagement;
