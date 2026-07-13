
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { Button } from "@/components/ui/button";
import { Sun, Moon, X, User, List, LogOut } from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const sidebarRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (sidebarRef.current && !sidebarRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    
    if (isOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [isOpen, onClose]);
  
  const handleLogout = async () => {
    try {
      await logout();
      onClose();
    } catch (error) {
      console.error("Logout failed", error);
    }
  };
  
  return (
    <>
      {isOpen && <div className="sidebar-overlay animate-fade-in" />}
      <div 
        ref={sidebarRef}
        className={`sidebar ${isOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="p-3 flex justify-between items-center border-b border-border">
          <h2 className="text-lg font-bold">Menu</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-muted transition-colors"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-3">
          {user ? (
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-white">
                <User className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold">{user.name}</div>
                <div className="text-xs text-muted-foreground">{user.email}</div>
              </div>
            </div>
          ) : (
            <Link to="/auth">
              <Button className="w-full mb-4 text-sm" onClick={onClose}>
                Sign In
              </Button>
            </Link>
          )}
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm">Theme</span>
              <Button 
                variant="outline" 
                size="icon"
                onClick={toggleTheme}
                aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </Button>
            </div>
            
            {user && (
              <>
                <Link 
                  to="/profile" 
                  className="flex items-center space-x-2 p-2 hover:bg-muted rounded-md transition-colors text-sm"
                  onClick={onClose}
                >
                  <User className="w-4 h-4" />
                  <span>Profile</span>
                </Link>
                
                <Link 
                  to="/my-reports" 
                  className="flex items-center space-x-2 p-2 hover:bg-muted rounded-md transition-colors text-sm"
                  onClick={onClose}
                >
                  <List className="w-4 h-4" />
                  <span>My Reports</span>
                </Link>
                
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 p-2 w-full text-left hover:bg-muted rounded-md transition-colors text-sm"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
