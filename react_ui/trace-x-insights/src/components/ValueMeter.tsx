import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface ValueMeterProps {
  value?: number;
  label?: string;
}

/**
 * ValueMeter Component
 * Displays a quality/value indicator for test automation metrics
 */
export const ValueMeter = ({ value = 87, label = "Quality Score" }: ValueMeterProps) => {
  const getStatusColor = (val: number) => {
    if (val >= 90) return "text-[#10B981]";
    if (val >= 75) return "text-[#9333EA]";
    if (val >= 50) return "text-orange-500";
    return "text-red-500";
  };

  const getStatusIcon = (val: number) => {
    if (val >= 75) return <TrendingUp className="w-3 h-3" />;
    if (val >= 50) return <Minus className="w-3 h-3" />;
    return <TrendingDown className="w-3 h-3" />;
  };

  const getGradient = (val: number) => {
    if (val >= 90) return "linear-gradient(135deg, #9333EA, #10B981)";
    if (val >= 75) return "linear-gradient(135deg, #9333EA, #10B981)";
    if (val >= 50) return "linear-gradient(135deg, #f97316, #9333EA)";
    return "linear-gradient(135deg, #f97316, #ef4444)";
  };

  return (
    <Card className="px-3 py-2 h-[52px] border-border/50 hover:border-primary/50 transition-colors">
      <CardContent className="p-0">
        <div className="flex items-center gap-3">
          {/* Circular Progress */}
          <div className="relative w-9 h-9">
            <svg className="transform -rotate-90" width="36" height="36">
              <circle
                cx="18"
                cy="18"
                r="15"
                fill="none"
                stroke="#E5E7EB"
                strokeWidth="3"
                className="dark:stroke-gray-700"
              />
              <circle
                cx="18"
                cy="18"
                r="15"
                fill="none"
                stroke={getGradient(value).includes("#") ? "url(#meter-gradient)" : getGradient(value)}
                strokeWidth="3"
                strokeDasharray={`${(value / 100) * 94.2} 94.2`}
                strokeLinecap="round"
              />
              <defs>
                <linearGradient id="meter-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#9333EA" />
                  <stop offset="100%" stopColor="#10B981" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[10px] font-bold">{value}%</span>
            </div>
          </div>

          {/* Label and Status */}
          <div className="flex flex-col gap-0.5 min-w-[80px]">
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-muted-foreground font-medium">{label}</span>
              <span className={getStatusColor(value)}>{getStatusIcon(value)}</span>
            </div>
            <div className="h-1 w-full bg-muted rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${value}%`,
                  background: getGradient(value)
                }}
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};


