
import { toast } from "sonner";
import { Location } from "./locationService";
import { supabase, getImageUrl } from "@/integrations/supabase/client";

export interface AnimalCase {
  id: string;
  image: string;
  location: Location;
  description: string;
  severity: "low" | "medium" | "high";
  reportedBy: string;
  reportedAt: string;
  status: "reported" | "inProgress" | "resolved";
}

// Map from Supabase data to AnimalCase interface
const mapToAnimalCase = (report: any): AnimalCase => {
  return {
    id: report.id,
    image: report.image_url,
    location: {
      latitude: report.location_lat,
      longitude: report.location_lng,
      address: report.location_address || "Unknown location"
    },
    description: report.description,
    severity: mapInjuryToSeverity(report.injury_level),
    reportedBy: report.user_id,
    reportedAt: report.created_at,
    status: "reported" // Default status for now
  };
};

// Map injury level to severity
const mapInjuryToSeverity = (injury: string): "low" | "medium" | "high" => {
  switch (injury) {
    case "critical":
      return "high";
    case "moderate":
      return "medium";
    case "minor":
      return "low";
    default:
      return "medium";
  }
};

// Fetch nearby animal cases
export const fetchNearbyCases = async (location: Location, radiusKm: number = 5): Promise<AnimalCase[]> => {
  try {
    // Use the RPC function to get nearby cases
    const { data: reports, error } = await supabase
      .rpc('get_nearby_rescue_reports', {
        user_lat: location.latitude,
        user_lng: location.longitude,
        radius_km: radiusKm,
        hours_ago: 24 // Show reports from last 24 hours
      });
    
    if (error) {
      console.error("Error fetching nearby cases:", error);
      toast.error("Failed to load nearby cases");
      throw error;
    }
    
    // Convert to AnimalCase format
    return reports ? reports.map(mapToAnimalCase) : [];
  } catch (error) {
    console.error("Failed to fetch nearby cases", error);
    toast.error("Failed to load nearby cases. Please try again.");
    throw error;
  }
};

// Fetch a specific case by ID
export const fetchCaseById = async (id: string): Promise<AnimalCase | null> => {
  try {
    const { data: report, error } = await supabase
      .from('rescue_reports')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) {
      console.error(`Failed to fetch case ${id}:`, error);
      toast.error("Failed to load case details");
      throw error;
    }
    
    return report ? mapToAnimalCase(report) : null;
  } catch (error) {
    console.error(`Failed to fetch case ${id}`, error);
    toast.error("Failed to load case details. Please try again.");
    throw error;
  }
};

// Report a new animal case
export const reportAnimalCase = async (
  image: File,
  location: Location,
  description: string,
  injuryLevel: string,
  userId: string
): Promise<AnimalCase> => {
  try {
    // Upload image to Supabase Storage
    const fileName = `${userId}/${Date.now()}_${image.name.replace(/\s/g, '_')}`;
    
    const { data: uploadData, error: uploadError } = await supabase
      .storage
      .from('rescues')
      .upload(fileName, image);
    
    if (uploadError) {
      console.error("Failed to upload image:", uploadError);
      toast.error("Failed to upload image");
      throw uploadError;
    }
    
    // Get the public URL for the uploaded image
    const imageUrl = getImageUrl('rescues', fileName);
    
    // Determine urgency level based on injury
    const urgencyLevel = injuryLevel === 'critical' ? 'urgent' : 'normal';
    
    // Save report to database
    const { data: reportData, error: reportError } = await supabase
      .from('rescue_reports')
      .insert([{
        user_id: userId,
        image_url: imageUrl,
        description,
        injury_level: injuryLevel,
        location_lat: location.latitude,
        location_lng: location.longitude,
        location_address: location.address,
        urgency_level: urgencyLevel
      }])
      .select()
      .single();
    
    if (reportError) {
      console.error("Failed to save report:", reportError);
      toast.error("Failed to submit report");
      throw reportError;
    }
    
    // Trigger the edge function for notifications
    const edgeFunctionUrl = `${supabase.supabaseUrl}/functions/v1/send-nearby-notifications`;
    const { error: notifyError } = await supabase.functions.invoke('send-nearby-notifications', {
      body: { record: reportData }
    });
    
    if (notifyError) {
      console.error("Failed to send notifications:", notifyError);
      // Don't throw here, as the report was successfully created
    }
    
    toast.success("Animal case reported successfully!");
    
    return mapToAnimalCase(reportData);
  } catch (error) {
    console.error("Failed to report animal case", error);
    toast.error("Failed to report case. Please try again.");
    throw error;
  }
};
