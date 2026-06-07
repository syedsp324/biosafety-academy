from pydantic import BaseModel
from typing import List, Optional, Dict

class BSLFeatures(BaseModel):
    transmission_aerosol: bool
    transmission_contact: bool
    transmission_vector: bool
    transmission_droplet: bool
    mortality_rate_high: float        # 0.0–1.0
    treatment_available: bool
    vaccine_available: bool
    select_agent: bool
    infectious_dose_low: Optional[float] = 1000.0

class BSLPrediction(BaseModel):
    bsl_level: int
    probabilities: Dict[str, float]   # {"BSL-1": 0.05, "BSL-2": 0.2, ...}
    risk_score: float                 # 10–100
    confidence: float

class ResponseInput(BaseModel):
    text: str
    bsl_context: int                  # 1–4
    scenario_type: str                # "spill" | "needlestick" | "aerosol" | "fire"

class ResponsePrediction(BaseModel):
    score: float                      # 0–100
    grade: str                        # Excellent/Good/Fair/Needs Improvement
    missing_categories: List[str]
    keyword_matches: Dict[str, int]
    feedback_text: str

class StudentFeatures(BaseModel):
    avg_quiz_score: float
    modules_completed: int
    scenarios_completed: int
    streak_days: int
    xp_total: int
    days_since_registration: int

class CertPrediction(BaseModel):
    probability: float
    will_certify: bool
    risk_factors: List[str]
    recommended_actions: List[str]
