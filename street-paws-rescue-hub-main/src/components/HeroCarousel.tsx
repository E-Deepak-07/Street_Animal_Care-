
import React, { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AnimalCase } from "@/utils/api";
import { useNavigate } from "react-router-dom";

interface HeroCarouselProps {
  cases: AnimalCase[];
  isLoading?: boolean;
}

const HeroCarousel: React.FC<HeroCarouselProps> = ({ cases, isLoading = false }) => {
  // Remove duplicates
  const uniqueCases = cases.reduce((acc: AnimalCase[], current) => {
    const x = acc.find(item => item.description === current.description);
    if (!x) {
      return acc.concat([current]);
    } else {
      return acc;
    }
  }, []);
  
  const [activeIndex, setActiveIndex] = useState(0);
  const navigate = useNavigate();
  
  // Auto-scroll functionality
  useEffect(() => {
    if (uniqueCases.length === 0) return;
    
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % uniqueCases.length);
    }, 5000);
    
    return () => clearInterval(interval);
  }, [uniqueCases]);
  
  const goToSlide = (index: number) => {
    setActiveIndex((index + uniqueCases.length) % uniqueCases.length);
  };
  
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
  
  if (isLoading) {
    return (
      <div className="hero-carousel bg-card/50 animate-pulse flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }
  
  if (uniqueCases.length === 0) {
    return (
      <div className="hero-carousel bg-card flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">No animal rescue cases available</p>
          <Button variant="action" onClick={() => navigate("/report")}>
            Report an Animal in Need
          </Button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="hero-carousel">
      {uniqueCases.map((animalCase, index) => (
        <div
          key={animalCase.id}
          className={`hero-slide ${activeIndex === index ? "opacity-100" : "opacity-0"}`}
          style={{ zIndex: activeIndex === index ? 2 : 1 }}
        >
          <img
            src={animalCase.image}
            alt={animalCase.description}
            className="w-full h-full object-cover"
          />
          <div className="hero-slide-content">
            <div className="mb-2">
              <span className={`urgency-tag ${getUrgencyClass(animalCase.severity)}`}>
                {animalCase.severity.toUpperCase()}
              </span>
            </div>
            <h2 className="text-2xl font-bold mb-2 line-clamp-2">{animalCase.description}</h2>
            <p className="mb-4 text-muted-foreground text-sm line-clamp-1">
              {animalCase.location.address || "Unknown location"} • {formatTimeAgo(animalCase.reportedAt)}
            </p>
            <Button 
              onClick={() => navigate(`/case/${animalCase.id}`)}
              variant="action"
              size="default"
              className="w-auto"
            >
              Take Action
            </Button>
          </div>
        </div>
      ))}
      
      {/* Carousel controls */}
      <div className="slider-controls">
        <Button 
          onClick={() => goToSlide(activeIndex - 1)}
          variant="ghost" 
          size="icon"
          className="slider-control-button"
        >
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <Button 
          onClick={() => goToSlide(activeIndex + 1)}
          variant="ghost" 
          size="icon"
          className="slider-control-button"
        >
          <ChevronRight className="w-5 h-5" />
        </Button>
      </div>
      
      {/* Dots indicator */}
      <div className="absolute bottom-4 left-0 right-0 flex justify-center space-x-2 z-10">
        {uniqueCases.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-2 h-2 rounded-full transition-all ${
              activeIndex === index ? "bg-primary w-4" : "bg-primary/50"
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

// Helper function to format time ago
const formatTimeAgo = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  let interval = seconds / 31536000;
  if (interval > 1) return `${Math.floor(interval)} years ago`;
  
  interval = seconds / 2592000;
  if (interval > 1) return `${Math.floor(interval)} months ago`;
  
  interval = seconds / 86400;
  if (interval > 1) return `${Math.floor(interval)} days ago`;
  
  interval = seconds / 3600;
  if (interval > 1) return `${Math.floor(interval)} hours ago`;
  
  interval = seconds / 60;
  if (interval > 1) return `${Math.floor(interval)} minutes ago`;
  
  return `${Math.floor(seconds)} seconds ago`;
};

export default HeroCarousel;
