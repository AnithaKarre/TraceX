import { TraceXRunResponse, AgentOutput } from "@/services/api";

export interface TestCaseData {
  test_case_id?: string;
  id?: string;
  title: string;
  requirement_ref?: string;
  objective?: string;
  priority?: string;
  duration_estimate_minutes?: number;
  compliance_status?: string;
  notes?: string;
}

export interface IntegrationStats {
  totalProcessed: number;
  created: number;
  failures: number;
  jiraIds?: string[];
}

/**
 * Parse IntegrationAgent output to extract statistics
 */
export const parseIntegrationStats = (integrationAgent?: AgentOutput): IntegrationStats => {
  if (!integrationAgent || !integrationAgent.outputs || integrationAgent.outputs.length === 0) {
    return { totalProcessed: 0, created: 0, failures: 0 };
  }

  const output = integrationAgent.outputs[0];
  const stats: IntegrationStats = { totalProcessed: 0, created: 0, failures: 0 };

  // Parse the output string
  // Format: "✅ Jira creation complete.\n- Total test cases processed: 6\n- Jiras created: 6 → [SCRUM-140, SCRUM-141, ...]\n- Failures: 0"
  
  const totalMatch = output.match(/Total test cases processed: (\d+)/i);
  const createdMatch = output.match(/Jiras created: (\d+)/i);
  const failuresMatch = output.match(/Failures: (\d+)/i);
  const jiraMatch = output.match(/\[([^\]]+)\]/);

  if (totalMatch) stats.totalProcessed = parseInt(totalMatch[1], 10);
  if (createdMatch) stats.created = parseInt(createdMatch[1], 10);
  if (failuresMatch) stats.failures = parseInt(failuresMatch[1], 10);
  if (jiraMatch) {
    stats.jiraIds = jiraMatch[1].split(',').map(id => id.trim());
  }

  return stats;
};

/**
 * Parse test cases from API response
 * Extracts test cases from TestCaseAgent, EdgeCaseAgent, and ComplianceAgent outputs
 */
export const parseTestCases = (results: TraceXRunResponse): TestCaseData[] => {
  const testCases: TestCaseData[] = [];

  if (!results.per_agent) return testCases;

  // Try to parse from ComplianceAgent first (has compliance_status)
  const complianceAgent = results.per_agent.find(a => a.agent_name === "ComplianceAgent");
  if (complianceAgent && complianceAgent.outputs) {
    for (const output of complianceAgent.outputs) {
      try {
        // Remove markdown code blocks if present
        const jsonStr = output.replace(/```json\n?/g, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(jsonStr);
        
        if (parsed.test_cases && Array.isArray(parsed.test_cases)) {
          parsed.test_cases.forEach((tc: any) => {
            testCases.push({
              test_case_id: tc.test_case_id || tc.id,
              id: tc.test_case_id || tc.id,
              title: tc.title,
              requirement_ref: tc.requirement_ref,
              objective: tc.objective,
              priority: tc.priority,
              duration_estimate_minutes: tc.duration_estimate_minutes,
              compliance_status: tc.compliance_status,
              notes: tc.notes || tc.objective,
            });
          });
        }
      } catch (e) {
        console.error("Error parsing ComplianceAgent output:", e);
      }
    }
  }

  // If no test cases from ComplianceAgent, try TestCaseAgent
  if (testCases.length === 0) {
    const testCaseAgent = results.per_agent.find(a => a.agent_name === "TestCaseAgent");
    if (testCaseAgent && testCaseAgent.outputs) {
      for (const output of testCaseAgent.outputs) {
        try {
          const jsonStr = output.replace(/```json\n?/g, '').replace(/```/g, '').trim();
          const parsed = JSON.parse(jsonStr);
          
          if (Array.isArray(parsed)) {
            parsed.forEach((tc: any) => {
              testCases.push({
                test_case_id: tc.test_case_id,
                id: tc.test_case_id,
                title: tc.title,
                requirement_ref: tc.requirement_ref,
                objective: tc.objective,
                priority: tc.priority,
                duration_estimate_minutes: tc.duration_estimate_minutes,
                notes: tc.notes || tc.objective,
              });
            });
          }
        } catch (e) {
          console.error("Error parsing TestCaseAgent output:", e);
        }
      }
    }
  }

  // Also check EdgeCaseAgent for edge case test cases
  const edgeCaseAgent = results.per_agent.find(a => a.agent_name === "EdgeCaseAgent");
  if (edgeCaseAgent && edgeCaseAgent.outputs) {
    for (const output of edgeCaseAgent.outputs) {
      try {
        const jsonStr = output.replace(/```json\n?/g, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(jsonStr);
        
        if (Array.isArray(parsed)) {
          parsed.forEach((tc: any) => {
            // Only add if not already added (check by id)
            if (!testCases.find(t => (t.id || t.test_case_id) === (tc.id || tc.test_case_id))) {
              testCases.push({
                test_case_id: tc.test_case_id || tc.id,
                id: tc.test_case_id || tc.id,
                title: tc.title,
                requirement_ref: tc.requirement_ref,
                objective: tc.objective,
                priority: tc.priority,
                duration_estimate_minutes: tc.duration_estimate_minutes,
                notes: tc.notes || tc.objective,
              });
            }
          });
        }
      } catch (e) {
        console.error("Error parsing EdgeCaseAgent output:", e);
      }
    }
  }

  return testCases;
};

/**
 * Get all parsed data from API response
 */
export const parseApiResponse = (results: TraceXRunResponse) => {
  const integrationAgent = results.per_agent?.find(a => a.agent_name === "IntegrationAgent");
  const stats = parseIntegrationStats(integrationAgent);
  const testCases = parseTestCases(results);

  return {
    stats,
    testCases,
    integrationAgent,
  };
};

