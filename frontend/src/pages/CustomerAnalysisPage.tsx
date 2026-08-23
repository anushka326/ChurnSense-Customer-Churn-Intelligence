import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { predictCustomerChurn } from '../services/predictionService';
import type { CustomerInput, PredictionResponse } from '../types';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { RiskBadge } from '../components/ui/Badge';
import { LoadingState } from '../components/ui/LoadingState';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { ShieldCheck, Play, Sparkles, RefreshCw, Layers } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export const CustomerAnalysisPage: React.FC = () => {
  // 1. Initial State for Form Fields
  const initialFormState: CustomerInput = {
    gender: 'Female',
    SeniorCitizen: 0,
    Partner: 'Yes',
    Dependents: 'No',
    tenure: 1,
    PhoneService: 'No',
    MultipleLines: 'No phone service',
    InternetService: 'DSL',
    OnlineSecurity: 'No',
    OnlineBackup: 'Yes',
    DeviceProtection: 'No',
    TechSupport: 'No',
    StreamingTV: 'No',
    StreamingMovies: 'No',
    Contract: 'Month-to-month',
    PaperlessBilling: 'Yes',
    PaymentMethod: 'Electronic check',
    MonthlyCharges: 29.85,
    TotalCharges: 29.85
  };

  const [formValues, setFormValues] = useState<CustomerInput>(initialFormState);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  // Results
  const [result, setResult] = useState<PredictionResponse | null>(null);

  // What-If Simulation Sandbox State
  const [sandboxActive, setSandboxActive] = useState<boolean>(false);
  const [sandboxValues, setSandboxValues] = useState<CustomerInput>(initialFormState);
  const [sandboxResult, setSandboxResult] = useState<PredictionResponse | null>(null);
  const [sandboxLoading, setSandboxLoading] = useState<boolean>(false);

  const location = useLocation();

  useEffect(() => {
    if (location.state?.customerData) {
      setFormValues(location.state.customerData);
      setSandboxValues(location.state.customerData);
    }
  }, [location.state]);

  const handleInputChange = (field: keyof CustomerInput, value: any) => {
    setFormValues(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSandboxChange = (field: keyof CustomerInput, value: any) => {
    setSandboxValues(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const executeAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    setSandboxActive(false);
    setSandboxResult(null);

    try {
      const res = await predictCustomerChurn(formValues);
      setResult(res);
      setSandboxValues({ ...formValues }); // align sandbox starting point
    } catch (err: any) {
      setError(err.message || 'Failed to run prediction.');
    } finally {
      setLoading(false);
    }
  };

  const executeSandboxAnalysis = async () => {
    setSandboxLoading(true);
    try {
      const res = await predictCustomerChurn(sandboxValues);
      setSandboxResult(res);
      setSandboxActive(true);
    } catch (err: any) {
      setError(err.message || 'Failed to run sandbox prediction.');
    } finally {
      setSandboxLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F7F8FC]">
      <Sidebar />

      <div className="flex-grow p-8 overflow-y-auto max-h-screen">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">CUSTOMER RISK INTELLIGENCE</h2>
          <p className="text-sm text-slate-500 mt-1">
            Conduct in-depth individual churn analysis. Assess log-odds risk factors and generate tailored customer retention playbook actions.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          {/* Left Column: Input Form (40% width / 5 cols) */}
          <form onSubmit={executeAnalysis} className="xl:col-span-5 flex flex-col gap-6">
            <GlassCard>
              <h3 className="text-base font-extrabold text-slate-900 tracking-tight mb-4 flex items-center gap-2">
                <span className="text-indigo-600">01</span> Customer Demographics
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Gender</label>
                  <select
                    value={formValues.gender}
                    onChange={e => handleInputChange('gender', e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Senior Citizen</label>
                  <select
                    value={formValues.SeniorCitizen}
                    onChange={e => handleInputChange('SeniorCitizen', parseInt(e.target.value))}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500"
                  >
                    <option value={0}>No</option>
                    <option value={1}>Yes</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Partner</label>
                  <select
                    value={formValues.Partner}
                    onChange={e => handleInputChange('Partner', e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Dependents</label>
                  <select
                    value={formValues.Dependents}
                    onChange={e => handleInputChange('Dependents', e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>
              </div>
            </GlassCard>

            <GlassCard>
              <h3 className="text-base font-extrabold text-slate-900 tracking-tight mb-4 flex items-center gap-2">
                <span className="text-indigo-600">02</span> Account & Billing Configuration
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Tenure (Months): {formValues.tenure}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="72"
                    value={formValues.tenure}
                    onChange={e => handleInputChange('tenure', parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Contract Type</label>
                  <select
                    value={formValues.Contract}
                    onChange={e => handleInputChange('Contract', e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Month-to-month">Month-to-month</option>
                    <option value="One year">One year</option>
                    <option value="Two year">Two year</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Payment Method</label>
                  <select
                    value={formValues.PaymentMethod}
                    onChange={e => handleInputChange('PaymentMethod', e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Electronic check">Electronic check</option>
                    <option value="Mailed check">Mailed check</option>
                    <option value="Bank transfer (automatic)">Bank transfer (automatic)</option>
                    <option value="Credit card (automatic)">Credit card (automatic)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Monthly Charges ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formValues.MonthlyCharges}
                    onChange={e => handleInputChange('MonthlyCharges', parseFloat(e.target.value) || 0)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Total Charges ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formValues.TotalCharges}
                    onChange={e => handleInputChange('TotalCharges', parseFloat(e.target.value) || 0)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Paperless Billing</label>
                  <select
                    value={formValues.PaperlessBilling}
                    onChange={e => handleInputChange('PaperlessBilling', e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>
              </div>
            </GlassCard>

            <GlassCard>
              <h3 className="text-base font-extrabold text-slate-900 tracking-tight mb-4 flex items-center gap-2">
                <span className="text-indigo-600">03</span> Subscribed Services
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Phone Service</label>
                  <select
                    value={formValues.PhoneService}
                    onChange={e => handleInputChange('PhoneService', e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Multiple Lines</label>
                  <select
                    value={formValues.MultipleLines}
                    onChange={e => handleInputChange('MultipleLines', e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                    <option value="No phone service">No phone service</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Internet Service</label>
                  <select
                    value={formValues.InternetService}
                    onChange={e => handleInputChange('InternetService', e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="DSL">DSL</option>
                    <option value="Fiber optic">Fiber optic</option>
                    <option value="No">None</option>
                  </select>
                </div>
                
                {/* Categorical Internet add-on options */}
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Online Security</label>
                  <select
                    value={formValues.OnlineSecurity}
                    onChange={e => handleInputChange('OnlineSecurity', e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                    <option value="No internet service">No internet service</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Online Backup</label>
                  <select
                    value={formValues.OnlineBackup}
                    onChange={e => handleInputChange('OnlineBackup', e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                    <option value="No internet service">No internet service</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Device Protection</label>
                  <select
                    value={formValues.DeviceProtection}
                    onChange={e => handleInputChange('DeviceProtection', e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                    <option value="No internet service">No internet service</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Tech Support</label>
                  <select
                    value={formValues.TechSupport}
                    onChange={e => handleInputChange('TechSupport', e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                    <option value="No internet service">No internet service</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Streaming TV</label>
                  <select
                    value={formValues.StreamingTV}
                    onChange={e => handleInputChange('StreamingTV', e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                    <option value="No internet service">No internet service</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Streaming Movies</label>
                  <select
                    value={formValues.StreamingMovies}
                    onChange={e => handleInputChange('StreamingMovies', e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                    <option value="No internet service">No internet service</option>
                  </select>
                </div>
              </div>
            </GlassCard>

            <Button type="submit" isLoading={loading} className="w-full py-4 rounded-2xl">
              <Play size={16} className="mr-2" /> Start Risk Analysis
            </Button>
          </form>

          {/* Right Column: Output Results (60% width / 7 cols) */}
          <div className="xl:col-span-7 flex flex-col gap-6">
            {loading && (
              <GlassCard className="min-h-[500px] flex items-center justify-center">
                <LoadingState message="ML Engine executing customer churn risk analysis..." />
              </GlassCard>
            )}

            {error && (
              <ErrorState message={error} />
            )}

            {!loading && !error && !result && (
              <EmptyState
                title="Awaiting Risk Inference"
                description="Populate the demographics, service packages, and account details in the left panel, then trigger 'Start Risk Analysis' to evaluate the customer profile."
                icon={<ShieldCheck size={48} className="text-slate-300" />}
              />
            )}

            {!loading && !error && result && (
              <>
                {/* Risk Intelligence Hero Card */}
                <GlassCard className="border-l-4 border-l-indigo-600 bg-gradient-to-r from-white via-white to-indigo-50/10">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Inference Outcome</span>
                      <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-1">Risk Intelligence Card</h3>
                    </div>
                    <RiskBadge riskLevel={result.risk_level} />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 pt-6 border-t border-slate-100">
                    <div>
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Predicted Churn Probability</span>
                      <h4 className="text-4xl font-black text-slate-900 mt-2 tracking-tight">
                        {(result.churn_probability * 100).toFixed(1)}%
                      </h4>
                      <p className="text-xs text-slate-500 mt-2">
                        Evaluated using the Champion {result.model_name} pipeline.
                      </p>
                    </div>
                    <div className="flex flex-col justify-center">
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500"
                          style={{ width: `${result.churn_probability * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-2.5 block text-right">
                        Threshold index: {result.churn_probability.toFixed(3)}
                      </span>
                    </div>
                  </div>
                </GlassCard>

                {/* Local explainability Recharts Contributions */}
                <GlassCard>
                  <h4 className="text-sm font-bold text-slate-800 tracking-tight mb-4">
                    Model Contribution Factors ({result.explanation_method})
                  </h4>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        layout="vertical"
                        data={result.risk_factors.slice(0, 8)}
                        margin={{ left: 20, right: 20, top: 10, bottom: 10 }}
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
                        <Bar dataKey="contribution" name="Contribution Impact">
                          {result.risk_factors.slice(0, 8).map((entry, index) => {
                            const isPositive = entry.contribution > 0;
                            return (
                              <Cell
                                key={`cell-${index}`}
                                fill={isPositive ? '#F87171' : '#34D399'} // soft light red (positive risk) and green (negative risk)
                              />
                            );
                          })}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-center gap-6 mt-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-rose-400 rounded-sm"></span> Increases Churn Risk</span>
                    <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-emerald-400 rounded-sm"></span> Decreases Churn Risk</span>
                  </div>
                </GlassCard>

                {/* Strategy Playbook Recommendations */}
                <GlassCard>
                  <h4 className="text-sm font-bold text-slate-800 tracking-tight mb-4 flex items-center gap-1.5">
                    <Sparkles size={16} className="text-indigo-600" /> Retention Recommendation Playbook
                  </h4>
                  <div className="flex flex-col gap-4">
                    {result.recommendations.map((rec, idx) => (
                      <div key={idx} className="border border-slate-200/60 p-5 rounded-2xl bg-slate-50/50 hover:bg-slate-50 transition-all duration-200">
                        <div className="flex justify-between items-start gap-4">
                          <h5 className="font-extrabold text-slate-800 text-sm tracking-tight">{rec.strategy}</h5>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            rec.impact === 'High' ? 'bg-rose-50 text-rose-700 border border-rose-100' : 'bg-slate-100 text-slate-700 border border-slate-200'
                          }`}>
                            {rec.impact} Impact
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                          <strong className="text-slate-700">Rationale:</strong> {rec.rationale}
                        </p>
                        <div className="mt-3 p-3 bg-white border border-slate-200/60 rounded-xl text-xs text-slate-600 leading-relaxed">
                          <strong className="text-indigo-600 block mb-1">Retention Action Plan:</strong>
                          {rec.action_plan}
                        </div>
                      </div>
                    ))}
                  </div>
                </GlassCard>

                {/* Optional What-If Simulation Sandbox Panel */}
                <div className="mt-4">
                  {!sandboxActive ? (
                    <Button
                      variant="outline"
                      className="w-full py-3.5 border-dashed rounded-2xl flex items-center justify-center gap-2"
                      onClick={() => {
                        setSandboxValues({ ...formValues });
                        setSandboxActive(true);
                      }}
                    >
                      <Layers size={15} /> Open What-If Scenario Sandbox
                    </Button>
                  ) : (
                    <GlassCard className="border-indigo-200/80 bg-indigo-50/5">
                      <div className="flex justify-between items-center mb-6">
                        <h4 className="text-sm font-bold text-slate-800 tracking-tight flex items-center gap-1.5">
                          <Layers size={16} className="text-indigo-600" /> What-If Simulation Sandbox
                        </h4>
                        <Button
                          variant="ghost"
                          className="text-xs text-rose-500 p-0 hover:bg-transparent"
                          onClick={() => {
                            setSandboxActive(false);
                            setSandboxResult(null);
                          }}
                        >
                          Close Sandbox
                        </Button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                        {/* Contract Sandbox Toggle */}
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-bold text-slate-500">Contract type (Modified)</label>
                          <select
                            value={sandboxValues.Contract}
                            onChange={e => handleSandboxChange('Contract', e.target.value)}
                            className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500"
                          >
                            <option value="Month-to-month">Month-to-month</option>
                            <option value="One year">One year</option>
                            <option value="Two year">Two year</option>
                          </select>
                        </div>

                        {/* Payment Method Sandbox Toggle */}
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-bold text-slate-500">Payment method (Modified)</label>
                          <select
                            value={sandboxValues.PaymentMethod}
                            onChange={e => handleSandboxChange('PaymentMethod', e.target.value)}
                            className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500"
                          >
                            <option value="Electronic check">Electronic check</option>
                            <option value="Mailed check">Mailed check</option>
                            <option value="Bank transfer (automatic)">Bank transfer (automatic)</option>
                            <option value="Credit card (automatic)">Credit card (automatic)</option>
                          </select>
                        </div>

                        {/* Online Security Sandbox Toggle */}
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-bold text-slate-500">Online Security</label>
                          <select
                            value={sandboxValues.OnlineSecurity}
                            onChange={e => handleSandboxChange('OnlineSecurity', e.target.value)}
                            className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500"
                          >
                            <option value="No">No</option>
                            <option value="Yes">Yes</option>
                            <option value="No internet service">No internet service</option>
                          </select>
                        </div>

                        {/* Tech Support Sandbox Toggle */}
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-bold text-slate-500">Tech Support</label>
                          <select
                            value={sandboxValues.TechSupport}
                            onChange={e => handleSandboxChange('TechSupport', e.target.value)}
                            className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-indigo-500"
                          >
                            <option value="No">No</option>
                            <option value="Yes">Yes</option>
                            <option value="No internet service">No internet service</option>
                          </select>
                        </div>
                      </div>

                      <Button
                        variant="secondary"
                        onClick={executeSandboxAnalysis}
                        isLoading={sandboxLoading}
                        className="w-full py-3.5 border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-2xl flex items-center justify-center gap-2"
                      >
                        <RefreshCw size={14} /> Calculate Scenario Difference
                      </Button>

                      {sandboxResult && (
                        <div className="mt-6 pt-6 border-t border-slate-200 grid grid-cols-3 gap-4 text-center">
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Original Risk</span>
                            <span className="text-xl font-extrabold text-slate-800 block mt-1">{(result.churn_probability * 100).toFixed(1)}%</span>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Sandbox Risk</span>
                            <span className="text-xl font-extrabold text-slate-800 block mt-1">{(sandboxResult.churn_probability * 100).toFixed(1)}%</span>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Scenario Delta</span>
                            <span className={`text-xl font-black block mt-1 ${
                              sandboxResult.churn_probability < result.churn_probability ? 'text-emerald-600' : 'text-rose-600'
                            }`}>
                              {(sandboxResult.churn_probability - result.churn_probability) >= 0 ? '+' : ''}
                              {((sandboxResult.churn_probability - result.churn_probability) * 100).toFixed(1)}%
                            </span>
                          </div>
                          <div className="col-span-3 text-[10px] font-semibold text-slate-400 mt-2 italic">
                            * Note: What-If simulation results represent model-estimated scenario probability delta changes.
                          </div>
                        </div>
                      )}
                    </GlassCard>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
