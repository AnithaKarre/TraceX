import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TraceXRunResponse } from "@/services/api";
import { Bot } from "lucide-react";

interface TraceXResultsProps {
  results: TraceXRunResponse;
}

/**
 * Component to display TraceX API results
 * Shows only IntegrationAgent outputs
 */
export const TraceXResults = ({ results }: TraceXResultsProps) => {
  // Debug logging
  console.log("TraceXResults received:", results);
  console.log("per_agent array:", results.per_agent);
  
  // Filter to only show IntegrationAgent
  const integrationAgent = results.per_agent?.find(
    (agent) => agent.agent_name === "IntegrationAgent"
  );

  console.log("Found IntegrationAgent:", integrationAgent);

  return (
    <div className="space-y-4">
      {/* IntegrationAgent Results Only */}
      {integrationAgent && integrationAgent.outputs && integrationAgent.outputs.length > 0 ? (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-[#9333EA]" />
              <CardTitle>Integration Agent Output</CardTitle>
            </div>
            <CardDescription>Test case generation and integration results</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="font-semibold">
                  {integrationAgent.agent_name}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {integrationAgent.outputs.length} output{integrationAgent.outputs.length !== 1 ? "s" : ""}
                </span>
              </div>
              <div className="space-y-2">
                {integrationAgent.outputs.map((output, outputIndex) => (
                  <div
                    key={outputIndex}
                    className="bg-muted/50 p-4 rounded-lg border border-border"
                  >
                    <pre className="whitespace-pre-wrap text-sm font-mono">
                      {output}
                    </pre>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-[#9333EA]" />
              <CardTitle>Integration Agent Output</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="py-8">
            <div className="text-center text-muted-foreground space-y-2">
              <p>No IntegrationAgent output available</p>
              {results.per_agent && results.per_agent.length > 0 && (
                <p className="text-xs">
                  Available agents: {results.per_agent.map(a => a.agent_name).join(", ")}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

