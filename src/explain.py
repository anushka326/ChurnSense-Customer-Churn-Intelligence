import os
import sys
import numpy as np
import pandas as pd
from src.predict import get_pipeline

def get_global_importance() -> pd.DataFrame:
    """
    Retrieves global feature importance based on Logistic Regression coefficients.
    Since numerical features are scaled (StandardScaler), the magnitudes of coefficients
    are directly comparable and represent global feature importance.
    """
    payload = get_pipeline()
    pipeline = payload['pipeline']
    
    preprocessor = pipeline.named_steps['preprocessor']
    classifier = pipeline.named_steps['classifier']
    
    # Get feature names after preprocessing
    feature_names = preprocessor.get_feature_names_out()
    # Get coefficients
    coefficients = classifier.coef_[0]
    
    # Create DataFrame
    importance_df = pd.DataFrame({
        'Feature': feature_names,
        'Coefficient': coefficients,
        'Importance': np.abs(coefficients)
    })
    
    # Clean up feature names (remove cat__ and num__ prefixes)
    importance_df['Feature'] = importance_df['Feature'].str.replace('cat__', '').str.replace('num__', '')
    
    # Sort by absolute importance
    importance_df = importance_df.sort_values(by='Importance', ascending=False).reset_index(drop=True)
    return importance_df

def explain_customer_prediction(customer_data: dict) -> dict:
    """
    Calculates exact local feature contributions for a single customer.
    For Logistic Regression: Contribution = Coefficient * Preprocessed Feature Value.
    The sum of contributions + intercept equals the model's decision function value (log-odds).
    
    Parameters:
        customer_data (dict): Single customer dictionary of raw features.
        
    Returns:
        dict: Local explanation details:
              - intercept (float): Base model log-odds
              - prediction_probability (float): Churn probability
              - contributions (list of dicts): Individual feature contributions sorted by impact
    """
    payload = get_pipeline()
    pipeline = payload['pipeline']
    
    fe = pipeline.named_steps['fe']
    preprocessor = pipeline.named_steps['preprocessor']
    classifier = pipeline.named_steps['classifier']
    
    # 1. Convert input dict to DataFrame
    df_input = pd.DataFrame([customer_data])
    
    # Apply baseline cleaning (TotalCharges numeric coercion)
    if 'TotalCharges' in df_input.columns:
        df_input['TotalCharges'] = pd.to_numeric(df_input['TotalCharges'].astype(str).str.strip(), errors='coerce')
        df_input['TotalCharges'] = df_input['TotalCharges'].fillna(0.0)
        
    # 2. Transform input using pipeline preprocessing steps
    df_engineered = fe.transform(df_input)
    x_processed = preprocessor.transform(df_engineered)[0] # 1D array of features
    
    # 3. Retrieve feature names, coefficients, and intercept
    feature_names = preprocessor.get_feature_names_out()
    feature_names = [f.replace('cat__', '').replace('num__', '') for f in feature_names]
    
    coefficients = classifier.coef_[0]
    intercept = classifier.intercept_[0]
    
    # 4. Calculate contribution (coeff * processed value)
    contributions = coefficients * x_processed
    
    # 5. Format contributions
    explanation_list = []
    for name, val, coef, contrib in zip(feature_names, x_processed, coefficients, contributions):
        # We only care about active features (non-zero in processed vector)
        # For one-hot encoded categories, only one will be 1 (val == 1) and the rest 0
        if val != 0:
            explanation_list.append({
                'feature': name,
                'raw_value': val,
                'coefficient': float(coef),
                'contribution': float(contrib),
                # Direction indicates risk increase/decrease
                'effect': 'Increase Churn Risk' if contrib > 0 else 'Decrease Churn Risk'
            })
            
    # Sort contributions by absolute impact
    explanation_list = sorted(explanation_list, key=lambda x: abs(x['contribution']), reverse=True)
    
    # Get probability
    prob = float(pipeline.predict_proba(df_input)[0, 1])
    
    return {
        'intercept': float(intercept),
        'prediction_probability': prob,
        'contributions': explanation_list
    }

if __name__ == '__main__':
    # Print global importance as check
    print("=== Global Feature Importances ===")
    global_imp = get_global_importance()
    print(global_imp.head(10))
