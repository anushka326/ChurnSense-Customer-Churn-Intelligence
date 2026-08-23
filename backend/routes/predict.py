import sys
import os
import datetime
from fastapi import APIRouter, HTTPException

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.append(PROJECT_ROOT)

from backend.schemas.predict import CustomerInput, PredictionResponse
from backend.services.prediction_service import run_single_prediction
from backend.services.explanation_service import get_local_explanation
from backend.services.recommendation_service import get_recommendations

router = APIRouter(prefix="/predict", tags=["Prediction"])

@router.post("", response_model=PredictionResponse)
def predict_customer(customer: CustomerInput):
    """
    Predicts customer churn probability, classifies risk, extracts factors, and generates recommendations.
    """
    customer_dict = customer.dict()
    
    try:
        # 1. Run prediction and risk classification
        pred_res = run_single_prediction(customer_dict)
        prob = pred_res["churn_probability"]
        
        # 2. Get local explainability contributions
        risk_factors = get_local_explanation(customer_dict)
        
        # 3. Get recommendations
        recommendations = get_recommendations(customer_dict, prob)
        
        # 4. Determine explanation method name
        explanation_method = "Coefficients/Log-Odds" if pred_res["model_name"] == "LogisticRegression" else "Feature Importance"
        
        # 5. Assemble structured response
        return PredictionResponse(
            prediction=pred_res["prediction"],
            churn_probability=round(prob, 4),
            risk_level=pred_res["risk_level"],
            risk_factors=risk_factors,
            recommendations=recommendations,
            model_name=pred_res["model_name"],
            explanation_method=explanation_method,
            prediction_timestamp=datetime.datetime.utcnow().isoformat() + "Z"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Inference pipeline failed: {str(e)}")
