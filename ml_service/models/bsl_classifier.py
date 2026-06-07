import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.metrics import classification_report, confusion_matrix
import joblib
import os

MODEL_PATH = "ml_service/artifacts/bsl_classifier.pkl"

FEATURE_COLS = [
    'transmission_aerosol', 'transmission_contact', 'transmission_vector',
    'transmission_droplet', 'mortality_rate_high', 'treatment_available',
    'vaccine_available', 'select_agent', 'infectious_dose_low_log'
]

def train_bsl_model(csv_path: str):
    df = pd.read_csv(csv_path)
    
    # Feature engineering
    df['infectious_dose_low_log'] = np.log1p(df['infectious_dose_low'].fillna(1e6))
    df['mortality_rate_high'] = df['mortality_rate_high'] / 100.0
    df['transmission_aerosol'] = df['transmission_aerosol'].astype(int)
    df['transmission_contact'] = df['transmission_contact'].astype(int)
    df['transmission_vector'] = df['transmission_vector'].astype(int)
    df['transmission_droplet'] = df['transmission_droplet'].astype(int)
    df['treatment_available'] = df['treatment_available'].astype(int)
    df['vaccine_available'] = df['vaccine_available'].astype(int)
    df['select_agent'] = df['select_agent'].astype(int)
    
    X = df[FEATURE_COLS].fillna(0)
    y = df['bsl_level'].astype(int)
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)
    
    clf = RandomForestClassifier(
        n_estimators=200,
        max_depth=8,
        min_samples_leaf=2,
        class_weight='balanced',
        random_state=42
    )
    clf.fit(X_train, y_train)
    
    cv_scores = cross_val_score(clf, X, y, cv=5, scoring='f1_macro')
    report = classification_report(y_test, clf.predict(X_test), output_dict=True)
    cm = confusion_matrix(y_test, clf.predict(X_test)).tolist()
    
    os.makedirs("ml_service/artifacts", exist_ok=True)
    joblib.dump(clf, MODEL_PATH)
    
    return clf, {
        "cv_f1_mean": float(cv_scores.mean()),
        "cv_f1_std": float(cv_scores.std()),
        "classification_report": report,
        "confusion_matrix": cm,
        "feature_importances": dict(zip(FEATURE_COLS, clf.feature_importances_.tolist()))
    }

def predict_bsl(model, req):
    dose_log = np.log1p(req.infectious_dose_low or 1e6)
    features = [[
        int(req.transmission_aerosol),
        int(req.transmission_contact),
        int(req.transmission_vector),
        int(req.transmission_droplet),
        req.mortality_rate_high,
        int(req.treatment_available),
        int(req.vaccine_available),
        int(req.select_agent),
        dose_log
    ]]
    bsl = int(model.predict(features)[0])
    proba = model.predict_proba(features)[0]
    classes = model.classes_
    prob_dict = {f"BSL-{c}": float(p) for c, p in zip(classes, proba)}
    confidence = float(max(proba))
    
    risk = _compute_risk_score(req, bsl, prob_dict)
    
    return {
        "bsl_level": bsl,
        "probabilities": prob_dict,
        "risk_score": risk,
        "confidence": confidence
    }

def _compute_risk_score(req, bsl, proba):
    base = 10
    mortality = req.mortality_rate_high
    if mortality > 0.5: base += 40
    elif mortality > 0.1: base += 20
    else: base += 5
    if req.transmission_aerosol: base += 30
    elif req.transmission_vector: base += 20
    elif req.transmission_contact: base += 15
    else: base += 10
    if not req.treatment_available: base += 15
    if not req.vaccine_available: base += 15
    return min(100, base)
