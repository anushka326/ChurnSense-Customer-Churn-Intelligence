import os
import sys
import pandas as pd
import numpy as np
from typing import Dict, Any, List, Optional

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.insert(0, PROJECT_ROOT)

from backend.services.prediction_service import load_pipeline_safe, get_risk_classification

CSV_PATH = os.path.join(PROJECT_ROOT, 'data', 'telco_churn.csv')

_df_raw_dataset = None       # Raw CSV with customerID preserved, TotalCharges cleaned
_df_analytics = None         # Engineered dataset (no customerID, Churn mapped) for filter/display
_cached_predictions = None   # np.ndarray of probabilities aligned to _df_raw_dataset rows


def _load_raw_csv() -> pd.DataFrame:
    """
    Loads CSV with customerID intact. Cleans TotalCharges only.
    Does NOT drop customerID or map Churn.
    """
    df = pd.read_csv(CSV_PATH)
    if 'TotalCharges' in df.columns:
        df['TotalCharges'] = pd.to_numeric(
            df['TotalCharges'].astype(str).str.strip(), errors='coerce'
        )
        df['TotalCharges'] = df['TotalCharges'].fillna(0.0)
    return df


def _load_analytics_dataset() -> pd.DataFrame:
    """
    Loads the dataset cleaned for analytics:
    - Churn mapped to 0/1
    - customerID dropped
    - tenure_group and total_services added
    """
    from src.data_processing import load_data, FeatureEngineer
    df = load_data(CSV_PATH)
    fe = FeatureEngineer()
    return fe.transform(df)


def get_raw_dataset() -> pd.DataFrame:
    """Returns raw dataset with customerID preserved, cached."""
    global _df_raw_dataset
    if _df_raw_dataset is None:
        if not os.path.exists(CSV_PATH):
            raise FileNotFoundError(f"Dataset CSV not found at: {CSV_PATH}")
        _df_raw_dataset = _load_raw_csv()
    return _df_raw_dataset


def get_analytics_dataset() -> pd.DataFrame:
    """Returns the analytics dataset (engineered, no customerID, Churn=0/1), cached."""
    global _df_analytics
    if _df_analytics is None:
        if not os.path.exists(CSV_PATH):
            raise FileNotFoundError(f"Dataset CSV not found at: {CSV_PATH}")
        _df_analytics = _load_analytics_dataset()
    return _df_analytics


def get_cached_predictions() -> np.ndarray:
    """
    Runs dataset-wide inference ONCE using the saved pipeline.
    Passes raw feature columns (no Churn, no tenure_group, no total_services)
    because the pipeline has FeatureEngineer as its first step.
    """
    global _cached_predictions
    if _cached_predictions is not None:
        return _cached_predictions

    payload, err = load_pipeline_safe()
    if payload is None:
        # Return zeros if model is unavailable
        df = get_raw_dataset()
        return np.zeros(len(df))

    pipeline = payload['pipeline']

    # Use raw dataset, drop Churn and customerID for prediction input
    df_raw = get_raw_dataset().copy()
    cols_to_drop = [c for c in ['customerID', 'Churn'] if c in df_raw.columns]
    X = df_raw.drop(columns=cols_to_drop)

    _cached_predictions = pipeline.predict_proba(X)[:, 1]
    return _cached_predictions


def get_filtered_df(
    contract: Optional[str] = None,
    internet_service: Optional[str] = None,
    payment_method: Optional[str] = None,
    tenure_group: Optional[str] = None
) -> pd.DataFrame:
    """
    Returns the analytics dataset (with tenure_group, Churn=0/1, _probability) filtered
    by the specified criteria.
    """
    df = get_analytics_dataset().copy()
    probs = get_cached_predictions()
    df['_probability'] = probs

    if contract:
        df = df[df['Contract'] == contract]
    if internet_service:
        df = df[df['InternetService'] == internet_service]
    if payment_method:
        df = df[df['PaymentMethod'] == payment_method]
    if tenure_group:
        df = df[df['tenure_group'] == tenure_group]

    return df


