
import os
import time

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from dotenv import load_dotenv
from google import genai


# 1. Load environment variables
load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise RuntimeError("GEMINI_API_KEY environment variable is missing")

# 2. Initialize Gemini client
client = genai.Client(api_key=GEMINI_API_KEY)


# 3. Create FastAPI application
app = FastAPI(
    title="InterviewPilot AI",
    description="AI-powered Interview Preparation Assistant",
    version="1.0.0"
)


# 4. Configure CORS
app.add_middleware(
    CORSMiddleware,
     allow_origins=[
        "http://localhost:3000",
        "https://interviewpilot-ai-79.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# 5. Define request validation model
class JobDescription(BaseModel):
    job_description: str = Field(min_length=30)


# 6. Home endpoint
@app.get("/")
def home():
    return {
        "message": "Welcome to InterviewPilot AI",
        "status": "Backend running successfully"
    }


# 7. Health check endpoint
@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "backend": "FastAPI",
        "language": "Python"
    }


# 8. AI-powered job analysis endpoint

@app.post("/analyze-job")
def analyze_job(job: JobDescription):

    prompt = f"""
You are an expert technical interview preparation assistant.

Analyze the following job description:

{job.job_description}

Provide your response using these sections:

1. JOB ROLE SUMMARY
Briefly explain the role.

2. REQUIRED TECHNICAL SKILLS
List the important technical skills.

3. TECHNICAL INTERVIEW QUESTIONS
Generate 5 relevant technical interview questions.

4. PREPARATION TIPS
Give 5 practical preparation tips for this role.

Keep the response clear, structured, and beginner-friendly.
"""

    models = [
        "gemini-3.8-flash",
        "gemini-3.5-flash-lite"
    ]

    for model in models:
        for attempt in range(2):
            try:
                print(
                    f"Trying {model}, attempt {attempt + 1}"
                )

                response = client.models.generate_content(
                    model=model,
                    contents=prompt
                )

                if response and response.text:
                    print(f"Success using {model}")

                    return {
                        "message": "Job description analyzed successfully",
                        "ai_analysis": response.text
                    }

                print("Empty response received.")

            except Exception as e:
                print(f"Gemini error: {repr(e)}")

                if attempt == 0:
                    time.sleep(3)

    raise HTTPException(
        status_code=503,
        detail="Gemini is temporarily unavailable. Please try again in a few minutes."
    )
