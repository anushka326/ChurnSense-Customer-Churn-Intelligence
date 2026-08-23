import { apiRequest } from './api';
import type { OverviewKPIs, AnalyticsChartsResponse, RetentionCustomer, CustomerLookupResult } from '../types';

export interface FilterParams {
  contract?: string;
  internet_service?: string;
  payment_method?: string;
  tenure_group?: string;
}

function buildQueryString(filters?: FilterParams): string {
  if (!filters) return '';
  const params = new URLSearchParams();
  if (filters.contract) params.append('contract', filters.contract);
  if (filters.internet_service) params.append('internet_service', filters.internet_service);
  if (filters.payment_method) params.append('payment_method', filters.payment_method);
  if (filters.tenure_group) params.append('tenure_group', filters.tenure_group);
  
  const query = params.toString();
  return query ? `?${query}` : '';
}

export async function getOverviewKPIs(filters?: FilterParams): Promise<OverviewKPIs> {
  const query = buildQueryString(filters);
  return apiRequest<OverviewKPIs>(`/api/analytics/overview${query}`, 'GET');
}

export async function getAnalyticsCharts(filters?: FilterParams): Promise<AnalyticsChartsResponse> {
  const query = buildQueryString(filters);
  return apiRequest<AnalyticsChartsResponse>(`/api/analytics/charts${query}`, 'GET');
}

export async function getRetentionQueue(limit: number = 100): Promise<RetentionCustomer[]> {
  return apiRequest<RetentionCustomer[]>(`/api/analytics/retention/priority-queue?limit=${limit}`, 'GET');
}

export async function lookupCustomer(customerId: string): Promise<CustomerLookupResult> {
  const encoded = encodeURIComponent(customerId.trim());
  return apiRequest<CustomerLookupResult>(`/api/analytics/customer-lookup?customer_id=${encoded}`, 'GET');
}
