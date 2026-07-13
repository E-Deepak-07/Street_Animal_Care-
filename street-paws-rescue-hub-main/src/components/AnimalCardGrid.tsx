
import React from "react";
import { AnimalCase } from "@/utils/api";
import { useNavigate } from "react-router-dom";
import { calculateDistance } from "@/utils/locationService";
import { Button } from "./ui/button";

interface AnimalCardGridProps {
  title: string;
  cases: AnimalCase[];
  userLocation?: { latitude: number; longitude: number } | null;
  isLoading?: boolean;
  emptyMessage?: string;
}

const AnimalCardGrid: React.FC<AnimalCardGridProps> = ({
  title,
  cases,
  userLocation,
  isLoading = false,
  emptyMessage = "No animals found"
}) => {
  const navigate = useNavigate();
  
  // Remove duplicate cases based on description
  const uniqueCases = cases.reduce((acc: AnimalCase[], current) => {
    const x = acc.find(item => item.description === current.description);
    if (!x) {
      return acc.concat([current]);
    } else {
      return acc;
    }
  }, []);
  
  const getUrgencyClass = (severity: string) => {
    switch (severity) {
      case "high":
        return "urgency-high";
      case "medium":
        return "urgency-medium";
      default:
        return "urgency-low";
    }
  };
  
  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    let interval = seconds / 31536000;
    if (interval > 1) return `${Math.floor(interval)}y ago`;
    
    interval = seconds / 2592000;
    if (interval > 1) return `${Math.floor(interval)}mo ago`;
    
    interval = seconds / 86400;
    if (interval > 1) return `${Math.floor(interval)}d ago`;
    
    interval = seconds / 3600;
    if (interval > 1) return `${Math.floor(interval)}h ago`;
    
    interval = seconds / 60;
    if (interval > 1) return `${Math.floor(interval)}m ago`;
    
    return `${Math.floor(seconds)}s ago`;
  };
  
  const getDistance = (animalLocation: { latitude: number; longitude: number }) => {
    if (!userLocation) return null;
    
    const distance = calculateDistance(
      userLocation.latitude,
      userLocation.longitude,
      animalLocation.latitude,
      animalLocation.longitude
    );
    
    // Format distance to be more user-friendly
    if (distance < 1) {
      return `${Math.round(distance * 1000)}m`;
    }
    
    return distance > 100 ? '100+ km' : `${distance.toFixed(1)}km`;
  };
  
  return (
    <section className="section-container">
      <h2 className="section-title">{title}</h2>
      
      {isLoading ? (
        <div className="px-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {[...Array(5)].map((_, index) => (
            <div key={index} className="prime-card animate-pulse">
              <div className="prime-card-image bg-card"></div>
            </div>
          ))}
        </div>
      ) : uniqueCases.length === 0 ? (
        <p className="px-4 text-muted-foreground text-sm">{emptyMessage}</p>
      ) : (
        <div className="carousel-items">
          {uniqueCases.map((animalCase) => (
            <div 
              key={animalCase.id}
              className="prime-card w-36 flex-shrink-0" // Slightly larger card
              onClick={() => navigate(`/case/${animalCase.id}`)}
            >
              <img 
                src={animalCase.image} 
                alt={animalCase.description}
                className="prime-card-image"
              />
              <div className="prime-card-content">
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`urgency-tag ${getUrgencyClass(animalCase.severity)}`}>
                    {animalCase.severity}
                  </span>
                  <span className="time-ago">{formatTimeAgo(animalCase.reportedAt)}</span>
                </div>
                <h3 className="prime-card-title line-clamp-2">{animalCase.description}</h3>
                <div className="flex justify-between items-center mt-1.5 text-xs text-muted-foreground">
                  <span className="truncate text-[10px] max-w-[60%]">{animalCase.location.address}</span>
                  {userLocation && (
                    <span className="distance-tag">{getDistance(animalCase.location)}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default AnimalCardGrid;
