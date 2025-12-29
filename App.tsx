
import React, { useState, useEffect, useCallback } from 'react';
import DecisionForm from './components/DecisionForm';
import SimulationDisplay from './components/SimulationDisplay';
import { DecisionInput, SimulationResult, HistoryItem } from './types';
import { simulateDecisionImpact } from './geminiService';
import { ICONS } from './constants';

const HISTORY_KEY = 'decisix_simulation_history';

const createEmptyInput = (): DecisionInput => ({
  title: '',
  context: '',
  budget: '',
  timeframe: '',
  objectives: [],
});

const App: React.FC = () => {
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [currentInput, setCurrentInput] = useState<DecisionInput | undefined>(createEmptyInput());
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load history from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(HISTORY_KEY);
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Save history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }, [history]);

  const handleSimulate = async (input: DecisionInput) => {
    setLoading(true);
    setError(null);
    
    // Clear input values immediately when simulation starts
    // Using a fresh object ensures child components detect the change
    setCurrentInput(createEmptyInput());
    
    try {
      const simulation = await simulateDecisionImpact(input);
      setResult(simulation);
      
      // Save to history
      const newItem: HistoryItem = {
        id: Math.random().toString(36).substring(2, 9),
        input: { ...input },
        result: simulation,
        timestamp: Date.now(),
      };
      setHistory(prev => [newItem, ...prev].slice(0, 20)); // Keep last 20
      
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred during simulation.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRestoreHistory = (item: HistoryItem) => {
    setResult(item.result);
    // When restoring, we explicitly set the current input to the historical one
    setCurrentInput({ ...item.input });
    setError(null);
  };

  const handleDeleteHistory = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Global Header */}
      <header className="h-14 border-b border-slate-800 bg-[#020617]/80 backdrop-blur-md sticky top-0 z-50 px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-cyan-500 rounded flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <ICONS.Terminal className="text-white w-5 h-5" />
          </div>
          <h1 className="text-lg font-bold tracking-tight text-slate-100 flex items-center gap-2">
            DECISIX <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400 font-mono">v3.1.2</span>
          </h1>
        </div>
        <div className="hidden md:flex items-center gap-6 text-[11px] font-mono text-slate-500 uppercase tracking-widest">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Engine Active
          </div>
          <div className="flex items-center gap-2">
            <ICONS.Activity className="w-4 h-4" />
            0.4s Latency
          </div>
        </div>
        <div className="flex items-center gap-4">
           <button className="text-slate-400 hover:text-cyan-400 transition-colors">
            <ICONS.Settings className="w-5 h-5" />
           </button>
           <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700"></div>
        </div>
      </header>

      <main className="flex-1 flex flex-col md:flex-row h-[calc(100vh-3.5rem)] overflow-hidden">
        {/* Left Sidebar - Configuration */}
        <aside className="w-full md:w-96 border-r border-slate-800 p-6 overflow-y-auto bg-[#020617] custom-scrollbar">
          <div className="flex items-center gap-2 mb-8">
            <div className="w-1 h-6 bg-cyan-500 rounded-full"></div>
            <h2 className="text-sm font-bold uppercase tracking-[0.3em] text-slate-100">Decision Parameters</h2>
          </div>

          <DecisionForm 
            onSimulate={handleSimulate} 
            isLoading={loading} 
            initialData={currentInput} 
          />

          {error && (
            <div className="mt-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded text-rose-400 text-xs leading-relaxed font-mono">
              <span className="font-bold uppercase block mb-1">Engine Error_</span>
              {error}
            </div>
          )}

          <div className="mt-10 pt-10 border-t border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Historical Runs</h3>
              {history.length > 0 && (
                <button 
                  onClick={() => { if(confirm('Clear all history?')) setHistory([]); }}
                  className="text-[9px] text-slate-600 hover:text-rose-400 font-bold uppercase tracking-tighter"
                >
                  Clear All
                </button>
              )}
            </div>
            <div className="space-y-3">
              {history.length === 0 ? (
                <div className="text-[10px] text-slate-600 font-mono italic p-3 text-center border border-dashed border-slate-800 rounded">
                  No local records found
                </div>
              ) : (
                history.map((item) => (
                  <div 
                    key={item.id} 
                    onClick={() => handleRestoreHistory(item)}
                    className="group relative p-3 rounded bg-slate-900/50 border border-slate-800 hover:border-slate-700 cursor-pointer transition-all hover:translate-x-1"
                  >
                    <div className="flex justify-between items-start mb-1">
                      <div className="text-[10px] text-slate-500 font-mono">
                        {new Date(item.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                      </div>
                      <button 
                        onClick={(e) => handleDeleteHistory(e, item.id)}
                        className="text-slate-600 hover:text-rose-400 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                      </button>
                    </div>
                    <div className="text-xs font-bold text-slate-300 group-hover:text-cyan-400 truncate pr-4">
                      {item.input.title}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>

        {/* Right - Simulation Output */}
        <section className="flex-1 bg-[#020617] p-8 overflow-y-auto custom-scrollbar relative">
          {!result && !loading ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto">
              <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center mb-6 border border-slate-800 relative overflow-hidden">
                <ICONS.BarChart className="text-slate-700 w-10 h-10" />
                <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/10 to-transparent"></div>
              </div>
              <h2 className="text-2xl font-bold text-slate-100 mb-4 tracking-tight">Awaiting Neural Projection</h2>
              <p className="text-slate-500 text-sm leading-relaxed">
                Configure your business decision on the left and click "Initiate Simulation" to generate a multi-scenario impact analysis powered by our advanced predictive models.
              </p>
              <div className="grid grid-cols-2 gap-4 mt-8 w-full opacity-40">
                <div className="h-24 bg-slate-900 border border-slate-800 rounded-lg"></div>
                <div className="h-24 bg-slate-900 border border-slate-800 rounded-lg"></div>
              </div>
            </div>
          ) : loading ? (
             <div className="h-full flex flex-col items-center justify-center">
                <div className="relative">
                  <div className="w-24 h-24 border-b-4 border-cyan-500 rounded-full animate-spin"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <ICONS.Activity className="text-cyan-500 animate-pulse w-8 h-8" />
                  </div>
                </div>
                <div className="mt-8 text-center">
                  <div className="text-cyan-400 font-mono text-sm mb-2 animate-pulse tracking-widest uppercase">Processing Dimensions...</div>
                  <div className="text-slate-500 text-[10px] font-mono uppercase tracking-[0.2em]">Calculating risk coefficients and market variances</div>
                </div>
             </div>
          ) : (
            result && <SimulationDisplay result={result} />
          )}
        </section>
      </main>

      {/* Footer / Status Ticker */}
      <footer className="h-8 border-t border-slate-800 bg-[#020617] px-6 flex items-center gap-8 overflow-hidden whitespace-nowrap">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase text-slate-500">Live Insights:</span>
        </div>
        <div className="flex gap-12 text-[10px] font-mono animate-ticker">
           <span className="text-emerald-400">NASDAQ: +1.2%</span>
           <span className="text-rose-400">BTC/USD: -0.4%</span>
           <span className="text-slate-400">VOLATILITY INDEX: 14.2 (STABLE)</span>
           <span className="text-cyan-400">PREDICTIVE ACCURACY: 98.4%</span>
           <span className="text-emerald-400">SYSTEM HEALTH: NOMINAL</span>
           <span className="text-slate-400">GLOBAL INFLATION ADJ: +0.2%</span>
           <span className="text-cyan-400">HISTORY CAPACITY: {history.length}/20</span>
        </div>
      </footer>

      <style>{`
        @keyframes ticker {
          0% { transform: translateX(100%); }
          100% { transform: translateX(-100%); }
        }
        .animate-ticker {
          animation: ticker 30s linear infinite;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #020617;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #1e293b;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #334155;
        }
      `}</style>
    </div>
  );
};

export default App;
