
import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';
import { SimulationResult, ScenarioDetail, RiskItem } from '../types';
import { ICONS } from '../constants';

interface SimulationDisplayProps {
  result: SimulationResult;
}

const getRiskColorFromValue = (value: number) => {
  if (value <= 30) return '#fbbf24'; 
  if (value <= 65) return '#f97316'; 
  return '#ef4444'; 
};

const getLevelBadge = (level: 'Low' | 'Medium' | 'High', label: string) => {
  const styles = {
    Low: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    Medium: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    High: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  };
  return (
    <div className={`flex flex-col items-center justify-center px-3 py-1.5 rounded-lg border ${styles[level]} min-w-[70px]`}>
      <span className="text-[7px] font-black uppercase tracking-widest opacity-60 mb-0.5">{label}</span>
      <span className="text-[10px] font-black uppercase">{level}</span>
    </div>
  );
};

const SectionHeader = ({ num, title, icon: Icon }: { num: string, title: string, icon?: any }) => (
  <div className="flex items-center gap-3 mb-6 border-b border-slate-800 pb-3">
    <div className="text-[10px] font-mono text-cyan-500 bg-cyan-500/10 px-2 py-1 rounded border border-cyan-500/20 shadow-[0_0_10px_rgba(34,211,238,0.1)]">
      {num}
    </div>
    <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-300 flex items-center gap-2">
      {Icon && <Icon className="w-4 h-4 text-cyan-500" />}
      {title}
    </h3>
  </div>
);

const CustomRadarDot = (props: any) => {
  const { cx, cy, payload, value } = props;
  if (payload.subject === 'Risk Exposure') {
    const color = getRiskColorFromValue(value);
    const radius = 6 + (value / 12);
    return (
      <g>
        <circle cx={cx} cy={cy} r={radius + 12} fill={color} fillOpacity={0.1} className={value > 65 ? "animate-pulse" : ""} />
        <circle cx={cx} cy={cy} r={radius + 6} fill={color} fillOpacity={0.2} className={value > 40 ? "animate-pulse" : ""} />
        <circle cx={cx} cy={cy} r={radius} fill={color} stroke={value > 60 ? "#ffffff" : "transparent"} strokeWidth={2} className="drop-shadow-[0_0_12px_rgba(0,0,0,0.6)]" />
        {value > 75 && <circle cx={cx} cy={cy} r={2} fill="#ffffff" />}
      </g>
    );
  }
  return <circle cx={cx} cy={cy} r={4} fill="#22d3ee" stroke="#020617" strokeWidth={1} />;
};

