import json
import re
import os
import urllib.request
import urllib.error
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import Ridge
import joblib

MODEL_PATH = "ml_service/artifacts/response_scorer.pkl"

KEYWORD_CATEGORIES = {
    "ppe": ["gloves", "gown", "mask", "face shield", "respirator", "n95", "ppe", "protective", "goggles", "apron"],
    "decontamination": ["bleach", "disinfect", "70% ethanol", "autoclave", "decontaminat", "sanitize", "hypochlorite", "chlorine", "wipe"],
    "containment": ["contain", "isolat", "seal", "barrier", "boundary", "quarantine", "restrict access", "cordon", "secure"],
    "notification": ["notify", "alert", "report", "inform", "supervisor", "biosafety officer", "emergency", "contact", "call"],
    "timing": ["contact time", "minutes", "wait", "dwell", "30 min", "20 min", "allow"],
    "disposal": ["sharps container", "biohazard bag", "dispose", "waste", "incinerat", "autoclave bag"],
    "documentation": ["log", "document", "record", "incident report", "write", "form"],
    "evacuation": ["evacuate", "exit", "leave area", "clear the", "assembly point"]
}

BSL_CONTEXT_WEIGHTS = {
    1: {"containment": 0.5, "ppe": 1.5, "decontamination": 1.0},
    2: {"containment": 1.0, "ppe": 1.5, "notification": 1.0, "decontamination": 1.5},
    3: {"containment": 2.0, "ppe": 2.0, "notification": 2.0, "evacuation": 1.5, "decontamination": 2.0},
    4: {"containment": 2.5, "ppe": 2.5, "notification": 2.5, "evacuation": 2.0, "decontamination": 2.5, "documentation": 1.5}
}

def load_env():
    # Look for .env in root or backend folder
    paths_to_try = [
        os.path.join(os.path.dirname(__file__), "..", "..", ".env"),
        os.path.join(os.path.dirname(__file__), "..", "..", "backend", ".env"),
        os.path.join(os.getcwd(), ".env"),
        os.path.join(os.getcwd(), "backend", ".env"),
    ]
    for path in paths_to_try:
        abs_path = os.path.abspath(path)
        if os.path.exists(abs_path):
            try:
                with open(abs_path, "r", encoding="utf-8") as f:
                    for line in f:
                        line = line.strip()
                        if line and not line.startswith("#") and "=" in line:
                            parts = line.split("=", 1)
                            k = parts[0].strip()
                            v = parts[1].strip().strip('"').strip("'")
                            os.environ[k] = v
                break
            except Exception as e:
                print(f"Error reading env file {abs_path}: {e}")

def extract_keyword_features(text: str):
    text_lower = text.lower()
    features = {}
    for category, keywords in KEYWORD_CATEGORIES.items():
        count = sum(1 for kw in keywords if kw in text_lower)
        features[category] = min(count, 3)  # cap at 3
    return features

def train_response_scorer(training_data_path: str):
    with open(training_data_path) as f:
        data = json.load(f)
    
    texts = [d["text"] for d in data]
    scores = [float(d["score"]) for d in data]
    
    # Extract keyword counts
    kw_features = np.array([[v for v in extract_keyword_features(t).values()] for t in texts])
    
    tfidf = TfidfVectorizer(ngram_range=(1,2), max_features=3000, sublinear_tf=True)
    tfidf_features = tfidf.fit_transform(texts).toarray()
    
    X = np.hstack([tfidf_features, kw_features])
    y = np.array(scores)
    
    model = Ridge(alpha=1.0)
    model.fit(X, y)
    
    os.makedirs("ml_service/artifacts", exist_ok=True)
    joblib.dump({"tfidf": tfidf, "ridge": model}, MODEL_PATH)
    return model, tfidf

