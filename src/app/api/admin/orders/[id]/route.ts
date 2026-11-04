import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createServerSupabaseClient, createAdminSupabaseClient } from '@/lib/supabase/server';

const statusSchema = z.object({
  status: z.enum(['pending', 'processing', 'shipped', 'delivered', 'cancelled']),
});

/**
 * PATCH /api/admin/orders/[id]
 *
 * Privileged endpoint for administrators to update fulfillment status.
 * Server verifies that:
 * 1. The caller is authenticated.
 * 2. The caller's role in public.profiles is 'admin'.
 * 3. Only the fulfillment 'status' field is mutated.
 *    Payment status, amounts, customer details cannot be modified via this route.
 */
export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const orderId = params.id;
    const body = await request.json();
    const { status } = statusSchema.parse(body);

    const supabase = await createServerSupabaseClient();
    const adminClient = createAdminSupabaseClient();

    // In local demo mode (no Supabase configured), return success
    if (!supabase || !adminClient) {
      return NextResponse.json({
        success: true,
        demo: true,
        orderId,
        status,
        message: 'Status updated (local demo mode)',
      });
    }

    // Authenticate caller
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized: Authentication required.' },
        { status: 401 }
      );
    }

    // Verify admin role in profiles table
    const { data: profile, error: profileError } = await adminClient
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profileError || profile?.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden: Administrator privileges required.' },
        { status: 403 }
      );
    }

    // Update ONLY fulfillment status (payment_status is deliberately excluded)
    const { data: updated, error: updateError } = await adminClient
      .from('orders')
      .update({ status })
      .eq('id', orderId)
      .select()
      .single();

    if (updateError) {
      return NextResponse.json(
        { error: `Database update failed: ${updateError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      order: updated,
    });
  } catch (err: unknown) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid status', details: err.errors },
        { status: 422 }
      );
    }
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
