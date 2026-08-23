import os
import sys
import joblib
import pandas as pd

# Define paths
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
PIPELINE_PATH = os.path.join(CURRENT_DIR, '..', 'models', 'churn_pipeline.pkl')

# Cached pipeline instance
_pipeline_payload = None

def get_pipeline():
    """
    Loads and caches the complete trained pipeline payload.
    """
    global _pipeline_payload
    if _pipeline_payload is None:
        if not os.path.exists(PIPELINE_PATH):
            raise FileNotFoundError(
                f"Trained pipeline not found at: {os.path.abspath(PIPELINE_PATH)}. "
                "Please run model training (src/train.py) first."
            )
        _pipeline_payload = joblib.load(PIPELINE_PATH)
    return _pipeline_payload

def predict_churn(customer_data: dict) -> dict:
    """
    Runs prediction for a single customer represented as a dictionary.
    
    Parameters:
        customer_data (dict): Dictionary where keys match the raw Telco customer columns
                             (e.g. 'gender', 'Partner', 'tenure', 'MonthlyCharges', etc.)
                             
    Returns:
        dict: Churn prediction results including:
              - churn_prediction (int): 1 if predicted to churn, 0 otherwise
              - churn_probability (float): predicted probability of churning [0, 1]
              - model_name (str): Name of the champion model used
              - status (str): 'success' or error description
    """
    try:
        # 1. Load trained pipeline payload
        payload = get_pipeline()
        pipeline = payload['pipeline']
        model_name = payload['model_name']
        
        # 2. Convert dictionary input to DataFrame
        df_input = pd.DataFrame([customer_data])
        
        # 3. Apply baseline cleaning (TotalCharges numeric coercion)
        if 'TotalCharges' in df_input.columns:
            # Strip string whitespace, convert to float (coercing invalid values to NaN)
            df_input['TotalCharges'] = pd.to_numeric(df_input['TotalCharges'].astype(str).str.strip(), errors='coerce')
            df_input['TotalCharges'] = df_input['TotalCharges'].fillna(0.0)
            
        # 4. Predict class and probability
        prediction = int(pipeline.predict(df_input)[0])
        probability = float(pipeline.predict_proba(df_input)[0, 1])
        
        return {
            'churn_prediction': prediction,
            'churn_probability': probability,
            'model_name': model_name,
            'status': 'success'
        }
        
    except Exception as e:
        return {
            'churn_prediction': -1,
            'churn_probability': -1.0,
            'model_name': 'Unknown',
            'status': f"Error during inference: {str(e)}"
        }
