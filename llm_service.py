
# llm-service/src/main.py
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import ollama
import redis
import json
import uuid
from datetime import datetime
from typing import Optional

app = FastAPI(title="LLM Governance Service")
redis_client = redis.Redis(host='localhost', port=6379, decode_responses=True)

class MeetingMinutesRequest(BaseModel):
    transcription_id: str
    transcription_text: str
    model: Optional[str] = "phi4-mini"
    template: Optional[str] = "standard"

class MeetingMinutesResponse(BaseModel):
    job_id: str
    status: str
    message: str

# Meeting minutes generation templates
TEMPLATES = {
    "standard": {
        "system_prompt": '''You are an expert meeting minutes assistant. Generate professional meeting minutes from the provided transcription. 

        Format your response as follows:
        # Meeting Minutes

        ## Meeting Overview
        - Date: [Extract from context]
        - Duration: [Calculate from timestamps]
        - Participants: [List identified speakers]

        ## Key Discussion Points
        [Summarize main topics discussed]

        ## Decisions Made
        [List all decisions and agreements]

        ## Action Items
        [List action items with responsible parties if mentioned]

        ## Next Steps
        [Outline any follow-up actions or next meeting plans]
        ''',
        "user_prompt": "Please generate meeting minutes from this transcription: {transcription}"
    },
    "executive": {
        "system_prompt": '''Generate executive-level meeting minutes focusing on strategic decisions and high-level outcomes.''',
        "user_prompt": "Create executive meeting minutes from: {transcription}"
    }
}

@app.post("/api/v1/llm/generate-minutes", response_model=MeetingMinutesResponse)
async def generate_meeting_minutes(request: MeetingMinutesRequest):
    job_id = str(uuid.uuid4())

    # Store job information
    redis_client.hset(f"llm_job:{job_id}", mapping={
        "transcription_id": request.transcription_id,
        "model": request.model,
        "template": request.template,
        "status": "queued",
        "created_at": str(datetime.now())
    })

    # Process with LLM
    try:
        template = TEMPLATES.get(request.template, TEMPLATES["standard"])

        # Generate meeting minutes using Ollama
        response = ollama.chat(
            model=request.model,
            messages=[
                {
                    "role": "system",
                    "content": template["system_prompt"]
                },
                {
                    "role": "user", 
                    "content": template["user_prompt"].format(transcription=request.transcription_text)
                }
            ]
        )

        meeting_minutes = response['message']['content']

        # Generate summary and action items
        summary = generate_summary(request.transcription_text, request.model)
        action_items = extract_action_items(meeting_minutes, request.model)

        # Store results
        redis_client.hset(f"llm_job:{job_id}", mapping={
            "status": "completed",
            "meeting_minutes": meeting_minutes,
            "summary": summary,
            "action_items": json.dumps(action_items),
            "completed_at": str(datetime.now())
        })

        return MeetingMinutesResponse(
            job_id=job_id,
            status="completed",
            message="Meeting minutes generated successfully"
        )

    except Exception as e:
        redis_client.hset(f"llm_job:{job_id}", mapping={
            "status": "failed",
            "error": str(e)
        })

        raise HTTPException(status_code=500, detail=f"LLM processing failed: {str(e)}")

def generate_summary(transcription: str, model: str) -> str:
    response = ollama.chat(
        model=model,
        messages=[
            {
                "role": "system",
                "content": "Generate a concise 3-4 sentence summary of this meeting."
            },
            {
                "role": "user",
                "content": transcription
            }
        ]
    )
    return response['message']['content']

def extract_action_items(minutes: str, model: str) -> list:
    response = ollama.chat(
        model=model,
        messages=[
            {
                "role": "system",
                "content": "Extract action items from these meeting minutes. Return as JSON array with fields: task, assignee, deadline."
            },
            {
                "role": "user",
                "content": minutes
            }
        ]
    )

    try:
        return json.loads(response['message']['content'])
    except:
        return []

@app.get("/api/v1/llm/job/{job_id}/result")
async def get_llm_result(job_id: str):
    result = redis_client.hgetall(f"llm_job:{job_id}")
    if not result:
        raise HTTPException(status_code=404, detail="Job not found")

    return {
        "job_id": job_id,
        "status": result['status'],
        "meeting_minutes": result.get('meeting_minutes'),
        "summary": result.get('summary'),
        "action_items": json.loads(result.get('action_items', '[]'))
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=3003)
