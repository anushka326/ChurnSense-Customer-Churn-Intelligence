export interface HealthStatus {
  status: string;
  model_loaded: boolean;
  error: string | null;
}

export interface CustomerInput {
  gender: 'Male' | 'Female';
  SeniorCitizen: number;
  Partner: 'Yes' | 'No';
  Dependents: 'Yes' | 'No';
  tenure: number;
  PhoneService: 'Yes' | 'No';
  MultipleLines: 'No phone service' | 'No' | 'Yes';
  InternetService: 'DSL' | 'Fiber optic' | 'No';
  OnlineSecurity: 'No' | 'Yes' | 'No internet service';
  OnlineBackup: 'Yes' | 'No' | 'No internet service';
  DeviceProtection: 'No' | 'Yes' | 'No internet service';
  TechSupport: 'No' | 'Yes' | 'No internet service';
  StreamingTV: 'No' | 'Yes' | 'No internet service';
  StreamingMovies: 'No' | 'Yes' | 'No internet service';
  Contract: 'Month-to-month' | 'One year' | 'Two year';
  PaperlessBilling: 'Yes' | 'No';
  PaymentMethod:
    | 'Electronic check'
    | 'Mailed check'
    | 'Bank transfer (automatic)'
    | 'Credit card (automatic)';
  MonthlyCharges: number;
  TotalCharges: number;
}

export interface RiskFactor {
  feature: string;
  contribution: number;
  direction: string;
}

export interface Recommendation {
  strategy: string;
  impact: string;
  rationale: string;
  action_plan: string;
}

export interface PredictionResponse {
  prediction: number;
  churn_probability: number;
  risk_level: string;
  risk_factors: RiskFactor[];
  recommendations: Recommendation[];
  model_name: string;
  explanation_method: string;
  prediction_timestamp: string;
}

export interface OverviewKPIs {
  total_customers: number;
  churn_rate: number;
  high_risk_customers: number;
  avg_churn_probability: number;
}

export interface ChartDataPoint {
  category: string;
  retained: number;
  churned: number;
}

export interface AnalyticsChartsResponse {
  tenure_churn_distribution: ChartDataPoint[];
  contract_churn_distribution: ChartDataPoint[];
  internet_service_churn_distribution: ChartDataPoint[];
  payment_method_churn_distribution: ChartDataPoint[];
  risk_tier_distribution: Record<string, number>;
  filters: Record<string, string[]>;
}

export interface FeatureImportanceItem {
  feature: string;
  coefficient: number;
  importance: number;
}

export interface ConfusionMatrixData {
  true_negative: number;
  false_positive: number;
  false_negative: number;
  true_positive: number;
}

export interface ModelInsightsResponse {
  champion_model: string;
  cv_results: Record<string, Record<string, number>>;
  feature_importance: FeatureImportanceItem[];
  confusion_matrix: ConfusionMatrixData;
}

export interface RetentionCustomer {
  customer_id: string;
  queue_rank: number;
  churn_probability: number;
  risk_level: string;
  key_risk_factor: string;
  recommended_action: string;
  customer_data: CustomerInput;
}

export type LookupStatus = 'in_queue' | 'out_of_queue' | 'not_found';

export interface CustomerLookupResult {
  status: LookupStatus;
  message: string;
  customer_id: string;
  queue_rank: number | null;
  churn_probability: number | null;
  risk_level: string | null;
  historical_churn: string | null;
  key_risk_factor: string | null;
  recommended_action: string | null;
  customer_data: CustomerInput | null;
}

