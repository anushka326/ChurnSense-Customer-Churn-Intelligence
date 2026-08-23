from pydantic import BaseModel
from typing import List, Dict

class OverviewKPIs(BaseModel):
    total_customers: int
    churn_rate: float
    high_risk_customers: int
    avg_churn_probability: float

class ChartDataPoint(BaseModel):
    category: str
    retained: int
    churned: int

class AnalyticsChartsResponse(BaseModel):
    tenure_churn_distribution: List[ChartDataPoint]
    contract_churn_distribution: List[ChartDataPoint]
    internet_service_churn_distribution: List[ChartDataPoint]
    payment_method_churn_distribution: List[ChartDataPoint]
    risk_tier_distribution: Dict[str, int]
    filters: Dict[str, List[str]]
