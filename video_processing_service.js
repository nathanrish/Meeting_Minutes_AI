
// video-processing-service/src/app.js
const express = require('express');
const multer = require('multer');
const ffmpeg = require('fluent-ffmpeg');
const { v4: uuidv4 } = require('uuid');
const redis = require('redis');

const app = express();
const client = redis.createClient();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: './uploads/',
  filename: (req, file, cb) => {
    cb(null, uuidv4() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// Video upload endpoint
app.post('/api/v1/video/upload', upload.single('video'), async (req, res) => {
  try {
    const videoId = uuidv4();
    const filePath = req.file.path;

    // Store video metadata
    await client.hset(`video:${videoId}`, {
      filename: req.file.filename,
      originalName: req.file.originalname,
      path: filePath,
      status: 'uploaded',
      uploadTime: new Date().toISOString()
    });

    res.json({ videoId, status: 'uploaded', message: 'Video uploaded successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Upload failed', details: error.message });
  }
});

// Video processing endpoint
app.post('/api/v1/video/:id/process', async (req, res) => {
  try {
    const { id } = req.params;
    const videoData = await client.hgetall(`video:${id}`);

    if (!videoData.path) {
      return res.status(404).json({ error: 'Video not found' });
    }

    // Update status
    await client.hset(`video:${id}`, 'status', 'processing');

    // Chunk video using FFmpeg
    const chunks = await chunkVideo(videoData.path, id);

    // Store chunk information
    await client.hset(`video:${id}`, {
      chunks: JSON.stringify(chunks),
      status: 'chunked'
    });

    res.json({ videoId: id, chunks: chunks.length, status: 'chunked' });
  } catch (error) {
    res.status(500).json({ error: 'Processing failed', details: error.message });
  }
});

// Video chunking function
async function chunkVideo(inputPath, videoId) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    const chunkDuration = 60; // 1 minute chunks

    ffmpeg(inputPath)
      .audioCodec('copy')
      .videoCodec('copy')
      .format('mp4')
      .outputOptions([
        '-f segment',
        `-segment_time ${chunkDuration}`,
        '-reset_timestamps 1',
        '-force_key_frames "expr:gte(t,n_forced*60)"'
      ])
      .output(`./chunks/${videoId}_chunk_%03d.mp4`)
      .on('end', () => {
        // Generate chunk metadata
        for (let i = 0; i < 10; i++) { // Assume max 10 chunks
          chunks.push({
            id: `${videoId}_chunk_${i.toString().padStart(3, '0')}`,
            path: `./chunks/${videoId}_chunk_${i.toString().padStart(3, '0')}.mp4`,
            startTime: i * chunkDuration,
            duration: chunkDuration
          });
        }
        resolve(chunks);
      })
      .on('error', reject)
      .run();
  });
}

app.listen(3001, () => {
  console.log('Video Processing Service listening on port 3001');
});
