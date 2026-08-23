import { apiRequest } from './api';
import type { HealthStatus, CustomerInput, PredictionResponse } from '../types';

export async function checkBackendHealth(): Promise<HealthStatus> {
  return apiRequest<HealthStatus>('/api/health', 'GET');
}

export async function predictCustomerChurn(customer: CustomerInput): Promise<PredictionResponse> {
  return apiRequest<PredictionResponse>('/api/predict', 'POST', customer);
}
