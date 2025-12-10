import React from 'react';
import { AIInsight, InsightType } from '../types';

interface InsightPanelProps {
  insights: AIInsight[];
  isLoading: boolean;
  onRefresh: () => void;
}

const InsightPanel: React.FC<InsightPanelProps> = ({ insights, isLoading, onRefresh }) => {
  const getTypeColor = (type: InsightType) => {
    switch (type) {
      case InsightType.ANOMALY: return 'bg-rose-50 border-rose-200 text-rose-800';
      case InsightType.TREND: return 'bg-blue-50 border-blue-200 text-blue-800';
      case InsightType.STRATEGY: return 'bg-purple-50 border-purple-200 text-purple-800';
      default: return 'bg-slate-50 border-slate-200 text-slate-800';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center space-x-2">
            <span className="text-xl">✨</span>
            <h3 className="text-lg font-bold text-slate-800">AI Analyst Insights</h3>
        </div>
        <button 
          onClick={onRefresh}
          disabled={isLoading}
          className="text-sm px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition disabled:opacity-50 flex items-center"
        >
          {isLoading ? (
             <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
               <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
               <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
             </svg>
          ) : 'Generate Insights'}
        </button>
      </div>

      <div className="space-y-4 flex-1 overflow-y-auto pr-2">
        {insights.length === 0 && !isLoading ? (
          <div className="text-center py-10 text-slate-400">
            <p>No insights generated yet.</p>
            <p className="text-sm">Click the button to analyze your data.</p>
          </div>
        ) : null}

        {insights.map((insight, idx) => (
          <div key={idx} className={`p-4 rounded-lg border ${getTypeColor(insight.type)}`}>
            <div className="flex justify-between items-start">
                <span className="text-xs font-bold uppercase tracking-wider opacity-70 mb-1 block">{insight.type}</span>
                <span className="text-xs font-semibold bg-white/50 px-2 py-0.5 rounded">Impact: {insight.impactScore}/10</span>
            </div>
            <h4 className="font-bold text-lg mb-1">{insight.title}</h4>
            <p className="text-sm opacity-90 mb-3 leading-relaxed">{insight.description}</p>
            <div className="flex items-start bg-white/40 p-3 rounded text-sm">
                <span className="mr-2">💡</span>
                <p className="font-medium italic">"{insight.actionableStep}"</p>
            </div>
          </div>
        ))}
        
        {isLoading && (
            <div className="space-y-4 animate-pulse">
                <div className="h-32 bg-slate-100 rounded-lg"></div>
                <div className="h-32 bg-slate-100 rounded-lg"></div>
            </div>
        )}
      </div>
    </div>
  );
};

export default InsightPanel;