from pydantic import BaseModel
from typing import List, Dict, Any

class FeatureImportanceItem(BaseModel):
    feature: str
    coefficient: float
    importance: float

class ConfusionMatrixData(BaseModel):
    true_negative: int
    false_positive: int
    false_negative: int
    true_positive: int

class ModelInsightsResponse(BaseModel):
    champion_model: str
    cv_results: Dict[str, Dict[str, float]]
    feature_importance: List[FeatureImportanceItem]
    confusion_matrix: ConfusionMatrixData