def calculate_overview_kpis(df: pd.DataFrame) -> Dict[str, Any]:
    total_customers = len(df)
    if total_customers == 0:
        return {
            "total_customers": 0,
            "churn_rate": 0.0,
            "high_risk_customers": 0,
            "avg_churn_probability": 0.0
        }

    churn_rate = float(df['Churn'].mean() * 100) if 'Churn' in df.columns else 0.0
    high_risk_customers = int((df['_probability'] >= 0.60).sum())
    avg_probability = float(df['_probability'].mean() * 100)

    return {
        "total_customers": total_customers,
        "churn_rate": round(churn_rate, 2),
        "high_risk_customers": high_risk_customers,
        "avg_churn_probability": round(avg_probability, 2)
    }


def get_distribution_data(df: pd.DataFrame, column: str) -> List[Dict[str, Any]]:
    if column not in df.columns or 'Churn' not in df.columns:
        return []

    grouped = df.groupby([column, 'Churn']).size().unstack(fill_value=0)

    if 0 not in grouped.columns:
        grouped[0] = 0
    if 1 not in grouped.columns:
        grouped[1] = 0

    return [
        {"category": str(cat), "retained": int(row[0]), "churned": int(row[1])}
        for cat, row in grouped.iterrows()
    ]


def get_risk_tier_distribution(df: pd.DataFrame) -> Dict[str, int]:
    tiers = {"Low": 0, "Medium": 0, "High": 0, "Critical": 0}
    if len(df) == 0:
        return tiers
    for p in df['_probability'].values:
        tiers[get_risk_classification(p)] += 1
    return tiers



def get_filter_options() -> Dict[str, List[str]]:
    df = get_analytics_dataset()
    return {
        "Contract": sorted(df['Contract'].dropna().unique().tolist()),
        "InternetService": sorted(df['InternetService'].dropna().unique().tolist()),
        "PaymentMethod": sorted(df['PaymentMethod'].dropna().unique().tolist()),
        "tenure_group": sorted(df['tenure_group'].dropna().unique().tolist())
    }


# ── Shared row-extraction helpers ────────────────────────────────────────────

def _sv(row: "pd.Series", col: str, default: str = "") -> str:
    v = row.get(col, default)
    return str(v) if v is not None else str(default)


def _iv(row: "pd.Series", col: str, default: int = 0) -> int:
    try:
        return int(row.get(col, default))
    except (ValueError, TypeError):
        return default


def _fv(row: "pd.Series", col: str, default: float = 0.0) -> float:
    try:
        v = row.get(col, default)
        return float(str(v).strip()) if v is not None else default
    except (ValueError, TypeError):
        return default


def _row_to_customer_data(row: "pd.Series") -> Dict[str, Any]:
    """Extracts a standard customer_data dict from a raw dataset row."""
    return {
        "gender": _sv(row, 'gender', 'Female'),
        "SeniorCitizen": _iv(row, 'SeniorCitizen', 0),
        "Partner": _sv(row, 'Partner', 'No'),
        "Dependents": _sv(row, 'Dependents', 'No'),
        "tenure": _iv(row, 'tenure', 1),
        "PhoneService": _sv(row, 'PhoneService', 'Yes'),
        "MultipleLines": _sv(row, 'MultipleLines', 'No'),
        "InternetService": _sv(row, 'InternetService', 'DSL'),
        "OnlineSecurity": _sv(row, 'OnlineSecurity', 'No'),
        "OnlineBackup": _sv(row, 'OnlineBackup', 'No'),
        "DeviceProtection": _sv(row, 'DeviceProtection', 'No'),
        "TechSupport": _sv(row, 'TechSupport', 'No'),
        "StreamingTV": _sv(row, 'StreamingTV', 'No'),
        "StreamingMovies": _sv(row, 'StreamingMovies', 'No'),
        "Contract": _sv(row, 'Contract', 'Month-to-month'),
        "PaperlessBilling": _sv(row, 'PaperlessBilling', 'Yes'),
        "PaymentMethod": _sv(row, 'PaymentMethod', 'Electronic check'),
        "MonthlyCharges": _fv(row, 'MonthlyCharges', 50.0),
        "TotalCharges": _fv(row, 'TotalCharges', 50.0),
    }


def _infer_risk_driver(row: "pd.Series") -> tuple:
    """Returns (key_risk_factor, recommended_action) based on the row's attributes."""
    if _sv(row, 'Contract') == 'Month-to-month':
        return "Month-to-month Contract", "Offer Annual Contract Upgrade"
    elif _sv(row, 'InternetService') == 'Fiber optic':
        return "Fiber Optic Price Pressure", "Offer Billing Credit Discount"
    elif _sv(row, 'PaymentMethod') == 'Electronic check':
        return "Manual Billing Friction", "Setup Automated Autopay"
    else:
        return "High Monthly Charges", "Review Plan Options"


