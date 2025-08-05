'use client';

import { useState } from 'react';

export default function CopilotChat() {
  const [messages, setMessages] = useState([
    { 
      id: 1, 
      type: 'bot', 
      content: 'Hallo! Ich bin Ihr KI-Copilot für Sichtbarkeitsoptimierung. Wie kann ich Ihnen bei der Verbesserung Ihrer Website-Sichtbarkeit helfen?' 
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const aiResponses = {
    'Wie optimiere ich meine Website für KI?': `🚀 **KI-OPTIMIERUNG - KOMPLETTANLEITUNG**

Hier sind die wichtigsten Schritte zur KI-Optimierung:

**1. 📋 Strukturierte Daten (Schema.org)**
   • Implementieren Sie JSON-LD Markup für bessere Verständlichkeit
   • Verwenden Sie spezifische Schema-Types für Ihre Branche
   • Testen Sie mit Google's Rich Results Test

**2. 🏗️ Semantisches HTML**
   • Verwenden Sie korrekte HTML5-Tags (header, nav, main, article, section)
   • Implementieren Sie ARIA-Labels für Barrierefreiheit
   • Strukturieren Sie Inhalte logisch

**3. 📊 Klare Inhaltshierarchie**
   • Organisieren Sie Inhalte mit H1-H6 Tags
   • Verwenden Sie nur eine H1 pro Seite
   • Erstellen Sie eine logische Struktur

**4. 🏷️ Meta-Beschreibungen**
   • Schreiben Sie aussagekräftige Meta-Tags
   • Optimieren Sie Title-Tags für KI-Verständlichkeit
   • Verwenden Sie Open Graph und Twitter Cards

**5. 🔗 Interne Verlinkung**
   • Erstellen Sie logische Verlinkungsstrukturen
   • Verwenden Sie aussagekräftige Anchor-Texte
   • Implementieren Sie Breadcrumbs

**6. 📱 Mobile Optimierung**
   • Stellen Sie sicher, dass Ihre Seite mobilfreundlich ist
   • Optimieren Sie für Core Web Vitals
   • Testen Sie auf verschiedenen Geräten

**🎯 Nächste Schritte:**
Möchten Sie, dass ich Ihnen bei einem dieser Punkte helfe oder eine detaillierte Analyse Ihrer Website durchführe?`,

    'Was ist Schema.org Markup?': `📋 **SCHEMA.ORG MARKUP - DETAILLIERTE ERKLÄRUNG**

Schema.org Markup ist eine strukturierte Datenform, die Suchmaschinen hilft, Ihre Inhalte besser zu verstehen:

**🎯 Vorteile:**
• ✅ Bessere Sichtbarkeit in Suchergebnissen
• ✅ Rich Snippets (erweiterte Suchergebnisse)
• ✅ Verbesserte KI-Verständlichkeit
• ✅ Höhere Click-Through-Rates
• ✅ Bessere Rankings in KI-gestützten Suchmaschinen

**💡 Implementierungsbeispiele:**

**Organisation:**
\`\`\`json
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Ihr Unternehmen",
  "url": "https://ihre-website.com",
  "logo": "https://ihre-website.com/logo.png",
  "description": "Ihre Unternehmensbeschreibung",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Musterstraße 123",
    "addressLocality": "Berlin",
    "postalCode": "12345",
    "addressCountry": "DE"
  }
}
\`\`\`

**Artikel/Content:**
\`\`\`json
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "Ihr Artikel-Titel",
  "author": {
    "@type": "Person",
    "name": "Autor Name"
  },
  "datePublished": "2024-01-15",
  "dateModified": "2024-01-15"
}
\`\`\`

**🔧 Tools zum Testen:**
• Google's Rich Results Test
• Schema.org Validator
• Google Search Console

Soll ich Ihnen zeigen, wie Sie Schema.org für Ihre spezifische Branche implementieren?`,

    'Wie verbessere ich meine Core Web Vitals?': `⚡ **CORE WEB VITALS - PERFORMANCE-OPTIMIERUNG**

Core Web Vitals sind entscheidend für KI-Sichtbarkeit. Hier sind die wichtigsten Optimierungen:

**🎯 LARGEST CONTENTFUL PAINT (LCP) < 2.5s:**
• 🖼️ Optimieren Sie Bilder (WebP, AVIF, lazy loading)
• 🌐 Verwenden Sie CDN für schnelle Auslieferung
• ⚡ Minimieren Sie Render-blocking Ressourcen
• 🔧 Optimieren Sie Server-Response-Zeiten
• 📦 Implementieren Sie Resource Hints (preload, prefetch)

**⚡ FIRST INPUT DELAY (FID) < 100ms:**
• 📦 Reduzieren Sie JavaScript-Bundle-Größe
• 🔀 Verwenden Sie Code-Splitting
• ⚡ Optimieren Sie Event-Handler
• 🧹 Entfernen Sie ungenutzten Code
• 🔄 Implementieren Sie Service Worker

**📐 CUMULATIVE LAYOUT SHIFT (CLS) < 0.1:**
• 📏 Definieren Sie feste Abmessungen für Bilder
• 🚫 Vermeiden Sie dynamisch eingefügte Inhalte
• 🎨 Verwenden Sie CSS Grid/Flexbox
• 📱 Optimieren Sie für Mobile-First
• 🖼️ Verwenden Sie Aspect-Ratio für Bilder

**🛠️ TOOLS ZUR MESSUNG:**
• Google PageSpeed Insights
• Google Search Console
• Chrome DevTools
• WebPageTest

**📊 MONITORING:**
• Regelmäßige Tests durchführen
• Performance-Trends verfolgen
• A/B-Tests für Optimierungen

Möchten Sie eine detaillierte Analyse Ihrer aktuellen Performance oder Hilfe bei der Implementierung?`,

    'Welche Meta-Tags sind wichtig?': `🏷️ **WICHTIGE META-TAGS FÜR KI-OPTIMIERUNG**

Hier sind die wichtigsten Meta-Tags für KI-Sichtbarkeit:

**🎯 GRUNDLEGENDE META-TAGS:**
\`\`\`html
<!-- Title Tag (wichtigster Meta-Tag) -->
<title>Ihr Seiten-Titel - Unternehmen</title>

<!-- Meta Description -->
<meta name="description" content="Aussagekräftige Beschreibung Ihrer Seite (150-160 Zeichen)">

<!-- Meta Keywords (weniger wichtig, aber für KI nützlich) -->
<meta name="keywords" content="keyword1, keyword2, keyword3">

<!-- Viewport für Mobile -->
<meta name="viewport" content="width=device-width, initial-scale=1">
\`\`\`

**🔍 KI-SPEZIFISCHE META-TAGS:**
\`\`\`html
<!-- Language/Region -->
<meta name="language" content="de">
<meta name="geo.region" content="DE">

<!-- Content Type -->
<meta name="content-type" content="text/html; charset=UTF-8">

<!-- Robots -->
<meta name="robots" content="index, follow">
\`\`\`

**📱 SOCIAL MEDIA META-TAGS:**
\`\`\`html
<!-- Open Graph (Facebook, LinkedIn) -->
<meta property="og:title" content="Ihr Titel">
<meta property="og:description" content="Ihre Beschreibung">
<meta property="og:image" content="https://ihre-website.com/image.jpg">
<meta property="og:url" content="https://ihre-website.com">

<!-- Twitter Cards -->
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Ihr Titel">
<meta name="twitter:description" content="Ihre Beschreibung">
\`\`\`

**🎯 BEST PRACTICES:**
• Verwenden Sie einzigartige Titles für jede Seite
• Schreiben Sie compelling Descriptions
• Optimieren Sie für Ihre Zielkeywords
• Testen Sie mit Google Search Console

Möchten Sie Hilfe bei der Implementierung für Ihre spezifische Website?`,

    'Wie optimiere ich Bilder für KI?': `🖼️ **BILDOPTIMIERUNG FÜR KI-ALGORITHMEN**

Hier ist eine umfassende Anleitung zur Bildoptimierung:

**📐 BILDGRÖSSEN UND FORMATE:**
• 🆕 Verwenden Sie moderne Formate: WebP, AVIF
• 📏 Definieren Sie feste Abmessungen
• 🎯 Optimieren Sie für verschiedene Bildschirmgrößen
• 📦 Komprimieren Sie ohne Qualitätsverlust

**🏷️ BILD-META-DATEN:**
\`\`\`html
<!-- Alt-Text (wichtig für KI-Verständnis) -->
<img src="image.jpg" alt="Detaillierte Beschreibung des Bildinhalts">

<!-- Title-Attribut -->
<img src="image.jpg" title="Zusätzliche Informationen">

<!-- Lazy Loading -->
<img src="image.jpg" loading="lazy">
\`\`\`

**📊 STRUKTURIERTE DATEN FÜR BILDER:**
\`\`\`json
{
  "@context": "https://schema.org",
  "@type": "ImageObject",
  "contentUrl": "https://ihre-website.com/image.jpg",
  "description": "Beschreibung des Bildes",
  "name": "Bildname",
  "license": "https://creativecommons.org/licenses/by/4.0/"
}
\`\`\`

**⚡ PERFORMANCE-OPTIMIERUNG:**
• 🚀 Verwenden Sie CDN für schnelle Auslieferung
• 📱 Implementieren Sie responsive images
• 🔄 Verwenden Sie WebP mit Fallback
• 📦 Optimieren Sie Bildgrößen

**🎯 KI-SPEZIFISCHE OPTIMIERUNGEN:**
• 📝 Verwenden Sie beschreibende Dateinamen
• 🏷️ Implementieren Sie umfassende Alt-Texte
• 📊 Fügen Sie strukturierte Daten hinzu
• 🔍 Optimieren Sie für Bildsuche

Möchten Sie eine Analyse Ihrer aktuellen Bildoptimierung?`,

    'Was sind Rich Snippets?': `✨ **RICH SNIPPETS - ERWEITERTE SUCHERGEBNISSE**

Rich Snippets sind erweiterte Suchergebnisse, die mehr Informationen anzeigen:

**🎯 WAS SIND RICH SNIPPETS?**
• Erweiterte Darstellung in Suchergebnissen
• Zusätzliche Informationen neben dem Titel
• Höhere Click-Through-Rates
• Bessere KI-Verständlichkeit

**📊 TYPEN VON RICH SNIPPETS:**

**1. 📝 Bewertungen und Sterne:**
\`\`\`json
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "Produktname",
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.5",
    "reviewCount": "123"
  }
}
\`\`\`

**2. 🕐 Öffnungszeiten:**
\`\`\`json
{
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "name": "Ihr Unternehmen",
  "openingHours": "Mo-Fr 09:00-18:00"
}
\`\`\`

**3. 📍 Standort:**
\`\`\`json
{
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Musterstraße 123",
    "addressLocality": "Berlin"
  }
}
\`\`\`

**4. 🍽️ Rezepte:**
\`\`\`json
{
  "@context": "https://schema.org",
  "@type": "Recipe",
  "name": "Rezeptname",
  "cookTime": "PT30M",
  "prepTime": "PT15M"
}
\`\`\`

**🔧 IMPLEMENTIERUNG:**
• Verwenden Sie strukturierte Daten
• Testen Sie mit Google's Rich Results Test
• Überwachen Sie in Google Search Console
• Optimieren Sie kontinuierlich

**📈 VORTEILE:**
• ✅ Höhere Sichtbarkeit
• ✅ Bessere Click-Through-Rates
• ✅ Mehr Traffic
• ✅ Vertrauen der Nutzer

Möchten Sie Hilfe bei der Implementierung von Rich Snippets für Ihre Website?`
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { id: Date.now(), type: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    const userInput = input;
    setInput('');
    setLoading(true);

    // Simulate AI response with intelligent answers
    setTimeout(() => {
      let botResponse = '';
      
      // Check if we have a predefined response
      if (aiResponses[userInput as keyof typeof aiResponses]) {
        botResponse = aiResponses[userInput as keyof typeof aiResponses];
      } else {
        // Generate contextual response
        botResponse = `Interessante Frage: "${userInput}". 

Basierend auf KI-Sichtbarkeitsoptimierung würde ich folgendes empfehlen:

1. **Analyse Ihrer aktuellen Situation**: Lassen Sie uns zunächst Ihre Website analysieren
2. **Strukturierte Daten implementieren**: Schema.org Markup für bessere Verständlichkeit
3. **Content-Optimierung**: KI-freundliche Inhalte erstellen
4. **Technische Optimierung**: Performance und Core Web Vitals verbessern

Möchten Sie, dass ich Ihnen bei einem dieser Punkte helfe oder haben Sie eine spezifische Frage?`;
      }

      const botMessage = { 
        id: Date.now() + 1, 
        type: 'bot', 
        content: botResponse
      };
      setMessages(prev => [...prev, botMessage]);
      setLoading(false);
    }, 1500);
  };

  const quickQuestions = [
    'Wie optimiere ich meine Website für KI?',
    'Was ist Schema.org Markup?',
    'Wie verbessere ich meine Core Web Vitals?',
    'Welche Meta-Tags sind wichtig?',
    'Wie optimiere ich Bilder für KI?',
    'Was sind Rich Snippets?',
    'Wie implementiere ich strukturierte Daten?',
    'Was ist der Unterschied zwischen SEO und KI-SEO?',
    'Wie optimiere ich für Voice Search?',
    'Welche Tools brauche ich für KI-Optimierung?'
  ];

  const handleQuickQuestion = (question: string) => {
    setInput(question);
    // Auto-send after a short delay
    setTimeout(() => {
      const userMessage = { id: Date.now(), type: 'user', content: question };
      setMessages(prev => [...prev, userMessage]);
      setInput('');
      setLoading(true);

      setTimeout(() => {
        const botResponse = { 
          id: Date.now() + 1, 
          type: 'bot', 
          content: aiResponses[question as keyof typeof aiResponses] || 
            `Gute Frage zu "${question}". Lassen Sie mich Ihnen dabei helfen...`
        };
        setMessages(prev => [...prev, botResponse]);
        setLoading(false);
      }, 1500);
    }, 300);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="text-center mb-12 animate-fade-in-up">
        <div className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm font-medium mb-6">
          <span>🤖</span>
          <span>KI-Copilot</span>
        </div>
        <h2 className="text-5xl font-bold text-gray-900 mb-6 leading-tight">
          Ihr intelligenter Assistent für{' '}
          <span className="text-gradient">KI-Sichtbarkeitsoptimierung</span>
        </h2>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
          Stellen Sie Fragen, erhalten Sie professionelle Antworten und lassen Sie sich bei der Optimierung Ihrer Website unterstützen.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chat Interface */}
        <div className="lg:col-span-2">
          <div className="card h-[600px] flex flex-col">
            {/* Chat Header */}
            <div className="p-6 border-b border-gray-100">
              <h3 className="text-xl font-bold text-gray-900">KI-Copilot Chat</h3>
              <p className="text-sm text-gray-600 mt-1">Stellen Sie Ihre Fragen zur Sichtbarkeitsoptimierung</p>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 p-6 overflow-y-auto space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-6 py-4 rounded-2xl ${
                      message.type === 'user'
                        ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg'
                        : 'bg-gray-50 text-gray-900 border border-gray-100'
                    }`}
                  >
                    <pre className="whitespace-pre-wrap text-sm leading-relaxed font-mono">
                      {message.content}
                    </pre>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-gray-50 text-gray-900 px-6 py-4 rounded-2xl border border-gray-100">
                    <div className="flex space-x-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="border-t border-gray-100 p-6">
              <div className="flex space-x-4">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Stellen Sie eine Frage zur KI-Sichtbarkeitsoptimierung..."
                  className="input-modern flex-1"
                  disabled={loading}
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || loading}
                  className={`px-8 py-3 rounded-xl font-semibold transition-all duration-200 ${
                    !input.trim() || loading
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'btn-primary'
                  }`}
                >
                  {loading ? (
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Senden...</span>
                    </div>
                  ) : (
                    'Senden'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions Sidebar */}
        <div className="lg:col-span-1">
          <div className="card p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Schnellfragen</h3>
            <div className="space-y-3">
              {quickQuestions.map((question, index) => (
                <button
                  key={index}
                  onClick={() => handleQuickQuestion(question)}
                  disabled={loading}
                  className="w-full p-4 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl text-left transition-all duration-200 hover:shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <p className="text-sm text-gray-900 font-medium">{question}</p>
                </button>
              ))}
            </div>

            <div className="mt-8 p-4 bg-blue-50 rounded-xl">
              <h4 className="text-sm font-semibold text-blue-900 mb-2">💡 Tipp</h4>
              <p className="text-xs text-blue-700">
                Der KI-Copilot kann Ihnen bei allen Fragen zur Website-Optimierung helfen. Stellen Sie einfach Ihre Frage!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 