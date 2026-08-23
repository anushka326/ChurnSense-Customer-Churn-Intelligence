import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { getRetentionQueue, lookupCustomer } from '../services/analyticsService';
import type { RetentionCustomer, CustomerLookupResult } from '../types';
import { GlassCard } from '../components/ui/GlassCard';
import { LoadingState } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';
import { RiskBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import {
  Users2, ArrowUpRight, Search, X, AlertCircle, CheckCircle, Info, Loader2
} from 'lucide-react';

// ── Lookup result panel ───────────────────────────────────────────────────────

interface LookupPanelProps {
  result: CustomerLookupResult;
  onAnalyze: (data: NonNullable<CustomerLookupResult['customer_data']>) => void;
  onDismiss: () => void;
}

const LookupPanel: React.FC<LookupPanelProps> = ({ result, onAnalyze, onDismiss }) => {
  const statusConfig = {
    in_queue: {
      icon: <CheckCircle size={18} className="text-emerald-600 flex-shrink-0 mt-0.5" />,
      borderColor: 'border-l-emerald-500',
      bgColor: 'bg-emerald-50/60',
      badge: (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
          ✓ In Priority Queue — Rank #{result.queue_rank}
        </span>
      ),
    },
    out_of_queue: {
      icon: <Info size={18} className="text-amber-600 flex-shrink-0 mt-0.5" />,
      borderColor: 'border-l-amber-500',
      bgColor: 'bg-amber-50/60',
      badge: (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-100 px-2.5 py-1 rounded-full">
          ⓘ Customer Found — Outside Priority Queue
        </span>
      ),
    },
    not_found: {
      icon: <AlertCircle size={18} className="text-rose-600 flex-shrink-0 mt-0.5" />,
      borderColor: 'border-l-rose-500',
      bgColor: 'bg-rose-50/60',
      badge: (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-rose-700 bg-rose-100 px-2.5 py-1 rounded-full">
          ✗ Customer Not Found
        </span>
      ),
    },
  };

  const cfg = statusConfig[result.status];

  return (
    <div className={`mb-6 border-l-4 ${cfg.borderColor} ${cfg.bgColor} rounded-xl p-5 relative`}>
      {/* Dismiss */}
      <button
        onClick={onDismiss}
        className="absolute top-3 right-3 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-white/60 transition-colors"
        aria-label="Dismiss search result"
      >
        <X size={15} />
      </button>

      {/* Header */}
      <div className="flex items-start gap-3 mb-3">
        {cfg.icon}
        <div>
          {cfg.badge}
          <p className="text-sm text-slate-700 font-medium mt-2 leading-relaxed">{result.message}</p>
        </div>
      </div>

      {/* Detail grid — only for found customers */}
      {result.status !== 'not_found' && result.customer_data && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mt-4 pt-4 border-t border-white/50">
            <DetailCell label="Customer ID" value={result.customer_id} mono />
            <DetailCell
              label="Predicted Churn Prob."
              value={`${((result.churn_probability ?? 0) * 100).toFixed(1)}%`}
              highlight
            />
            <DetailCell label="Risk Level" value={result.risk_level ?? '—'} />
            <DetailCell label="Historical Churn" value={result.historical_churn ?? '—'} />
            <DetailCell label="Tenure" value={`${result.customer_data.tenure} months`} />
            <DetailCell label="Contract" value={result.customer_data.Contract} />
            <DetailCell label="Internet Service" value={result.customer_data.InternetService} />
            <DetailCell label="Monthly Charges" value={`$${result.customer_data.MonthlyCharges.toFixed(2)}`} />
            <DetailCell label="Total Charges" value={`$${result.customer_data.TotalCharges.toFixed(2)}`} />
            <DetailCell label="Key Risk Driver" value={result.key_risk_factor ?? '—'} />
          </div>

          <div className="flex justify-end mt-4">
            <Button
              variant="primary"
              onClick={() => onAnalyze(result.customer_data!)}
              className="flex items-center gap-2 text-sm"
            >
              Analyze Customer <ArrowUpRight size={15} />
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

const DetailCell: React.FC<{
  label: string;
  value: string;
  mono?: boolean;
  highlight?: boolean;
}> = ({ label, value, mono, highlight }) => (
  <div className="bg-white/60 rounded-lg p-3 border border-white/80">
    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">{label}</span>
    <span
      className={`block text-sm font-bold truncate ${
        highlight ? 'text-indigo-700' : 'text-slate-800'
      } ${mono ? 'font-mono' : ''}`}
    >
      {value}
    </span>
  </div>
);

// ── Main page ─────────────────────────────────────────────────────────────────

export const RetentionPage: React.FC = () => {
  const navigate = useNavigate();

  // Priority queue state
  const [queue, setQueue] = useState<RetentionCustomer[]>([]);
  const [queueLoading, setQueueLoading] = useState<boolean>(true);
  const [queueError, setQueueError] = useState<string | null>(null);

  // Global search state
  const [searchInput, setSearchInput] = useState<string>('');
  const [lookupLoading, setLookupLoading] = useState<boolean>(false);
  const [lookupResult, setLookupResult] = useState<CustomerLookupResult | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);

  // Queue filter (searches only within loaded queue rows)
  const [queueFilter, setQueueFilter] = useState<string>('');

  const searchInputRef = useRef<HTMLInputElement>(null);

  const loadQueue = async () => {
    setQueueLoading(true);
    setQueueError(null);
    try {
      const res = await getRetentionQueue(100);
      setQueue(res);
    } catch (err: any) {
      setQueueError(err.message || 'Failed to retrieve the priority queue.');
    } finally {
      setQueueLoading(false);
    }
  };

  useEffect(() => { loadQueue(); }, []);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleGlobalSearch = async () => {
    const term = searchInput.trim();
    if (!term) return;

    setLookupLoading(true);
    setLookupResult(null);
    setLookupError(null);

    try {
      const result = await lookupCustomer(term);
      setLookupResult(result);
    } catch (err: any) {
      setLookupError(err.message || 'Customer lookup failed. Please try again.');
    } finally {
      setLookupLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleGlobalSearch();
  };

  const handleAnalyzeCustomer = (customerData: NonNullable<CustomerLookupResult['customer_data']>) => {
    navigate('/customer-analysis', { state: { customerData } });
  };

  const handleQueueAnalyze = (customer: RetentionCustomer) => {
    navigate('/customer-analysis', { state: { customerData: customer.customer_data } });
  };

  const clearSearch = () => {
    setSearchInput('');
    setLookupResult(null);
    setLookupError(null);
    searchInputRef.current?.focus();
  };

  // Filter queue table rows by the queue-filter input (case-insensitive substring)
  const filteredQueue = queue.filter(c =>
    c.customer_id.toLowerCase().includes(queueFilter.toLowerCase()) ||
    c.key_risk_factor.toLowerCase().includes(queueFilter.toLowerCase())
  );

  const criticalCount = queue.filter(c => c.risk_level === 'Critical').length;
  const highCount = queue.filter(c => c.risk_level === 'High').length;

  if (queueLoading) {
    return (
      <div className="min-h-screen flex bg-[#F7F8FC]">
        <Sidebar />
        <div className="flex-grow p-8">
          <LoadingState message="Calculating customer risk priorities..." />
        </div>
      </div>
    );
  }

  if (queueError) {
    return (
      <div className="min-h-screen flex bg-[#F7F8FC]">
        <Sidebar />
        <div className="flex-grow p-8 flex items-center justify-center">
          <ErrorState message={queueError} onRetry={loadQueue} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F7F8FC]">
      <Sidebar />

      <div className="flex-grow p-8 overflow-y-auto max-h-screen">

        {/* Page header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">RETENTION PRIORITY QUEUE</h2>
            <p className="text-sm text-slate-500 mt-1">
              Top-100 customers ranked by predicted churn probability · Search the full dataset below.
            </p>
          </div>
        </div>

        {/* ── Global customer search ─────────────────────────────────────── */}
        <GlassCard className="mb-8">
          <div className="mb-4">
            <h4 className="text-base font-bold text-slate-800 tracking-tight">Global Customer Lookup</h4>
            <p className="text-xs text-slate-500 mt-1">
              Search all <strong>7,043 customers</strong> in the dataset by Customer ID.
              The queue below shows only the top-100 highest-risk customers.
            </p>
          </div>

          {/* Search row */}
          <div className="flex gap-3">
            <div className="relative flex-grow">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Search size={16} />
              </span>
              <input
                ref={searchInputRef}
                type="text"
                id="global-customer-search"
                placeholder="Enter Customer ID (e.g. 6388-TABGU)"
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-10 py-2.5 text-sm text-slate-700 focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors"
              />
              {searchInput && (
                <button
                  onClick={clearSearch}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                >
                  <X size={15} />
                </button>
              )}
            </div>
            <Button
              variant="primary"
              onClick={handleGlobalSearch}
              disabled={!searchInput.trim() || lookupLoading}
              className="flex items-center gap-2 px-5 whitespace-nowrap"
            >
              {lookupLoading ? <Loader2 size={15} className="animate-spin" /> : <Search size={15} />}
              {lookupLoading ? 'Searching...' : 'Search Dataset'}
            </Button>
          </div>

          {/* Lookup error */}
          {lookupError && (
            <div className="mt-4 flex items-center gap-2 text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3">
              <AlertCircle size={15} className="flex-shrink-0" />
              {lookupError}
            </div>
          )}

          {/* Lookup result panel */}
          {lookupResult && !lookupLoading && (
            <div className="mt-4">
              <LookupPanel
                result={lookupResult}
                onAnalyze={handleAnalyzeCustomer}
                onDismiss={clearSearch}
              />
            </div>
          )}
        </GlassCard>

        {/* ── Priority summary widgets ───────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          <div className="bg-white border border-slate-200/60 p-5 rounded-2xl flex items-center justify-between shadow-[0_4px_20px_rgba(15,23,42,0.01)]">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Queue</span>
              <span className="text-2xl font-black text-slate-800 block mt-1">{queue.length}</span>
            </div>
            <Users2 className="text-indigo-600 w-8 h-8 opacity-80" />
          </div>
          <div className="bg-white border border-slate-200/60 p-5 rounded-2xl flex items-center justify-between shadow-[0_4px_20px_rgba(15,23,42,0.01)] border-l-4 border-l-rose-500">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Critical Risk</span>
              <span className="text-2xl font-black text-rose-600 block mt-1">{criticalCount}</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-rose-50 flex items-center justify-center text-rose-600 font-extrabold text-xs">!</div>
          </div>
          <div className="bg-white border border-slate-200/60 p-5 rounded-2xl flex items-center justify-between shadow-[0_4px_20px_rgba(15,23,42,0.01)] border-l-4 border-l-orange-500">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">High Risk</span>
              <span className="text-2xl font-black text-orange-600 block mt-1">{highCount}</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-orange-50 flex items-center justify-center text-orange-600 font-extrabold text-xs">!</div>
          </div>
        </div>

        {/* ── Priority queue table ───────────────────────────────────────── */}
        <GlassCard>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div>
              <h4 className="text-base font-bold text-slate-800 tracking-tight">Top-100 Priority Queue</h4>
              <p className="text-xs text-slate-400 mt-0.5">Ranked by predicted churn probability · descending</p>
            </div>
            <div className="relative w-full sm:w-64">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Search size={14} />
              </span>
              <input
                type="text"
                placeholder="Filter queue..."
                value={queueFilter}
                onChange={e => setQueueFilter(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-700 focus:outline-none focus:bg-white focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-4 px-4">#</th>
                  <th className="py-4 px-4">Customer ID</th>
                  <th className="py-4 px-4 text-center">Predicted Probability</th>
                  <th className="py-4 px-4">Risk Level</th>
                  <th className="py-4 px-4">Key Risk Factor</th>
                  <th className="py-4 px-4">Retention Strategy</th>
                  <th className="py-4 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-600 font-medium">
                {filteredQueue.length > 0 ? (
                  filteredQueue.map(cust => (
                    <tr
                      key={cust.customer_id}
                      className="hover:bg-slate-50/50 transition-colors duration-150"
                    >
                      <td className="py-4 px-4 text-slate-400 font-bold text-xs">{cust.queue_rank}</td>
                      <td className="py-4 px-4 font-bold text-slate-900 tracking-tight font-mono text-xs">
                        {cust.customer_id}
                      </td>
                      <td className="py-4 px-4 text-center font-black text-slate-800">
                        {(cust.churn_probability * 100).toFixed(1)}%
                      </td>
                      <td className="py-4 px-4">
                        <RiskBadge riskLevel={cust.risk_level} />
                      </td>
                      <td className="py-4 px-4 text-slate-700">{cust.key_risk_factor}</td>
                      <td className="py-4 px-4">
                        <span className="text-xs text-indigo-600 font-semibold bg-indigo-50/60 px-2.5 py-1 rounded-lg">
                          {cust.recommended_action}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <Button
                          variant="ghost"
                          className="text-xs text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50/50 p-2 rounded-lg flex items-center gap-1 ml-auto"
                          onClick={() => handleQueueAnalyze(cust)}
                        >
                          Analyze <ArrowUpRight size={14} />
                        </Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400 text-sm">
                      {queueFilter
                        ? `No queue entries match "${queueFilter}" — use the Global Customer Lookup above to search all 7,043 customers.`
                        : 'No customers in priority queue.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
