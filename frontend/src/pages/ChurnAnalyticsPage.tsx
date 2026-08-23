import React, { useEffect, useState } from 'react';
import { Sidebar } from '../components/layout/Sidebar';
import { getOverviewKPIs, getAnalyticsCharts, type FilterParams } from '../services/analyticsService';
import type { OverviewKPIs, AnalyticsChartsResponse } from '../types';
import { GlassCard } from '../components/ui/GlassCard';
import { LoadingState } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';
import { Button } from '../components/ui/Button';
import { RotateCcw } from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

export const ChurnAnalyticsPage: React.FC = () => {
  const [kpis, setKpis] = useState<OverviewKPIs | null>(null);
  const [charts, setCharts] = useState<AnalyticsChartsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterParams>({});

  // Fetch binned data according to active filters
  const loadFilteredData = async (activeFilters: FilterParams = {}) => {
    setLoading(true);
    setError(null);
    try {
      const [kpiRes, chartRes] = await Promise.all([
        getOverviewKPIs(activeFilters),
        getAnalyticsCharts(activeFilters)
      ]);
      setKpis(kpiRes);
      setCharts(chartRes);
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve filtered analytics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFilteredData(filters);
  }, [filters]);

  const handleFilterChange = (key: keyof FilterParams, value: string) => {
    setFilters(prev => {
      const updated = { ...prev };
      if (value === '') {
        delete updated[key];
      } else {
        updated[key] = value;
      }
      return updated;
    });
  };

  const handleResetFilters = () => {
    setFilters({});
  };

  if (loading && !charts) {
    return (
      <div className="min-h-screen flex bg-[#F7F8FC]">
        <Sidebar />
        <div className="flex-grow p-8">
          <LoadingState message="Retrieving ChurnSense analytics..." />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex bg-[#F7F8FC]">
        <Sidebar />
        <div className="flex-grow p-8 flex items-center justify-center">
          <ErrorState message={error} onRetry={() => loadFilteredData(filters)} />
        </div>
      </div>
    );
  }

  const filterOptions = charts?.filters || {
    Contract: [],
    InternetService: [],
    PaymentMethod: [],
    tenure_group: []
  };

  return (
    <div className="min-h-screen flex bg-[#F7F8FC]">
      <Sidebar />

      <div className="flex-grow p-8 overflow-y-auto max-h-screen">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">BEHAVIORAL EXPLORER</h2>
            <p className="text-sm text-slate-500 mt-1">
              Filter customer categories to analyze patterns in tenure, contract structures, and service subscriptions.
            </p>
          </div>
        </div>

        {/* Interactive Filters Panel */}
        <GlassCard className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-sm font-bold text-slate-800 tracking-tight">Interactive Filtering Options</h4>
            {Object.keys(filters).length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="text-xs text-indigo-600 hover:text-indigo-700 flex items-center gap-1.5 p-1"
                onClick={handleResetFilters}
              >
                <RotateCcw size={13} /> Reset Filters
              </Button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Contract Filter */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Contract Type</label>
              <select
                value={filters.contract || ''}
                onChange={e => handleFilterChange('contract', e.target.value)}
                className="bg-white border border-slate-200/80 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              >
                <option value="">All Contracts</option>
                {filterOptions.Contract.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            {/* Internet Service Filter */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Internet Service</label>
              <select
                value={filters.internet_service || ''}
                onChange={e => handleFilterChange('internet_service', e.target.value)}
                className="bg-white border border-slate-200/80 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              >
                <option value="">All Services</option>
                {filterOptions.InternetService.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            {/* Payment Method Filter */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Payment Method</label>
              <select
                value={filters.payment_method || ''}
                onChange={e => handleFilterChange('payment_method', e.target.value)}
                className="bg-white border border-slate-200/80 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              >
                <option value="">All Payment Methods</option>
                {filterOptions.PaymentMethod.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            {/* Tenure Group Filter */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tenure Bracket</label>
              <select
                value={filters.tenure_group || ''}
                onChange={e => handleFilterChange('tenure_group', e.target.value)}
                className="bg-white border border-slate-200/80 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              >
                <option value="">All Tenures</option>
                {filterOptions.tenure_group.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          </div>
        </GlassCard>

        {/* Dashboard Strip */}
        {kpis && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8 bg-white border border-slate-200/60 p-5 rounded-2xl shadow-[0_4px_20px_rgba(15,23,42,0.01)]">
            <div className="text-center">
              <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Filtered Volume</span>
              <span className="text-2xl font-black text-slate-900 block mt-1">{kpis.total_customers.toLocaleString()}</span>
            </div>
            <div className="text-center border-l border-slate-100">
              <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Actual Churn Rate</span>
              <span className="text-2xl font-black text-slate-900 block mt-1">{kpis.churn_rate}%</span>
            </div>
            <div className="text-center border-l border-slate-100">
              <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Predicted High Risk</span>
              <span className="text-2xl font-black text-slate-900 block mt-1">{kpis.high_risk_customers.toLocaleString()}</span>
            </div>
            <div className="text-center border-l border-slate-100">
              <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Avg Churn Prob</span>
              <span className="text-2xl font-black text-slate-900 block mt-1">{kpis.avg_churn_probability}%</span>
            </div>
          </div>
        )}

        {/* Chart loading skeleton overlay */}
        {loading && charts ? (
          <div className="w-full mb-8">
            <LoadingState message="Updating chart distribution metrics..." heightClass="min-h-[200px]" />
          </div>
        ) : null}

        {/* Binned Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Contracts Distribution */}
          <GlassCard>
            <h4 className="text-sm font-bold text-slate-800 tracking-tight mb-4">Attrition by Contract Type</h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts?.contract_churn_distribution || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="category" tickLine={false} tick={{ fill: '#64748B', fontSize: 11 }} />
                  <YAxis tickLine={false} tick={{ fill: '#64748B', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: '#FFF', borderRadius: '12px', border: '1px solid #E2E8F0' }} />
                  <Bar dataKey="retained" name="Retained" fill="#94A3B8" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="churned" name="Churned" fill="#6366F1" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          {/* Service Distribution */}
          <GlassCard>
            <h4 className="text-sm font-bold text-slate-800 tracking-tight mb-4">Attrition by Internet Service</h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts?.internet_service_churn_distribution || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="category" tickLine={false} tick={{ fill: '#64748B', fontSize: 11 }} />
                  <YAxis tickLine={false} tick={{ fill: '#64748B', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: '#FFF', borderRadius: '12px', border: '1px solid #E2E8F0' }} />
                  <Bar dataKey="retained" name="Retained" fill="#94A3B8" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="churned" name="Churned" fill="#3B82F6" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          {/* Tenure Line */}
          <GlassCard>
            <h4 className="text-sm font-bold text-slate-800 tracking-tight mb-4">Attrition Trend by Tenure</h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={charts?.tenure_churn_distribution || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="category" tickLine={false} tick={{ fill: '#64748B', fontSize: 11 }} />
                  <YAxis tickLine={false} tick={{ fill: '#64748B', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: '#FFF', borderRadius: '12px', border: '1px solid #E2E8F0' }} />
                  <Legend verticalAlign="top" height={28} />
                  <Line type="monotone" dataKey="retained" name="Retained" stroke="#94A3B8" strokeWidth={2.5} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="churned" name="Churned" stroke="#8B5CF6" strokeWidth={2.5} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          {/* Payment Method Distribution */}
          <GlassCard>
            <h4 className="text-sm font-bold text-slate-800 tracking-tight mb-4">Attrition by Payment Method</h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart layout="vertical" data={charts?.payment_method_churn_distribution || []}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                  <XAxis type="number" tickLine={false} tick={{ fill: '#64748B', fontSize: 10 }} />
                  <YAxis dataKey="category" type="category" width={110} tickLine={false} tick={{ fill: '#64748B', fontSize: 10 }} />
                  <Tooltip contentStyle={{ background: '#FFF', borderRadius: '12px', border: '1px solid #E2E8F0' }} />
                  <Bar dataKey="retained" name="Retained" fill="#94A3B8" radius={[0, 3, 3, 0]} />
                  <Bar dataKey="churned" name="Churned" fill="#06B6D4" radius={[0, 3, 3, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};
