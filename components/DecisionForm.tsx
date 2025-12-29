
import React, { useState, useEffect } from 'react';
import { DecisionInput } from '../types';
import { ICONS } from '../constants';

interface DecisionFormProps {
  onSimulate: (input: DecisionInput) => void;
  isLoading: boolean;
  initialData?: DecisionInput;
}

const EMPTY_TEMPLATE: DecisionInput = {
  title: '',
  context: '',
  budget: '',
  timeframe: '',
  objectives: [],
};

const DecisionForm: React.FC<DecisionFormProps> = ({ onSimulate, isLoading, initialData }) => {
  // Local form state
  const [formData, setFormData] = useState<DecisionInput>(initialData || EMPTY_TEMPLATE);

  // Sync internal state if initialData changes (e.g., when restoring from history or resetting)
  useEffect(() => {
    if (initialData !== undefined) {
      setFormData({ ...initialData });
    }
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;
    
    // Capture data to send to parent
    const submissionData = { ...formData };
    
    // Trigger simulation
    onSimulate(submissionData);
    
    // Immediately clear local form state so user can type again
    setFormData(EMPTY_TEMPLATE);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5 tracking-widest">Decision Title</label>
          <input
            type="text"
            required
            className="w-full bg-[#1e293b] border border-slate-700 rounded-md px-4 py-2.5 text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. AI Integration Project"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5 tracking-widest">Business Context</label>
          <textarea
            required
            className="w-full bg-[#1e293b] border border-slate-700 rounded-md px-4 py-2.5 text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 min-h-[100px] transition-all"
            value={formData.context}
            onChange={(e) => setFormData({ ...formData, context: e.target.value })}
            placeholder="Describe the problem or opportunity..."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5 tracking-widest">Budget Allocation</label>
            <input
              type="text"
              required
              className="w-full bg-[#1e293b] border border-slate-700 rounded-md px-4 py-2.5 text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all"
              value={formData.budget}
              onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
              placeholder="$0.00"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5 tracking-widest">Target Timeframe</label>
            <input
              type="text"
              required
              className="w-full bg-[#1e293b] border border-slate-700 rounded-md px-4 py-2.5 text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all"
              value={formData.timeframe}
              onChange={(e) => setFormData({ ...formData, timeframe: e.target.value })}
              placeholder="e.g. 12 months"
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className={`w-full group relative overflow-hidden flex items-center justify-center gap-2 px-6 py-4 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white font-bold transition-all shadow-lg shadow-cyan-900/20 ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
      >
        <span className="relative z-10 flex items-center gap-2">
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              RUNNING SIMULATION...
            </>
          ) : (
            <>
              <ICONS.Activity className="w-5 h-5" />
              INITIATE SIMULATION
            </>
          )}
        </span>
        <div className="absolute inset-0 translate-y-full group-hover:translate-y-0 bg-gradient-to-t from-cyan-400/20 to-transparent transition-transform duration-300"></div>
      </button>

      <div className="text-[10px] text-slate-500 font-mono uppercase text-center">
        Powered by Decisix Neural Engine v3.1
      </div>
    </form>
  );
};

export default DecisionForm;
