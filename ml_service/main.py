from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from startup import load_or_train_all
from models.bsl_classifier import predict_bsl
from models.response_scorer import score_response
from models.cert_predictor import predict_certification
from schemas import *
import pandas as pd
import os

app = FastAPI(title="BioSafe ML Service", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"]
)

models = {}

@app.on_event("startup")
async def startup_event():
    global models
    models = load_or_train_all()

@app.post("/predict/bsl", response_model=BSLPrediction)
async def predict_bsl_endpoint(req: BSLFeatures):
    return predict_bsl(models["bsl"], req)

@app.post("/predict/response", response_model=ResponsePrediction)
async def predict_response_endpoint(req: ResponseInput):
    return score_response(models["response"], req)

@app.post("/predict/certification", response_model=CertPrediction)
async def predict_cert_endpoint(req: StudentFeatures):
    return predict_certification(models["cert"], req)

@app.get("/model/stats")
async def model_stats():
    return models.get("stats", {})

@app.get("/health")
async def health():
    return {"status": "ok", "models_loaded": list(models.keys())}
