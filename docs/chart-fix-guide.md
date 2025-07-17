# Chart.js Integration Fix - Angular

## Problem Resolved: "linear is not a registered scale"

### Root Cause
Chart.js v4+ requires explicit registration of all components (scales, elements, plugins) before use. The error occurs when Chart.js components are not properly registered.

### Error Symptoms
```
ERROR Error: "linear" is not a registered scale.
    at Registry._get (chart.js:5091:19)
    at Registry.getScale (chart.js:5044:21)
```

## Solution Applied

### 1. Global Chart.js Configuration
Created `src/app/core/config/chart.config.ts`:
```typescript
import { Chart, registerables } from 'chart.js';

// Register all Chart.js components globally
Chart.register(...registerables);

// Configure default options
Chart.defaults.font.family = 'Arial, sans-serif';
Chart.defaults.color = '#666';
Chart.defaults.responsive = true;
Chart.defaults.maintainAspectRatio = false;

export default Chart;
```

### 2. Import Configuration at App Bootstrap
Modified `src/main.ts`:
```typescript
import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

// Import Chart.js configuration to register components globally
import './app/core/config/chart.config';

bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));
```

### 3. Component-Level Registration (Alternative)
In `dashboard.component.ts`:
```typescript
import { 
  Chart, 
  ChartConfiguration, 
  ChartData, 
  ChartType,
  registerables
} from 'chart.js';

// Register Chart.js components
Chart.register(...registerables);
```

### 4. Enhanced Chart Configuration
```typescript
chartOptions: ChartConfiguration['options'] = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: {
    intersect: false,
    mode: 'index'
  },
  scales: {
    y: {
      type: 'linear', // Explicitly specify scale type
      beginAtZero: true,
      title: {
        display: true,
        text: 'Gap Count',
        color: '#666',
        font: { size: 12, weight: 'bold' }
      },
      grid: { color: 'rgba(0,0,0,0.1)' },
      ticks: { color: '#666' }
    },
    x: {
      type: 'category', // Explicitly specify scale type
      title: {
        display: true,
        text: 'Skills',
        color: '#666',
        font: { size: 12, weight: 'bold' }
      },
      grid: { color: 'rgba(0,0,0,0.1)' },
      ticks: { 
        color: '#666',
        maxRotation: 45 
      }
    }
  },
  plugins: {
    legend: {
      display: true,
      position: 'top',
      labels: {
        color: '#666',
        font: { size: 12 }
      }
    },
    tooltip: {
      backgroundColor: 'rgba(0,0,0,0.8)',
      titleColor: '#fff',
      bodyColor: '#fff',
      borderColor: '#666',
      borderWidth: 1
    }
  },
  elements: {
    bar: {
      borderWidth: 1,
      borderRadius: 4
    }
  }
};
```

## Key Points

### Registration Methods
1. **Global Registration (Recommended)**: Register in `main.ts` or app config
2. **Component Registration**: Register in each component using charts
3. **Lazy Registration**: Register only needed components

### Scale Types
- **Linear**: For numeric Y-axis
- **Category**: For labeled X-axis  
- **Time**: For time-series data
- **Logarithmic**: For logarithmic scales

### Best Practices

#### 1. Always Specify Scale Types
```typescript
scales: {
  y: { type: 'linear' },
  x: { type: 'category' }
}
```

#### 2. Handle Empty Data
```typescript
if (!skillGaps || skillGaps.length === 0) {
  this.skillGapChartData = {
    labels: ['No Data'],
    datasets: [{
      label: 'Skill Gaps',
      data: [0],
      backgroundColor: 'rgba(158, 158, 158, 0.7)'
    }]
  };
  return;
}
```

#### 3. Responsive Configuration
```typescript
responsive: true,
maintainAspectRatio: false,
interaction: {
  intersect: false,
  mode: 'index'
}
```

#### 4. Accessibility
```typescript
plugins: {
  title: {
    display: true,
    text: 'Chart Title'
  },
  legend: {
    display: true,
    labels: {
      generateLabels: function(chart) {
        // Custom legend generation for screen readers
      }
    }
  }
}
```

## Troubleshooting

### Common Errors and Solutions

#### "X is not a registered scale"
```typescript
// Solution: Register all components
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);
```

#### "Cannot read property 'scales' of undefined"
```typescript
// Solution: Initialize chartOptions properly
chartOptions: ChartConfiguration['options'] = {
  // ... configuration
};
```

#### Charts not rendering
```typescript
// Solution: Ensure data structure is correct
this.chartData = {
  labels: ['Label1', 'Label2'],
  datasets: [{
    label: 'Dataset',
    data: [1, 2],
    backgroundColor: 'rgba(255, 99, 132, 0.2)'
  }]
};
```

### Debug Steps
1. Check browser console for Chart.js errors
2. Verify `registerables` import and registration
3. Validate chart data structure
4. Ensure component templates use correct directives

## Performance Considerations

### Bundle Size
- **Full Registration**: ~500KB (all components)
- **Selective Registration**: ~200KB (only needed components)

### Selective Registration Example
```typescript
import {
  Chart,
  LinearScale,
  CategoryScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

Chart.register(
  LinearScale,
  CategoryScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);
```

### Lazy Loading
```typescript
// Load Chart.js only when needed
async loadChart() {
  const { Chart, registerables } = await import('chart.js');
  Chart.register(...registerables);
  // Initialize chart
}
```

## Result
- ✅ Charts render without "scale not registered" errors
- ✅ Improved visual styling and responsiveness
- ✅ Better accessibility and interaction
- ✅ Proper TypeScript typing
- ✅ Consistent behavior across different data states
