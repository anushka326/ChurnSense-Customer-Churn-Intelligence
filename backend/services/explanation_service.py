import sys
import os
import numpy as np
import pandas as pd
from typing import Dict, Any, List

# Add project root to path
PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.append(PROJECT_ROOT)

from backend.services.prediction_service import load_pipeline_safe

def format_feature_name(name: str) -> str:
    """
    Transforms tech feature names (e.g. Contract_Month-to-month) to clean,
    human-readable visual labels.
    """
    # Common mappings
    mapping = {
        "gender_Female": "Gender: Female",
        "gender_Male": "Gender: Male",
        "SeniorCitizen": "Senior Citizen",
        "Partner_Yes": "Has Partner: Yes",
        "Partner_No": "Has Partner: No",
        "Dependents_Yes": "Has Dependents: Yes",
        "Dependents_No": "Has Dependents: No",
        "PhoneService_Yes": "Phone Service: Yes",
        "PhoneService_No": "Phone Service: No",
        "MultipleLines_Yes": "Multiple Lines: Yes",
        "MultipleLines_No": "Multiple Lines: No",
        "MultipleLines_No phone service": "Multiple Lines: No phone service",
        "InternetService_DSL": "Internet Service: DSL",
        "InternetService_Fiber optic": "Internet Service: Fiber optic",
        "InternetService_No": "Internet Service: None",
        "OnlineSecurity_Yes": "Online Security: Yes",
        "OnlineSecurity_No": "Online Security: No",
        "OnlineSecurity_No internet service": "Online Security: No internet service",
        "OnlineBackup_Yes": "Online Backup: Yes",
        "OnlineBackup_No": "Online Backup: No",
        "OnlineBackup_No internet service": "Online Backup: No internet service",
        "DeviceProtection_Yes": "Device Protection: Yes",
        "DeviceProtection_No": "Device Protection: No",
        "DeviceProtection_No internet service": "Device Protection: No internet service",
        "TechSupport_Yes": "Tech Support: Yes",
        "TechSupport_No": "Tech Support: No",
        "TechSupport_No internet service": "Tech Support: No internet service",
        "StreamingTV_Yes": "Streaming TV: Yes",
        "StreamingTV_No": "Streaming TV: No",
        "StreamingTV_No internet service": "Streaming TV: No internet service",
        "StreamingMovies_Yes": "Streaming Movies: Yes",
        "StreamingMovies_No": "Streaming Movies: No",
        "StreamingMovies_No internet service": "Streaming Movies: No internet service",
        "Contract_Month-to-month": "Contract: Month-to-month",
        "Contract_One year": "Contract: One Year",
        "Contract_Two year": "Contract: Two Years",
        "PaperlessBilling_Yes": "Paperless Billing: Yes",
        "PaperlessBilling_No": "Paperless Billing: No",
        "PaymentMethod_Electronic check": "Payment Method: Electronic Check",
        "PaymentMethod_Mailed check": "Payment Method: Mailed Check",
        "PaymentMethod_Bank transfer (automatic)": "Payment Method: Bank Transfer (Auto)",
        "PaymentMethod_Credit card (automatic)": "Payment Method: Credit Card (Auto)",
        "tenure": "Tenure (Months)",
        "MonthlyCharges": "Monthly Charges ($)",
        "TotalCharges": "Total Charges ($)",
        "total_services": "Total Subscribed Services",
        "tenure_group_0-1 Year": "Tenure Bucket: 0-1 Year",
        "tenure_group_1-2 Years": "Tenure Bucket: 1-2 Years",
        "tenure_group_2-4 Years": "Tenure Bucket: 2-4 Years",
        "tenure_group_4-5 Years": "Tenure Bucket: 4-5 Years",
        "tenure_group_5+ Years": "Tenure Bucket: 5+ Years"
    }

    if name in mapping:
        return mapping[name]
    
    # Generic replacement
    formatted = name.replace('_', ' ')
    if 'group' in formatted:
        formatted = formatted.replace('group', 'Bucket')
    return formatted.title()

def get_local_explanation(customer_data: dict) -> List[Dict[str, Any]]:
    """
    Computes local feature contributions for a single customer prediction.
    If the selected model is Logistic Regression, it uses coefficients * processed value.
    If the model is tree-based (Random Forest / Decision Tree), it will provide importances or SHAP.
    """
    payload, err = load_pipeline_safe()
    if payload is None:
        raise RuntimeError(f"ML Pipeline is currently unavailable: {err}")
    
    pipeline = payload['pipeline']
    model_name = payload['model_name']
    
    fe = pipeline.named_steps['fe']
    preprocessor = pipeline.named_steps['preprocessor']
    classifier = pipeline.named_steps['classifier']
    
    # Convert input dict to DataFrame
    df_input = pd.DataFrame([customer_data])
    if 'TotalCharges' in df_input.columns:
        df_input['TotalCharges'] = pd.to_numeric(df_input['TotalCharges'].astype(str).str.strip(), errors='coerce')
        df_input['TotalCharges'] = df_input['TotalCharges'].fillna(0.0)
        
    # Transform using preprocessing
    df_engineered = fe.transform(df_input)
    x_processed = preprocessor.transform(df_engineered)[0]
    
    feature_names = preprocessor.get_feature_names_out()
    feature_names = [f.replace('cat__', '').replace('num__', '') for f in feature_names]
    
    # Determine the model type
    if model_name == "LogisticRegression":
        coefficients = classifier.coef_[0]
        contributions = coefficients * x_processed
        
        explanation_list = []
        for name, val, coef, contrib in zip(feature_names, x_processed, coefficients, contributions):
            if val != 0:
                explanation_list.append({
                    'feature': format_feature_name(name),
                    'contribution': float(contrib),
                    'direction': 'Increase Churn Risk' if contrib > 0 else 'Decrease Churn Risk'
                })
        # Sort by absolute impact
        explanation_list = sorted(explanation_list, key=lambda x: abs(x['contribution']), reverse=True)
        return explanation_list
    else:
        # Tree model fallback: DecisionTree / RandomForest
        # We can extract feature importances as contribution directions (fallback)
        importances = classifier.feature_importances_
        
        explanation_list = []
        for name, val, imp in zip(feature_names, x_processed, importances):
            if val != 0:
                # Tree feature importances are positive, direction depends on the class direction if we can infer it
                # For simplified tree explanation, we show the relative importance
                explanation_list.append({
                    'feature': format_feature_name(name),
                    'contribution': float(imp * 10.0), # scale for visual graph
                    'direction': 'Increase Churn Risk' if imp > 0.05 else 'Decrease Churn Risk'
                })
        explanation_list = sorted(explanation_list, key=lambda x: abs(x['contribution']), reverse=True)
        return explanation_list