const SimulationDisplay: React.FC<SimulationDisplayProps> = ({ result }) => {
  const radarData = [
    { subject: 'Profit', Likely: result.scenarios.likelyCase.metrics.profit },
    { subject: 'Growth', Likely: result.scenarios.likelyCase.metrics.growth },
    { subject: 'Risk Exposure', Likely: result.scenarios.likelyCase.metrics.risk },
    { subject: 'Moat Impact', Likely: result.scenarios.likelyCase.metrics.moatImpact },
    { subject: 'Efficiency', Likely: 100 - result.scenarios.likelyCase.metrics.cost },
  ];

  const outcomes = [
    { key: 'bestCase', label: 'Aggressive Upside', color: 'emerald', data: result.scenarios.bestCase },
    { key: 'likelyCase', label: 'Likely Baseline', color: 'cyan', data: result.scenarios.likelyCase },
    { key: 'worstCase', label: 'Structural Downside', color: 'rose', data: result.scenarios.worstCase },
  ];

  const handleExportCSV = () => {
    const s = result.scenarios;
    const rows = [
      ['Strategic Simulation Report', result.decisionName],
      ['Date', new Date().toLocaleDateString()],
      [''],
      ['KPI Comparison', 'Aggressive Upside', 'Likely Baseline', 'Structural Downside'],
      ['Profit Change (%)', s.bestCase.metrics.profit, s.likelyCase.metrics.profit, s.worstCase.metrics.profit],
      ['Growth Accretion (%)', s.bestCase.metrics.growth, s.likelyCase.metrics.growth, s.worstCase.metrics.growth],
      ['Risk Exposure Index', s.bestCase.metrics.risk, s.likelyCase.metrics.risk, s.worstCase.metrics.risk],
      ['Operational Overhead (%)', s.bestCase.metrics.cost, s.likelyCase.metrics.cost, s.worstCase.metrics.cost],
      ['Defensive Moat Impact (%)', s.bestCase.metrics.moatImpact, s.likelyCase.metrics.moatImpact, s.worstCase.metrics.moatImpact],
      [''],
      ['Strategic Rationale'],
      ['Rationale', result.recommendation.rationale],
      ['Opportunity Cost', result.strategicRationale.opportunityCost],
      ['Long Term Implications', result.strategicTradeOffs.longTermImplications]
    ];

    const csvContent = rows.map(e => e.map(cell => {
      const stringCell = cell === undefined || cell === null ? "" : String(cell);
      return `"${stringCell.replace(/"/g, '""')}"`;
    }).join(",")).join("\n");
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `decisix_report_${result.decisionName.toLowerCase().replace(/\s+/g, '_')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-16 pb-32 max-w-7xl mx-auto animate-in fade-in duration-1000">
      {/* 01 EXECUTIVE SUMMARY */}
      <section className="bg-slate-900/60 border border-slate-800 rounded-2xl p-10 backdrop-blur-xl relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 flex items-center">
          <button 
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-4 py-6 font-mono text-[10px] text-cyan-400 uppercase tracking-widest bg-cyan-500/5 hover:bg-cyan-500/10 border-l border-b border-slate-700 transition-colors group"
          >
            <ICONS.Download className="w-3 h-3 group-hover:-translate-y-0.5 transition-transform" />
            Export CSV
          </button>
          <div className="p-6 font-mono text-[10px] text-slate-500 uppercase tracking-widest bg-slate-800/50 rounded-bl-xl border-l border-b border-slate-700">
            BOARD-DEBRIEF: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </div>
        <div className="mt-4">
          <SectionHeader num="01" title="Strategic Executive Summary" icon={ICONS.Shield} />
        </div>
        <div className="prose prose-invert max-w-5xl">
          <p className="text-2xl font-light text-slate-100 leading-relaxed tracking-tight whitespace-pre-line border-l-2 border-cyan-500/50 pl-8 mb-8">
            {result.executiveSummary}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-slate-950/40 p-6 rounded-2xl border border-white/5">
             <div className="space-y-2">
                <span className="text-[10px] font-black text-cyan-500 uppercase tracking-widest">Opportunity Cost Analysis</span>
                <p className="text-sm text-slate-400 leading-relaxed italic">{result.strategicRationale.opportunityCost}</p>
             </div>
             <div className="space-y-2">
                <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Long-Term Implications</span>
                <p className="text-sm text-slate-400 leading-relaxed italic">{result.strategicTradeOffs.longTermImplications}</p>
             </div>
          </div>
        </div>
      </section>

      {/* 01.5 QUANTITATIVE OUTCOME MATRIX */}
      <section className="space-y-10">
        <div>
          <SectionHeader num="01.5" title="Quantitative Outcome Matrix" icon={ICONS.Activity} />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {outcomes.map((outcome) => (
              <div key={outcome.key} className={`bg-slate-900/40 border rounded-2xl p-6 relative overflow-hidden group hover:bg-slate-900/60 transition-all border-${outcome.color}-500/20`}>
                <div className={`absolute top-0 right-0 w-24 h-24 bg-${outcome.color}-500/5 rounded-bl-full -mr-8 -mt-8`}></div>
                
                <div className="mb-6">
                  <span className={`text-[10px] font-black uppercase tracking-[0.2em] mb-1 block text-${outcome.color}-400`}>
                    {outcome.label}
                  </span>
                  <h4 className="text-lg font-bold text-slate-100 truncate">{outcome.data.name}</h4>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-end border-b border-slate-800 pb-3">
                    <div className="space-y-1">
                      <span className="text-[9px] font-bold text-slate-500 uppercase">Profit Change</span>
                      <div className={`text-2xl font-mono font-black ${outcome.data.metrics.profit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {outcome.data.metrics.profit > 0 ? '+' : ''}{outcome.data.metrics.profit}%
                      </div>
                    </div>
                    <div className="text-right space-y-1">
                      <span className="text-[9px] font-bold text-slate-500 uppercase">Risk Level</span>
                      <div className={`text-sm font-bold uppercase ${
                        outcome.data.metrics.risk > 60 ? 'text-rose-400' : outcome.data.metrics.risk > 30 ? 'text-amber-400' : 'text-emerald-400'
                      }`}>
                        {outcome.data.metrics.risk}% Index
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <span className="text-[8px] font-bold text-slate-600 uppercase">Growth Velocity</span>
                      <div className="text-sm font-bold text-slate-200">+{outcome.data.metrics.growth}%</div>
                    </div>
                    <div className="space-y-1 text-right">
                      <span className="text-[8px] font-bold text-slate-600 uppercase">Strategic Moat</span>
                      <div className="text-sm font-bold text-cyan-400">+{outcome.data.metrics.moatImpact}%</div>
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                   <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-2">Primary Next Step</span>
                   <p className="text-[11px] text-slate-300 leading-relaxed font-medium bg-slate-950/30 p-3 rounded-xl border border-white/5">
                      {outcome.data.bestNextStep}
                   </p>
                </div>

                <div className={`mt-6 pt-4 border-t border-slate-800/50 flex items-center justify-between text-[10px] text-slate-500 uppercase font-mono`}>
                  <span>Prob: {outcome.key === 'likelyCase' ? 'High' : 'Variable'}</span>
                  <span className={`px-2 py-0.5 rounded bg-${outcome.color}-500/10 text-${outcome.color}-400 border border-${outcome.color}-500/20`}>
                    Vector_0{outcome.key === 'bestCase' ? 1 : outcome.key === 'likelyCase' ? 2 : 3}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 01.6 COMPARATIVE SCENARIO LEDGER */}
        <div className="bg-slate-900/20 border border-slate-800 rounded-3xl overflow-hidden p-8">
          <SectionHeader num="01.6" title="Comparative Scenario Ledger" icon={ICONS.BarChart} />
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-[10px] text-slate-500 uppercase tracking-widest font-black border-b border-slate-800">
                  <th className="py-4 font-black">Performance KPI</th>
                  <th className="py-4 text-emerald-400">Aggressive Upside</th>
                  <th className="py-4 text-cyan-400">Likely Baseline</th>
                  <th className="py-4 text-rose-400">Structural Downside</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                <tr className="hover:bg-slate-800/10 transition-colors">
                  <td className="py-5 text-xs font-bold text-slate-300">Net Profit Velocity</td>
                  <td className="py-5 text-sm font-mono font-bold text-emerald-400">+{result.scenarios.bestCase.metrics.profit}%</td>
                  <td className="py-5 text-sm font-mono font-bold text-cyan-400">+{result.scenarios.likelyCase.metrics.profit}%</td>
                  <td className="py-5 text-sm font-mono font-bold text-rose-500">{result.scenarios.worstCase.metrics.profit}%</td>
                </tr>
                <tr className="hover:bg-slate-800/10 transition-colors">
                  <td className="py-5 text-xs font-bold text-slate-300">Growth Accretion</td>
                  <td className="py-5 text-sm font-mono font-bold text-slate-200">+{result.scenarios.bestCase.metrics.growth}%</td>
                  <td className="py-5 text-sm font-mono font-bold text-slate-200">+{result.scenarios.likelyCase.metrics.growth}%</td>
                  <td className="py-5 text-sm font-mono font-bold text-slate-400">+{result.scenarios.worstCase.metrics.growth}%</td>
                </tr>
                <tr className="hover:bg-slate-800/10 transition-colors border-t border-slate-800/60">
                  <td className="py-5 text-xs font-black uppercase text-cyan-500">Reversibility Index</td>
                  <td className="py-5 text-[10px] text-slate-400 leading-tight italic max-w-xs">{result.scenarios.bestCase.reversibility}</td>
                  <td className="py-5 text-[10px] text-slate-400 leading-tight italic max-w-xs">{result.scenarios.likelyCase.reversibility}</td>
                  <td className="py-5 text-[10px] text-slate-400 leading-tight italic max-w-xs">{result.scenarios.worstCase.reversibility}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 10 IMPLEMENTATION ROADMAP */}
      <section className="bg-slate-900/40 border border-slate-800 rounded-[2rem] p-10">
         <SectionHeader num="10" title="High-Fidelity Implementation Roadmap" icon={ICONS.Settings} />
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6 mt-8">
            {result.implementationRoadmap.map((p, i) => (
              <div key={i} className="bg-slate-950/40 border border-slate-800 p-6 rounded-2xl relative group">
                <div className="absolute top-0 left-0 w-1 h-full bg-cyan-500/20 group-hover:bg-cyan-500 transition-colors rounded-l-2xl"></div>
                <div className="flex justify-between items-start mb-4">
                   <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Phase 0{i+1}</span>
                   <span className="text-[10px] font-mono text-cyan-400 bg-cyan-400/10 px-2 py-0.5 rounded">{p.duration}</span>
                </div>
                <h4 className="text-sm font-bold text-slate-100 mb-4 h-10 line-clamp-2">{p.phase}</h4>
                <div className="space-y-4">
                   <div>
                      <span className="text-[8px] font-black text-slate-600 uppercase block mb-2">Critical Path</span>
                      <ul className="space-y-1">
                         {p.criticalPath.map((item, idx) => (
                           <li key={idx} className="text-[10px] text-slate-400 flex items-start gap-2">
                             <span className="text-cyan-500 mt-1">•</span> {item}
                           </li>
                         ))}
                      </ul>
                   </div>
                   <div className="pt-4 border-t border-slate-800/50">
                      <span className="text-[8px] font-black text-slate-600 uppercase block mb-1">Resource Req.</span>
                      <p className="text-[10px] text-slate-400 leading-relaxed italic">{p.resourceRequirement}</p>
                   </div>
                </div>
              </div>
            ))}
         </div>
      </section>

      {/* 03 FISCAL PROJECTIONS & CEO VERDICT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-10">
          <div className="bg-[#0f172a] border border-slate-800 p-8 rounded-2xl shadow-2xl relative overflow-hidden">
             <SectionHeader num="03" title="Fiscal Variance Forecast" icon={ICONS.BarChart} />
             <div className="h-[400px] mt-8">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={result.dataPoints}>
                  <defs>
                    <linearGradient id="colorBest" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorLikely" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorWorst" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.05}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} opacity={0.5} />
                  <XAxis dataKey="month" stroke="#475569" fontSize={11} tickLine={false} axisLine={false} tick={{fill: '#94a3b8'}} />
                  <YAxis stroke="#475569" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} tick={{fill: '#94a3b8'}} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px', fontSize: '12px' }}
                    itemStyle={{ fontWeight: 'bold' }}
                    cursor={{ stroke: '#334155', strokeWidth: 1 }}
                  />
                  <Area type="monotone" name="Aggressive Upside" dataKey="best" stroke="#10b981" fillOpacity={1} fill="url(#colorBest)" strokeWidth={3} />
                  <Area type="monotone" name="Core Baseline" dataKey="likely" stroke="#22d3ee" fillOpacity={1} fill="url(#colorLikely)" strokeWidth={3} />
                  <Area type="monotone" name="Structural Downside" dataKey="worst" stroke="#ef4444" fillOpacity={1} fill="url(#colorWorst)" strokeDasharray="8 4" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
             </div>
          </div>

          {/* 11 MONITORING SCORECARD */}
          <div className="bg-slate-900/40 border border-slate-800 p-8 rounded-2xl">
             <SectionHeader num="11" title="Post-Execution KPI Scorecard" icon={ICONS.Activity} />
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                {result.monitoringScorecard.map((item, i) => (
                  <div key={i} className="bg-slate-950/40 border border-white/5 p-5 rounded-xl flex justify-between items-center group">
                     <div className="space-y-1">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{item.metric}</span>
                        <div className="flex items-center gap-3">
                           <span className="text-xs font-mono text-slate-400">Bench: {item.benchmark}</span>
                           <span className="text-sm font-bold text-cyan-400">Target: {item.target}</span>
                        </div>
                        <p className="text-[10px] text-slate-500 italic mt-2">{item.monitoringMethod}</p>
                     </div>
                     <div className="w-10 h-10 rounded-full border border-cyan-500/20 flex items-center justify-center bg-cyan-500/5 group-hover:bg-cyan-500 group-hover:text-white transition-all text-cyan-500">
                        <ICONS.TrendingUp className="w-5 h-5" />
                     </div>
                  </div>
                ))}
             </div>
          </div>
        </div>

        {/* CEO Verdict Sidebar */}
        <div className="lg:col-span-4 space-y-10">
          <div className={`p-10 rounded-[2.5rem] border-2 shadow-[0_0_80px_rgba(0,0,0,0.5)] transition-all overflow-hidden relative
            ${result.recommendation.type === 'SAFE' ? 'border-emerald-500/40 bg-emerald-500/5' : 
              result.recommendation.type === 'RISKY' ? 'border-amber-500/40 bg-amber-500/5' : 
              'border-rose-500/40 bg-rose-500/5'}`}>
            <SectionHeader num="09" title="CEO Verdict" />
            <div className={`text-6xl font-black mb-2 tracking-tighter uppercase leading-none
              ${result.recommendation.type === 'SAFE' ? 'text-emerald-400' : 
                result.recommendation.type === 'RISKY' ? 'text-amber-400' : 
                'text-rose-500'}`}>
              {result.recommendation.type}
            </div>
            <div className="mb-8 flex items-center gap-2">
               <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest">Classification: </span>
               <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded border ${
                 result.recommendation.type === 'SAFE' ? 'border-emerald-500/30 text-emerald-500 bg-emerald-500/5' :
                 result.recommendation.type === 'RISKY' ? 'border-amber-500/30 text-amber-500 bg-amber-500/5' :
                 'border-rose-500/30 text-rose-500 bg-rose-500/5'
               }`}>
                 Risk Threshold Alignment ✓
               </span>
            </div>

            <div className="space-y-6 relative z-10">
              {/* ACTION BLOCK */}
              <div className="bg-slate-900/60 p-6 rounded-3xl border border-white/5 shadow-inner">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] block mb-3">Proposed Strategic Action</span>
                <p className="text-xl font-bold text-slate-100 leading-tight">{result.recommendation.action}</p>
              </div>

              {/* RATIONALE BLOCK - ENHANCED FOR PROMINENCE & DISCIPLINE */}
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500/30 to-teal-500/30 rounded-[2rem] blur-md opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
                <div className="relative bg-[#020617] p-8 rounded-[2rem] border border-white/10 shadow-2xl overflow-hidden">
                  <div className="absolute top-0 right-0 p-4">
                    <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-ping"></div>
                  </div>
                  
                  <div className="flex items-center gap-2 mb-4">
                    <ICONS.Terminal className="w-4 h-4 text-cyan-500" />
                    <span className="text-[11px] font-black text-slate-100 uppercase tracking-[0.2em]">Disciplined Strategy Rationale</span>
                  </div>
                  
                  <div className="space-y-4">
                    <p className="text-sm leading-relaxed text-slate-100 font-bold border-l-4 border-cyan-500/80 pl-4 py-1">
                      {result.recommendation.rationale}
                    </p>
                    
                    <div className="bg-slate-900/50 p-4 rounded-xl border border-white/5">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Risk vs Reward Intelligence</span>
                      </div>
                      <p className="text-[10px] text-slate-400 italic leading-relaxed">
                        Logic: Analysis based on a {result.scenarios.likelyCase.metrics.profit}% likely upside against a {result.scenarios.worstCase.metrics.risk}% downside risk ceiling. Recommendation represents the most efficient use of current capital reserves.
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-800 flex justify-between items-center text-[9px] font-mono text-slate-500">
                    <div className="flex items-center gap-2">
                      <span className="w-1 h-1 rounded-full bg-emerald-500"></span>
                      Data Linked
                    </div>
                    <span>Decision ID: DX-{Math.floor(Math.random()*10000)}</span>
                  </div>
                </div>
              </div>

              {/* NEXT STEPS */}
              <div className="space-y-4">
                <span className="text-[10px] font-black text-slate-100 uppercase tracking-widest block">Immediate Execution Protocol</span>
                <ul className="space-y-2">
                   {result.recommendation.immediateNextSteps.map((step, idx) => (
                     <li key={idx} className="text-xs text-slate-300 flex items-start gap-3 bg-slate-950/50 p-3 rounded-xl border border-white/5 hover:border-cyan-500/30 transition-colors">
                        <span className="bg-cyan-500 text-white w-5 h-5 flex items-center justify-center rounded-full text-[10px] shrink-0 shadow-[0_0_10px_rgba(34,211,238,0.4)]">{idx+1}</span>
                        {step}
                     </li>
                   ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Radar Chart */}
          <div className="bg-slate-900/30 border border-slate-800 p-8 rounded-2xl">
            <SectionHeader num="05" title="Decision Surface Index" icon={ICONS.Activity} />
            <div className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#1e293b" />
                  <PolarAngleAxis dataKey="subject" tick={{fill: '#64748b', fontSize: 10, fontWeight: 700}} />
                  <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar name="Index" dataKey="Likely" stroke="#22d3ee" fill="#22d3ee" fillOpacity={0.1} dot={<CustomRadarDot />} strokeWidth={3} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* 04 SCENARIO DRILLDOWN */}
      <section className="space-y-12">
        <SectionHeader num="04" title="Scenario Analysis" icon={ICONS.Terminal} />
        <div className="grid grid-cols-1 gap-12">
           {[result.scenarios.bestCase, result.scenarios.likelyCase, result.scenarios.worstCase].map((s, idx) => {
             const type = idx === 0 ? 'Aggressive' : idx === 1 ? 'Baseline' : 'Downside';
             const colors = idx === 0 ? 'text-emerald-400 border-emerald-500/20' : idx === 1 ? 'text-cyan-400 border-cyan-500/20' : 'text-rose-400 border-rose-500/20';
             return (
               <div key={idx} className={`bg-slate-900/40 border ${colors} rounded-[2rem] p-10 relative overflow-hidden group`}>
                 <div className="flex flex-col lg:flex-row gap-12">
                   <div className="lg:w-1/3 space-y-6">
                     <span className={`text-[12px] font-black uppercase tracking-[0.4em] ${colors}`}>{type} Vector</span>
                     <h4 className="text-3xl font-black text-slate-100 tracking-tighter">{s.name}</h4>
                     <p className="text-sm text-slate-400 leading-relaxed italic">"{s.description}"</p>
                     
                     {/* EARLY INDICATORS */}
                     {s.earlyIndicators && s.earlyIndicators.length > 0 && (
                       <div className="space-y-3 mt-4">
                          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Early Trigger Signals</span>
                          <div className="flex flex-wrap gap-2">
                            {s.earlyIndicators.map((ind, i) => (
                              <span key={i} className="text-[9px] bg-slate-950 border border-slate-800 px-2 py-1 rounded text-slate-400">{ind}</span>
                            ))}
                          </div>
                       </div>
                     )}
                   </div>
                   
                   <div className="lg:w-2/3 grid grid-cols-1 md:grid-cols-2 gap-8 border-l border-slate-800/50 pl-10">
                      <div className="space-y-4">
                        <span className="text-[10px] font-black text-slate-100 uppercase tracking-widest flex items-center gap-2">
                          <ICONS.Activity className="w-3 h-3" /> Competitive Response
                        </span>
                        <p className="text-sm text-slate-400 leading-relaxed">{s.competitiveResponse}</p>
                      </div>
                      <div className="space-y-4">
                        <span className="text-[10px] font-black text-slate-100 uppercase tracking-widest flex items-center gap-2">
                          <ICONS.Shield className="w-3 h-3" /> Defensive Strategy
                        </span>
                        <p className="text-sm text-slate-400 leading-relaxed">{s.moatImpactDescription}</p>
                      </div>
                      
                      {/* SECONDARY EFFECTS */}
                      {s.secondaryEffects && s.secondaryEffects.length > 0 && (
                        <div className="md:col-span-2 pt-6 border-t border-slate-800/50 space-y-3">
                           <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Secondary & Tertiary Cascades</span>
                           <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {s.secondaryEffects.map((eff, i) => (
                                <li key={i} className="text-[11px] text-slate-400 flex items-center gap-2">
                                   <div className="w-1 h-1 rounded-full bg-cyan-500"></div> {eff}
                                </li>
                              ))}
                           </ul>
                        </div>
                      )}
                   </div>
                 </div>
               </div>
             )
           })}
        </div>
      </section>

      {/* 08 PRIMARY STRATEGIC RISKS & CONTAINMENT */}
      <section className="bg-slate-950/40 border border-slate-800 rounded-[2.5rem] p-12 shadow-2xl">
        <SectionHeader num="08" title="Primary Strategic Risks & Containment" icon={ICONS.Shield} />
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 mt-12">
          {result.riskAssessment.map((risk, i) => (
            <div key={i} className="bg-slate-900/60 border border-slate-800 p-8 rounded-3xl hover:border-slate-700 transition-all flex flex-col h-full group relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <ICONS.Shield className="w-20 h-20" />
              </div>
              <div className="flex items-center gap-3 mb-6">
                <div className={`w-1 h-6 rounded-full ${risk.severity === 'High' ? 'bg-rose-500' : 'bg-amber-500'}`}></div>
                <div className="space-y-1">
                  <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em]">{risk.type} CATEGORY</span>
                  <h4 className="text-sm font-bold text-slate-100 uppercase">{risk.description.split(':')[0]}</h4>
                </div>
              </div>

              <div className="flex gap-2 mb-8">
                {getLevelBadge(risk.probability, 'Probability')}
                {getLevelBadge(risk.severity, 'Severity')}
              </div>

              <div className="space-y-6 flex-1">
                <div className="bg-slate-950/50 p-5 rounded-2xl border border-white/5">
                  <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest block mb-2">Detailed Exposure</span>
                  <p className="text-xs text-slate-300 leading-relaxed font-medium italic">
                    {risk.description}
                  </p>
                </div>
                
                <div className="bg-rose-500/5 p-5 rounded-2xl border border-rose-500/10">
                  <div className="flex items-center gap-2 mb-2 text-rose-500">
                    <ICONS.Activity className="w-3 h-3" />
                    <span className="text-[9px] font-black uppercase tracking-widest">Tactical Contingency Plan</span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed font-bold">
                    {risk.contingencyPlan}
                  </p>
                </div>

                <div className="bg-cyan-500/5 p-5 rounded-2xl border border-cyan-500/10">
                  <div className="flex items-center gap-2 mb-2 text-cyan-500">
                    <ICONS.Shield className="w-3 h-3" />
                    <span className="text-[9px] font-black uppercase tracking-widest">Initial Mitigation</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed font-medium">
                    {risk.mitigation}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 14 STRATEGIC TRADE-OFFS & REJECTED ALTERNATIVES */}
      <section className="bg-slate-900/40 border border-slate-800 rounded-[2rem] p-10">
         <SectionHeader num="14" title="Trade-Off Matrix & Rejected Paths" icon={ICONS.BarChart} />
         <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mt-8">
            <div className="space-y-8">
               <div className="bg-emerald-500/5 p-6 rounded-2xl border border-emerald-500/10">
                  <span className="text-[11px] font-black text-emerald-400 uppercase tracking-widest block mb-4">Strategic Gains Accretion</span>
                  <ul className="space-y-3">
                     {result.strategicTradeOffs.gains.map((g, i) => (
                       <li key={i} className="text-xs text-slate-300 flex items-start gap-3">
                          <span className="text-emerald-500 mt-1">✓</span> {g}
                       </li>
                     ))}
                  </ul>
               </div>
               <div className="bg-rose-500/5 p-6 rounded-2xl border border-rose-500/10">
                  <span className="text-[11px] font-black text-rose-400 uppercase tracking-widest block mb-4">Necessary Tactical Sacrifices</span>
                  <ul className="space-y-3">
                     {result.strategicTradeOffs.sacrifices.map((s, i) => (
                       <li key={i} className="text-xs text-slate-300 flex items-start gap-3">
                          <span className="text-rose-500 mt-1">✕</span> {s}
                       </li>
                     ))}
                  </ul>
               </div>
            </div>
            
            <div className="bg-slate-950/60 p-8 rounded-3xl border border-slate-800">
               <span className="text-[11px] font-black text-slate-100 uppercase tracking-widest block mb-6">Rejected Strategic Alternatives</span>
               <div className="space-y-4">
                  {result.strategicTradeOffs.rejectedAlternatives.map((alt, i) => (
                    <div key={i} className="bg-slate-900/50 p-4 rounded-xl border border-white/5 flex gap-4 items-center group">
                       <div className="text-slate-600 font-mono text-[10px] group-hover:text-cyan-500 transition-colors">0{i+1}</div>
                       <p className="text-xs text-slate-400 font-medium italic">"{alt}"</p>
                    </div>
                  ))}
               </div>
               <div className="mt-8 pt-6 border-t border-slate-800/50">
                  <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest block mb-2">Final Logic Verdict</span>
                  <p className="text-[11px] text-slate-500 leading-relaxed font-medium">{result.strategicTradeOffs.longTermImplications}</p>
               </div>
            </div>
         </div>
      </section>

      {/* 12 KEY ASSUMPTIONS & BLACK SWANS */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-10">
         <div className="bg-slate-900/20 border border-slate-800 p-10 rounded-[2rem]">
            <SectionHeader num="12" title="Core Model Assumptions" icon={ICONS.Terminal} />
            <div className="space-y-6">
               <div>
                  <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest block mb-3">Controllable Levers</span>
                  <div className="flex flex-wrap gap-2">
                     {result.keyAssumptions.controllable.map((a, i) => (
                       <span key={i} className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full font-bold">{a}</span>
                     ))}
                  </div>
               </div>
               <div>
                  <span className="text-[10px] font-black text-cyan-500 uppercase tracking-widest block mb-3">External Variables</span>
                  <div className="flex flex-wrap gap-2">
                     {result.keyAssumptions.uncontrollable.map((a, i) => (
                       <span key={i} className="text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-3 py-1 rounded-full font-bold">{a}</span>
                     ))}
                  </div>
               </div>
            </div>
         </div>
         <div className="bg-slate-900/20 border border-rose-500/20 p-10 rounded-[2rem]">
            <SectionHeader num="13" title="Black Swan Risk Analysis" icon={ICONS.Shield} />
            <div className="space-y-4">
               {result.keyAssumptions.blackSwanEvents.map((e, i) => (
                 <div key={i} className="bg-rose-500/5 border border-rose-500/10 p-4 rounded-xl flex gap-4">
                    <div className="text-rose-500 font-mono text-xs font-bold pt-1">0{i+1}</div>
                    <p className="text-xs text-slate-300 leading-relaxed">{e}</p>
                 </div>
               ))}
            </div>
            <p className="text-[9px] text-slate-600 font-mono mt-6 uppercase tracking-widest italic text-center">Caution: Low probability / High impact variables</p>
         </div>
      </section>
    </div>
  );
};

export default SimulationDisplay;
