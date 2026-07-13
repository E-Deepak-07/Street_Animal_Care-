
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { getCurrentLocation, Location } from "@/utils/locationService";
import { reportAnimalCase } from "@/utils/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Camera, MapPin, X, CheckCheck } from "lucide-react";

const ReportCase = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState<Location | null>(null);
  const [injuryLevel, setInjuryLevel] = useState<string>("moderate");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/auth");
    }
  }, [isAuthenticated, navigate]);
  
  useEffect(() => {
    const getLocation = async () => {
      try {
        const userLocation = await getCurrentLocation();
        setLocation(userLocation);
      } catch (error) {
        console.error("Failed to get location", error);
        toast.error("Could not detect your location. Please enable location services.");
      }
    };
    
    getLocation();
  }, []);
  
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setImage(file);
    
    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.error("You must be logged in to report a case");
      navigate("/auth");
      return;
    }
    
    if (!image) {
      toast.error("Please upload an image of the animal");
      return;
    }
    
    if (!location) {
      toast.error("Location information is required");
      return;
    }
    
    if (!description.trim()) {
      toast.error("Please provide a description of the animal's condition");
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const result = await reportAnimalCase(
        image,
        location,
        description,
        injuryLevel,
        user.id
      );
      
      console.log("Case reported:", result);
      
      setIsSuccess(true);
      
      setTimeout(() => {
        navigate("/");
      }, 3000);
    } catch (error) {
      console.error("Failed to report case", error);
      setIsSubmitting(false);
    }
  };
  
  const triggerImageUpload = () => {
    fileInputRef.current?.click();
  };
  
  const removeImage = () => {
    setImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };
  
  if (isSuccess) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center mb-4 animate-bounce">
          <CheckCheck className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Thank You!</h1>
        <p className="text-center text-muted-foreground mb-4">
          Your report has been submitted successfully. Nearby users will be notified.
        </p>
        <div className="max-w-[200px] mx-auto rounded-lg overflow-hidden mb-4">
          <img 
            src={imagePreview!}
            alt="Reported animal"
            className="w-full h-auto grayscale opacity-80"
          />
        </div>
        <Button
          onClick={() => navigate("/")}
          className="btn-highlight mt-4"
        >
          Return to Home
        </Button>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-10 bg-background border-b border-border shadow-sm">
        <div className="flex justify-between items-center px-4 py-3">
          <Button variant="ghost" onClick={() => navigate(-1)}>
            Cancel
          </Button>
          <h1 className="text-xl font-bold">Report Animal</h1>
          <Button 
            disabled={isSubmitting}
            onClick={handleSubmit}
          >
            Submit
          </Button>
        </div>
      </header>
      
      <main className="p-4">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Image Upload */}
          <div className="space-y-2">
            <Label htmlFor="image">Animal Photo</Label>
            <input
              ref={fileInputRef}
              id="image"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
            
            {imagePreview ? (
              <div className="relative">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full h-60 object-cover rounded-lg"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div
                onClick={triggerImageUpload}
                className="border-2 border-dashed border-border rounded-lg h-60 flex flex-col items-center justify-center cursor-pointer hover:bg-muted/30 transition-colors"
              >
                <Camera className="w-12 h-12 text-muted-foreground mb-2" />
                <p className="text-muted-foreground text-center">
                  Click to upload an image of the animal
                </p>
              </div>
            )}
          </div>
          
          {/* Injury Level */}
          <div className="space-y-2">
            <Label htmlFor="injuryLevel">Injury Level</Label>
            <div className="flex gap-2">
              {["minor", "moderate", "critical"].map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setInjuryLevel(level)}
                  className={`flex-1 py-2 rounded-md text-center capitalize ${
                    injuryLevel === level
                      ? level === "minor" 
                        ? "bg-blue-100 text-blue-700 border-2 border-blue-300"
                        : level === "moderate" 
                        ? "bg-yellow-100 text-yellow-700 border-2 border-yellow-300" 
                        : "bg-red-100 text-red-700 border-2 border-red-300"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
          
          {/* Location */}
          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <div className="flex items-center space-x-2">
              <div className="flex-1 bg-secondary rounded-md p-3 border border-border">
                <div className="flex items-center">
                  <MapPin className="w-5 h-5 text-primary mr-2 flex-shrink-0" />
                  <span className="text-sm truncate">
                    {location?.address || "Detecting location..."}
                  </span>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={async () => {
                  try {
                    const userLocation = await getCurrentLocation();
                    setLocation(userLocation);
                    toast.success("Location updated");
                  } catch (error) {
                    console.error("Failed to update location", error);
                    toast.error("Failed to update location");
                  }
                }}
              >
                Update
              </Button>
            </div>
          </div>
          
          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description of Animal's Condition</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the animal's condition, injuries, or behavior"
              className="min-h-24"
              required
            />
          </div>
        </form>
      </main>
    </div>
  );
};

export default ReportCase;
