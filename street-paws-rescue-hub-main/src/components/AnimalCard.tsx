
import { Link } from "react-router-dom";
import { AnimalCase } from "@/utils/api";
import { Badge } from "@/components/ui/badge";

interface AnimalCardProps {
  animalCase: AnimalCase;
  className?: string;
}

const AnimalCard = ({ animalCase, className = "" }: AnimalCardProps) => {
  const { id, image, description, location, severity, reportedAt } = animalCase;
  
  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";
    
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";
    
    return Math.floor(seconds) + " seconds ago";
  };
  
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high": return "bg-red-500";
      case "medium": return "bg-amber-500";
      case "low": return "bg-green-500";
      default: return "bg-blue-500";
    }
  };
  
  return (
    <Link to={`/case/${id}`} className={`netflix-card card-hover ${className}`}>
      <div className="relative aspect-[2/3] overflow-hidden rounded-md">
        <img 
          src={image} 
          alt={description} 
          className="w-full h-full object-cover"
          style={{ filter: "saturate(0.6)" }}
        />
        <div className="netflix-card-content">
          <Badge className={`${getSeverityColor(severity)} mb-2`}>
            {severity.toUpperCase()}
          </Badge>
          <h3 className="font-bold text-sm line-clamp-2">{description}</h3>
          <div className="flex justify-between items-center mt-1">
            <span className="text-xs opacity-75">{location.address}</span>
            <span className="text-xs opacity-75">{getTimeAgo(reportedAt)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default AnimalCard;
