import { Sidebar } from "@/components/Sidebar";
import { NotificationButton } from "@/components/NotificationButton";
import { ValueMeter } from "@/components/ValueMeter";
import { LayoutDashboard, TrendingUp, CheckCircle, XCircle, Clock, Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

/**
 * TraceX Dashboard Page
 */
const Dashboard = () => {
  // Mock metrics data
  const metrics = [
    { label: "Total Tests", value: "1,234", change: "+12%", icon: Activity, color: "text-[#9333EA]" },
    { label: "Passed", value: "1,156", change: "+5%", icon: CheckCircle, color: "text-[#10B981]" },
    { label: "Failed", value: "78", change: "-8%", icon: XCircle, color: "text-red-500" },
    { label: "Avg Duration", value: "2.5m", change: "-15%", icon: Clock, color: "text-blue-500" },
  ];

  // Mock recent tests data
  const recentTests = [
    { id: "T001", name: "Login Flow Test", status: "passed", duration: "1.2m", timestamp: "2 hours ago" },
    { id: "T002", name: "Search Functionality", status: "passed", duration: "0.8m", timestamp: "3 hours ago" },
    { id: "T003", name: "Payment Gateway", status: "failed", duration: "2.1m", timestamp: "4 hours ago" },
    { id: "T004", name: "API Integration", status: "passed", duration: "1.5m", timestamp: "5 hours ago" },
    { id: "T005", name: "Data Validation", status: "passed", duration: "0.9m", timestamp: "6 hours ago" },
  ];

  return (
    <div className="flex h-screen w-full bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b border-border bg-background flex items-center justify-between px-6">
          <div>
            <h2 className="text-lg font-semibold text-foreground">TraceX Dashboard</h2>
            <p className="text-sm text-muted-foreground">Overview of your test automation</p>
          </div>
          <div className="flex items-center gap-3">
            <ValueMeter value={94} label="Test Efficiency" />
            <NotificationButton />
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {metrics.map((metric, index) => {
              const Icon = metric.icon;
              return (
                <Card key={index}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">{metric.label}</CardTitle>
                    <Icon className={`h-4 w-4 ${metric.color}`} />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{metric.value}</div>
                    <p className="text-xs text-muted-foreground mt-1">
                      <span className="text-green-600">{metric.change}</span> from last week
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Test Execution Trend */}
            <Card>
              <CardHeader>
                <CardTitle>Test Execution Trend</CardTitle>
                <CardDescription>Last 7 days test execution overview</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[200px] flex items-end justify-between gap-2">
                  {[65, 80, 75, 90, 85, 95, 88].map((height, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center">
                      <div
                        className="w-full rounded-t-md transition-all hover:opacity-80"
                        style={{
                          height: `${height}%`,
                          background: 'linear-gradient(135deg, #9333EA, #10B981)',
                        }}
                        title={`Day ${index + 1}: ${height} tests`}
                      />
                      <span className="text-xs text-muted-foreground mt-1">D{index + 1}</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-4 text-center">Future Implementation: Real-time test execution tracking</p>
              </CardContent>
            </Card>

            {/* Test Success Rate */}
            <Card>
              <CardHeader>
                <CardTitle>Test Success Rate</CardTitle>
                <CardDescription>Percentage of successful tests</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-center h-[200px]">
                  <div className="relative w-32 h-32">
                    <svg className="transform -rotate-90" width="128" height="128">
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        fill="none"
                        stroke="#E5E7EB"
                        strokeWidth="12"
                      />
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        fill="none"
                        stroke="url(#gradient)"
                        strokeWidth="12"
                        strokeDasharray={`${87 * 3.516} 351.6`}
                        strokeLinecap="round"
                      />
                      <defs>
                        <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#9333EA" />
                          <stop offset="100%" stopColor="#10B981" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-3xl font-bold">87%</div>
                        <div className="text-sm text-muted-foreground">Success</div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex justify-center gap-4 mt-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-[#10B981]"></div>
                    <span className="text-sm">1,156 Passed</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <span className="text-sm">78 Failed</span>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-2 text-center">Future Implementation: Real-time success metrics</p>
              </CardContent>
            </Card>
          </div>

          {/* Recent Tests */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Test Executions</CardTitle>
              <CardDescription>Latest test runs from your automation suite</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentTests.map((test) => (
                  <div
                    key={test.id}
                    className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Badge variant={test.status === "passed" ? "default" : "destructive"}>
                        {test.status}
                      </Badge>
                      <div>
                        <p className="text-sm font-medium">{test.name}</p>
                        <p className="text-xs text-muted-foreground">{test.id} • {test.duration} • {test.timestamp}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-4 text-center">Future Implementation: Dynamic test results with detailed logs</p>
            </CardContent>
          </Card>

          {/* Info Banner */}
          <div className="p-4 rounded-lg border-2 border-dashed bg-muted/20">
            <div className="flex items-start gap-3">
              <TrendingUp className="w-5 h-5 text-[#9333EA] mt-0.5" />
              <div>
                <p className="text-sm font-medium">Advanced Analytics Coming Soon</p>
                <p className="text-xs text-muted-foreground mt-1">
                  This dashboard is a preview of future features including real-time monitoring, predictive analytics, 
                  and advanced reporting capabilities.
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
