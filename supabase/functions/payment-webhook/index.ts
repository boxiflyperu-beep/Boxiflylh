import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.81.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface PaymentWebhookData {
  paymentId: string;
  transactionId: string;
  status: 'pending' | 'paid' | 'failed';
  method: 'yape' | 'plin' | 'bank_transfer';
  amount: number;
  metadata?: any;
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Payment webhook received');

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const body: PaymentWebhookData = await req.json();
    const { paymentId, transactionId, status, method, amount, metadata } = body;

    console.log('Processing payment webhook:', { paymentId, status, method });

    // Update payment status
    const { data: payment, error: paymentError } = await supabaseClient
      .from('payments')
      .update({
        payment_status: status,
        transaction_id: transactionId,
        payment_method: method,
        paid_at: status === 'paid' ? new Date().toISOString() : null,
      })
      .eq('id', paymentId)
      .select('*, packages(id, tracking_number, user_id, current_status)')
      .single();

    if (paymentError) {
      console.error('Error updating payment:', paymentError);
      throw paymentError;
    }

    console.log('Payment updated successfully:', payment);

    // If payment is successful, update package status
    if (status === 'paid' && payment.packages) {
      const pkg = Array.isArray(payment.packages) ? payment.packages[0] : payment.packages;
      
      // Only update if package is in ready_delivery status
      if (pkg.current_status === 'ready_delivery') {
        const { error: packageError } = await supabaseClient
          .from('packages')
          .update({ current_status: 'delivered' })
          .eq('id', pkg.id);

        if (packageError) {
          console.error('Error updating package status:', packageError);
        } else {
          console.log('Package status updated to delivered');
        }
      }

      // Create notification
      const { error: notificationError } = await supabaseClient
        .from('notifications')
        .insert({
          user_id: pkg.user_id,
          package_id: pkg.id,
          title: 'Pago Confirmado',
          message: `Tu pago de $${amount.toFixed(2)} por el paquete ${pkg.tracking_number} ha sido confirmado. Tu paquete está en camino.`,
        });

      if (notificationError) {
        console.error('Error creating notification:', notificationError);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Webhook processed successfully',
        data: {
          paymentId,
          status,
          processedAt: new Date().toISOString(),
        },
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error in payment webhook:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(
      JSON.stringify({
        success: false,
        error: errorMessage,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});
