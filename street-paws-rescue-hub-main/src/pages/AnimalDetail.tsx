
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchCaseById, AnimalCase } from "@/utils/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { ArrowLeft, Share2, MapPin, Clock, User } from "lucide-react";

const AnimalDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [animalCase, setAnimalCase] = useState<AnimalCase | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    const getCaseDetails = async () => {
      if (!id) return;
      
      try {
        setIsLoading(true);
        const result = await fetchCaseById(id);
        setAnimalCase(result);
      } catch (error) {
        console.error(`Failed to fetch case ${id}`, error);
        toast.error("Failed to load case details");
      } finally {
        setIsLoading(false);
      }
    };
    
    getCaseDetails();
  }, [id]);
  
  const handleShare = async () => {
    if (!animalCase) return;
    
    const shareText = `Help needed: ${animalCase.description} at ${animalCase.location.address}`;
    const shareUrl = window.location.href;
    
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Street Animal Care',
          text: shareText,
          url: shareUrl,
        });
      } else {
        // Fallback for browsers that don't support the Web Share API
        navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
        toast.success("Link copied to clipboard!");
      }
    } catch (error) {
      console.error("Error sharing", error);
    }
  };
  
  const getFormattedDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high": return "bg-red-500";
      case "medium": return "bg-amber-500";
      case "low": return "bg-green-500";
      default: return "bg-blue-500";
    }
  };
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-muted-foreground">Loading case details...</p>
      </div>
    );
  }
  
  if (!animalCase) {
    return (
      <div className="min-h-screen p-4">
        <div className="flex flex-col items-center justify-center h-full">
          <h2 className="text-2xl font-bold mb-4">Case Not Found</h2>
          <p className="text-muted-foreground mb-6">The animal case you're looking for doesn't exist or has been removed.</p>
          <Button onClick={() => navigate("/")}>Return to Home</Button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-lg shadow-sm">
        <div className="flex justify-between items-center px-4 py-3">
          <Button variant="ghost" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5 mr-1" />
            Back
          </Button>
          <Button variant="outline" onClick={handleShare}>
            <Share2 className="w-5 h-5 mr-1" />
            Share
          </Button>
        </div>
      </div>
      
      {/* Main */}
      <main>
        {/* Image */}
        <div className="relative">
          <img 
            src={animalCase.image}
            alt={animalCase.description}
            className="w-full aspect-video object-cover"
          />
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
            <Badge className={`${getSeverityColor(animalCase.severity)} mb-2`}>
              {animalCase.severity.toUpperCase()}
            </Badge>
            <h1 className="text-xl font-bold text-white">{animalCase.description}</h1>
          </div>
        </div>
        
        {/* Details */}
        <div className="p-4 space-y-6">
          {/* Info Cards */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-card border border-border rounded-lg p-3 shadow-sm">
              <div className="flex items-center mb-1">
                <MapPin className="w-4 h-4 text-primary mr-1" />
                <span className="text-xs text-muted-foreground">Location</span>
              </div>
              <p className="text-sm font-medium">{animalCase.location.address}</p>
            </div>
            
            <div className="bg-card border border-border rounded-lg p-3 shadow-sm">
              <div className="flex items-center mb-1">
                <Clock className="w-4 h-4 text-primary mr-1" />
                <span className="text-xs text-muted-foreground">Reported</span>
              </div>
              <p className="text-sm font-medium">{getFormattedDate(animalCase.reportedAt)}</p>
            </div>
          </div>
          
          {/* Status */}
          <div className="bg-card border border-border rounded-lg p-4 shadow-sm">
            <h3 className="font-bold mb-2">Current Status</h3>
            <div className="bg-secondary/50 rounded-lg p-3">
              <div className="flex justify-between items-center">
                <span>
                  {animalCase.status === "reported" && "Waiting for help"}
                  {animalCase.status === "inProgress" && "Help is on the way"}
                  {animalCase.status === "resolved" && "Case resolved"}
                </span>
                {animalCase.status === "reported" && (
                  <Badge variant="outline" className="bg-yellow-500/20 text-yellow-700 dark:text-yellow-300">
                    New
                  </Badge>
                )}
                {animalCase.status === "inProgress" && (
                  <Badge variant="outline" className="bg-blue-500/20 text-blue-700 dark:text-blue-300">
                    In Progress
                  </Badge>
                )}
                {animalCase.status === "resolved" && (
                  <Badge variant="outline" className="bg-green-500/20 text-green-700 dark:text-green-300">
                    Resolved
                  </Badge>
                )}
              </div>
            </div>
          </div>
          
          {/* Call to Action */}
          <div className="space-y-4 mt-6">
            <Button className="w-full" variant="default">
              I Can Help This Animal
            </Button>
            
            <Button className="w-full" variant="outline">
              Contact Nearby Shelter
            </Button>
          </div>
          
          {/* Disclaimer */}
          <div className="text-xs text-muted-foreground mt-6 border-t border-border pt-4">
            <p>
              When helping an injured animal, always prioritize your safety. If possible, 
              contact a professional animal rescue service or veterinarian for guidance.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AnimalDetail;
