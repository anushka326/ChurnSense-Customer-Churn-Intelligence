import sys
import os
from typing import Optional
from fastapi import APIRouter, HTTPException, Query

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.insert(0, PROJECT_ROOT)

from backend.schemas.analytics import OverviewKPIs, AnalyticsChartsResponse
from backend.services.analytics_service import (
    get_filtered_df, calculate_overview_kpis,
    get_distribution_data, get_risk_tier_distribution,
    get_filter_options, get_priority_queue, lookup_customer_by_id
)

router = APIRouter(prefix="/analytics", tags=["Analytics"])


def validate_filter_params(
    contract: Optional[str],
    internet_service: Optional[str],
    payment_method: Optional[str],
    tenure_group: Optional[str]
):
    try:
        options = get_filter_options()
        if contract and contract not in options["Contract"]:
            raise HTTPException(status_code=400, detail=f"Invalid contract filter. Valid: {options['Contract']}")
        if internet_service and internet_service not in options["InternetService"]:
            raise HTTPException(status_code=400, detail=f"Invalid internet_service filter. Valid: {options['InternetService']}")
        if payment_method and payment_method not in options["PaymentMethod"]:
            raise HTTPException(status_code=400, detail=f"Invalid payment_method filter. Valid: {options['PaymentMethod']}")
        if tenure_group and tenure_group not in options["tenure_group"]:
            raise HTTPException(status_code=400, detail=f"Invalid tenure_group filter. Valid: {options['tenure_group']}")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to validate filter params: {str(e)}")


@router.get("/overview", response_model=OverviewKPIs)
def get_overview(
    contract: Optional[str] = Query(None),
    internet_service: Optional[str] = Query(None),
    payment_method: Optional[str] = Query(None),
    tenure_group: Optional[str] = Query(None)
):
    """Returns dataset-level executive KPIs."""
    try:
        validate_filter_params(contract, internet_service, payment_method, tenure_group)
        df_filtered = get_filtered_df(contract, internet_service, payment_method, tenure_group)
        return calculate_overview_kpis(df_filtered)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analytics overview error: {str(e)}")


@router.get("/charts", response_model=AnalyticsChartsResponse)
def get_charts(
    contract: Optional[str] = Query(None),
    internet_service: Optional[str] = Query(None),
    payment_method: Optional[str] = Query(None),
    tenure_group: Optional[str] = Query(None)
):
    """Returns binned chart series data and available filter options."""
    try:
        validate_filter_params(contract, internet_service, payment_method, tenure_group)
        df_filtered = get_filtered_df(contract, internet_service, payment_method, tenure_group)
        return AnalyticsChartsResponse(
            tenure_churn_distribution=get_distribution_data(df_filtered, "tenure_group"),
            contract_churn_distribution=get_distribution_data(df_filtered, "Contract"),
            internet_service_churn_distribution=get_distribution_data(df_filtered, "InternetService"),
            payment_method_churn_distribution=get_distribution_data(df_filtered, "PaymentMethod"),
            risk_tier_distribution=get_risk_tier_distribution(df_filtered),
            filters=get_filter_options()
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analytics charts error: {str(e)}")


@router.get("/retention/priority-queue")
def get_retention_queue(limit: int = Query(100, ge=1, le=500)):
    """Returns the ranked list of high-risk customers."""
    try:
        return get_priority_queue(limit)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Retention queue error: {str(e)}")


@router.get("/customer-lookup")
def customer_lookup(customer_id: str = Query(..., min_length=1, description="Customer ID to search across the full dataset")):
    """
    Searches the full dataset (7043 rows) by customerID.

    Returns one of three statuses:
    - 'in_queue':     customer exists AND is in the top-100 priority queue
    - 'out_of_queue': customer exists but is outside the top-100 priority queue  
    - 'not_found':    customer ID does not exist in the dataset
    """
    try:
        return lookup_customer_by_id(customer_id.strip(), queue_limit=100)
    except Exception as e:
        import traceback
        raise HTTPException(
            status_code=500,
            detail=f"Customer lookup error: {str(e)}\n{traceback.format_exc()}"
        )
