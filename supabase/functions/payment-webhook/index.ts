import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.81.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface CulqiWebhookEvent {
  object: string;
  type: string;
  data: {
    object: {
      id: string;
      object: string;
      creation_date: number;
      amount: number;
      amount_refunded: number;
      currency_code: string;
      email: string;
      description: string;
      source: {
        object: string;
        id: string;
        type: string;
        creation_date: number;
        email: string;
        card_number: string;
        last_four: string;
        active: boolean;
        iin: {
          object: string;
          bin: string;
          card_brand: string;
          card_type: string;
          card_category: string;
          issuer: {
            name: string;
            country: string;
            country_code: string;
            website: string;
            phone_number: string;
          };
          installments_allowed: number[];
        };
        client: {
          ip: string;
          ip_country: string;
          ip_country_code: string;
          browser: string;
          device_fingerprint: string;
          device_type: string;
        };
        metadata: Record<string, any>;
      };
      outcome: {
        type: string;
        code: string;
        merchant_message: string;
        user_message: string;
      };
      reference_code: string;
      authorization_code: string;
      metadata: Record<string, any>;
      total_fee: number;
      fee_details: {
        fixed_fee: {
          total: number;
          currency_code: string;
        };
        variable_fee: {
          total: number;
          currency_code: string;
        };
      };
      net: number;
      dispute: boolean;
      capture: boolean;
      captured_at: number | null;
      refunded: boolean;
      refunds: any[];
      merchant: string;
    };
  };
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Culqi webhook received');

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const webhookEvent: CulqiWebhookEvent = await req.json();
    console.log('Webhook event type:', webhookEvent.type);
    console.log('Webhook event data:', JSON.stringify(webhookEvent.data, null, 2));

    // Extract charge data
    const charge = webhookEvent.data.object;
    const eventType = webhookEvent.type;
    const chargeId = charge.id;
    const amount = charge.amount;
    
    // Determine status based on event type
    let status = 'pending';
    if (eventType === 'charge.creation.succeeded' || eventType === 'charge.update.succeeded') {
      status = 'succeeded';
    } else if (eventType === 'charge.update.failed') {
      status = 'failed';
    }

    // Save webhook event to database
    const { error: insertError } = await supabaseClient
      .from('payments_webhooks')
      .insert({
        event_type: eventType,
        charge_id: chargeId,
        amount: amount,
        status: status,
        raw: webhookEvent as any,
      });

    if (insertError) {
      console.error('Error saving webhook event:', insertError);
      // Still return 200 OK even if save fails
      return new Response(
        JSON.stringify({ ok: false }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      );
    }

    console.log('Webhook event saved successfully:', { eventType, chargeId, amount, status });

    // Return success response
    return new Response(
      JSON.stringify({ ok: true }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error processing Culqi webhook:', error);
    // Always return 200 OK to Culqi, even on error
    return new Response(
      JSON.stringify({ ok: false }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  }
});
