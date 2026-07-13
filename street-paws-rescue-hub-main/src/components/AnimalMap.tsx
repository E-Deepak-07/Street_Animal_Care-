
import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { Icon } from "leaflet";
import { Location, getCurrentLocation } from "@/utils/locationService";
import { AnimalCase, fetchNearbyCases } from "@/utils/api";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { useTheme } from "@/context/ThemeContext";
import { Map as MapIcon } from "lucide-react";
import "leaflet/dist/leaflet.css";

// Need to fix Leaflet marker issue in React
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIconShadow from "leaflet/dist/images/marker-shadow.png";

// Create custom icons for the map
const userIcon = new Icon({
  iconUrl: markerIcon,
  shadowUrl: markerIconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  className: "user-marker",
});

const animalIcon = new Icon({
  iconUrl: markerIcon,
  shadowUrl: markerIconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  className: "animal-marker",
});

// Component to update map view when user's location changes
const LocationMarker = ({ position }: { position: [number, number] }) => {
  const map = useMap();
  
  useEffect(() => {
    // Only try to fly to the position when map is ready
    if (map && map.getZoom() !== undefined) {
      map.flyTo(position, map.getZoom());
    }
  }, [position, map]);
  
  return null;
};

const AnimalMap = () => {
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [userLocation, setUserLocation] = useState<Location | null>(null);
  const [animalCases, setAnimalCases] = useState<AnimalCase[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { theme, mapStyle } = useTheme();
  
  const loadMapData = async () => {
    setIsLoading(true);
    
    try {
      // Get user location
      const location = await getCurrentLocation();
      setUserLocation(location);
      
      // Load animal cases
      const cases = await fetchNearbyCases(location, 10);
      setAnimalCases(cases);
    } catch (error) {
      console.error("Error loading map data:", error);
      toast.error("Failed to load map data. Please check your permissions.");
    } finally {
      setIsLoading(false);
    }
  };
  
  const openMap = async () => {
    setIsMapOpen(true);
    await loadMapData();
  };
  
  const handleRefreshLocation = async () => {
    if (!userLocation) return;
    
    try {
      const location = await getCurrentLocation();
      setUserLocation(location);
    } catch (error) {
      console.error("Error updating location:", error);
      toast.error("Failed to update your location");
    }
  };
  
  // Add CSS to style Leaflet elements according to theme
  useEffect(() => {
    if (isMapOpen) {
      const style = document.createElement('style');
      style.innerHTML = `
        .leaflet-container {
          height: 100%;
          width: 100%;
          background-color: ${theme === "dark" ? "#1a1a1a" : "#f7f7f7"};
        }
        .leaflet-popup-content-wrapper {
          background-color: ${theme === "dark" ? "#222" : "#fff"};
          color: ${theme === "dark" ? "#fff" : "#222"};
        }
        .leaflet-popup-tip {
          background-color: ${theme === "dark" ? "#222" : "#fff"};
        }
        .user-marker {
          filter: hue-rotate(100deg);
        }
        .animal-marker {
          filter: hue-rotate(320deg);
        }
      `;
      document.head.appendChild(style);
      
      return () => {
        document.head.removeChild(style);
      };
    }
  }, [isMapOpen, theme]);
  
  return (
    <>
      <Button 
        onClick={openMap} 
        className="fixed bottom-24 left-6 z-20 rounded-full w-16 h-16 p-0 bg-primary/90 dark:bg-primary/90 shadow-lg"
        aria-label="Open Map"
      >
        <MapIcon className="w-8 h-8 text-primary-foreground" />
      </Button>
      
      <Dialog open={isMapOpen} onOpenChange={setIsMapOpen}>
        <DialogContent className="max-w-full w-[95vw] h-[90vh] p-0">
          <DialogTitle className="sr-only">Animal Location Map</DialogTitle>
          {isLoading ? (
            <div className="h-full flex flex-col items-center justify-center">
              <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-4 text-muted-foreground">Loading map data...</p>
            </div>
          ) : (
            <div className="w-full h-full relative">
              {userLocation ? (
                <MapContainer
                  className="w-full h-full"
                  center={[userLocation.latitude, userLocation.longitude]}
                  zoom={13}
                >
                  <TileLayer
                    url={theme === "dark" 
                      ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                      : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    }
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  />
                  
                  {/* User location marker */}
                  <Marker 
                    position={[userLocation.latitude, userLocation.longitude]}
                    icon={userIcon}
                  >
                    <Popup>
                      <div className="p-2">
                        <h3 className="font-bold mb-1">Your Location</h3>
                        <p className="text-sm text-muted-foreground">Tap to recenter map</p>
                      </div>
                    </Popup>
                  </Marker>
                  
                  {/* Animal case markers */}
                  {animalCases.map(animalCase => (
                    <Marker
                      key={animalCase.id}
                      position={[animalCase.location.latitude, animalCase.location.longitude]}
                      icon={animalIcon}
                    >
                      <Popup>
                        <div className="p-2 max-w-xs">
                          <div className="w-full h-32 overflow-hidden rounded-md mb-2">
                            <img 
                              src={animalCase.image} 
                              alt={animalCase.description}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <h3 className="font-bold mb-1 line-clamp-2">{animalCase.description}</h3>
                          <div className="flex justify-between text-xs text-muted-foreground mb-2">
                            <span>{animalCase.location.address || "Unknown location"}</span>
                            <span className="font-semibold text-destructive uppercase">{animalCase.severity}</span>
                          </div>
                          <Button 
                            className="w-full"
                            variant="default"
                            onClick={() => window.location.href = `/case/${animalCase.id}`}
                          >
                            Take Action
                          </Button>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                  
                  <LocationMarker position={[userLocation.latitude, userLocation.longitude]} />
                </MapContainer>
              ) : (
                <div className="h-full flex flex-col items-center justify-center p-4">
                  <p className="text-center mb-4">Location access is required to view the map.</p>
                  <Button onClick={loadMapData}>Allow Location Access</Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AnimalMap;
