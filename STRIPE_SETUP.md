# 🚀 Stripe Integration Setup Guide

## 📋 Voraussetzungen

1. **Stripe Account**: Erstellen Sie ein kostenloses Konto auf [stripe.com](https://stripe.com)
2. **Test-Modus**: Für die Entwicklung verwenden wir den Stripe Test-Modus

## 🔧 Schritt-für-Schritt Einrichtung

### 1. Stripe Dashboard Konfiguration

#### A. API Keys abrufen
1. Gehen Sie zu [Stripe Dashboard](https://dashboard.stripe.com)
2. Navigieren Sie zu **Developers** → **API Keys**
3. Kopieren Sie:
   - **Publishable Key** (beginnt mit `pk_test_`)
   - **Secret Key** (beginnt mit `sk_test_`)

#### B. Produkte und Preise erstellen
1. Gehen Sie zu **Products** → **Add Product**
2. Erstellen Sie folgende Produkte:

**Basic Plan (€49/Monat)**
- Name: `Basic Plan`
- Price: `€49.00`
- Billing: `Recurring`
- Interval: `Monthly`
- Price ID: `price_basic_monthly`

**Pro Plan (€149/Monat)**
- Name: `Pro Plan`
- Price: `€149.00`
- Billing: `Recurring`
- Interval: `Monthly`
- Price ID: `price_pro_monthly`

**Enterprise Plan (€499/Monat)**
- Name: `Enterprise Plan`
- Price: `€499.00`
- Billing: `Recurring`
- Interval: `Monthly`
- Price ID: `price_enterprise_monthly`

### 2. Webhook Konfiguration

#### A. Webhook Endpoint erstellen
1. Gehen Sie zu **Developers** → **Webhooks**
2. Klicken Sie auf **Add endpoint**
3. Endpoint URL: `https://your-domain.com/api/stripe/webhook`
4. Events auswählen:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`

#### B. Webhook Secret kopieren
1. Nach der Erstellung des Webhooks
2. Klicken Sie auf **Reveal** neben dem Signing Secret
3. Kopieren Sie den Secret (beginnt mit `whsec_`)

### 3. Umgebungsvariablen konfigurieren

Erstellen Sie eine `.env.local` Datei im Root-Verzeichnis:

```bash
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_your_secret_key_here
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here
```

### 4. Airtable Schema erweitern

Fügen Sie folgende Felder zur "Users" Tabelle hinzu:

| Feldname | Typ | Beschreibung |
|----------|-----|--------------|
| `stripeCustomerId` | Single line text | Stripe Customer ID |
| `subscription` | Single select | Aktueller Plan (free, basic, pro, enterprise) |

## 🧪 Testen der Integration

### 1. Test-Kreditkarten
Verwenden Sie diese Test-Karten:

- **Erfolgreiche Zahlung**: `4242 4242 4242 4242`
- **Fehlgeschlagene Zahlung**: `4000 0000 0000 0002`
- **3D Secure**: `4000 0025 0000 3155`

### 2. Test-Szenarien
1. **Neue Registrierung**: Benutzer registriert sich und wählt einen Plan
2. **Plan-Upgrade**: Benutzer wechselt von Basic zu Pro
3. **Plan-Downgrade**: Benutzer wechselt von Pro zu Basic
4. **Kündigung**: Benutzer kündigt sein Abonnement

## 🔒 Sicherheitshinweise

### Produktionsumgebung
1. **HTTPS erforderlich**: Stripe funktioniert nur über HTTPS
2. **Webhook-Verifizierung**: Immer Webhook-Signaturen verifizieren
3. **API-Keys schützen**: Niemals Secret Keys im Frontend verwenden

### Best Practices
1. **Error Handling**: Implementieren Sie umfassende Fehlerbehandlung
2. **Logging**: Protokollieren Sie alle Stripe-Events
3. **Testing**: Testen Sie alle Zahlungsflows gründlich

## 📊 Monitoring & Analytics

### Stripe Dashboard
- **Payments**: Überwachen Sie erfolgreiche und fehlgeschlagene Zahlungen
- **Customers**: Verfolgen Sie Kundenaktivitäten
- **Subscriptions**: Überwachen Sie Abonnement-Änderungen

### Webhook Events
Implementieren Sie Logging für alle Webhook-Events:

```typescript
console.log(`Webhook received: ${event.type}`, {
  customerId: event.data.object.customer,
  subscriptionId: event.data.object.id,
  timestamp: new Date().toISOString()
});
```

## 🚨 Troubleshooting

### Häufige Probleme

1. **Webhook-Fehler**
   - Prüfen Sie die Webhook-URL
   - Verifizieren Sie das Webhook-Secret
   - Testen Sie mit Stripe CLI

2. **Checkout-Session-Fehler**
   - Prüfen Sie die Price IDs
   - Verifizieren Sie die API Keys
   - Testen Sie im Test-Modus

3. **Customer Portal-Fehler**
   - Stellen Sie sicher, dass der Benutzer eine Stripe Customer ID hat
   - Prüfen Sie die Berechtigungen

### Stripe CLI (Empfohlen)
Installieren Sie die Stripe CLI für lokales Testing:

```bash
# Installation
brew install stripe/stripe-cli/stripe

# Login
stripe login

# Webhook-Forwarding
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

## 📞 Support

- **Stripe Support**: [support.stripe.com](https://support.stripe.com)
- **Stripe Docs**: [stripe.com/docs](https://stripe.com/docs)
- **Stripe Discord**: [discord.gg/stripe](https://discord.gg/stripe)

## ✅ Checkliste

- [ ] Stripe Account erstellt
- [ ] API Keys kopiert
- [ ] Produkte und Preise erstellt
- [ ] Webhook konfiguriert
- [ ] Umgebungsvariablen gesetzt
- [ ] Airtable Schema erweitert
- [ ] Test-Zahlungen durchgeführt
- [ ] Webhook-Events getestet
- [ ] Error Handling implementiert
- [ ] Monitoring eingerichtet

---

**Hinweis**: Für die Produktionsumgebung müssen Sie zu Live-Keys wechseln und alle Tests mit echten Kreditkarten durchführen. 