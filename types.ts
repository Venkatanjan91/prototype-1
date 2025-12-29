
export interface ImpactMetrics {
  profit: number; 
  cost: number;
  growth: number;
  risk: number; 
  moatImpact: number; // 0-100 scale of competitive advantage gain
}

export interface ScenarioDetail {
  name: string;
  description: string;
  metrics: ImpactMetrics;
  keyFactors: string[];
  moatImpactDescription: string;
  competitiveResponse: string;
  strategicUpside?: string;
  earlyIndicators?: string[];
  operationalImplications?: string;
  secondaryEffects?: string[];
  failureModes?: string[];
  reversibility: string; // Detailed analysis of how to roll back if needed
  bestNextStep: string; // Specific tactical advice
}

export interface RiskItem {
  description: string;
  marketContext: string; 
  probability: 'Low' | 'Medium' | 'High';
  severity: 'Low' | 'Medium' | 'High';
  type: 'Strategic' | 'Operational' | 'Financial';
  mitigation: string;
  contingencyPlan: string; // Deep tactical contingency
}

export interface RoadmapPhase {
  phase: string;
  duration: string;
  criticalPath: string[];
  resourceRequirement: string;
  riskBuffer: string;
}

export interface KPIScorecard {
  metric: string;
  benchmark: string;
  target: string;
  monitoringMethod: string;
}

export interface SimulationResult {
  decisionName: string;
  executiveSummary: string;
  strategicRationale: {
    problemSolved: string;
    timing: string;
    alignment: string;
    opportunityCost: string; // Detail on what is sacrificed by choosing this
  };
  keyAssumptions: {
    controllable: string[];
    uncontrollable: string[];
    blackSwanEvents: string[]; // Highly unlikely but catastrophic possibilities
  };
  scenarios: {
    bestCase: ScenarioDetail;
    likelyCase: ScenarioDetail;
    worstCase: ScenarioDetail;
  };
  riskAssessment: RiskItem[];
  sensitivityAnalysis: Array<{
    variable: string;
    influence: string;
    causalLogic: string;
    volatilityScore: number; 
    deltaImpact: string; 
  }>;
  strategicTradeOffs: {
    gains: string[];
    sacrifices: string[];
    rejectedAlternatives: string[];
    longTermImplications: string;
  };
  implementationRoadmap: RoadmapPhase[];
  monitoringScorecard: KPIScorecard[];
  recommendation: {
    type: 'SAFE' | 'RISKY' | 'RECONSIDER';
    action: string;
    rationale: string;
    immediateNextSteps: string[];
  };
  preExecutionMetrics: string[];
  dataPoints: Array<{
    month: string;
    likely: number;
    best: number;
    worst: number;
  }>;
}

export interface DecisionInput {
  title: string;
  context: string;
  budget: string;
  timeframe: string;
  objectives: string[];
}

export interface HistoryItem {
  id: string;
  input: DecisionInput;
  result: SimulationResult;
  timestamp: number;
}
