import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sparkles, TrendingUp, LayoutDashboard, LogOut, User } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useUser } from "@/contexts/UserContext";

/**
 * Sidebar Component
 * Displays the application branding, menu navigation, and user profile
 */
export const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useUser();

  const menuItems = [
    { name: "TraceX Insights", path: "/insights", icon: Sparkles },
    { name: "TraceX Results", path: "/results", icon: TrendingUp },
    { name: "TraceX Dashboard", path: "/dashboard", icon: LayoutDashboard },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleLogoClick = () => {
    navigate("/");
  };

  return (
    <aside className="w-64 h-screen bg-sidebar border-r border-sidebar-border flex flex-col">
      {/* Logo Section */}
      <div 
        className="p-6 border-b border-sidebar-border cursor-pointer hover:bg-sidebar-accent transition-colors" 
        onClick={handleLogoClick}
      >
        <div className="flex items-center gap-2">
          <img src="/favicon1.png" alt="TraceX Logo" className="w-10 h-10" />
          <h1 className="text-xl font-bold">
            <span style={{ color: '#9333EA' }}>Trace</span>
            <span style={{ color: '#10B981' }}>X</span>
          </h1>
        </div>
      </div>

      {/* Menu Items Display */}
      <nav className="flex-1 px-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive
                  ? "text-white"
                  : "hover:bg-sidebar-accent text-sidebar-foreground"
              }`}
              style={isActive ? { background: 'linear-gradient(135deg, #9333EA, #10B981)' } : {}}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">
                {isActive ? (
                  <>
                    <span>Trace</span>
                    <span>X</span>
                    <span>{item.name.replace('TraceX', '')}</span>
                  </>
                ) : (
                  <>
                    <span style={{ color: '#9333EA' }}>Trace</span>
                    <span style={{ color: '#10B981' }}>X</span>
                    <span>{item.name.replace('TraceX', '')}</span>
                  </>
                )}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* User Profile Section */}
      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3 p-3 rounded-lg bg-sidebar-accent">
          <Avatar>
            <AvatarFallback className="bg-gradient-to-br from-[#9333EA] to-[#10B981] text-white flex items-center justify-center">
              <User className="w-5 h-5" />
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-sidebar-foreground truncate">
              {user?.name || "Guest User"}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {user?.email || "guest@example.com"}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleLogout}
            className="hover:bg-destructive hover:text-destructive-foreground"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </aside>
  );
};