# ── Priority queue ────────────────────────────────────────────────────────────

def get_priority_queue(limit: int = 100) -> List[Dict[str, Any]]:
    """
    Returns top-N highest-risk customers from the full dataset,
    ranked by descending predicted churn probability.
    """
    df_raw = get_raw_dataset().copy()
    probs = get_cached_predictions()
    df_raw['_probability'] = probs

    # Store integer index so we can report queue rank later
    df_raw = df_raw.reset_index(drop=True)
    df_raw['_row_idx'] = df_raw.index

    df_sorted = df_raw.sort_values(by='_probability', ascending=False).head(limit).reset_index(drop=True)

    queue = []
    for queue_rank, row in df_sorted.iterrows():
        prob = float(row['_probability'])
        driver, action = _infer_risk_driver(row)
        queue.append({
            "customer_id": _sv(row, 'customerID', f"ROW-{queue_rank}"),
            "queue_rank": int(queue_rank) + 1,
            "churn_probability": round(prob, 4),
            "risk_level": get_risk_classification(prob),
            "key_risk_factor": driver,
            "recommended_action": action,
            "customer_data": _row_to_customer_data(row),
        })

    return queue


# ── Full-dataset customer lookup ──────────────────────────────────────────────

def lookup_customer_by_id(customer_id: str, queue_limit: int = 100) -> Dict[str, Any]:
    """
    Looks up a single customer by customerID across the FULL dataset (7043 rows).

    Returns a response dict with:
        status:  "in_queue" | "out_of_queue" | "not_found"
        message: human-readable explanation
        customer_id: the queried ID
        queue_rank: int or None  (1-indexed position in priority queue if applicable)
        churn_probability: float or None
        risk_level: str or None
        historical_churn: "Yes" | "No" | None  (original CSV label)
        key_risk_factor: str or None
        recommended_action: str or None
        customer_data: dict or None  (pre-populated for Customer Analysis page)
    """
    df_raw = get_raw_dataset().copy()
    probs = get_cached_predictions()
    df_raw['_probability'] = probs
    df_raw = df_raw.reset_index(drop=True)

    # Case 3 — customer not in dataset at all
    mask = df_raw['customerID'].str.strip().str.upper() == customer_id.strip().upper()
    matches = df_raw[mask]
    if matches.empty:
        return {
            "status": "not_found",
            "message": f"Customer '{customer_id}' was not found in the dataset.",
            "customer_id": customer_id,
            "queue_rank": None,
            "churn_probability": None,
            "risk_level": None,
            "historical_churn": None,
            "key_risk_factor": None,
            "recommended_action": None,
            "customer_data": None,
        }

    row = matches.iloc[0]
    row_idx = int(matches.index[0])
    prob = float(row['_probability'])
    risk_level = get_risk_classification(prob)
    driver, action = _infer_risk_driver(row)
    historical_churn = str(row.get('Churn', ''))  # raw CSV value: "Yes" / "No"

    # Determine priority-queue rank
    df_sorted = df_raw.sort_values(by='_probability', ascending=False).reset_index(drop=True)
    queue_ids = df_sorted.head(queue_limit)['customerID'].str.strip().str.upper().tolist()
    cid_upper = customer_id.strip().upper()
    in_queue = cid_upper in queue_ids
    queue_rank = (queue_ids.index(cid_upper) + 1) if in_queue else None

    status = "in_queue" if in_queue else "out_of_queue"
    if in_queue:
        message = (
            f"Customer '{customer_id}' is in the priority queue "
            f"at rank #{queue_rank} (predicted churn probability: {prob * 100:.1f}%)."
        )
    else:
        message = (
            f"Customer '{customer_id}' exists in the dataset but is outside the "
            f"top-{queue_limit} priority queue. "
            f"Predicted churn probability: {prob * 100:.1f}%."
        )

    return {
        "status": status,
        "message": message,
        "customer_id": _sv(row, 'customerID', customer_id),
        "queue_rank": queue_rank,
        "churn_probability": round(prob, 4),
        "risk_level": risk_level,
        "historical_churn": historical_churn,
        "key_risk_factor": driver,
        "recommended_action": action,
        "customer_data": _row_to_customer_data(row),
    }


