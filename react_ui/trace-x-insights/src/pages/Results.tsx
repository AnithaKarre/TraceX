import { useState, useEffect } from "react";
import { Sidebar } from "@/components/Sidebar";
import { NotificationButton } from "@/components/NotificationButton";
import { ValueMeter } from "@/components/ValueMeter";
import { TrendingUp, CheckCircle, XCircle, Clock, FileText, Download } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TraceXRunResponse } from "@/services/api";
import { parseApiResponse, TestCaseData, IntegrationStats } from "@/utils/parseApiResponse";

const RESULTS_STORAGE_KEY = "traceX_latest_results";

/**
 * TraceX Results Page
 */
const Results = () => {
  const [traceXResults, setTraceXResults] = useState<TraceXRunResponse | null>(null);
  const [stats, setStats] = useState<IntegrationStats>({ totalProcessed: 0, created: 0, failures: 0 });
  const [testCases, setTestCases] = useState<TestCaseData[]>([]);

  // Load results from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(RESULTS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as TraceXRunResponse;
        setTraceXResults(parsed);
        const parsedData = parseApiResponse(parsed);
        setStats(parsedData.stats);
        setTestCases(parsedData.testCases);
      }
    } catch (error) {
      console.error("Error loading results from localStorage:", error);
    }
  }, []);

  // Convert test cases to display format
  const testResults = testCases.map((tc, index) => {
    let durationStr = "N/A";
    if (tc.duration_estimate_minutes) {
      const hours = Math.floor(tc.duration_estimate_minutes / 60);
      const minutes = tc.duration_estimate_minutes % 60;
      if (hours > 0) {
        durationStr = `${hours}h ${minutes}m`;
      } else {
        durationStr = `${minutes}m`;
      }
    }
    
    return {
      id: tc.test_case_id || tc.id || `TC-${index + 1}`,
      name: tc.title,
      status: tc.compliance_status === "compliant" ? "passed" : "pending" as "passed" | "failed" | "pending",
      duration: durationStr,
      timestamp: new Date().toLocaleString(),
      environment: "Testing",
      details: tc.notes || tc.objective || tc.title,
      priority: tc.priority || "P2",
      requirement_ref: tc.requirement_ref,
    };
  });

  // Calculate stats from actual data
  const totalTests = stats.totalProcessed || testResults.length;
  const passedTests = testResults.filter(t => t.status === "passed").length;
  const failedTests = testResults.filter(t => t.status === "failed").length;
  const createdCount = stats.created || passedTests;
  const passRate = totalTests > 0 ? Math.round((passedTests / totalTests) * 100) : 0;

  // Use actual test results if available, otherwise use empty array (no mock fallback)
  const displayTestResults = testResults.length > 0 ? testResults : [];

  // Use stats from API or calculate from test results
  const displayTotalTests = stats.totalProcessed || displayTestResults.length;
  const displayPassedTests = stats.created || passedTests;
  const displayFailedTests = stats.failures || failedTests;
  const displayPassRate = displayTotalTests > 0 ? Math.round((displayPassedTests / displayTotalTests) * 100) : 0;

  return (
    <div className="flex h-screen w-full bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b border-border bg-background flex items-center justify-between px-6">
          <div>
            <h2 className="text-lg font-semibold text-foreground">TraceX Results</h2>
            <p className="text-sm text-muted-foreground">
              {traceXResults ? "View test results from API analysis" : "View test results and reports"}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <ValueMeter value={displayPassRate} label="Pass Rate" />
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <NotificationButton />
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Tests</p>
                    <p className="text-2xl font-bold mt-1">{displayTotalTests}</p>
                  </div>
                  <FileText className="w-8 h-8 text-primary" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Generated</p>
                    <p className="text-2xl font-bold mt-1 text-[#10B981]">{displayPassedTests}</p>
                  </div>
                  <CheckCircle className="w-8 h-8 text-[#10B981]" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Failed</p>
                    <p className="text-2xl font-bold mt-1 text-red-500">{displayFailedTests}</p>
                  </div>
                  <XCircle className="w-8 h-8 text-red-500" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Pass Rate</p>
                    <p className="text-2xl font-bold mt-1">{displayPassRate}%</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-[#9333EA]" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Test Results Table */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Test Execution Results</CardTitle>
                  <CardDescription>
                    {traceXResults 
                      ? `Detailed test results from latest API analysis (${displayTestResults.length} test cases)`
                      : "Detailed test results from latest execution run"}
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Badge variant="default">{displayPassedTests} Generated</Badge>
                  {displayFailedTests > 0 && (
                    <Badge variant="destructive">{displayFailedTests} Failed</Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {displayTestResults.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[100px]">Test ID</TableHead>
                      <TableHead>Test Name</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Priority</TableHead>
                      <TableHead>Duration</TableHead>
                      <TableHead>Timestamp</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {displayTestResults.map((test) => (
                      <TableRow key={test.id}>
                        <TableCell className="font-medium">{test.id}</TableCell>
                        <TableCell className="max-w-[300px]">
                          <div className="truncate">{test.name}</div>
                          <div className="text-xs text-muted-foreground truncate">{test.details}</div>
                          {test.requirement_ref && (
                            <div className="text-xs text-muted-foreground mt-1">Req: {test.requirement_ref}</div>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant={test.status === "passed" ? "default" : test.status === "failed" ? "destructive" : "outline"}>
                            {test.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{test.priority}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-muted-foreground" />
                            <span className="text-sm">{test.duration}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{test.timestamp}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm">
                            View Details
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="py-8 text-center text-muted-foreground">
                  {traceXResults 
                    ? "No test cases found in the API response."
                    : "No test results available. Process a requirement first to see results here."}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Show Jira IDs if available */}
          {stats.jiraIds && stats.jiraIds.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Created Jira Tickets</CardTitle>
                <CardDescription>Jira tickets created for test cases</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {stats.jiraIds.map((jiraId, index) => (
                    <Badge key={index} variant="outline" className="font-mono">
                      {jiraId}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Visualization Cards - only show if we have data */}
          {displayTestResults.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Status Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle>Status Distribution</CardTitle>
                  <CardDescription>Breakdown of test results by status</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[200px] flex items-end justify-center gap-4">
                    <div className="flex flex-col items-center gap-2">
                      <div
                        className="w-24 rounded-t-lg transition-all hover:opacity-80"
                        style={{
                          height: `${Math.max((displayPassedTests / displayTotalTests) * 100, 5)}%`,
                          background: 'linear-gradient(135deg, #9333EA, #10B981)',
                        }}
                      />
                      <div className="text-center">
                        <p className="text-2xl font-bold">{displayPassedTests}</p>
                        <p className="text-xs text-muted-foreground">Generated</p>
                      </div>
                    </div>
                    {displayFailedTests > 0 && (
                      <div className="flex flex-col items-center gap-2">
                        <div
                          className="w-24 rounded-t-lg transition-all hover:opacity-80"
                          style={{
                            height: `${Math.max((displayFailedTests / displayTotalTests) * 100, 5)}%`,
                            background: 'linear-gradient(135deg, #f97316, #ef4444)',
                          }}
                        />
                        <div className="text-center">
                          <p className="text-2xl font-bold">{displayFailedTests}</p>
                          <p className="text-xs text-muted-foreground">Failed</p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Priority Breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle>Tests by Priority</CardTitle>
                  <CardDescription>Test distribution across different priorities</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Array.from(new Set(displayTestResults.map(t => t.priority))).map((priority) => {
                      const count = displayTestResults.filter(t => t.priority === priority).length;
                      return (
                        <div key={priority}>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium">{priority}</span>
                            <Badge variant="outline">{count} tests</Badge>
                          </div>
                          <div className="relative">
                            <div className="h-3 bg-muted rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all"
                                style={{
                                  width: `${(count / displayTotalTests) * 100}%`,
                                  background: priority === "P1" 
                                    ? 'linear-gradient(135deg, #ef4444, #f97316)'
                                    : priority === "P2"
                                    ? 'linear-gradient(135deg, #9333EA, #10B981)'
                                    : 'linear-gradient(135deg, #10B981, #9333EA)'
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Recent Activity Timeline */}
          {displayTestResults.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Test Execution Timeline</CardTitle>
                <CardDescription>Latest test cases and their status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {displayTestResults.slice(0, 5).map((test, index) => (
                    <div key={index} className="flex items-start gap-4">
                      <div className="flex flex-col items-center">
                        <div className={`w-2 h-2 rounded-full ${
                          test.status === 'passed' ? 'bg-[#10B981]' : test.status === 'failed' ? 'bg-red-500' : 'bg-yellow-500'
                        }`} />
                        {index < Math.min(4, displayTestResults.length - 1) && <div className="w-0.5 h-12 bg-border mt-1" />}
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium">{test.name}</p>
                          <span className="text-xs text-muted-foreground">{test.timestamp}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={test.status === "passed" ? "default" : test.status === "failed" ? "destructive" : "outline"}>
                            {test.status}
                          </Badge>
                          <Badge variant="outline">{test.priority}</Badge>
                          <span className="text-xs text-muted-foreground">•</span>
                          <span className="text-xs text-muted-foreground">{test.duration}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Info Banner */}
          {!traceXResults && (
            <div className="p-4 rounded-lg border-2 border-dashed bg-muted/20">
              <div className="flex items-start gap-3">
                <TrendingUp className="w-5 h-5 text-[#10B981] mt-0.5" />
                <div>
                  <p className="text-sm font-medium">No API Results Available</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Process a requirement in the Chat page to see dynamic test results here.
                  </p>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Results;
