import { Chart, registerables } from 'chart.js';

// Register all Chart.js components globally
Chart.register(...registerables);

// Optional: Configure default Chart.js options
Chart.defaults.font.family = 'Arial, sans-serif';
Chart.defaults.color = '#666';
Chart.defaults.responsive = true;
Chart.defaults.maintainAspectRatio = false;

export default Chart;
