import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { 
  ThemeProvider as MuiThemeProvider, 
  CssBaseline, 
  CircularProgress,
  Box,
  Typography,
  Button,
  Theme
} from '@mui/material';
import { getTheme } from './theme';
import Layout from './components/Layout';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';

// Lazy load routes
const Dashboard = lazy(() => import('./pages/Dashboard'));
const SkillsManagement = lazy(() => import('./pages/SkillsManagement'));
const TeamsManagement = lazy(() => import('./pages/TeamsManagement'));
const UserProfile = lazy(() => import('./pages/UserProfile'));

const AppContent = () => {
  const { mode } = useTheme();
  const theme = React.useMemo(() => getTheme(mode), [mode]);

  return (
    <MuiThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <Layout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/skills" element={<SkillsManagement />} />
              <Route path="/teams" element={<TeamsManagement />} />
              <Route path="/profile" element={<UserProfile />} />
            </Routes>
          </Layout>
        </Router>
      </AuthProvider>
    </MuiThemeProvider>
  );
};

const LoadingFallback = () => (
  <Box
    display="flex"
    justifyContent="center"
    alignItems="center"
    minHeight="100vh"
    bgcolor={(theme: Theme) => theme.palette.background.default}
  >
    <CircularProgress />
  </Box>
);

const ErrorBoundary: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [hasError, setHasError] = React.useState(false);

  React.useEffect(() => {
    const handleError = () => setHasError(true);
    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, []);

  if (hasError) {
    return (
      <Box
        display="flex"
        flexDirection="column"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
        p={3}
        textAlign="center"
      >
        <Typography variant="h5" gutterBottom>
          Something went wrong
        </Typography>
        <Button
          variant="contained"
          color="primary"
          onClick={() => window.location.reload()}
        >
          Reload page
        </Button>
      </Box>
    );
  }

  return <>{children}</>;
};

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <Suspense fallback={<LoadingFallback />}>
          <AppContent />
        </Suspense>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
