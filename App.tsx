import React, { useState, useEffect, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line 
} from 'recharts';
import Layout from './components/Layout';
import KpiCard from './components/KpiCard';
import InsightPanel from './components/InsightPanel';
import { SaleRecord, DashboardMetrics, AIInsight } from './types';
import { parseCSV, aggregateData, prepareAISummary, generateMockCSV } from './utils/dataProcessing';
import { fetchBusinessInsights } from './services/geminiService';

function App() {
  const [rawData, setRawData] = useState<SaleRecord[]>([]);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [simulationDiff, setSimulationDiff] = useState(0); // For "What-if" Price

  // Initial Load with Mock Data
  useEffect(() => {
    const mockCsv = generateMockCSV();
    const parsed = parseCSV(mockCsv);
    setRawData(parsed);
  }, []);

  // Recalculate metrics whenever rawData changes
  useEffect(() => {
    if (rawData.length > 0) {
      const agg = aggregateData(rawData);
      setMetrics(agg);
    }
  }, [rawData]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const parsed = parseCSV(text);
      setRawData(parsed);
      setInsights([]); // Clear old insights on new data
    };
    reader.readAsText(file);
  };

  const handleGenerateInsights = async () => {
    if (!metrics) return;
    setIsAiLoading(true);
    try {
      // 1. Prepare small summary to save tokens
      const summary = prepareAISummary(metrics);
      // 2. Call Gemini
      const aiResults = await fetchBusinessInsights(summary);
      setInsights(aiResults);
    } catch (err) {
      console.error(err);
      alert("Failed to generate insights. Check console.");
    } finally {
      setIsAiLoading(false);
    }
  };

  // Memoized derived state for "What-If" Analysis
  const simulatedMetrics = useMemo(() => {
    if (!metrics || simulationDiff === 0) return metrics;
    
    // Naive simulation: Increase revenue by X%, assume quantity drops slightly by X/2 % (elasticity)
    const elasticity = 0.5;
    const qtyChange = -1 * (simulationDiff / 100) * elasticity; 
    
    const newRevenue = metrics.totalRevenue * (1 + (simulationDiff/100)) * (1 + qtyChange);
    // Cost largely stays same per unit, but total qty changes
    const newTotalCost = (metrics.totalRevenue - metrics.totalProfit) * (1 + qtyChange);
    const newProfit = newRevenue - newTotalCost;
    
    return {
        ...metrics,
        totalRevenue: newRevenue,
        totalProfit: newProfit,
        averageMargin: (newProfit / newRevenue) * 100
    };
  }, [metrics, simulationDiff]);

  if (!metrics) return <div className="p-10 text-center">Loading Data...</div>;

  return (
    <Layout>
      {/* 1. File Upload Area */}
      <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-lg flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h3 className="font-semibold text-indigo-900">Data Source</h3>
          <p className="text-sm text-indigo-700">Currently viewing {rawData.length} sales records.</p>
        </div>
        <div className="flex items-center gap-4">
            <label className="cursor-pointer bg-white text-indigo-600 font-semibold py-2 px-4 border border-indigo-200 rounded shadow-sm hover:bg-indigo-50 transition">
              <span>Upload CSV</span>
              <input type="file" accept=".csv" className="hidden" onChange={handleFileUpload} />
            </label>
            <button 
                onClick={() => {
                    const mock = generateMockCSV(); 
                    setRawData(parseCSV(mock));
                    setInsights([]);
                    setSimulationDiff(0);
                }}
                className="text-sm text-indigo-600 underline"
            >
                Reset to Mock Data
            </button>
        </div>
      </div>

      {/* 2. KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KpiCard 
          title="Total Revenue" 
          value={`$${simulatedMetrics.totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
          subtext={simulationDiff !== 0 ? "Simulated" : "Last 30 Days"}
          trend={simulatedMetrics.totalRevenue > metrics.totalRevenue ? 'up' : 'neutral'}
          icon={<span className="text-2xl">💰</span>}
        />
        <KpiCard 
          title="Gross Profit" 
          value={`$${simulatedMetrics.totalProfit.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
          subtext={simulationDiff !== 0 ? "Simulated" : "Actual"}
           trend={simulatedMetrics.totalProfit > metrics.totalProfit ? 'up' : 'neutral'}
          icon={<span className="text-2xl">📈</span>}
        />
        <KpiCard 
          title="Profit Margin" 
          value={`${simulatedMetrics.averageMargin.toFixed(1)}%`}
          subtext="Target: 40%"
           trend={simulatedMetrics.averageMargin > metrics.averageMargin ? 'up' : 'neutral'}
          icon={<span className="text-2xl">🎯</span>}
        />
        <KpiCard 
          title="Total Orders" 
          value={metrics.totalOrders}
          subtext="Volume"
          icon={<span className="text-2xl">📦</span>}
        />
      </div>

      {/* 3. Main Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Charts */}
        <div className="lg:col-span-2 space-y-8">
            
            {/* Sales Trend Chart */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-slate-800 mb-4">Revenue Trend</h3>
                <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={metrics.salesTrend}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                            <XAxis dataKey="date" tick={{fontSize: 12}} stroke="#94a3b8" />
                            <YAxis tick={{fontSize: 12}} stroke="#94a3b8" />
                            <Tooltip 
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} 
                            />
                            <Legend />
                            <Line type="monotone" dataKey="revenue" stroke="#4f46e5" strokeWidth={3} dot={{r: 4}} activeDot={{r: 6}} name="Revenue" />
                            <Line type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={3} dot={false} name="Profit" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Category Split Chart */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="text-lg font-bold text-slate-800 mb-4">Sales by Category</h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={metrics.categoryMix} layout="vertical" margin={{ left: 20 }}>
                             <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                            <XAxis type="number" hide />
                            <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 12}} stroke="#475569" />
                            <Tooltip cursor={{fill: 'transparent'}} />
                            <Bar dataKey="value" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={20} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* What-If Simulation Control */}
            <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-6 rounded-xl text-white shadow-lg">
                <h3 className="text-lg font-bold mb-2">⚡ What-If Scenario</h3>
                <p className="text-slate-300 text-sm mb-4">Simulate a price change across all products to see impact on Revenue & Profit (assuming 0.5 price elasticity).</p>
                <div className="flex items-center gap-4">
                    <span className="text-sm font-bold w-12">-20%</span>
                    <input 
                        type="range" 
                        min="-20" 
                        max="20" 
                        value={simulationDiff} 
                        onChange={(e) => setSimulationDiff(parseInt(e.target.value))}
                        className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                    />
                    <span className="text-sm font-bold w-12">+20%</span>
                </div>
                <div className="text-center mt-2 font-mono text-indigo-300 font-bold">
                    {simulationDiff > 0 ? '+' : ''}{simulationDiff}% Price Change
                </div>
            </div>
        </div>

        {/* Right Column: AI Insights */}
        <div className="lg:col-span-1 h-full min-h-[500px]">
             <InsightPanel 
                insights={insights} 
                isLoading={isAiLoading} 
                onRefresh={handleGenerateInsights} 
             />
        </div>

      </div>
    </Layout>
  );
}

export default App;