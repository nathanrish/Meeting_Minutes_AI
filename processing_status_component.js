
// frontend/src/microfrontends/ProcessingStatus.js
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Paper, Typography, LinearProgress, Stepper, Step, 
  StepLabel, StepContent, CircularProgress, Alert, Button
} from '@mui/material';
import { VideoLibrary, Transcribe, Psychology, GetApp } from '@mui/icons-material';
import axios from 'axios';

const ProcessingStatus = () => {
  const { videoId } = useParams();
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [processing, setProcessing] = useState(true);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0);

  const steps = [
    {
      label: 'Video Processing',
      description: 'Converting and chunking video file',
      icon: <VideoLibrary />,
      status: 'processing'
    },
    {
      label: 'Audio Transcription', 
      description: 'Converting speech to text using AI',
      icon: <Transcribe />,
      status: 'pending'
    },
    {
      label: 'Meeting Minutes Generation',
      description: 'Generating structured meeting minutes',
      icon: <Psychology />,
      status: 'pending'
    },
    {
      label: 'Export Preparation',
      description: 'Preparing documents for download',
      icon: <GetApp />,
      status: 'pending'
    }
  ];

  useEffect(() => {
    const pollStatus = async () => {
      try {
        const response = await axios.get(
          `${process.env.REACT_APP_API_URL}/api/v1/video/${videoId}/status`
        );

        const { status, progress: currentProgress } = response.data;

        setProgress(currentProgress || 0);

        switch(status) {
          case 'chunked':
            setActiveStep(1);
            break;
          case 'transcribed':
            setActiveStep(2);
            break;
          case 'minutes-generated':
            setActiveStep(3);
            break;
          case 'completed':
            setProcessing(false);
            navigate(`/results/${videoId}`);
            break;
          case 'failed':
            setError('Processing failed. Please try again.');
            setProcessing(false);
            break;
          default:
            setActiveStep(0);
        }
      } catch (err) {
        setError('Failed to check processing status');
        setProcessing(false);
      }
    };

    const interval = setInterval(pollStatus, 5000); // Poll every 5 seconds
    pollStatus(); // Initial call

    return () => clearInterval(interval);
  }, [videoId, navigate]);

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Processing Video
      </Typography>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <CircularProgress size={24} sx={{ mr: 2 }} />
          <Typography variant="h6">
            Processing your meeting video...
          </Typography>
        </Box>

        <LinearProgress 
          variant="determinate" 
          value={progress} 
          sx={{ mb: 2 }}
        />

        <Typography variant="body2" color="textSecondary">
          {progress}% complete - This may take 5-15 minutes depending on video length
        </Typography>
      </Paper>

      {error ? (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
          <Button onClick={() => navigate('/')} sx={{ ml: 2 }}>
            Try Again
          </Button>
        </Alert>
      ) : (
        <Paper sx={{ p: 3 }}>
          <Stepper activeStep={activeStep} orientation="vertical">
            {steps.map((step, index) => (
              <Step key={step.label}>
                <StepLabel
                  StepIconComponent={() => (
                    <Box sx={{ 
                      display: 'flex', 
                      alignItems: 'center',
                      color: index <= activeStep ? 'primary.main' : 'grey.400'
                    }}>
                      {step.icon}
                    </Box>
                  )}
                >
                  {step.label}
                </StepLabel>
                <StepContent>
                  <Typography color="textSecondary">
                    {step.description}
                  </Typography>
                  {index === activeStep && processing && (
                    <Box sx={{ mt: 1 }}>
                      <LinearProgress size="small" />
                    </Box>
                  )}
                </StepContent>
              </Step>
            ))}
          </Stepper>
        </Paper>
      )}
    </Box>
  );
};

export default ProcessingStatus;
