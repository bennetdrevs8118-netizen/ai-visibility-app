'use client';

import { useState } from 'react';
import { SUBSCRIPTION_PLANS } from '@/lib/stripe';

export default function PricingPage() {
  const [loading, setLoading] = useState<string | null>(null);
  const [email, setEmail] = useState('');

  const handleSubscribe = async (planKey: string) => {
    if (!email) {
      alert('Bitte geben Sie Ihre E-Mail-Adresse ein.');
      return;
    }

    const plan = SUBSCRIPTION_PLANS[planKey as keyof typeof SUBSCRIPTION_PLANS];
    
    if (planKey === 'FREE') {
      alert('Free Plan ist bereits aktiv! Sie können sofort loslegen.');
      return;
    }

    if (planKey === 'FREE') {
      alert('Free Plan ist bereits aktiv! Sie können sofort loslegen.');
      return;
    }

    if (!('priceId' in plan) || !plan.priceId) {
      alert('Plan nicht verfügbar.');
      return;
    }

    setLoading(planKey);

    try {
      const response = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          priceId: plan.priceId,
          customerEmail: email,
          planName: plan.name,
        }),
      });

      const data = await response.json();

      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error('Keine Checkout-URL erhalten');
      }
    } catch (error) {
      console.error('Error creating checkout session:', error);
      alert('Fehler beim Erstellen der Zahlungssitzung. Bitte versuchen Sie es erneut.');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Wählen Sie Ihren Plan
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Starten Sie kostenlos und upgraden Sie, wenn Sie mehr Features benötigen.
            Alle Pläne beinhalten unsere KI-Sichtbarkeitsanalyse.
          </p>
        </div>

        {/* Email Input */}
        <div className="max-w-md mx-auto mb-8">
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
            E-Mail-Adresse für Abonnement
          </label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ihre-email@beispiel.com"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {Object.entries(SUBSCRIPTION_PLANS).map(([key, plan]) => (
            <div
              key={key}
              className={`relative bg-white rounded-2xl shadow-lg p-8 ${
                key === 'PRO' ? 'ring-2 ring-blue-500 scale-105' : ''
              }`}
            >
              {key === 'PRO' && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-blue-500 text-white px-4 py-2 rounded-full text-sm font-semibold">
                    Empfohlen
                  </span>
                </div>
              )}

              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                <div className="text-4xl font-bold text-gray-900 mb-2">
                  €{plan.price}
                  <span className="text-lg font-normal text-gray-500">/Monat</span>
                </div>
                {plan.price === 0 && (
                  <p className="text-green-600 font-semibold">Für immer kostenlos</p>
                )}
              </div>

              <ul className="space-y-4 mb-8">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start">
                    <svg
                      className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleSubscribe(key)}
                disabled={loading === key}
                className={`w-full py-3 px-6 rounded-lg font-semibold transition-colors ${
                  key === 'FREE'
                    ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    : key === 'PRO'
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-900 text-white hover:bg-gray-800'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {loading === key ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Wird verarbeitet...
                  </div>
                ) : key === 'FREE' ? (
                  'Kostenlos starten'
                ) : (
                  'Jetzt abonnieren'
                )}
              </button>
            </div>
          ))}
        </div>

        {/* FAQ Section */}
        <div className="mt-16 max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-8">
            Häufig gestellte Fragen
          </h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Kann ich meinen Plan jederzeit ändern?
              </h3>
              <p className="text-gray-600">
                Ja, Sie können Ihren Plan jederzeit upgraden oder downgraden. 
                Änderungen werden sofort wirksam.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Gibt es eine Kündigungsfrist?
              </h3>
              <p className="text-gray-600">
                Nein, Sie können Ihr Abonnement jederzeit kündigen. 
                Sie haben bis zum Ende der Abrechnungsperiode Zugriff.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Welche Zahlungsmethoden werden akzeptiert?
              </h3>
              <p className="text-gray-600">
                Wir akzeptieren alle gängigen Kreditkarten (Visa, Mastercard, American Express) 
                und SEPA-Lastschrift.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Gibt es einen Support?
              </h3>
              <p className="text-gray-600">
                Ja, alle Pläne beinhalten E-Mail-Support. Pro und Enterprise Pläne 
                bekommen Prioritäts-Support.
              </p>
            </div>
          </div>
        </div>

        {/* Trust Indicators */}
        <div className="mt-16 text-center">
          <div className="flex justify-center items-center space-x-8 text-gray-500">
            <div className="flex items-center">
              <svg className="h-6 w-6 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
              </svg>
              <span>Sichere Zahlung</span>
            </div>
            <div className="flex items-center">
              <svg className="h-6 w-6 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>30 Tage Geld-zurück</span>
            </div>
            <div className="flex items-center">
              <svg className="h-6 w-6 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
              </svg>
              <span>24/7 Support</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 