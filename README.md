# 🚀 AI Visibility App - SaaS Platform

Eine vollständige SaaS-Plattform für KI-Sichtbarkeitsanalyse mit Stripe-Integration, Airtable-Datenbank und professionellem UI.

## ✨ Features

- **🔍 KI-Sichtbarkeitsanalyse** - Professionelle Website-Analysen
- **💳 Stripe-Integration** - Sichere Zahlungsabwicklung
- **🗄️ Airtable-Datenbank** - Cloud-basierte Datenspeicherung
- **👥 Kunden-Management** - Vollständige CRUD-Operationen
- **📊 Monitoring** - Kontinuierliche Überwachung
- **📈 Performance-Dashboard** - Detaillierte Metriken
- **🤖 AI Copilot** - Intelligente Beratung
- **📄 PDF-Export** - Professionelle Berichte
- **🔔 Benachrichtigungen** - Echtzeit-Updates

## 🛠️ Tech Stack

- **Frontend:** Next.js 14, React, TypeScript, Tailwind CSS
- **Backend:** Next.js API Routes, Prisma ORM
- **Datenbank:** Airtable (Cloud)
- **Zahlungen:** Stripe
- **Deployment:** Vercel
- **Authentication:** NextAuth.js (geplant)

## 🚀 Deployment

### 1. Vercel Deployment

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy to Vercel
vercel

# For production
vercel --prod
```

### 2. Environment Variables

Erstellen Sie folgende Umgebungsvariablen in Vercel:

```env
# Airtable
AIRTABLE_API_KEY=your_airtable_api_key
AIRTABLE_BASE_ID=your_airtable_base_id

# Stripe
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# NextAuth (für Authentifizierung)
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=https://your-domain.com
```

### 3. Custom Domain Setup

1. **Domain kaufen** (z.B. bei Namecheap, GoDaddy)
2. **DNS konfigurieren:**
   ```
   Type: CNAME
   Name: @
   Value: cname.vercel-dns.com
   ```
3. **In Vercel hinzufügen:**
   - Vercel Dashboard → Domains
   - Domain hinzufügen
   - DNS-Einstellungen bestätigen

## 📦 Installation

### Lokale Entwicklung

```bash
# Repository klonen
git clone https://github.com/your-username/ai-visibility-app.git
cd ai-visibility-app

# Dependencies installieren
npm install

# Environment-Variablen setzen
cp .env.example .env.local
# .env.local bearbeiten mit Ihren Werten

# Entwicklungsserver starten
npm run dev
```

### Production Build

```bash
# Production Build
npm run build

# Production Server starten
npm start
```

## 🔧 Konfiguration

### Airtable Setup

1. **Base erstellen** mit folgenden Tabellen:
   - `Kunden` (name, website, firma, status, created_at, updated_at)
   - `Analysen` (customer_id, url, analysis_data, status, created_at, completed_at)
   - `Users` (email, name, company, role, subscription, created_at)
   - `Copilot_Chats` (customer_id, messages, created_at, updated_at)

2. **API Key generieren:**
   - Airtable Account → Account → API
   - Personal Access Token erstellen

### Stripe Setup

1. **Account erstellen** bei [stripe.com](https://stripe.com)
2. **Produkte erstellen:**
   - Pro Plan (€29/Monat)
   - Enterprise Plan (€99/Monat)
3. **Webhook konfigurieren:**
   - Endpoint: `https://your-domain.com/api/stripe/webhook`
   - Events: `checkout.session.completed`, `customer.subscription.*`

## 📊 Projektstruktur

```
ai-visibility-app/
├── app/                    # Next.js App Router
│   ├── api/               # API Routes
│   ├── pricing/           # Pricing Page
│   └── page.tsx           # Home Page
├── components/            # React Components
│   ├── HomePage.tsx       # Home Component
│   ├── CustomersPage.tsx  # Customer Management
│   ├── HistoryPage.tsx    # Analysis History
│   ├── MonitoringDashboard.tsx
│   ├── PerformanceDashboard.tsx
│   ├── AdvancedFeatures.tsx
│   ├── CopilotChat.tsx
│   └── Navigation.tsx
├── lib/                   # Utility Libraries
│   ├── airtable.ts        # Airtable Integration
│   ├── stripe.ts          # Stripe Configuration
│   └── db.ts              # Database Functions
├── prisma/                # Database Schema
│   └── schema.prisma
├── public/                # Static Assets
├── vercel.json            # Vercel Configuration
├── next.config.ts         # Next.js Configuration
└── package.json
```

## 🔐 Sicherheit

- **HTTPS** - Automatisch durch Vercel
- **Security Headers** - XSS Protection, CSRF Protection
- **Environment Variables** - Sichere Konfiguration
- **Input Validation** - Server-seitige Validierung
- **Rate Limiting** - API-Schutz

## 📈 Performance

- **Next.js 14** - App Router, Server Components
- **Image Optimization** - WebP, AVIF Support
- **Code Splitting** - Automatische Bundle-Optimierung
- **CDN** - Globale Auslieferung
- **Caching** - Intelligentes Caching

## 🧪 Testing

```bash
# Unit Tests
npm run test

# E2E Tests
npm run test:e2e

# Type Checking
npm run type-check

# Linting
npm run lint
```

## 📝 API Documentation

### Analyse API

```typescript
POST /api/analyse
{
  "url": "https://example.com",
  "customerName": "Max Mustermann",
  "customerCompany": "Muster GmbH"
}
```

### Stripe Webhook

```typescript
POST /api/stripe/webhook
// Verarbeitet Stripe-Events für Abonnements
```

## 🚀 Deployment Checklist

- [ ] Vercel Account erstellt
- [ ] Repository zu Vercel verbunden
- [ ] Environment Variables gesetzt
- [ ] Custom Domain konfiguriert
- [ ] SSL-Zertifikat aktiviert
- [ ] Stripe Webhook konfiguriert
- [ ] Airtable Base eingerichtet
- [ ] Test-Zahlung durchgeführt
- [ ] Performance getestet
- [ ] SEO optimiert

## 📞 Support

- **E-Mail:** support@ai-visibility-app.com
- **Documentation:** [docs.ai-visibility-app.com](https://docs.ai-visibility-app.com)
- **Issues:** [GitHub Issues](https://github.com/your-username/ai-visibility-app/issues)

## 📄 Lizenz

MIT License - siehe [LICENSE](LICENSE) für Details.

## 🎯 Roadmap

- [ ] **Authentifizierung** - NextAuth.js Integration
- [ ] **E-Mail-Service** - Transaktionale E-Mails
- [ ] **Mobile App** - React Native
- [ ] **API Access** - REST API für Entwickler
- [ ] **White-Label** - Custom Branding
- [ ] **Analytics** - Erweiterte Statistiken
- [ ] **Multi-Language** - Internationalisierung
- [ ] **Advanced AI** - GPT-4 Integration

---

**Entwickelt mit ❤️ für die Zukunft der KI-Sichtbarkeitsanalyse**
