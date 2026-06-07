from contextlib import asynccontextmanager
import os
from pathlib import Path
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib


def load_env_file(env_path: Path) -> None:
    if not env_path.exists():
        return

    for line in env_path.read_text().splitlines():
        stripped_line = line.strip()
        if not stripped_line or stripped_line.startswith("#") or "=" not in stripped_line:
            continue
        key, value = stripped_line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip())

@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.scaler = joblib.load("scaler.pkl")
    app.state.model = joblib.load("student_score_model.pkl")
    yield

app = FastAPI(lifespan=lifespan)

load_env_file(Path(__file__).with_name(".env"))

frontend_origin = os.getenv("FRONTEND_ORIGIN", "")
allow_origins = [origin.strip() for origin in frontend_origin.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class StudentData(BaseModel):
    Previous_CGPA: float
    Study_Hours: float
    Attendance: float
    Assignment_Completion: float
    Sleep_Hours: float
    Family_Income: float
    Internet_Access: int
    Extra_Hours: float


@app.get("/")
def root():
    return {"message": "Hello world"}

@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/predict")
def predict(data: StudentData, request: Request):
    model = request.app.state.model
    scaler = request.app.state.scaler

    # Keep inference features on the same scale used during training.
    family_income_score = min(max(data.Family_Income / 1000, 0), 100)

    internet_access_score = data.Internet_Access
    if internet_access_score in (0, 1):
        internet_access_score = internet_access_score * 100
    internet_access_score = min(max(internet_access_score, 0), 100)

    features = [[
        data.Previous_CGPA,
        data.Study_Hours,
        data.Attendance,
        data.Assignment_Completion,
        data.Sleep_Hours,
        family_income_score,
        internet_access_score,
        data.Extra_Hours
    ]]

    features_scaled = scaler.transform(features)
    prediction = model.predict(features_scaled)

    predicted_score = max(0.0, min(float(prediction[0]), 100.0))

    return {
        "predicted_final_score": round(predicted_score, 2)
    }