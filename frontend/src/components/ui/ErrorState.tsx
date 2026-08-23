import React from 'react';
import { GlassCard } from './GlassCard';
import { Button } from './Button';
import { AlertCircle } from 'lucide-react';

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({ message, onRetry }) => {
  return (
    <GlassCard className="flex flex-col items-center justify-center p-8 text-center border-rose-200/50 bg-rose-50/20">
      <AlertCircle className="text-rose-500 w-10 h-10 mb-3" />
      <h4 className="text-base font-bold text-slate-800 tracking-tight">API Connection Issue</h4>
      <p className="text-sm text-slate-600 max-w-md mt-2 leading-relaxed">{message}</p>
      {onRetry && (
        <Button variant="secondary" className="mt-5 border border-slate-200" onClick={onRetry}>
          Try Reconnecting
        </Button>
      )}
    </GlassCard>
  );
};
