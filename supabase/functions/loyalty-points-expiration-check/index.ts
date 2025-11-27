import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.81.1";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Starting loyalty points expiration check...');

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Calculate date 30 days from now
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    const thirtyDaysISO = thirtyDaysFromNow.toISOString();

    const today = new Date().toISOString();

    console.log('Checking for points expiring between:', today, 'and', thirtyDaysISO);

    // Find all users with points that expire in the next 30 days
    // Group by user to aggregate their expiring points
    const { data: expiringPoints, error: pointsError } = await supabase
      .from('loyalty_points')
      .select('user_id, points_earned, points_spent, expires_at')
      .eq('transaction_type', 'earned')
      .gte('expires_at', today)
      .lte('expires_at', thirtyDaysISO)
      .order('expires_at', { ascending: true });

    if (pointsError) {
      console.error('Error fetching expiring points:', pointsError);
      throw pointsError;
    }

    console.log('Found expiring point records:', expiringPoints?.length || 0);

    if (!expiringPoints || expiringPoints.length === 0) {
      console.log('No points expiring in the next 30 days');
      return new Response(
        JSON.stringify({ message: 'No points expiring in the next 30 days' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Group by user and calculate net expiring points (earned - spent)
    const userExpiringPoints = new Map<string, { points: number, expiresAt: string }>();
    
    for (const point of expiringPoints) {
      const userId = point.user_id;
      const netPoints = point.points_earned - point.points_spent;
      
      if (netPoints > 0) {
        const existing = userExpiringPoints.get(userId);
        if (!existing) {
          userExpiringPoints.set(userId, {
            points: netPoints,
            expiresAt: point.expires_at
          });
        } else {
          existing.points += netPoints;
          // Keep the earliest expiration date
          if (new Date(point.expires_at) < new Date(existing.expiresAt)) {
            existing.expiresAt = point.expires_at;
          }
        }
      }
    }

    console.log('Users with expiring points:', userExpiringPoints.size);

    // Check which users already have a recent notification (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const sevenDaysAgoISO = sevenDaysAgo.toISOString();

    const notificationsToCreate = [];

    for (const [userId, data] of userExpiringPoints.entries()) {
      // Check if user already has a recent expiration notification
      const { data: recentNotifications } = await supabase
        .from('notifications')
        .select('id')
        .eq('user_id', userId)
        .ilike('title', '%puntos están por expirar%')
        .gte('created_at', sevenDaysAgoISO)
        .limit(1);

      if (recentNotifications && recentNotifications.length > 0) {
        console.log(`User ${userId} already notified recently, skipping`);
        continue;
      }

      // Calculate days until expiration
      const daysUntilExpiration = Math.ceil(
        (new Date(data.expiresAt).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
      );

      notificationsToCreate.push({
        user_id: userId,
        title: '⚠️ Tus puntos están por expirar',
        message: `Tienes ${data.points} puntos que expiran en ${daysUntilExpiration} días. ¡Úsalos antes del ${new Date(data.expiresAt).toLocaleDateString('es-PE')} para no perderlos!`,
        package_id: null,
      });
    }

    console.log('Notifications to create:', notificationsToCreate.length);

    if (notificationsToCreate.length > 0) {
      const { error: notifyError } = await supabase
        .from('notifications')
        .insert(notificationsToCreate);

      if (notifyError) {
        console.error('Error creating notifications:', notifyError);
        throw notifyError;
      }

      console.log(`Successfully created ${notificationsToCreate.length} expiration notifications`);
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `Processed ${userExpiringPoints.size} users with expiring points`,
        notificationsCreated: notificationsToCreate.length
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    console.error('Error in loyalty-points-expiration-check:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
