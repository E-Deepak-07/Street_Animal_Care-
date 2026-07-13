
export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
}

// Get user's current location
export const getCurrentLocation = async (): Promise<Location> => {
  try {
    // Request permission if needed first
    const permissionStatus = await requestLocationPermission();
    
    if (permissionStatus !== 'granted') {
      throw new Error('Location permission denied');
    }
    
    // Use the Geolocation API to get current position
    const position = await new Promise<GeolocationPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      });
    });
    
    const { latitude, longitude } = position.coords;
    
    // Try to get address from coordinates
    let address;
    try {
      address = await getAddressFromCoordinates(latitude, longitude);
    } catch (error) {
      console.error("Error getting address:", error);
      // Continue without address
    }
    
    return {
      latitude,
      longitude,
      address
    };
  } catch (error) {
    console.error("Failed to get location:", error);
    // Return default location as fallback (central NYC)
    return {
      latitude: 40.7128,
      longitude: -74.0060,
      address: "Location unavailable"
    };
  }
};

// Request location permission
export const requestLocationPermission = async (): Promise<string> => {
  if (!navigator || !navigator.permissions) {
    return 'unsupported';
  }

  try {
    const result = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
    return result.state;
  } catch (error) {
    console.error("Error checking location permission:", error);
    return 'denied';
  }
};

// Get address from coordinates using reverse geocoding
export const getAddressFromCoordinates = async (latitude: number, longitude: number): Promise<string> => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
    );
    
    if (!response.ok) {
      throw new Error('Geocoding API error');
    }
    
    const data = await response.json();
    return data.display_name || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
  } catch (error) {
    console.error("Geocoding error:", error);
    return `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
  }
};

// Calculate distance between two coordinates in kilometers (Haversine formula)
export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371; // Earth's radius in km
  const dLat = degToRad(lat2 - lat1);
  const dLon = degToRad(lon2 - lon1);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(degToRad(lat1)) * Math.cos(degToRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c; // Distance in km
  
  return Number(distance.toFixed(1));
};

// Convert degrees to radians
const degToRad = (degrees: number): number => {
  return degrees * (Math.PI / 180);
};
