
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.43.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Function to handle CORS preflight requests
function handleCors(req: Request) {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }
  return null;
}

serve(async (req: Request) => {
  // Handle CORS
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  try {
    // Create a Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL') as string;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') as string;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get request data
    const { record } = await req.json();
    
    if (!record) {
      return new Response(JSON.stringify({ error: 'No record provided' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      });
    }

    console.log('Processing notification for rescue report:', record.id);

    // Find users within 5km of the rescue report
    const { data: nearbyProfiles, error: profilesError } = await supabase
      .rpc('get_nearby_users', {
        report_lat: record.location_lat,
        report_lng: record.location_lng,
        radius_km: 5
      });

    if (profilesError) {
      console.error('Error fetching nearby profiles:', profilesError);
      return new Response(JSON.stringify({ error: profilesError.message }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    console.log(`Found ${nearbyProfiles?.length || 0} nearby users`);

    // Get FCM tokens for these users
    const userIds = nearbyProfiles?.map(profile => profile.id) || [];
    
    if (userIds.length === 0) {
      return new Response(JSON.stringify({ message: 'No nearby users found' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });
    }

    const { data: deviceTokens, error: tokensError } = await supabase
      .from('device_tokens')
      .select('token')
      .in('user_id', userIds);

    if (tokensError) {
      console.error('Error fetching device tokens:', tokensError);
      return new Response(JSON.stringify({ error: tokensError.message }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    // If no tokens found, return early
    if (!deviceTokens || deviceTokens.length === 0) {
      return new Response(JSON.stringify({ message: 'No device tokens found for nearby users' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });
    }

    // Collect the tokens
    const tokens = deviceTokens.map(item => item.token);
    console.log(`Sending notifications to ${tokens.length} devices`);

    // Get FCM server key from environment
    const fcmServerKey = Deno.env.get('FCM_SERVER_KEY');
    if (!fcmServerKey) {
      console.error('FCM_SERVER_KEY is not set');
      return new Response(JSON.stringify({ error: 'FCM configuration missing' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      });
    }

    // Prepare the message
    const notificationPayload = {
      notification: {
        title: 'Animal in need nearby!',
        body: `An animal was reported ${record.urgency_level === 'urgent' ? 'urgently ' : ''}needing help near you.`,
      },
      data: {
        reportId: record.id,
        click_action: 'FLUTTER_NOTIFICATION_CLICK',
      },
    };

    // Send notifications to FCM
    const fcmPromises = tokens.map(token => {
      return fetch('https://fcm.googleapis.com/fcm/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `key=${fcmServerKey}`,
        },
        body: JSON.stringify({
          to: token,
          ...notificationPayload,
        }),
      });
    });

    // Wait for all notifications to be sent
    await Promise.all(fcmPromises);

    return new Response(JSON.stringify({ success: true, notificationsSent: tokens.length }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  } catch (error) {
    console.error('Error processing notification:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});
