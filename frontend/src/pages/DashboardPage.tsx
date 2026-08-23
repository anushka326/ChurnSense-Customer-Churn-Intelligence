import React, { useEffect, useState } from 'react';
import { Sidebar } from '../components/layout/Sidebar';
import { getOverviewKPIs, getAnalyticsCharts } from '../services/analyticsService';
import type { OverviewKPIs, AnalyticsChartsResponse } from '../types';
import { MetricCard } from '../components/ui/MetricCard';
import { GlassCard } from '../components/ui/GlassCard';
import { LoadingState } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';
import { Users, AlertTriangle, TrendingUp, Percent } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';

export const DashboardPage: React.FC = () => {
  const [kpis, setKpis] = useState<OverviewKPIs | null>(null);
  const [charts, setCharts] = useState<AnalyticsChartsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [kpiRes, chartRes] = await Promise.all([
        getOverviewKPIs(),
        getAnalyticsCharts()
      ]);
      setKpis(kpiRes);
      setCharts(chartRes);
    } catch (err: any) {
      setError(err.message || 'Failed to connect to the ChurnSense service.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex bg-[#F7F8FC]">
        <Sidebar />
        <div className="flex-grow p-8">
          <LoadingState message="Retrieving ChurnSense dashboard intelligence..." />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex bg-[#F7F8FC]">
        <Sidebar />
        <div className="flex-grow p-8 flex items-center justify-center">
          <ErrorState message={error} onRetry={fetchDashboardData} />
        </div>
      </div>
    );
  }

  // Parse risk tier distribution data for Recharts Pie
  const riskPieData = charts ? Object.entries(charts.risk_tier_distribution).map(([name, value]) => ({
    name,
    value
  })) : [];

  const COLORS = {
    Low: '#16A34A',
    Medium: '#F59E0B',
    High: '#F97316',
    Critical: '#EF4444'
  };

  return (
    <div className="min-h-screen flex bg-[#F7F8FC]">
      <Sidebar />
      
      <div className="flex-grow p-8 overflow-y-auto max-h-screen">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">EXECUTIVE OVERVIEW</h2>
            <p className="text-sm text-slate-500 mt-1">
              Real-time customer metrics, historical attrition rates, and model-derived risk distribution.
            </p>
          </div>
        </div>

        {/* KPIs Grid */}
        {kpis && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <MetricCard
              title="Total Active Customers"
              value={kpis.total_customers.toLocaleString()}
              icon={<Users size={20} />}
              accentColor="indigo"
              description="Historical cohort records"
            />
            <MetricCard
              title="Historical Churn Rate"
              value={`${kpis.churn_rate}%`}
              icon={<Percent size={20} />}
              accentColor="blue"
              description="Actual churned outcomes"
            />
            <MetricCard
              title="High Risk Customers"
              value={kpis.high_risk_customers.toLocaleString()}
              icon={<AlertTriangle size={20} />}
              accentColor="rose"
              description="Model predicted risk >= 60%"
            />
            <MetricCard
              title="Avg Churn Probability"
              value={`${kpis.avg_churn_probability}%`}
              icon={<TrendingUp size={20} />}
              accentColor="violet"
              description="Overall model predicted risk"
            />
          </div>
        )}

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Risk Tiers Distribution */}
          <GlassCard>
            <h4 className="text-base font-bold text-slate-800 tracking-tight mb-4">Model Predicted Risk Distribution</h4>
            <div className="h-80 flex flex-col md:flex-row items-center justify-between">
              <div className="w-full md:w-3/5 h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={riskPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {riskPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[entry.name as keyof typeof COLORS] || '#6366F1'} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ background: '#FFF', borderRadius: '12px', border: '1px solid #E2E8F0' }}
                      formatter={(value: any) => [`${value} Customers`, 'Volume']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Custom Legend */}
              <div className="w-full md:w-2/5 flex flex-col gap-3.5 pr-4">
                {riskPieData.map((item, idx) => {
                  const color = COLORS[item.name as keyof typeof COLORS] || '#6366F1';
                  const total = riskPieData.reduce((acc, curr) => acc + curr.value, 0);
                  const pct = total > 0 ? ((item.value / total) * 100).toFixed(1) : '0';
                  
                  return (
                    <div key={idx} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: color }}></span>
                        <span className="text-xs font-semibold text-slate-600">{item.name} Tier</span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-bold text-slate-800 block">{item.value.toLocaleString()}</span>
                        <span className="text-[10px] text-slate-400 font-semibold">{pct}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </GlassCard>

          {/* Tenure Churn Buckets */}
          <GlassCard>
            <h4 className="text-base font-bold text-slate-800 tracking-tight mb-4">Churn Distribution by Tenure Buckets</h4>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts?.tenure_churn_distribution || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="category" tickLine={false} tick={{ fill: '#64748B', fontSize: 11 }} />
                  <YAxis tickLine={false} tick={{ fill: '#64748B', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: '#FFF', borderRadius: '12px', border: '1px solid #E2E8F0' }} />
                  <Legend verticalAlign="top" height={36} />
                  <Bar dataKey="retained" name="Retained" fill="#94A3B8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="churned" name="Churned" fill="#6366F1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>

        {/* Historical Insights Cards */}
        <GlassCard>
          <h4 className="text-base font-bold text-slate-800 tracking-tight mb-4">Historical Dataset Risk Insights</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="border border-slate-100 p-5 rounded-xl bg-slate-50/50">
              <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider block mb-1">Contract Duration</span>
              <h5 className="font-bold text-slate-800 text-sm">Month-to-Month Contracts</h5>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Month-to-month contracts are consistently the strongest positive indicator of churn. Transitioning customers to annual terms reduces risk by an estimated 80%.
              </p>
            </div>
            <div className="border border-slate-100 p-5 rounded-xl bg-slate-50/50">
              <span className="text-xs font-bold text-blue-600 uppercase tracking-wider block mb-1">Internet Services</span>
              <h5 className="font-bold text-slate-800 text-sm">Fiber Optic Price Sensitivity</h5>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Fiber optic users experience higher churn rates, correlated with higher monthly charges ($80+). Offering service credits or plan options mitigates attrition.
              </p>
            </div>
            <div className="border border-slate-100 p-5 rounded-xl bg-slate-50/50">
              <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider block mb-1">Billing Setup</span>
              <h5 className="font-bold text-slate-800 text-sm">Payment Methods</h5>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Customers paying by electronic check churn at a higher rate compared to automated methods. Incentivizing card/bank automatic autopay setups stabilizes billing.
              </p>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