def score_response(model_bundle, req):
    load_env()
    groq_key = os.environ.get("GROQ_API_KEY")
    if groq_key:
        print("🤖 Groq API key found! Attempting evaluation via Groq...")
        try:
            system_prompt = (
                "You are an expert biosafety assessor. Evaluate the student's emergency safety protocol response "
                "for a simulator incident. Calculate a realistic safety score from 0 to 100 based on standard biosafety guidelines.\n"
                "You must identify keyword categories present in their response. The allowed categories are: "
                "['ppe', 'decontamination', 'containment', 'notification', 'timing', 'disposal', 'documentation', 'evacuation'].\n"
                "Return a JSON object with this exact structure and nothing else (do not wrap in markdown or backticks):\n"
                "{\n"
                "  \"score\": 82.5,\n"
                "  \"grade\": \"Good\",\n"
                "  \"missing_categories\": [\"timing\", \"documentation\"],\n"
                "  \"keyword_matches\": {\"ppe\": 1, \"decontamination\": 1, \"notification\": 1},\n"
                "  \"feedback_text\": \"Clear explanation of feedback focusing on biosafety measures...\"\n"
                "}\n"
                "Note:\n"
                "- score >= 85 -> grade must be 'Excellent'\n"
                "- 70 <= score < 85 -> grade must be 'Good'\n"
                "- 50 <= score < 70 -> grade must be 'Fair'\n"
                "- score < 50 -> grade must be 'Needs Improvement'\n"
                "- 'missing_categories' should list any of the 8 allowed categories that are completely absent or insufficiently addressed."
            )
            
            user_prompt = (
                f"Incident Scenario Type: {req.scenario_type}\n"
                f"Biosafety Level Context: BSL-{req.bsl_context}\n"
                f"Student Response: \"{req.text}\"\n"
            )
            
            url = "https://api.groq.com/openai/v1/chat/completions"
            headers = {
                "Content-Type": "application/json",
                "Authorization": f"Bearer {groq_key}"
            }
            body = {
                "model": "llama3-70b-8192",
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                "response_format": {"type": "json_object"},
                "temperature": 0.1
            }
            
            req_data = json.dumps(body).encode("utf-8")
            url_req = urllib.request.Request(url, data=req_data, headers=headers, method="POST")
            
            # Send HTTP request with 6.0 second timeout
            with urllib.request.urlopen(url_req, timeout=6.0) as response:
                res_data = response.read().decode("utf-8")
                res_json = json.loads(res_data)
                content = res_json["choices"][0]["message"]["content"]
                result = json.loads(content)
                
                score = float(result.get("score", 0))
                # Validate the score range
                score = max(0.0, min(100.0, score))
                
                if score >= 85: grade = "Excellent"
                elif score >= 70: grade = "Good"
                elif score >= 50: grade = "Fair"
                else: grade = "Needs Improvement"
                
                missing = [c for c in result.get("missing_categories", []) if c in KEYWORD_CATEGORIES]
                matches = {k: int(v) for k, v in result.get("keyword_matches", {}).items() if k in KEYWORD_CATEGORIES}
                
                return {
                    "score": round(score, 1),
                    "grade": grade,
                    "missing_categories": missing,
                    "keyword_matches": matches,
                    "feedback_text": str(result.get("feedback_text", "Evaluated by Groq LLM."))
                }
        except Exception as e:
            print(f"⚠️ Groq API request failed or timed out: {e}. Falling back to offline TF-IDF model.")

    # Fallback to local tf-idf + ridge model
    tfidf = model_bundle["tfidf"]
    ridge = model_bundle["ridge"]
    
    kw_feats = extract_keyword_features(req.text)
    tfidf_feats = tfidf.transform([req.text]).toarray()
    kw_arr = np.array([[v for v in kw_feats.values()]])
    X = np.hstack([tfidf_feats, kw_arr])
    
    raw_score = float(np.clip(ridge.predict(X)[0], 0, 100))
    
    # Apply BSL context weights
    weights = BSL_CONTEXT_WEIGHTS.get(req.bsl_context, BSL_CONTEXT_WEIGHTS[2])
    weighted_present = sum(
        min(kw_feats.get(cat, 0), 1) * w
        for cat, w in weights.items()
    )
    max_weighted = sum(weights.values())
    keyword_bonus = (weighted_present / max_weighted) * 20 if max_weighted > 0 else 0
    
    final_score = float(np.clip(raw_score * 0.7 + keyword_bonus * 1.5, 0, 100))
    
    missing = [cat for cat, kws in KEYWORD_CATEGORIES.items() if not any(kw in req.text.lower() for kw in kws)]
    
    if final_score >= 85: grade = "Excellent"
    elif final_score >= 70: grade = "Good"
    elif final_score >= 50: grade = "Fair"
    else: grade = "Needs Improvement"
    
    return {
        "score": round(final_score, 1),
        "grade": grade,
        "missing_categories": missing[:3],
        "keyword_matches": {k: v for k, v in kw_feats.items() if v > 0},
        "feedback_text": _generate_feedback(final_score, missing, req.bsl_context)
    }

def _generate_feedback(score, missing, bsl):
    lines = []
    if score >= 85:
        lines.append("Excellent protocol response demonstrating thorough BSL compliance awareness.")
    elif score >= 70:
        lines.append("Good response with solid safety fundamentals.")
    else:
        lines.append("Response needs improvement in several critical areas.")
    if missing:
        lines.append(f"Consider addressing: {', '.join(missing[:3])}.")
    if bsl >= 3 and "evacuation" in missing:
        lines.append("For BSL-3+ scenarios, evacuation protocol is mandatory.")
    return " ".join(lines)

