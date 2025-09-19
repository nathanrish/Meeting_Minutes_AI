
# transcription-service/src/main.py
from fastapi import FastAPI, HTTPException, BackgroundTasks
from pydantic import BaseModel
import whisper
import redis
import json
import uuid
from typing import List
import asyncio

app = FastAPI(title="Transcription Service")
redis_client = redis.Redis(host='localhost', port=6379, decode_responses=True)

# Load Whisper model
model = whisper.load_model("base")

class TranscriptionRequest(BaseModel):
    video_id: str
    chunks: List[dict]

class TranscriptionResponse(BaseModel):
    transcription_id: str
    status: str
    message: str

@app.post("/api/v1/transcription/process", response_model=TranscriptionResponse)
async def process_transcription(request: TranscriptionRequest, background_tasks: BackgroundTasks):
    transcription_id = str(uuid.uuid4())

    # Store transcription job
    redis_client.hset(f"transcription:{transcription_id}", mapping={
        "video_id": request.video_id,
        "status": "queued",
        "chunks": json.dumps(request.chunks),
        "created_at": str(datetime.now())
    })

    # Start background transcription
    background_tasks.add_task(transcribe_chunks, transcription_id, request.chunks)

    return TranscriptionResponse(
        transcription_id=transcription_id,
        status="queued",
        message="Transcription started"
    )

async def transcribe_chunks(transcription_id: str, chunks: List[dict]):
    try:
        # Update status
        redis_client.hset(f"transcription:{transcription_id}", "status", "processing")

        transcriptions = []

        for chunk in chunks:
            # Extract audio from chunk
            audio_path = extract_audio(chunk['path'])

            # Transcribe with Whisper
            result = model.transcribe(audio_path)

            transcriptions.append({
                "chunk_id": chunk['id'],
                "start_time": chunk['start_time'],
                "text": result['text'],
                "segments": result['segments']
            })

        # Combine transcriptions
        combined_text = combine_transcriptions(transcriptions)

        # Store result
        redis_client.hset(f"transcription:{transcription_id}", mapping={
            "status": "completed",
            "transcriptions": json.dumps(transcriptions),
            "combined_text": combined_text,
            "completed_at": str(datetime.now())
        })

    except Exception as e:
        redis_client.hset(f"transcription:{transcription_id}", mapping={
            "status": "failed",
            "error": str(e)
        })

def extract_audio(video_path: str) -> str:
    import subprocess
    audio_path = video_path.replace('.mp4', '.wav')
    subprocess.run([
        'ffmpeg', '-i', video_path, 
        '-vn', '-acodec', 'pcm_s16le', 
        '-ar', '16000', '-ac', '1', 
        audio_path
    ])
    return audio_path

def combine_transcriptions(transcriptions: List[dict]) -> str:
    combined = []
    for t in transcriptions:
        timestamp = format_timestamp(t['start_time'])
        combined.append(f"[{timestamp}] {t['text']}")
    return "\n".join(combined)

def format_timestamp(seconds: int) -> str:
    hours = seconds // 3600
    minutes = (seconds % 3600) // 60
    secs = seconds % 60
    return f"{hours:02d}:{minutes:02d}:{secs:02d}"

@app.get("/api/v1/transcription/{transcription_id}/result")
async def get_transcription_result(transcription_id: str):
    result = redis_client.hgetall(f"transcription:{transcription_id}")
    if not result:
        raise HTTPException(status_code=404, detail="Transcription not found")

    return {
        "transcription_id": transcription_id,
        "status": result['status'],
        "combined_text": result.get('combined_text'),
        "transcriptions": json.loads(result.get('transcriptions', '[]'))
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=3002)
