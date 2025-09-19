
// frontend/src/microfrontends/VideoUpload.js
import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { 
  Box, Paper, Typography, Button, LinearProgress, 
  Alert, Chip, Grid 
} from '@mui/material';
import { CloudUpload, VideoFile, Schedule } from '@mui/icons-material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const VideoUpload = () => {
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [videoInfo, setVideoInfo] = useState(null);
  const navigate = useNavigate();

  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    // Validate file
    if (!file.type.startsWith('video/')) {
      setError('Please upload a valid video file');
      return;
    }

    if (file.size > 500 * 1024 * 1024) { // 500MB limit
      setError('File size must be less than 500MB');
      return;
    }

    setVideoInfo({
      name: file.name,
      size: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
      type: file.type,
      duration: 'Calculating...'
    });

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('video', file);

      const response = await axios.post(
        `${process.env.REACT_APP_API_URL}/api/v1/video/upload`,
        formData,
        {
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setUploadProgress(percentCompleted);
          },
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      const { videoId } = response.data;

      // Start processing
      await axios.post(
        `${process.env.REACT_APP_API_URL}/api/v1/video/${videoId}/process`
      );

      // Navigate to processing status
      navigate(`/processing/${videoId}`);

    } catch (err) {
      setError(err.response?.data?.error || 'Upload failed');
      setUploading(false);
    }
  }, [navigate]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'video/*': ['.mp4', '.avi', '.mov', '.wmv', '.mkv']
    },
    multiple: false,
    disabled: uploading
  });

  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h4" component="h1" gutterBottom>
          Upload Meeting Video
        </Typography>
        <Typography variant="body1" color="textSecondary" paragraph>
          Upload your meeting video to generate professional meeting minutes with AI
        </Typography>
      </Grid>

      <Grid item xs={12} md={8}>
        <Paper
          {...getRootProps()}
          sx={{
            p: 4,
            textAlign: 'center',
            border: '2px dashed',
            borderColor: isDragActive ? 'primary.main' : 'grey.300',
            backgroundColor: isDragActive ? 'action.hover' : 'background.paper',
            cursor: uploading ? 'not-allowed' : 'pointer',
            opacity: uploading ? 0.6 : 1
          }}
        >
          <input {...getInputProps()} />
          <CloudUpload sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />

          {isDragActive ? (
            <Typography variant="h6">Drop the video here...</Typography>
          ) : (
            <>
              <Typography variant="h6" gutterBottom>
                Drag & drop your video here, or click to select
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Supports MP4, AVI, MOV, WMV, MKV (max 500MB)
              </Typography>
            </>
          )}

          {uploading && (
            <Box sx={{ mt: 3 }}>
              <LinearProgress 
                variant="determinate" 
                value={uploadProgress} 
                sx={{ mb: 1 }}
              />
              <Typography variant="body2">
                Uploading... {uploadProgress}%
              </Typography>
            </Box>
          )}
        </Paper>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </Grid>

      <Grid item xs={12} md={4}>
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Processing Features
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <VideoFile sx={{ mr: 1, color: 'primary.main' }} />
            <Typography variant="body2">
              Automatic format conversion
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Schedule sx={{ mr: 1, color: 'primary.main' }} />
            <Typography variant="body2">
              Intelligent video chunking
            </Typography>
          </Box>

          <Typography variant="body2" color="textSecondary" paragraph>
            Estimated processing time: 5-15 minutes for 1 hour video
          </Typography>

          {videoInfo && (
            <Box sx={{ mt: 3 }}>
              <Typography variant="subtitle2" gutterBottom>
                Video Information:
              </Typography>
              <Chip label={`Size: ${videoInfo.size}`} size="small" sx={{ mr: 1, mb: 1 }} />
              <Chip label={`Type: ${videoInfo.type}`} size="small" />
            </Box>
          )}
        </Paper>
      </Grid>
    </Grid>
  );
};

export default VideoUpload;
