# Skill Matrix - Angular Frontend

This is the Angular frontend for the Skill Matrix application, converted from the original React version. It provides a modern web interface for managing teams, skills, and analyzing skill gaps within an organization.

## Features

- **Authentication**: Login system with JWT token management
- **Dashboard**: Overview of teams, skills, and skill gaps with charts
- **Teams Management**: Create, edit, and manage teams and their members
- **Skills Management**: Create, edit, and manage organizational skills
- **Skill Gap Analysis**: Visualize and analyze skill gaps across teams
- **Responsive Design**: Mobile-friendly interface using Angular Material

## Technology Stack

- **Angular 17**: Modern Angular with standalone components
- **Angular Material**: UI component library for consistent design
- **ng2-charts**: Chart.js integration for data visualization
- **TypeScript**: Type-safe development
- **SCSS**: Styled components and themes
- **RxJS**: Reactive programming with observables

## Project Structure

```
src/
├── app/
│   ├── core/                    # Core functionality
│   │   ├── guards/              # Route guards (authentication)
│   │   ├── interceptors/        # HTTP interceptors
│   │   ├── models/              # TypeScript interfaces
│   │   └── services/            # API services
│   ├── features/                # Feature modules
│   │   ├── auth/                # Authentication components
│   │   ├── dashboard/           # Dashboard components
│   │   ├── teams/               # Team management
│   │   ├── skills/              # Skill management
│   │   └── skill-gap/           # Skill gap analysis
│   ├── app.component.ts         # Root component
│   ├── app.config.ts            # Application configuration
│   └── app.routes.ts            # Routing configuration
├── assets/                      # Static assets
├── styles.scss                  # Global styles
└── index.html                   # Application entry point
```

## Prerequisites

- Node.js (version 18 or higher)
- npm (version 9 or higher)
- Angular CLI (optional, for development)

## Installation

1. Navigate to the frontend directory:
   ```bash
   cd frontend_angular
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

## Development

1. Start the development server:
   ```bash
   npm start
   # or
   ng serve
   ```

2. Open your browser and navigate to `http://localhost:4200`

3. The application will automatically reload when you make changes to the source files.

## Building for Production

```bash
npm run build
# or
ng build --configuration production
```

The build artifacts will be stored in the `dist/` directory.

## API Configuration

The application is configured to connect to the backend API at `http://localhost:8080/api`. 

To change the API URL, update the `API_URL` constants in the service files:
- `src/app/core/services/auth.service.ts`
- `src/app/core/services/team.service.ts`
- `src/app/core/services/skill.service.ts`

## Features Overview

### Authentication
- Login page with email/password
- JWT token-based authentication
- Route guards to protect authenticated routes
- Auto-logout functionality

### Dashboard
- Statistics overview (teams count, skills count, skill gaps)
- Skill gap visualization with charts
- Quick action buttons for navigation

### Teams Management
- View all teams in a table format
- Create new teams with name and description
- Edit existing teams
- Delete teams (with confirmation)
- View team details including members and required skills

### Skills Management
- View all skills in a table format
- Create new skills with name and description
- Edit existing skills
- Delete skills (with confirmation)

### Skill Gap Analysis
- Comprehensive skill gap overview
- Interactive charts showing gaps by team
- Color-coded status indicators (Critical, Moderate, Minor, Good)
- Detailed table with gap calculations

## Development Guidelines

### Code Style
- Use TypeScript strict mode
- Follow Angular style guide
- Use standalone components
- Implement proper error handling
- Use reactive forms for user input

### Component Structure
- Use Angular Material components for UI consistency
- Implement proper loading states
- Add error handling and user feedback
- Use observables for asynchronous operations

### State Management
- Services for data management
- BehaviorSubjects for shared state
- Reactive patterns with RxJS

## Testing

Run unit tests:
```bash
npm test
# or
ng test
```

Run end-to-end tests:
```bash
npm run e2e
# or
ng e2e
```

## Troubleshooting

### Common Issues

1. **Module not found errors**: Make sure all dependencies are installed with `npm install`

2. **API connection errors**: Verify that the backend server is running on `http://localhost:8080`

3. **Authentication issues**: Clear browser local storage and try logging in again

4. **Build errors**: Check that all TypeScript errors are resolved

### Development Tips

1. Use Angular DevTools browser extension for debugging
2. Check browser console for errors and warnings
3. Use network tab to debug API calls
4. Enable source maps for better debugging experience

## Contributing

1. Follow the existing code style and patterns
2. Add proper TypeScript types for all new code
3. Include error handling for all API calls
4. Test your changes thoroughly
5. Update documentation as needed

## License

This project is part of the Skill Matrix application suite.
