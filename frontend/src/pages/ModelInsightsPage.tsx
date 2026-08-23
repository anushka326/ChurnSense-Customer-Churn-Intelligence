import React, { useEffect, useState } from 'react';
import { Sidebar } from '../components/layout/Sidebar';
import { getModelPerformanceInsights } from '../services/modelService';
import type { ModelInsightsResponse } from '../types';
import { GlassCard } from '../components/ui/GlassCard';
import { LoadingState } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Cpu, Award, ShieldAlert, BarChart3 } from 'lucide-react';

export const ModelInsightsPage: React.FC = () => {
  const [insights, setInsights] = useState<ModelInsightsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchModelInsights = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getModelPerformanceInsights();
      setInsights(res);
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve model insights.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchModelInsights();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex bg-[#F7F8FC]">
        <Sidebar />
        <div className="flex-grow p-8">
          <LoadingState message="Retrieving model performance metrics and confusion matrix..." />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex bg-[#F7F8FC]">
        <Sidebar />
        <div className="flex-grow p-8 flex items-center justify-center">
          <ErrorState message={error} onRetry={fetchModelInsights} />
        </div>
      </div>
    );
  }

  const modelMetrics = insights?.cv_results || {};
  const featureImpData = insights?.feature_importance || [];
  const matrix = insights?.confusion_matrix || { true_negative: 0, false_positive: 0, false_negative: 0, true_positive: 0 };

  const totalPredictions = matrix.true_negative + matrix.false_positive + matrix.false_negative + matrix.true_positive;
  const tnPct = totalPredictions > 0 ? ((matrix.true_negative / totalPredictions) * 100).toFixed(1) : '0';
  const fpPct = totalPredictions > 0 ? ((matrix.false_positive / totalPredictions) * 100).toFixed(1) : '0';
  const fnPct = totalPredictions > 0 ? ((matrix.false_negative / totalPredictions) * 100).toFixed(1) : '0';
  const tpPct = totalPredictions > 0 ? ((matrix.true_positive / totalPredictions) * 100).toFixed(1) : '0';

  return (
    <div className="min-h-screen flex bg-[#F7F8FC]">
      <Sidebar />

      <div className="flex-grow p-8 overflow-y-auto max-h-screen">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">MODEL PERFORMANCE EVALUATION</h2>
          <p className="text-sm text-slate-500 mt-1">
            Analyze machine learning algorithm comparisons, target features coefficients, and validation matrices.
          </p>
        </div>

        {/* Algorithm Comparisons List */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Cpu size={18} className="text-indigo-600" />
            <h4 className="text-sm font-bold text-slate-800 tracking-tight">5-Fold Cross-Validation Metrics</h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Object.entries(modelMetrics).map(([algo, metrics]) => {
              const isChampion = algo === insights?.champion_model;
              return (
                <div
                  key={algo}
                  className={`bg-white border rounded-2xl p-6 shadow-sm flex flex-col justify-between transition-all duration-300 relative ${
                    isChampion
                      ? 'border-indigo-400 ring-4 ring-indigo-50/50'
                      : 'border-slate-200/60'
                  }`}
                >
                  {isChampion && (
                    <span className="absolute top-4 right-4 bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-sm">
                      <Award size={10} /> Selected Champion
                    </span>
                  )}
                  <div>
                    <h5 className="font-extrabold text-slate-800 text-sm tracking-tight">{algo}</h5>
                    <div className="flex flex-col gap-2 mt-4">
                      {Object.entries(metrics).map(([metricKey, val]) => (
                        <div key={metricKey} className="flex justify-between items-center text-xs font-semibold text-slate-500">
                          <span>{metricKey}</span>
                          <span className="text-slate-800 font-bold">{val.toFixed(4)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Feature Importance List (7 cols / 60%) */}
          <div className="lg:col-span-7">
            <GlassCard>
              <h4 className="text-sm font-bold text-slate-800 tracking-tight mb-4 flex items-center gap-1.5">
                <BarChart3 size={16} className="text-indigo-600" /> Top Predictive Feature Coefficients
              </h4>
              <div className="h-96">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    layout="vertical"
                    data={featureImpData}
                    margin={{ left: 10, right: 10, top: 10, bottom: 10 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                    <XAxis type="number" tickLine={false} tick={{ fill: '#64748B', fontSize: 10 }} />
                    <YAxis
                      dataKey="feature"
                      type="category"
                      width={140}
                      tickLine={false}
                      tick={{ fill: '#475569', fontSize: 9, fontWeight: 500 }}
                    />
                    <Tooltip contentStyle={{ background: '#FFF', borderRadius: '12px', border: '1px solid #E2E8F0' }} />
                    <Bar dataKey="importance" name="Global Importance Coefficient">
                      {featureImpData.map((entry, index) => {
                        const isPositive = entry.coefficient >= 0;
                        return (
                          <Cell
                            key={`cell-${index}`}
                            fill={isPositive ? '#6366F1' : '#3B82F6'}
                          />
                        );
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>
          </div>

          {/* Test Set Confusion Matrix (5 cols / 40%) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <GlassCard>
              <h4 className="text-sm font-bold text-slate-800 tracking-tight mb-4 flex items-center gap-1.5">
                <ShieldAlert size={16} className="text-indigo-600" /> Pristine Test Set Confusion Matrix
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed mb-6">
                Calculated on the stratified evaluation holdout subset ({totalPredictions.toLocaleString()} customers).
              </p>

              {/* Matrix Layout */}
              <div className="grid grid-cols-2 gap-4 text-center">
                {/* True Negative */}
                <div className="border border-slate-100 p-5 rounded-2xl bg-emerald-50/10 hover:bg-emerald-50/20 transition-all duration-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">True Negatives (TN)</span>
                  <span className="text-2xl font-black text-emerald-600 block mt-2">{matrix.true_negative.toLocaleString()}</span>
                  <span className="text-xs font-semibold text-emerald-600/70 mt-1 block">{tnPct}% of total</span>
                  <span className="text-[10px] text-slate-400 block mt-2">Correctly predicted to retain</span>
                </div>

                {/* False Positive */}
                <div className="border border-slate-100 p-5 rounded-2xl bg-rose-50/10 hover:bg-rose-50/20 transition-all duration-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">False Positives (FP)</span>
                  <span className="text-2xl font-black text-rose-600 block mt-2">{matrix.false_positive.toLocaleString()}</span>
                  <span className="text-xs font-semibold text-rose-600/70 mt-1 block">{fpPct}% of total</span>
                  <span className="text-[10px] text-slate-400 block mt-2">Incorrectly predicted to churn</span>
                </div>

                {/* False Negative */}
                <div className="border border-slate-100 p-5 rounded-2xl bg-rose-50/10 hover:bg-rose-50/20 transition-all duration-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">False Negatives (FN)</span>
                  <span className="text-2xl font-black text-rose-600 block mt-2">{matrix.false_negative.toLocaleString()}</span>
                  <span className="text-xs font-semibold text-rose-600/70 mt-1 block">{fnPct}% of total</span>
                  <span className="text-[10px] text-slate-400 block mt-2">Missed churn predictions</span>
                </div>

                {/* True Positive */}
                <div className="border border-slate-100 p-5 rounded-2xl bg-emerald-50/10 hover:bg-emerald-50/20 transition-all duration-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">True Positives (TP)</span>
                  <span className="text-2xl font-black text-emerald-600 block mt-2">{matrix.true_positive.toLocaleString()}</span>
                  <span className="text-xs font-semibold text-emerald-600/70 mt-1 block">{tpPct}% of total</span>
                  <span className="text-[10px] text-slate-400 block mt-2">Correctly predicted to churn</span>
                </div>
              </div>
            </GlassCard>
          </div>
        </div>
      </div>
    </div>
  );
};
