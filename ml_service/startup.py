import joblib
import os
import json
from pathlib import Path

# Resolve absolute paths relative to this startup.py file
BASE_DIR = Path(os.path.dirname(os.path.abspath(__file__)))
CSV_PATH = BASE_DIR.parent / "data" / "pathogens.csv"
TRAINING_PATH = BASE_DIR / "data" / "training_data.json"
ARTIFACTS_DIR = BASE_DIR / "artifacts"

def load_or_train_all():
    models = {}
    stats = {}
    
    os.makedirs(ARTIFACTS_DIR, exist_ok=True)
    
    # 1. BSL Classifier
    bsl_path = ARTIFACTS_DIR / "bsl_classifier.pkl"
    if bsl_path.exists() and bsl_path.stat().st_mtime > CSV_PATH.stat().st_mtime:
        try:
            models["bsl"] = joblib.load(bsl_path)
            stats["bsl"] = {"status": "loaded_from_cache"}
            print("🤖 BSL classifier loaded from cache.")
        except Exception as e:
            print(f"Failed to load cached BSL classifier: {e}. Retraining...")
            from models.bsl_classifier import train_bsl_model
            models["bsl"], stats["bsl"] = train_bsl_model(str(CSV_PATH))
    else:
        from models.bsl_classifier import train_bsl_model
        models["bsl"], stats["bsl"] = train_bsl_model(str(CSV_PATH))
        print("🤖 BSL classifier trained.")
    
    # 2. Response Scorer
    scorer_path = ARTIFACTS_DIR / "response_scorer.pkl"
    if scorer_path.exists():
        try:
            models["response"] = joblib.load(scorer_path)
            stats["response"] = {"status": "loaded_from_cache"}
            print("🤖 Response scorer loaded from cache.")
        except Exception as e:
            print(f"Failed to load cached Response scorer: {e}. Retraining...")
            from models.response_scorer import train_response_scorer
            _, _ = train_response_scorer(str(TRAINING_PATH))
            models["response"] = joblib.load(scorer_path)
    else:
        from models.response_scorer import train_response_scorer
        _, _ = train_response_scorer(str(TRAINING_PATH))
        models["response"] = joblib.load(scorer_path)
        stats["response"] = {"status": "trained"}
        print("🤖 Response scorer trained.")
    
    # 3. Cert Predictor
    cert_path = ARTIFACTS_DIR / "cert_predictor.pkl"
    if cert_path.exists():
        try:
            models["cert"] = joblib.load(cert_path)
            stats["cert"] = {"status": "loaded_from_cache"}
            print("🤖 Cert predictor loaded from cache.")
        except Exception as e:
            print(f"Failed to load cached Cert predictor: {e}. Retraining...")
            from models.cert_predictor import train_cert_model
            models["cert"], stats["cert"] = train_cert_model()
    else:
        from models.cert_predictor import train_cert_model
        models["cert"], stats["cert"] = train_cert_model()
        print("🤖 Cert predictor trained.")
        
    models["stats"] = stats
    return models
