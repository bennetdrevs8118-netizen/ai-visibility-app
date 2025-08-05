import Stripe from 'stripe';

// Initialize Stripe with the secret key
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_dummy', {
  apiVersion: '2025-07-30.basil',
});

// Price IDs for different subscription tiers
export const PRICE_IDS = {
  FREE: null,
  PRO: 'price_pro_monthly', // We'll create this in Stripe
  ENTERPRISE: 'price_enterprise_monthly', // We'll create this in Stripe
};

// Subscription plans configuration
export const SUBSCRIPTION_PLANS = {
  FREE: {
    name: 'Free',
    price: 0,
    features: [
      '3 Websites',
      'Basis-Analysen',
      'E-Mail-Support',
      'Standard-Exporte'
    ],
    limits: {
      websites: 3,
      analysesPerMonth: 10,
      monitoringItems: 2
    }
  },
  PRO: {
    name: 'Pro',
    price: 29,
    priceId: 'price_pro_monthly',
    features: [
      '25 Websites',
      'Erweiterte Analysen',
      'Prioritäts-Support',
      'PDF-Exporte',
      'Monitoring',
      'Performance-Dashboard'
    ],
    limits: {
      websites: 25,
      analysesPerMonth: 100,
      monitoringItems: 10
    }
  },
  ENTERPRISE: {
    name: 'Enterprise',
    price: 99,
    priceId: 'price_enterprise_monthly',
    features: [
      'Unbegrenzte Websites',
      'Unbegrenzte Analysen',
      'White-Label',
      'API-Zugang',
      'Dedizierter Support',
      'Erweiterte Features'
    ],
    limits: {
      websites: -1, // unlimited
      analysesPerMonth: -1, // unlimited
      monitoringItems: -1 // unlimited
    }
  }
};

// Create checkout session for subscription
export async function createCheckoutSession({
  priceId,
  customerEmail,
  successUrl,
  cancelUrl,
}: {
  priceId: string;
  customerEmail: string;
  successUrl: string;
  cancelUrl: string;
}) {
  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: successUrl,
      cancel_url: cancelUrl,
      customer_email: customerEmail,
      metadata: {
        customerEmail,
      },
    });

    return session;
  } catch (error) {
    console.error('Error creating checkout session:', error);
    throw error;
  }
}

// Create customer portal session
export async function createCustomerPortalSession({
  customerId,
  returnUrl,
}: {
  customerId: string;
  returnUrl: string;
}) {
  try {
    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl,
    });

    return session;
  } catch (error) {
    console.error('Error creating customer portal session:', error);
    throw error;
  }
}

// Get subscription details
export async function getSubscription(subscriptionId: string) {
  try {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    return subscription;
  } catch (error) {
    console.error('Error retrieving subscription:', error);
    throw error;
  }
}

// Cancel subscription
export async function cancelSubscription(subscriptionId: string) {
  try {
    const subscription = await stripe.subscriptions.cancel(subscriptionId);
    return subscription;
  } catch (error) {
    console.error('Error canceling subscription:', error);
    throw error;
  }
}

// Update subscription
export async function updateSubscription({
  subscriptionId,
  priceId,
}: {
  subscriptionId: string;
  priceId: string;
}) {
  try {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    
    const updatedSubscription = await stripe.subscriptions.update(subscriptionId, {
      items: [
        {
          id: subscription.items.data[0].id,
          price: priceId,
        },
      ],
    });

    return updatedSubscription;
  } catch (error) {
    console.error('Error updating subscription:', error);
    throw error;
  }
} 