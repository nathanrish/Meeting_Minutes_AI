
// frontend/src/App.js - Main Shell Application
import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AppBar, Toolbar, Typography, Container } from '@mui/material';

// Lazy load micro-frontends
const VideoUpload = lazy(() => import('./microfrontends/VideoUpload'));
const ProcessingStatus = lazy(() => import('./microfrontends/ProcessingStatus'));
const ResultsViewer = lazy(() => import('./microfrontends/ResultsViewer'));

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <AppBar position="static">
          <Toolbar>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              Video Meeting Minutes Generator
            </Typography>
          </Toolbar>
        </AppBar>

        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
          <Suspense fallback={<div>Loading...</div>}>
            <Routes>
              <Route path="/" element={<VideoUpload />} />
              <Route path="/processing/:videoId" element={<ProcessingStatus />} />
              <Route path="/results/:videoId" element={<ResultsViewer />} />
            </Routes>
          </Suspense>
        </Container>
      </Router>
    </ThemeProvider>
  );
}

export default App;
