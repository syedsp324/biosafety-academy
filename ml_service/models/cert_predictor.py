import os
import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingClassifier
import joblib

MODEL_PATH = "ml_service/artifacts/cert_predictor.pkl"

def generate_synthetic_students(n_samples=1000):
    np.random.seed(42)
    
    avg_quiz_score = np.random.uniform(50, 100, n_samples)
    modules_completed = np.random.randint(0, 5, n_samples)
    scenarios_completed = np.random.randint(0, 10, n_samples)
    streak_days = np.random.randint(0, 30, n_samples)
    xp_total = modules_completed * 100 + scenarios_completed * 30 + np.random.uniform(0, 100, n_samples)
    days_since_registration = np.random.randint(1, 60, n_samples)
    
    # Label logic: will_certify = true if modules completed >= 3 and avg score >= 70
    will_certify = (modules_completed >= 3) & (avg_quiz_score >= 70)
    # Add minor noise
    noise = np.random.choice([True, False], size=n_samples, p=[0.05, 0.95])
    will_certify = np.where(noise, ~will_certify, will_certify).astype(int)
    
    df = pd.DataFrame({
        'avg_quiz_score': avg_quiz_score,
        'modules_completed': modules_completed,
        'scenarios_completed': scenarios_completed,
        'streak_days': streak_days,
        'xp_total': xp_total,
        'days_since_registration': days_since_registration,
        'will_certify': will_certify
    })
    
    return df

def train_cert_model():
    df = generate_synthetic_students(1000)
    
    feature_cols = [
        'avg_quiz_score', 'modules_completed', 'scenarios_completed',
        'streak_days', 'xp_total', 'days_since_registration'
    ]
    
    X = df[feature_cols]
    y = df['will_certify']
    
    clf = GradientBoostingClassifier(n_estimators=100, learning_rate=0.1, max_depth=3, random_state=42)
    clf.fit(X, y)
    
    os.makedirs("ml_service/artifacts", exist_ok=True)
    joblib.dump(clf, MODEL_PATH)
    
    return clf, {
        "accuracy": float(clf.score(X, y)),
        "feature_importances": dict(zip(feature_cols, clf.feature_importances_.tolist()))
    }

def predict_certification(model, req):
    features = [[
        req.avg_quiz_score,
        req.modules_completed,
        req.scenarios_completed,
        req.streak_days,
        req.xp_total,
        req.days_since_registration
    ]]
    
    will_certify = bool(model.predict(features)[0])
    proba = model.predict_proba(features)[0]
    prob_certify = float(proba[1])
    
    risk_factors = []
    actions = []
    
    if req.avg_quiz_score < 70:
        risk_factors.append("Low average quiz score (below 70%)")
        actions.append("Review module materials and retake quizzes to improve average score.")
        
    if req.modules_completed < 4:
        risk_factors.append(f"Incomplete syllabus ({4 - req.modules_completed} modules remaining)")
        actions.append("Complete all 4 required modules.")
        
    if req.streak_days < 3:
        risk_factors.append("Low login/training consistency streak")
        actions.append("Maintain a multi-day learning streak to reinforce biosafety practices.")
        
    if not risk_factors:
        risk_factors.append("None. Excellent progress.")
        actions.append("Submit your certificate claim request in the credentials page.")

    return {
        "probability": prob_certify,
        "will_certify": will_certify,
        "risk_factors": risk_factors,
        "recommended_actions": actions
    }
