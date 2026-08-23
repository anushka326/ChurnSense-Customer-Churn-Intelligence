import { apiRequest } from './api';
import type { ModelInsightsResponse } from '../types';

export async function getModelPerformanceInsights(): Promise<ModelInsightsResponse> {
  return apiRequest<ModelInsightsResponse>('/api/model/insights', 'GET');
}
