import { NextRequest, NextResponse } from 'next/server';
import { createCheckoutSession } from '@/lib/stripe';

export async function POST(request: NextRequest) {
  try {
    const { priceId, customerEmail, planName } = await request.json();

    if (!priceId || !customerEmail) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const successUrl = `${request.nextUrl.origin}/dashboard?success=true&plan=${planName}`;
    const cancelUrl = `${request.nextUrl.origin}/pricing?canceled=true`;

    const session = await createCheckoutSession({
      priceId,
      customerEmail,
      successUrl,
      cancelUrl,
    });

    return NextResponse.json({ sessionId: session.id, url: session.url });
  } catch (error) {
    console.error('Error creating checkout session:', error);
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    );
  }
} 