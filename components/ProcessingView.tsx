import React from 'react';
import { Loader2, CheckCircle2, Circle } from 'lucide-react';

interface ProcessingViewProps {
  total: number;
  current: number;
  currentProductName: string;
}

const ProcessingView: React.FC<ProcessingViewProps> = ({ total, current, currentProductName }) => {
  const percentage = Math.round((current / total) * 100);

  return (
    <div className="w-full max-w-2xl mx-auto p-8 bg-white rounded-xl shadow-sm border border-slate-200">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
          Processing with Gemini AI
        </h2>
        <span className="text-sm font-semibold text-slate-500">{current} / {total}</span>
      </div>

      <div className="w-full bg-slate-100 rounded-full h-4 mb-4 overflow-hidden">
        <div 
          className="bg-blue-600 h-4 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${percentage}%` }}
        ></div>
      </div>

      <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
        <p className="text-sm text-slate-500 mb-1">Currently analyzing:</p>
        <p className="text-md font-medium text-slate-800 truncate">
          {currentProductName || "Initializing..."}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <CheckCircle2 className="w-4 h-4 text-green-500" />
          <span>Generating Highlights</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <CheckCircle2 className="w-4 h-4 text-green-500" />
          <span>Formatting Technical Details</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <CheckCircle2 className="w-4 h-4 text-green-500" />
          <span>Classifying Gender/Age</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <CheckCircle2 className="w-4 h-4 text-green-500" />
          <span>Cleaning HTML Descriptions</span>
        </div>
      </div>
    </div>
  );
};

export default ProcessingView;