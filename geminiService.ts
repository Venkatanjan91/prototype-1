
import { GoogleGenAI, Type } from "@google/genai";
import { SimulationResult, DecisionInput } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const simulateDecisionImpact = async (input: DecisionInput): Promise<SimulationResult> => {
  const prompt = `
    Persona: You are the Lead Strategy Consultant and Risk Architect at a top-tier global management firm (McKinsey/BCG level). 
    Your audience is the CEO, CFO, and Board of a Fortune 500 company.
    
    Task: Provide an EXHAUSTIVE, high-fidelity business impact simulation. 
    Detail is paramount. Avoid generic advice; provide specific, data-driven reasoning and tactical implementation steps.

    Decision: ${input.title}
    Context: ${input.context}
    Budget: ${input.budget}
    Timeframe: ${input.timeframe}
    Objectives: ${input.objectives.join(", ")}

    REQUIREMENTS FOR HIGH-FIDELITY DETAIL:
    1. EXHAUSTIVE SCENARIOS: For Best, Likely, and Worst cases, include specific competitive responses (e.g., "Competitor X will likely slash prices by 15%"), operational implications, and clear reversibility protocols.
    2. STRATEGIC RATIONALE: Explicitly define the 'Opportunity Cost'—what else could we do with this budget/time?
    3. ROADMAP: Provide a 4-5 phase implementation roadmap with durations and critical path items.
    4. MONITORING: Create a KPI scorecard with specific benchmarks and monitoring methods.
    5. RISK ARCHITECTURE: For every risk, include a 'marketContext' and a detailed 'contingencyPlan' (Step-by-step containment).
    6. BLACK SWAN EVENTS: Identify 2-3 extreme outlier events that could disrupt this decision.
    7. RECOMMENDATION RATIONALE: This is the most critical part. Provide a disciplined, reasoning-driven justification (3-5 sentences) that explicitly links the simulation data to the verdict (SAFE, RISKY, or RECONSIDER). It must explain WHY the balance of upside vs. downside justifies the choice and provide actionable strategic insight.

    The tone should be professional, data-rich, and authoritative.
  `;

  const scenarioSchema = {
    type: Type.OBJECT,
    required: ["name", "description", "metrics", "keyFactors", "moatImpactDescription", "competitiveResponse", "reversibility", "bestNextStep"],
    properties: {
      name: { type: Type.STRING },
      description: { type: Type.STRING },
      metrics: {
        type: Type.OBJECT,
        required: ["profit", "cost", "growth", "risk", "moatImpact"],
        properties: {
          profit: { type: Type.NUMBER },
          cost: { type: Type.NUMBER },
          growth: { type: Type.NUMBER },
          risk: { type: Type.NUMBER },
          moatImpact: { type: Type.NUMBER }
        }
      },
      keyFactors: { type: Type.ARRAY, items: { type: Type.STRING } },
      moatImpactDescription: { type: Type.STRING },
      competitiveResponse: { type: Type.STRING },
      strategicUpside: { type: Type.STRING },
      reversibility: { type: Type.STRING },
      bestNextStep: { type: Type.STRING },
      earlyIndicators: { type: Type.ARRAY, items: { type: Type.STRING } },
      secondaryEffects: { type: Type.ARRAY, items: { type: Type.STRING } }
    }
  };

  const roadmapSchema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      required: ["phase", "duration", "criticalPath", "resourceRequirement", "riskBuffer"],
      properties: {
        phase: { type: Type.STRING },
        duration: { type: Type.STRING },
        criticalPath: { type: Type.ARRAY, items: { type: Type.STRING } },
        resourceRequirement: { type: Type.STRING },
        riskBuffer: { type: Type.STRING }
      }
    }
  };

  const scorecardSchema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      required: ["metric", "benchmark", "target", "monitoringMethod"],
      properties: {
        metric: { type: Type.STRING },
        benchmark: { type: Type.STRING },
        target: { type: Type.STRING },
        monitoringMethod: { type: Type.STRING }
      }
    }
  };

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview', 
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        required: [
          "decisionName", "executiveSummary", "strategicRationale", "keyAssumptions", 
          "scenarios", "riskAssessment", "sensitivityAnalysis", "strategicTradeOffs", 
          "implementationRoadmap", "monitoringScorecard", "recommendation", "dataPoints"
        ],
        properties: {
          decisionName: { type: Type.STRING },
          executiveSummary: { type: Type.STRING },
          strategicRationale: {
            type: Type.OBJECT,
            required: ["problemSolved", "timing", "alignment", "opportunityCost"],
            properties: {
              problemSolved: { type: Type.STRING },
              timing: { type: Type.STRING },
              alignment: { type: Type.STRING },
              opportunityCost: { type: Type.STRING }
            }
          },
          keyAssumptions: {
            type: Type.OBJECT,
            required: ["controllable", "uncontrollable", "blackSwanEvents"],
            properties: {
              controllable: { type: Type.ARRAY, items: { type: Type.STRING } },
              uncontrollable: { type: Type.ARRAY, items: { type: Type.STRING } },
              blackSwanEvents: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          },
          scenarios: {
            type: Type.OBJECT,
            required: ["bestCase", "likelyCase", "worstCase"],
            properties: {
              bestCase: scenarioSchema,
              likelyCase: scenarioSchema,
              worstCase: scenarioSchema
            }
          },
          riskAssessment: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              required: ["description", "marketContext", "probability", "severity", "type", "mitigation", "contingencyPlan"],
              properties: {
                description: { type: Type.STRING },
                marketContext: { type: Type.STRING },
                probability: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
                severity: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
                type: { type: Type.STRING, enum: ["Strategic", "Operational", "Financial"] },
                mitigation: { type: Type.STRING },
                contingencyPlan: { type: Type.STRING }
              }
            }
          },
          sensitivityAnalysis: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              required: ["variable", "influence", "causalLogic", "volatilityScore", "deltaImpact"],
              properties: {
                variable: { type: Type.STRING },
                influence: { type: Type.STRING },
                causalLogic: { type: Type.STRING },
                volatilityScore: { type: Type.NUMBER },
                deltaImpact: { type: Type.STRING }
              }
            }
          },
          strategicTradeOffs: {
            type: Type.OBJECT,
            required: ["gains", "sacrifices", "rejectedAlternatives", "longTermImplications"],
            properties: {
              gains: { type: Type.ARRAY, items: { type: Type.STRING } },
              sacrifices: { type: Type.ARRAY, items: { type: Type.STRING } },
              rejectedAlternatives: { type: Type.ARRAY, items: { type: Type.STRING } },
              longTermImplications: { type: Type.STRING }
            }
          },
          implementationRoadmap: roadmapSchema,
          monitoringScorecard: scorecardSchema,
          recommendation: {
            type: Type.OBJECT,
            required: ["type", "action", "rationale", "immediateNextSteps"],
            properties: {
              type: { type: Type.STRING, enum: ["SAFE", "RISKY", "RECONSIDER"] },
              action: { type: Type.STRING },
              rationale: { type: Type.STRING },
              immediateNextSteps: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          },
          dataPoints: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              required: ["month", "likely", "best", "worst"],
              properties: {
                month: { type: Type.STRING },
                likely: { type: Type.NUMBER },
                best: { type: Type.NUMBER },
                worst: { type: Type.NUMBER }
              }
            }
          }
        }
      }
    }
  });

  return JSON.parse(response.text);
};
