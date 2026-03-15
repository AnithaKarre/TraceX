import { Sidebar } from "@/components/Sidebar";
import { NotificationButton } from "@/components/NotificationButton";
import { ValueMeter } from "@/components/ValueMeter";
import { Sparkles, TrendingUp, AlertTriangle, Zap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

/**
 * TraceX Insights Page
 */
const Insights = () => {
  // Mock performance metrics
  const performanceData = [
    { category: "Page Load Speed", score: 85, benchmark: 80, status: "good" },
    { category: "API Response Time", score: 92, benchmark: 70, status: "excellent" },
    { category: "Database Queries", score: 78, benchmark: 75, status: "good" },
    { category: "Resource Usage", score: 88, benchmark: 80, status: "good" },
  ];

  // Mock test coverage data
  const coverageData = [
    { module: "Authentication", coverage: 92, tests: 45 },
    { module: "Payment Gateway", coverage: 88, tests: 32 },
    { module: "User Management", coverage: 85, tests: 28 },
    { module: "Search & Filters", coverage: 79, tests: 19 },
    { module: "Reports", coverage: 76, tests: 14 },
  ];

  // Mock failure trends
  const failureTrends = [
    { day: "Mon", failures: 12 },
    { day: "Tue", failures: 8 },
    { day: "Wed", failures: 15 },
    { day: "Thu", failures: 6 },
    { day: "Fri", failures: 9 },
    { day: "Sat", failures: 3 },
    { day: "Sun", failures: 2 },
  ];

  return (
    <div className="flex h-screen w-full bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b border-border bg-background flex items-center justify-between px-6">
          <div>
            <h2 className="text-lg font-semibold text-foreground">TraceX Insights</h2>
            <p className="text-sm text-muted-foreground">Analyze and explore test insights</p>
          </div>
          <div className="flex items-center gap-3">
            <ValueMeter value={91} label="Code Quality" />
          <NotificationButton />
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Header Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-gradient-to-br from-purple-50 to-green-50 dark:from-purple-950 dark:to-green-950">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Test Efficiency</p>
                    <p className="text-3xl font-bold mt-2">94%</p>
                  </div>
                  <TrendingUp className="w-12 h-12 text-[#9333EA]" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-green-50 to-purple-50 dark:from-green-950 dark:to-purple-950">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Avg Success Rate</p>
                    <p className="text-3xl font-bold mt-2">87%</p>
                  </div>
                  <Zap className="w-12 h-12 text-[#10B981]" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Insights</p>
                    <p className="text-3xl font-bold mt-2">1,234</p>
                  </div>
                  <Sparkles className="w-12 h-12 text-primary" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Performance Metrics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Performance Metrics
              </CardTitle>
              <CardDescription>Current system performance indicators</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {performanceData.map((item, index) => (
                  <div key={index}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">{item.category}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold">{item.score}%</span>
                        <Badge variant={item.status === "excellent" ? "default" : "secondary"}>
                          {item.status}
                        </Badge>
                      </div>
                    </div>
                    <div className="relative">
                      <Progress 
                        value={item.score} 
                        className="h-3 bg-muted"
                      />
                      <div 
                        className="absolute top-0 left-0 h-3 rounded-full"
                        style={{
                          width: `${item.score}%`,
                          background: item.score >= item.benchmark 
                            ? 'linear-gradient(135deg, #9333EA, #10B981)' 
                            : 'linear-gradient(135deg, #f97316, #ef4444)'
                        }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Benchmark: {item.benchmark}%
                    </p>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-4 text-center">
                Future Implementation: Real-time performance monitoring and alerting
              </p>
            </CardContent>
          </Card>

          {/* Failure Trends Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-500" />
                Test Failure Trends
              </CardTitle>
              <CardDescription>Last 7 days failure analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[200px] flex items-end justify-between gap-2">
                {failureTrends.map((item, index) => {
                  const maxFailures = Math.max(...failureTrends.map(d => d.failures));
                  const height = (item.failures / maxFailures) * 100;
                  return (
                    <div key={index} className="flex-1 flex flex-col items-center gap-2">
                      <div
                        className="w-full rounded-t-md transition-all hover:opacity-80 cursor-pointer"
                        style={{
                          height: `${height}%`,
                          background: item.failures > 10 
                            ? 'linear-gradient(135deg, #f97316, #ef4444)' 
                            : 'linear-gradient(135deg, #9333EA, #10B981)'
                        }}
                        title={`${item.day}: ${item.failures} failures`}
                      />
                      <span className="text-xs text-muted-foreground">{item.day}</span>
                      <span className="text-xs font-medium">{item.failures}</span>
                    </div>
                  );
                })}
              </div>
              <p className="text-xs text-muted-foreground mt-4 text-center">
                Future Implementation: Predictive failure analytics and pattern detection
              </p>
            </CardContent>
          </Card>

          {/* Test Coverage */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                Code Coverage by Module
              </CardTitle>
              <CardDescription>Test coverage breakdown across different modules</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {coverageData.map((item, index) => (
                  <div key={index}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex-1">
                        <p className="text-sm font-medium">{item.module}</p>
                        <p className="text-xs text-muted-foreground">{item.tests} tests</p>
                      </div>
                      <span className="text-sm font-bold">{item.coverage}%</span>
                    </div>
                    <div className="relative">
                      <Progress 
                        value={item.coverage} 
                        className="h-2 bg-muted"
                      />
                      <div 
                        className="absolute top-0 left-0 h-2 rounded-full"
                        style={{
                          width: `${item.coverage}%`,
                          background: item.coverage >= 85
                            ? 'linear-gradient(135deg, #9333EA, #10B981)' 
                            : item.coverage >= 75
                            ? 'linear-gradient(135deg, #9333EA, #f97316)'
                            : 'linear-gradient(135deg, #f97316, #ef4444)'
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-4 text-center">
                Future Implementation: Integration with coverage tools and trend analysis
              </p>
            </CardContent>
          </Card>

          {/* Distribution Pie Chart */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Test Type Distribution</CardTitle>
                <CardDescription>Breakdown by test categories</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-3">
                  {[
                    { label: "Unit Tests", value: 45, color: "#9333EA" },
                    { label: "Integration Tests", value: 30, color: "#10B981" },
                    { label: "E2E Tests", value: 15, color: "#f97316" },
                    { label: "Performance Tests", value: 10, color: "#3b82f6" },
                  ].map((item, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <div 
                        className="w-4 h-4 rounded-sm"
                        style={{ backgroundColor: item.color }}
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium">{item.label}</p>
                        <Progress 
                          value={item.value} 
                          className="h-2 mt-1"
                        />
                      </div>
                      <span className="text-sm font-medium">{item.value}%</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-4 text-center">
                  Future Implementation: Real-time test distribution tracking
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Execution Environment</CardTitle>
                <CardDescription>Tests by environment</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-3">
                  {[
                    { env: "Production", count: 245, pct: 35 },
                    { env: "Staging", count: 189, pct: 27 },
                    { env: "Development", count: 156, pct: 22 },
                    { env: "CI/CD Pipeline", count: 112, pct: 16 },
                  ].map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-[#9333EA]" />
                        <span className="text-sm font-medium">{item.env}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-muted-foreground">{item.count} tests</span>
                        <Badge variant="outline">{item.pct}%</Badge>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-4 text-center">
                  Future Implementation: Environment-specific analytics
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Info Banner */}
          <div className="p-4 rounded-lg border-2 border-dashed bg-gradient-to-r from-purple-50 to-green-50 dark:from-purple-950 dark:to-green-950">
            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-[#9333EA] mt-0.5" />
              <div>
                <p className="text-sm font-medium">AI-Powered Insights Coming Soon</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Future releases will include machine learning-powered insights, anomaly detection, 
                  predictive analytics, and automated test optimization recommendations.
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Insights;
