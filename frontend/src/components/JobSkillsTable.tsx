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
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from '@mui/material';
import { Delete as DeleteIcon } from '@mui/icons-material';
import { Skill, JobSkill } from '../types';

interface JobSkillsTableProps {
  jobSkills: JobSkill[];
  onChange: (skills: JobSkill[]) => void;
}

const JobSkillsTable: React.FC<JobSkillsTableProps> = ({ jobSkills, onChange }) => {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [selectedSkill, setSelectedSkill] = useState<number>(0);
  const [minLevel, setMinLevel] = useState<number>(1);
  const [seniority, setSeniority] = useState<string>('Junior');

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    try {
      const response = await fetch('/api/skills');
      const data = await response.json();
      setSkills(data);
    } catch (error) {
      console.error('Error fetching skills:', error);
    }
  };

  const handleAddSkill = () => {
    if (!selectedSkill) return;

    const skill = skills.find(s => s.id === selectedSkill);
    if (!skill) return;

    const newJobSkill: JobSkill = {
      id: 0, // Will be set by the backend
      jobId: 0, // Will be set by the backend
      skillId: selectedSkill,
      skill,
      minLevel,
      seniority,
    };

    onChange([...jobSkills, newJobSkill]);
    setSelectedSkill(0);
    setMinLevel(1);
    setSeniority('Junior');
  };

  const handleRemoveSkill = (skillId: number) => {
    onChange(jobSkills.filter(js => js.skillId !== skillId));
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Required Skills
      </Typography>

      <Box display="flex" gap={2} mb={2}>
        <FormControl fullWidth>
          <InputLabel>Skill</InputLabel>
          <Select
            value={selectedSkill}
            label="Skill"
            onChange={(e) => setSelectedSkill(Number(e.target.value))}
          >
            <MenuItem value={0}>Select a skill</MenuItem>
            {skills.filter(skill => 
              !jobSkills.some(js => js.skillId === skill.id)
            ).map(skill => (
              <MenuItem key={skill.id} value={skill.id}>
                {skill.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <TextField
          type="number"
          label="Min Level"
          value={minLevel}
          onChange={(e) => setMinLevel(Number(e.target.value))}
          inputProps={{ min: 1, max: 5 }}
          sx={{ width: 100 }}
        />

        <FormControl sx={{ minWidth: 120 }}>
          <InputLabel>Seniority</InputLabel>
          <Select
            value={seniority}
            label="Seniority"
            onChange={(e) => setSeniority(e.target.value)}
          >
            <MenuItem value="Junior">Junior</MenuItem>
            <MenuItem value="Mid">Mid</MenuItem>
            <MenuItem value="Senior">Senior</MenuItem>
            <MenuItem value="Lead">Lead</MenuItem>
          </Select>
        </FormControl>

        <Button
          variant="contained"
          onClick={handleAddSkill}
          disabled={!selectedSkill}
        >
          Add Skill
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Skill</TableCell>
              <TableCell>Min Level</TableCell>
              <TableCell>Seniority</TableCell>
              <TableCell width={50}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {jobSkills.map((jobSkill) => (
              <TableRow key={jobSkill.skillId}>
                <TableCell>{jobSkill.skill.name}</TableCell>
                <TableCell>{jobSkill.minLevel}</TableCell>
                <TableCell>{jobSkill.seniority}</TableCell>
                <TableCell>
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => handleRemoveSkill(jobSkill.skillId)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default JobSkillsTable;
