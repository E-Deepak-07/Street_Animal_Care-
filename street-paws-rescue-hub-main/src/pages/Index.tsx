
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { getCurrentLocation } from "@/utils/locationService";
import { fetchNearbyCases, AnimalCase } from "@/utils/api";
import { Bell, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import ActionButton from "@/components/ActionButton";
import AnimalMap from "@/components/AnimalMap";
import HeroCarousel from "@/components/HeroCarousel";
import AnimalCardGrid from "@/components/AnimalCardGrid";

const Index = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { isAuthenticated } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [nearbyCases, setNearbyCases] = useState<AnimalCase[]>([]);
  const [urgentCases, setUrgentCases] = useState<AnimalCase[]>([]);
  const [recentCases, setRecentCases] = useState<AnimalCase[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [locationRequested, setLocationRequested] = useState(false);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  
  useEffect(() => {
    const requestLocationAndFetchCases = async () => {
      if (!locationRequested) {
        setLocationRequested(true);
        
        try {
          const location = await getCurrentLocation();
          console.log("Got location:", location);
          setUserLocation(location);
          
          setIsLoading(true);
          const cases = await fetchNearbyCases(location);
          
          // Filter cases by different criteria
          setNearbyCases(cases);
          
          // Filter urgent cases (high severity, last 24 hours)
          const now = new Date();
          const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
          const urgentResults = cases.filter(c => 
            c.severity === "high" && 
            new Date(c.reportedAt) > yesterday
          );
          
          // Remove duplicates from urgent cases
          setUrgentCases(urgentResults);
          
          // Sort recent cases by timestamp and remove duplicates
          const sortedRecentCases = [...cases].sort((a, b) => 
            new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime()
          );
          
          setRecentCases(sortedRecentCases);
        } catch (error) {
          console.error("Failed to initialize", error);
          // If location fails, still show some cases
          try {
            const cases = await fetchNearbyCases({ latitude: 0, longitude: 0 });
            setNearbyCases(cases);
            setUrgentCases(cases.filter(c => c.severity === "high"));
            setRecentCases([...cases].sort((a, b) => 
              new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime()
            ));
          } catch (e) {
            console.error("Failed to fetch fallback cases", e);
            toast.error("Failed to load animal cases. Please try again.");
          }
        } finally {
          setIsLoading(false);
        }
      }
    };
    
    requestLocationAndFetchCases();
    
    // Ask for notifications permission if user is authenticated
    if (isAuthenticated && "Notification" in window && Notification.permission === "default") {
      setTimeout(() => {
        toast(
          "Enable notifications",
          {
            description: "Get alerted about urgent animal rescues near you",
            action: {
              label: "Allow",
              onClick: () => {
                Notification.requestPermission().then(permission => {
                  if (permission === "granted") {
                    toast.success("Notifications enabled");
                  }
                });
              }
            }
          }
        );
      }, 3000);
    }
  }, [locationRequested, isAuthenticated]);
  
  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border shadow-sm">
        <div className="flex justify-between items-center px-4 py-3.5">
          <h1 className="text-2xl font-bold">Street Animal Care</h1>
          <div className="flex space-x-3">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => toast("Notifications coming soon!")}
            >
              <Bell className="h-5 w-5" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>
      
      {/* Main Content */}
      <main className="pb-4">
        {isLoading ? (
          <div className="h-[70vh] flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-muted-foreground">Looking for animals that need help nearby...</p>
          </div>
        ) : (
          <div>
            {/* Hero Carousel */}
            <HeroCarousel cases={recentCases.slice(0, 5)} />
            
            {/* Urgent Cases */}
            {urgentCases.length > 0 && (
              <AnimalCardGrid
                title="Urgent Rescue"
                cases={urgentCases}
                userLocation={userLocation}
                emptyMessage="No urgent cases nearby"
              />
            )}
            
            {/* Nearby Cases */}
            <AnimalCardGrid
              title="Nearby Animals Need Rescue"
              cases={nearbyCases}
              userLocation={userLocation}
            />
            
            {/* Recent Cases */}
            <AnimalCardGrid
              title="Recently Reported"
              cases={recentCases}
              userLocation={userLocation}
            />
            
            {/* Coming Soon */}
            <section className="mx-4 mt-8 mb-4 p-5 rounded-lg border border-border bg-card/50">
              <h2 className="text-lg font-bold mb-3">Coming Soon</h2>
              <p className="text-sm text-muted-foreground mb-3">
                We're working on additional features like volunteer coordination, 
                shelter connections, and AI-based injury detection.
              </p>
              <Button variant="action" onClick={() => toast("Feature coming soon!")}>
                Learn More
              </Button>
            </section>
          </div>
        )}
      </main>
      
      {/* Animal Map Component */}
      <AnimalMap />
      
      {/* Action Button */}
      <ActionButton />
      
      {/* Navigation */}
      <Navbar />
      
      {/* Sidebar */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
    </div>
  );
};

export default Index;
