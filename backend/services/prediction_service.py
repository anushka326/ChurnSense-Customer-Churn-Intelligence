import os
import sys
import joblib
import pandas as pd
from typing import Dict, Any, Tuple

# Resolve paths
PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PIPELINE_PATH = os.path.join(PROJECT_ROOT, 'models', 'churn_pipeline.pkl')

_cached_payload = None
_model_load_error = None

def load_pipeline_safe() -> Tuple[Any, Any]:
    """
    Attempts to load the pipeline payload once and returns (payload, error_message).
    """
    global _cached_payload, _model_load_error
    if _cached_payload is not None:
        return _cached_payload, None
    if _model_load_error is not None:
        return None, _model_load_error

    try:
        if not os.path.exists(PIPELINE_PATH):
            raise FileNotFoundError(f"Model pipeline file not found at: {os.path.abspath(PIPELINE_PATH)}")
        
        # Load pipeline payload
        payload = joblib.load(PIPELINE_PATH)
        # Basic validation of keys
        required_keys = {'pipeline', 'model_name', 'features', 'cv_results'}
        if not all(k in payload for k in required_keys):
            raise ValueError(f"Serialized model is missing some required keys: {required_keys - payload.keys()}")
        
        _cached_payload = payload
        return _cached_payload, None
    except Exception as e:
        _model_load_error = str(e)
        return None, _model_load_error

def is_model_loaded() -> bool:
    """
    Checks if the model was loaded successfully.
    """
    payload, err = load_pipeline_safe()
    return payload is not None

def get_model_error() -> str:
    """
    Returns the error message if model loading failed.
    """
    return _model_load_error or ""

def get_risk_classification(probability: float) -> str:
    """
    Centralized classification rules for risk bounds:
    0.00 <= probability < 0.30 -> Low
    0.30 <= probability < 0.60 -> Medium
    0.60 <= probability < 0.80 -> High
    0.80 <= probability <= 1.00 -> Critical
    """
    if probability < 0.30:
        return "Low"
    elif probability < 0.60:
        return "Medium"
    elif probability < 0.80:
        return "High"
    else:
        return "Critical"

def run_single_prediction(customer_data: dict) -> Dict[str, Any]:
    """
    Executes prediction using the cached champion pipeline.
    """
    payload, err = load_pipeline_safe()
    if payload is None:
        raise RuntimeError(f"ML Pipeline is currently unavailable: {err}")
    
    pipeline = payload['pipeline']
    model_name = payload['model_name']
    
    # Format to DataFrame
    df_input = pd.DataFrame([customer_data])
    
    # Safe float coercion for TotalCharges
    if 'TotalCharges' in df_input.columns:
        df_input['TotalCharges'] = pd.to_numeric(df_input['TotalCharges'].astype(str).str.strip(), errors='coerce')
        df_input['TotalCharges'] = df_input['TotalCharges'].fillna(0.0)
        
    # Run prediction
    prediction = int(pipeline.predict(df_input)[0])
    probability = float(pipeline.predict_proba(df_input)[0, 1])
    risk_level = get_risk_classification(probability)
    
    return {
        "prediction": prediction,
        "churn_probability": probability,
        "risk_level": risk_level,
        "model_name": model_name
    }
