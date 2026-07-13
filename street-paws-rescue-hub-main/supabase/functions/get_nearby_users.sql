
-- Function to get nearby users based on a report's location
CREATE OR REPLACE FUNCTION public.get_nearby_users(
  report_lat DOUBLE PRECISION,
  report_lng DOUBLE PRECISION,
  radius_km DOUBLE PRECISION DEFAULT 5
)
RETURNS SETOF public.profiles AS $$
BEGIN
  RETURN QUERY
  SELECT p.*
  FROM public.profiles p
  WHERE p.location_lat IS NOT NULL
    AND p.location_lng IS NOT NULL
    AND public.calculate_distance(report_lat, report_lng, p.location_lat, p.location_lng) <= radius_km;
END;
$$ LANGUAGE plpgsql;
