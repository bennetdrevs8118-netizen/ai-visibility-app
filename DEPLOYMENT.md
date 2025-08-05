# 🚀 Deployment Guide - AI Visibility App

## 📋 Voraussetzungen

- [ ] GitHub Account
- [ ] Vercel Account (kostenlos)
- [ ] Stripe Account
- [ ] Airtable Account
- [ ] Domain (optional, aber empfohlen)

## 🎯 Schritt-für-Schritt Deployment

### 1. GitHub Repository vorbereiten

```bash
# Repository initialisieren
git init
git add .
git commit -m "Initial commit - AI Visibility App"

# GitHub Repository erstellen und pushen
git remote add origin https://github.com/your-username/ai-visibility-app.git
git push -u origin main
```

### 2. Vercel Account erstellen

1. Gehen Sie zu [vercel.com](https://vercel.com)
2. Klicken Sie auf "Sign Up"
3. Wählen Sie "Continue with GitHub"
4. Autorisieren Sie Vercel

### 3. Projekt auf Vercel deployen

1. **Vercel Dashboard → "New Project"**
2. **GitHub Repository importieren:**
   - Wählen Sie Ihr Repository
   - Framework: Next.js
   - Root Directory: `./` (Standard)
3. **Environment Variables setzen:**
   ```
   AIRTABLE_API_KEY=your_airtable_api_key
   AIRTABLE_BASE_ID=your_airtable_base_id
   STRIPE_PUBLISHABLE_KEY=pk_test_...
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   NEXTAUTH_SECRET=your_random_secret
   NEXTAUTH_URL=https://your-domain.vercel.app
   ```
4. **Deploy klicken**

### 4. Custom Domain einrichten

#### Option A: Vercel Subdomain (kostenlos)
- Automatisch verfügbar: `your-project.vercel.app`
- Keine zusätzliche Konfiguration nötig

#### Option B: Custom Domain (empfohlen)

1. **Domain kaufen** (z.B. bei Namecheap, GoDaddy, Google Domains)
2. **DNS konfigurieren:**
   ```
   Type: CNAME
   Name: @
   Value: cname.vercel-dns.com
   TTL: 3600
   ```
3. **In Vercel hinzufügen:**
   - Vercel Dashboard → Domains
   - "Add Domain" → Ihre Domain eingeben
   - DNS-Einstellungen bestätigen
   - SSL-Zertifikat wird automatisch erstellt

### 5. Stripe Webhook konfigurieren

1. **Stripe Dashboard → Webhooks**
2. **Endpoint hinzufügen:**
   ```
   URL: https://your-domain.com/api/stripe/webhook
   Events: checkout.session.completed, customer.subscription.*
   ```
3. **Webhook Secret kopieren** und in Vercel Environment Variables setzen

### 6. Airtable Base einrichten

1. **Neue Base erstellen** in Airtable
2. **Tabellen erstellen:**
   - `Kunden` (name, website, firma, status, created_at, updated_at)
   - `Analysen` (customer_id, url, analysis_data, status, created_at, completed_at)
   - `Users` (email, name, company, role, subscription, created_at)
   - `Copilot_Chats` (customer_id, messages, created_at, updated_at)
3. **API Key generieren:**
   - Account → API → Personal Access Token
   - In Vercel Environment Variables setzen

## 🔧 Post-Deployment Setup

### 1. SSL-Zertifikat prüfen
- Automatisch durch Vercel erstellt
- Prüfen Sie: `https://your-domain.com`

### 2. Performance testen
```bash
# Lighthouse Score prüfen
# Google PageSpeed Insights
# WebPageTest
```

### 3. Funktionen testen
- [ ] Homepage lädt
- [ ] Analyse-API funktioniert
- [ ] Stripe Checkout funktioniert
- [ ] Airtable-Integration funktioniert
- [ ] PDF-Export funktioniert

### 4. Monitoring einrichten
- **Vercel Analytics** aktivieren
- **Error Tracking** (Sentry) einrichten
- **Uptime Monitoring** (UptimeRobot) konfigurieren

## 🚨 Troubleshooting

### Häufige Probleme

#### 1. Build Fehler
```bash
# Lokal testen
npm run build
npm run start
```

#### 2. Environment Variables
- Alle Variablen in Vercel gesetzt?
- Keine Tippfehler?
- Stripe Keys korrekt?

#### 3. Domain Probleme
- DNS propagiert? (kann 24h dauern)
- CNAME korrekt gesetzt?
- SSL-Zertifikat aktiv?

#### 4. API Fehler
- CORS konfiguriert?
- Rate Limiting?
- Webhook URL korrekt?

## 📊 Performance Optimierung

### 1. Vercel Optimierungen
- **Edge Functions** für API Routes
- **Image Optimization** aktiviert
- **Caching** konfiguriert

### 2. Code Optimierungen
- **Bundle Size** minimiert
- **Lazy Loading** implementiert
- **Code Splitting** aktiviert

### 3. CDN & Caching
- **Vercel Edge Network** nutzen
- **Cache Headers** setzen
- **Static Assets** optimieren

## 🔐 Sicherheit

### 1. Security Headers
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- Referrer-Policy: strict-origin-when-cross-origin

### 2. Environment Variables
- Alle Secrets in Vercel gespeichert
- Keine Secrets im Code
- Regelmäßige Rotation

### 3. API Security
- Rate Limiting aktiviert
- Input Validation
- CORS konfiguriert

## 📈 Analytics & Monitoring

### 1. Vercel Analytics
```bash
# Installieren
npm install @vercel/analytics

# In _app.tsx importieren
import { Analytics } from '@vercel/analytics/react'
```

### 2. Error Tracking
```bash
# Sentry einrichten
npm install @sentry/nextjs
```

### 3. Performance Monitoring
- **Core Web Vitals** überwachen
- **Lighthouse Scores** tracken
- **User Experience** messen

## 🎯 Go-Live Checklist

- [ ] **Deployment erfolgreich**
- [ ] **Custom Domain funktioniert**
- [ ] **SSL-Zertifikat aktiv**
- [ ] **Stripe Webhook konfiguriert**
- [ ] **Airtable Integration funktioniert**
- [ ] **Alle Features getestet**
- [ ] **Performance optimiert**
- [ ] **Security Headers gesetzt**
- [ ] **Analytics eingerichtet**
- [ ] **Backup-Strategie definiert**
- [ ] **Monitoring aktiviert**
- [ ] **Support-E-Mail konfiguriert**

## 🚀 Production Ready!

Ihre AI Visibility App ist jetzt:
- ✅ **Live und erreichbar**
- ✅ **Sicher und performant**
- ✅ **Skalierbar und wartbar**
- ✅ **Bereit für Kunden**

**Nächste Schritte:**
1. Marketing-Website erstellen
2. SEO optimieren
3. Social Media Präsenz aufbauen
4. Kunden akquirieren
5. Feedback sammeln und iterieren

---

**🎉 Glückwunsch! Ihre SaaS-App ist live und verkaufsbereit!** 