
import { Link } from "react-router-dom";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { Home, FileText, Activity, Settings } from "lucide-react";

const Navbar = () => {
  const { isAuthenticated } = useAuth();
  
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-20 shadow-lg">
      <div className="flex justify-around items-center h-14">
        <Link to="/" className="flex flex-col items-center justify-center text-muted-foreground hover:text-primary p-1">
          <Home className="w-5 h-5" />
          <span className="text-xs mt-0.5">Home</span>
        </Link>
        
        {isAuthenticated && (
          <Link to="/report" className="flex flex-col items-center justify-center text-muted-foreground hover:text-primary p-1">
            <FileText className="w-5 h-5" />
            <span className="text-xs mt-0.5">Report</span>
          </Link>
        )}
        
        <Link to="/actions" className="flex flex-col items-center justify-center text-muted-foreground hover:text-primary p-1">
          <Activity className="w-5 h-5" />
          <span className="text-xs mt-0.5">Actions</span>
        </Link>
        
        <Link to="/settings" className="flex flex-col items-center justify-center text-muted-foreground hover:text-primary p-1">
          <Settings className="w-5 h-5" />
          <span className="text-xs mt-0.5">Settings</span>
        </Link>
      </div>
    </div>
  );
};

export default Navbar;
