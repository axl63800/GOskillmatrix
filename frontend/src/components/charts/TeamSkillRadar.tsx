import React, { useMemo } from 'react';
import { Radar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Team, UserSkill } from '../../types';

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

interface TeamSkillRadarProps {
  team?: Team;
}

interface SkillAverages {
  [key: string]: { total: number; count: number };
}

const TeamSkillRadar: React.FC<TeamSkillRadarProps> = ({ team }) => {
  const skillData = useMemo(() => {
    if (!team) return null;

    const skillAverages: SkillAverages = {};

    // Calculate average skill levels for the team
    team.members.forEach((member) => {
      member.userSkills?.forEach((userSkill: UserSkill) => {
        const skillName = userSkill.skill.name;
        if (!skillAverages[skillName]) {
          skillAverages[skillName] = { total: 0, count: 0 };
        }
        skillAverages[skillName].total += userSkill.level;
        skillAverages[skillName].count += 1;
      });
    });

    const labels = Object.keys(skillAverages);
    const data = labels.map(
      (skill) => skillAverages[skill].total / skillAverages[skill].count
    );

    return {
      labels,
      datasets: [
        {
          label: 'Team Average Skill Level',
          data,
          backgroundColor: 'rgba(54, 162, 235, 0.2)',
          borderColor: 'rgb(54, 162, 235)',
          borderWidth: 1,
        },
      ],
    };
  }, [team]);

  if (!team || !skillData) {
    return <div>No data available</div>;
  }

  const options = {
    scales: {
      r: {
        angleLines: {
          display: true,
        },
        suggestedMin: 0,
        suggestedMax: 5,
      },
    },
  };

  return (
    <div style={{ width: '100%', height: '300px' }}>
      <Radar data={skillData} options={options} />
    </div>
  );
};

export default TeamSkillRadar;
