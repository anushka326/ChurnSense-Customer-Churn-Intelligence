import sys
import os
from fastapi import APIRouter, HTTPException

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.insert(0, PROJECT_ROOT)

from backend.schemas.model import ModelInsightsResponse, FeatureImportanceItem, ConfusionMatrixData
from backend.services.prediction_service import load_pipeline_safe

router = APIRouter(prefix="/model", tags=["Model Evaluation"])


def _format_feature_name(raw: str) -> str:
    """Convert sklearn feature names like 'cat__Contract_Month-to-month' to readable form."""
    name = raw.replace("cat__", "").replace("num__", "")
    # Convert underscore-separated parts after first word
    parts = name.split("_", 1)
    if len(parts) == 2:
        feature, value = parts
        # e.g. Contract_Month-to-month -> Contract: Month-to-month
        feature = feature.replace("_", " ").title()
        return f"{feature}: {value}"
    return name.replace("_", " ").title()


@router.get("/insights", response_model=ModelInsightsResponse)
def get_model_insights():
    """
    Returns champion model CV metrics, test-set confusion matrix, and feature importances.
    Uses the persisted pipeline — does NOT retrain.
    """
    payload, err = load_pipeline_safe()
    if payload is None:
        raise HTTPException(status_code=503, detail=f"ML Pipeline unavailable: {err}")

    try:
        model_name = payload["model_name"]
        pipeline = payload["pipeline"]
        cv_results = payload["cv_results"]

        # ── 1. Confusion matrix on a deterministic holdout split ──────────────
        from src.data_processing import load_data, split_data
        csv_path = os.path.join(PROJECT_ROOT, "data", "telco_churn.csv")
        df = load_data(csv_path)            # drops customerID, maps Churn to 0/1
        X_train, X_test, y_train, y_test = split_data(df)

        from sklearn.metrics import confusion_matrix as sk_cm
        y_pred = pipeline.predict(X_test)
        tn, fp, fn, tp = sk_cm(y_test, y_pred).ravel()

        # ── 2. Feature importances ─────────────────────────────────────────────
        preprocessor = pipeline.named_steps["preprocessor"]
        classifier = pipeline.named_steps["classifier"]
        raw_names = list(preprocessor.get_feature_names_out())

        feature_importance_list = []
        if hasattr(classifier, "coef_"):
            # Logistic Regression
            coefficients = classifier.coef_[0]
            for raw, coef in zip(raw_names, coefficients):
                feature_importance_list.append(FeatureImportanceItem(
                    feature=_format_feature_name(raw),
                    coefficient=float(coef),
                    importance=float(abs(coef))
                ))
        elif hasattr(classifier, "feature_importances_"):
            # Tree-based
            importances = classifier.feature_importances_
            for raw, imp in zip(raw_names, importances):
                feature_importance_list.append(FeatureImportanceItem(
                    feature=_format_feature_name(raw),
                    coefficient=0.0,
                    importance=float(imp)
                ))

        # Sort descending by importance, take top 20
        feature_importance_list.sort(key=lambda x: x.importance, reverse=True)
        feature_importance_list = feature_importance_list[:20]

        # ── 3. Sanitise cv_results (numpy → Python floats) ────────────────────
        cleaned_cv_results = {
            algo: {k: float(v) for k, v in metrics.items()}
            for algo, metrics in cv_results.items()
        }

        return ModelInsightsResponse(
            champion_model=model_name,
            cv_results=cleaned_cv_results,
            feature_importance=feature_importance_list,
            confusion_matrix=ConfusionMatrixData(
                true_negative=int(tn),
                false_positive=int(fp),
                false_negative=int(fn),
                true_positive=int(tp)
            )
        )

    except HTTPException:
        raise
    except Exception as e:
        import traceback
        detail = f"Model insights error: {str(e)}\n{traceback.format_exc()}"
        raise HTTPException(status_code=500, detail=detail)
