
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { ArrowLeft, Moon, Sun, Bell, MapPin, Lock, LogOut } from "lucide-react";
import Navbar from "@/components/Navbar";

const Settings = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [notifications, setNotifications] = useState(true);
  const [locationSharing, setLocationSharing] = useState(true);
  
  const handleLogout = async () => {
    try {
      await logout();
      navigate("/");
    } catch (error) {
      console.error("Logout failed", error);
    }
  };
  
  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background border-b border-border shadow-sm">
        <div className="flex justify-between items-center px-4 py-3">
          <Button variant="ghost" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5 mr-1" />
            Back
          </Button>
          <h1 className="text-xl font-bold">Settings</h1>
          <div className="w-10"></div> {/* Placeholder for balance */}
        </div>
      </header>
      
      {/* Main */}
      <main className="p-4 space-y-6">
        {/* Account Section */}
        {user ? (
          <div className="bg-card border border-border rounded-lg shadow-sm overflow-hidden">
            <div className="p-4">
              <h2 className="font-bold text-lg mb-4">Account</h2>
              
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground">
                  {user.name?.charAt(0).toUpperCase() || "U"}
                </div>
                <div>
                  <div className="font-medium">{user.name}</div>
                  <div className="text-sm text-muted-foreground">{user.email}</div>
                </div>
              </div>
              
              <div className="mt-4">
                <Button variant="outline" className="w-full" onClick={() => navigate("/profile")}>
                  Edit Profile
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-card border border-border rounded-lg shadow-sm p-4">
            <h2 className="font-bold text-lg mb-3">Account</h2>
            <p className="text-muted-foreground mb-4">
              Sign in to access all features, including reporting animals in need.
            </p>
            <Button className="w-full" onClick={() => navigate("/auth")}>
              Sign In / Create Account
            </Button>
          </div>
        )}
        
        {/* Appearance Section */}
        <div className="bg-card border border-border rounded-lg shadow-sm overflow-hidden">
          <div className="p-4">
            <h2 className="font-bold text-lg mb-4">Appearance</h2>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                {theme === "dark" ? (
                  <Moon className="h-5 w-5 text-primary" />
                ) : (
                  <Sun className="h-5 w-5 text-primary" />
                )}
                <span>Dark Mode</span>
              </div>
              <Switch 
                checked={theme === "dark"} 
                onCheckedChange={toggleTheme}
                aria-label="Toggle theme"
              />
            </div>
          </div>
        </div>
        
        {/* Notifications Section */}
        <div className="bg-card border border-border rounded-lg shadow-sm overflow-hidden">
          <div className="p-4">
            <h2 className="font-bold text-lg mb-4">Notifications</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Bell className="h-5 w-5 text-primary" />
                  <Label htmlFor="notifications">Push Notifications</Label>
                </div>
                <Switch 
                  id="notifications" 
                  checked={notifications} 
                  onCheckedChange={setNotifications}
                  aria-label="Toggle notifications"
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  <Label htmlFor="location">Location-based Alerts</Label>
                </div>
                <Switch 
                  id="location" 
                  checked={locationSharing} 
                  onCheckedChange={setLocationSharing}
                  aria-label="Toggle location sharing"
                />
              </div>
            </div>
          </div>
        </div>
        
        {/* Privacy & Security */}
        <div className="bg-card border border-border rounded-lg shadow-sm overflow-hidden">
          <div className="p-4">
            <h2 className="font-bold text-lg mb-4">Privacy & Security</h2>
            
            <div className="space-y-3">
              <Button variant="ghost" className="w-full justify-start" onClick={() => toast("Coming soon")}>
                <Lock className="h-5 w-5 mr-2" /> 
                Privacy Settings
              </Button>
              
              <Button variant="ghost" className="w-full justify-start" onClick={() => toast("Coming soon")}>
                <Lock className="h-5 w-5 mr-2" /> 
                Change Password
              </Button>
            </div>
          </div>
        </div>
        
        {/* About */}
        <div className="bg-card border border-border rounded-lg shadow-sm overflow-hidden">
          <div className="p-4">
            <h2 className="font-bold text-lg mb-4">About</h2>
            
            <div className="space-y-3">
              <Button variant="ghost" className="w-full justify-start" onClick={() => toast("Coming soon")}>
                About Street Animal Care
              </Button>
              
              <Button variant="ghost" className="w-full justify-start" onClick={() => toast("Coming soon")}>
                Terms of Service
              </Button>
              
              <Button variant="ghost" className="w-full justify-start" onClick={() => toast("Coming soon")}>
                Privacy Policy
              </Button>
            </div>
          </div>
        </div>
        
        {/* Logout Button */}
        {user && (
          <div className="pt-4">
            <Button 
              variant="destructive" 
              className="w-full" 
              onClick={handleLogout}
            >
              <LogOut className="h-5 w-5 mr-2" />
              Logout
            </Button>
          </div>
        )}
      </main>
      
      {/* Navigation */}
      <Navbar />
    </div>
  );
};

export default Settings;
