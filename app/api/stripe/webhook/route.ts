import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { headers } from 'next/headers';
import { getUserByEmail, updateUser } from '@/lib/airtable';

export async function POST(request: NextRequest) {
  const body = await request.text();
  const headersList = await headers();
  const signature = headersList.get('stripe-signature');

  if (!signature) {
    return NextResponse.json(
      { error: 'No signature found' },
      { status: 400 }
    );
  }

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (error) {
    console.error('Webhook signature verification failed:', error);
    return NextResponse.json(
      { error: 'Invalid signature' },
      { status: 400 }
    );
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        const session = event.data.object;
        console.log('Payment successful for session:', session.id);
        
        // Find user by email from session metadata
        if (session.customer_email) {
          const user = await getUserByEmail(session.customer_email);
          if (user) {
            await updateUser(user.id, {
              subscription: 'pro', // Update subscription status
            });
          }
        }
        break;

      case 'customer.subscription.created':
        const subscription = event.data.object;
        console.log('Subscription created:', subscription.id);
        
        // Find user by Stripe customer ID and update subscription
        const userWithSubscription = await getUserByEmail(subscription.customer as string);
        if (userWithSubscription) {
          await updateUser(userWithSubscription.id, {
            subscription: 'pro',
          });
        }
        break;

      case 'customer.subscription.updated':
        const updatedSubscription = event.data.object;
        console.log('Subscription updated:', updatedSubscription.id);
        
        // Update user subscription status
        const userToUpdate = await getUserByEmail(updatedSubscription.customer as string);
        if (userToUpdate) {
          await updateUser(userToUpdate.id, {
            subscription: updatedSubscription.status === 'active' ? 'pro' : 'free',
          });
        }
        break;

      case 'customer.subscription.deleted':
        const deletedSubscription = event.data.object;
        console.log('Subscription cancelled:', deletedSubscription.id);
        
        // Downgrade user to free plan
        const userToDowngrade = await getUserByEmail(deletedSubscription.customer as string);
        if (userToDowngrade) {
          await updateUser(userToDowngrade.id, {
            subscription: 'free',
          });
        }
        break;

      case 'invoice.payment_succeeded':
        const invoice = event.data.object;
        console.log('Payment succeeded for invoice:', invoice.id);
        
        // Extend user subscription period
        const userToExtend = await getUserByEmail(invoice.customer as string);
        if (userToExtend) {
          await updateUser(userToExtend.id, {
            subscription: 'pro',
          });
        }
        break;

      case 'invoice.payment_failed':
        const failedInvoice = event.data.object;
        console.log('Payment failed for invoice:', failedInvoice.id);
        
        // Handle failed payment
        const userWithFailedPayment = await getUserByEmail(failedInvoice.customer as string);
        if (userWithFailedPayment) {
          await updateUser(userWithFailedPayment.id, {
            subscription: 'free',
          });
        }
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Error processing webhook:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
} 