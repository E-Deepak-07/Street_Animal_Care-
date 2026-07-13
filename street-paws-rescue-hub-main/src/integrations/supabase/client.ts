
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = "https://gscnwsutkghzargxaqhd.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdzY253c3V0a2doemFyZ3hhcWhkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDY4NDgxMjYsImV4cCI6MjA2MjQyNDEyNn0.I_uSjgjfSfYTGXouwhQQ5u1dJamWjB7-as9DqnewzdE";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    autoRefreshToken: true,
    persistSession: true,
  }
});

// Helper function to get image URL from Supabase Storage
export const getImageUrl = (bucketName: string, filePath: string): string => {
  if (!bucketName || !filePath) return '';
  return `${SUPABASE_URL}/storage/v1/object/public/${bucketName}/${filePath}`;
};

// Helper function to format location for display
export const formatLocation = (lat: number, lng: number): string => {
  if (!lat || !lng) return 'Unknown location';
  return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
};

// Update user location in profile
export const updateUserLocation = async (userId: string, latitude: number, longitude: number) => {
  return await supabase
    .from('profiles')
    .update({ 
      location_lat: latitude,
      location_lng: longitude,
      updated_at: new Date().toISOString()
    })
    .eq('id', userId);
};

// Register device token for push notifications
export const registerDeviceToken = async (userId: string, token: string) => {
  // Check if token already exists
  const { data } = await supabase
    .from('device_tokens')
    .select('*')
    .eq('token', token)
    .single();
  
  // If token exists but belongs to another user, update it
  // Or if it doesn't exist, insert it
  if (!data) {
    return await supabase
      .from('device_tokens')
      .insert([{ 
        user_id: userId,
        token 
      }]);
  } else if (data.user_id !== userId) {
    return await supabase
      .from('device_tokens')
      .update({ user_id: userId })
      .eq('token', token);
  }
  
  // Token already exists for this user, nothing to do
  return { error: null };
};
